"""Token + cost rollup computed from GitHub Copilot OpenTelemetry logs. Writes logs/cost.json.

Usage: python scripts/cost_monitor.py [--telemetry PATH] [--rates PATH] [--out PATH] [--all-runs]

Nothing is passed in by the caller: token counts are read from the OTel spans that
Copilot Chat exports (gen_ai.usage.* attributes) and attributed to the agent that
owns each span (nearest ancestor carrying gen_ai.agent.name). Rates only affect USD.
Exit codes: 0 = ok, 1 = no usable telemetry found.
"""
import argparse
import json
import os
import sys
from datetime import datetime, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DEFAULT_TELEMETRY = os.path.join(ROOT, "logs", "telemetry", "copilot-otel.jsonl")
DEFAULT_RATES = os.path.join(ROOT, "scripts", "model_rates.json")
DEFAULT_OUT = os.path.join(ROOT, "logs", "cost.json")
RUN_STATE = os.path.join(ROOT, "state", "run.json")

IN_KEYS = ("gen_ai.usage.input_tokens", "gen_ai.usage.prompt_tokens")
OUT_KEYS = ("gen_ai.usage.output_tokens", "gen_ai.usage.completion_tokens")
MODEL_KEYS = ("gen_ai.response.model", "gen_ai.request.model")
MODE_KEY = "copilot_chat.mode_name"
UNATTRIBUTED = "unattributed"
AGENT_ORDER = ["orchestrator_agent", "1.req_agent", "2.arch_agent", "3.dev_agent",
               "4.test_agent", "5.heal_agent", "6.pr_agent", "7.dashboard_agent"]


def _agent_rank(name):
    return AGENT_ORDER.index(name) if name in AGENT_ORDER else len(AGENT_ORDER)


def _otlp_value(v):
    if not isinstance(v, dict):
        return v
    for k in ("stringValue", "intValue", "doubleValue", "boolValue"):
        if k in v:
            return int(v[k]) if k == "intValue" else v[k]
    return v


def _attrs(span):
    raw = span.get("attributes") or {}
    if isinstance(raw, list):  # OTLP/JSON: [{"key":..., "value": {"intValue": ...}}]
        return {a.get("key"): _otlp_value(a.get("value")) for a in raw}
    return raw


def _first(attrs, keys):
    for k in keys:
        if attrs.get(k) is not None:
            return attrs[k]
    return None


def _to_epoch(v):
    if v is None:
        return None
    try:
        if isinstance(v, (list, tuple)) and len(v) == 2:  # OTel hrTime [seconds, nanos]
            return float(v[0]) + float(v[1]) / 1e9
        if isinstance(v, (int, float)) or str(v).isdigit():
            n = float(v)
            return n / 1e9 if n > 1e15 else n / 1e3 if n > 1e12 else n
        return datetime.fromisoformat(str(v).replace("Z", "+00:00")).timestamp()
    except (ValueError, TypeError):
        return None


def iter_spans(path):
    """Yield flat span dicts from JSONL holding plain spans or OTLP/JSON resourceSpans."""
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
            except json.JSONDecodeError:
                continue
            if "resourceSpans" in obj:
                for rs in obj["resourceSpans"]:
                    for ss in rs.get("scopeSpans", []):
                        yield from ss.get("spans", [])
            else:
                yield obj


def is_span(obj):
    # The Copilot file exporter writes spans, log records and metrics to the same file.
    # Log events (agent.turn, operation.details) repeat the token attributes, so only
    # real spans may be counted.
    if not isinstance(obj, dict) or "severityNumber" in obj or "scopeMetrics" in obj:
        return False
    return bool(obj.get("spanId") or obj.get("span_id")) and "name" in obj


def normalize(span):
    return {
        "id": span.get("spanId") or span.get("span_id"),
        "parent": span.get("parentSpanId") or span.get("parent_span_id")
        or span.get("parentId") or (span.get("parentSpanContext") or {}).get("spanId"),
        "name": span.get("name") or "",
        "start": _to_epoch(span.get("startTimeUnixNano") or span.get("startTime")
                           or span.get("start_time")),
        "attrs": _attrs(span),
    }


def load_rates(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def cost_usd(inp, out, model, rates):
    in_rate, out_rate = rates.get(model) or rates["default"]
    return inp / 1e6 * in_rate + out / 1e6 * out_rate, model not in rates


def agent_name(span, by_id):
    seen = set()
    cur = span
    while cur and id(cur) not in seen:
        seen.add(id(cur))
        a = cur["attrs"]
        # Custom agents (.github/agents/*.md) report their name as the chat mode; the
        # generic gen_ai.agent.name is usually just "GitHub Copilot Chat".
        if a.get(MODE_KEY):
            return str(a[MODE_KEY])
        if a.get("gen_ai.agent.name"):
            return str(a["gen_ai.agent.name"])
        if cur["name"].startswith("invoke_agent "):
            return cur["name"][len("invoke_agent "):].strip()
        cur = by_id.get(cur["parent"])
    return UNATTRIBUTED


def run_started_epoch():
    try:
        with open(RUN_STATE, encoding="utf-8") as f:
            return _to_epoch(json.load(f).get("started_at"))
    except (OSError, ValueError):
        return None


def build_report(spans, rates, since):
    by_id = {s["id"]: s for s in spans if s["id"]}
    usage = {}
    for s in spans:
        i = _first(s["attrs"], IN_KEYS)
        o = _first(s["attrs"], OUT_KEYS)
        if i is None and o is None:
            continue
        if since is not None and s["start"] is not None and s["start"] < since:
            continue
        usage[id(s)] = (int(i or 0), int(o or 0))

    # A span whose descendant also reports usage is an aggregate; count only the leaves.
    aggregate = set()
    for s in spans:
        if id(s) in usage:
            cur, seen = by_id.get(s["parent"]), set()
            while cur and id(cur) not in seen:
                seen.add(id(cur))
                aggregate.add(id(cur))
                cur = by_id.get(cur["parent"])

    agents, models = {}, {}
    unknown_rate_models = set()
    for s in spans:
        if id(s) not in usage or id(s) in aggregate:
            continue
        inp, out = usage[id(s)]
        model = str(_first(s["attrs"], MODEL_KEYS) or "unknown")
        usd, fallback = cost_usd(inp, out, model, rates)
        if fallback:
            unknown_rate_models.add(model)
        for bucket, key in ((agents, agent_name(s, by_id)), (models, model)):
            b = bucket.setdefault(key, {"input_tokens": 0, "output_tokens": 0, "calls": 0,
                                        "cost_usd": 0.0, "first_start": None})
            if s["start"] is not None and (b["first_start"] is None or s["start"] < b["first_start"]):
                b["first_start"] = s["start"]
            b["input_tokens"] += inp
            b["output_tokens"] += out
            b["calls"] += 1
            b["cost_usd"] += usd

    for bucket in (agents, models):
        for b in bucket.values():
            b["total_tokens"] = b["input_tokens"] + b["output_tokens"]
            b["cost_usd"] = round(b["cost_usd"], 6)

    tin = sum(b["input_tokens"] for b in agents.values())
    tout = sum(b["output_tokens"] for b in agents.values())
    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": "copilot-otel",
        "by_agent": dict(sorted(agents.items(), key=lambda kv: (
            kv[1]["first_start"] is None, kv[1]["first_start"] or 0, _agent_rank(kv[0]), kv[0]))),
        "by_model": dict(sorted(models.items(), key=lambda kv: -kv[1]["total_tokens"])),
        "total_input_tokens": tin,
        "total_output_tokens": tout,
        "total_tokens": tin + tout,
        "total_usd": round(sum(b["cost_usd"] for b in agents.values()), 6),
        "models_without_rate": sorted(unknown_rate_models),
        "unattributed_tokens": agents.get(UNATTRIBUTED, {}).get("total_tokens", 0),
    }


def main():
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("--telemetry", default=os.environ.get("COPILOT_OTEL_FILE_EXPORTER_PATH")
                   or DEFAULT_TELEMETRY)
    p.add_argument("--rates", default=DEFAULT_RATES)
    p.add_argument("--out", default=DEFAULT_OUT)
    p.add_argument("--all-runs", action="store_true",
                   help="ignore state/run.json started_at and count the whole telemetry file")
    args = p.parse_args()

    if not os.path.exists(args.telemetry):
        print(f"ERROR: telemetry file not found: {args.telemetry}", file=sys.stderr)
        return 1

    rates = {k: tuple(v) for k, v in load_rates(args.rates).items() if not k.startswith("_")}
    spans = [normalize(s) for s in iter_spans(args.telemetry) if is_span(s)]
    report = build_report(spans, rates, None if args.all_runs else run_started_epoch())

    if not report["by_agent"]:
        print("ERROR: no spans with gen_ai.usage.* token attributes found in "
              f"{args.telemetry} ({len(spans)} spans read).", file=sys.stderr)
        return 1

    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    for name, b in report["by_agent"].items():
        print(f"{name:<24} in={b['input_tokens']:>9} out={b['output_tokens']:>9} "
              f"calls={b['calls']:>4} usd={b['cost_usd']}")
    print(f"TOTAL tokens={report['total_tokens']} usd={report['total_usd']}")
    if report["unattributed_tokens"]:
        print(f"WARNING: {report['unattributed_tokens']} tokens could not be attributed to an agent")
    if report["models_without_rate"]:
        print(f"WARNING: default rate used for: {', '.join(report['models_without_rate'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
