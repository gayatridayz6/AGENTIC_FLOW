"""Self-healing test runner: one `npm test` (Jest) attempt per call, max 3 retries.

Exit codes: 0 = tests passed, 1 = failed (retry allowed), 2 = escalated (retries exhausted).
Writes workspace/artifacts/self-healing/coverage.json and attempts.json.
"""
import json
import os
import subprocess
import sys
from datetime import datetime, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
HEAL_DIR = os.path.join(ROOT, "workspace", "artifacts", "self-healing")
ATTEMPTS_FILE = os.path.join(HEAL_DIR, "attempts.json")
COVERAGE_FILE = os.path.join(HEAL_DIR, "coverage.json")
COVERAGE_SUMMARY = os.path.join(ROOT, "coverage", "coverage-summary.json")
JEST_RESULTS = os.path.join(HEAL_DIR, "jest_results.json")
MAX_RETRIES = 3
THRESHOLD = 70


def load_json(path: str):
    if not os.path.exists(path):
        return None
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def load_attempts() -> dict:
    return load_json(ATTEMPTS_FILE) or {"attempts": 0, "history": []}


def coverage_metrics() -> dict:
    summary = load_json(COVERAGE_SUMMARY)
    if not summary:
        return {"line_coverage_pct": 0.0, "function_coverage_pct": 0.0,
                "branch_coverage_pct": 0.0, "statement_coverage_pct": 0.0}
    t = summary["total"]
    return {
        "line_coverage_pct": t["lines"]["pct"],
        "function_coverage_pct": t["functions"]["pct"],
        "branch_coverage_pct": t["branches"]["pct"],
        "statement_coverage_pct": t["statements"]["pct"],
    }


def test_counts() -> dict:
    res = load_json(JEST_RESULTS)
    if not res:
        return {}
    return {
        "tests_total": res.get("numTotalTests"),
        "tests_passed": res.get("numPassedTests"),
        "tests_failed": res.get("numFailedTests"),
        "suites_total": res.get("numTotalTestSuites"),
    }


def main() -> int:
    os.makedirs(HEAL_DIR, exist_ok=True)
    state = load_attempts()
    if state["attempts"] >= MAX_RETRIES + 1:
        print("ESCALATED: retry budget exhausted")
        return 2

    state["attempts"] += 1
    attempt = state["attempts"]
    result = subprocess.run(
        ["npx", "jest", "--coverage", "--coverageReporters=json-summary",
         "--coverageReporters=text", "--json", f"--outputFile={JEST_RESULTS}"],
        cwd=ROOT, capture_output=True, text=True, shell=True,
    )
    passed = result.returncode == 0
    stderr_tail = "\n".join((result.stderr or result.stdout).splitlines()[-60:])

    state["history"].append({
        "attempt": attempt,
        "ts": datetime.now(timezone.utc).isoformat(),
        "passed": passed,
        "stderr_tail": None if passed else stderr_tail,
    })
    with open(ATTEMPTS_FILE, "w", encoding="utf-8") as f:
        json.dump(state, f, indent=2)

    if passed:
        status = "passed"
    elif attempt > MAX_RETRIES:
        status = "escalated"
    else:
        status = "failed"
        with open(os.path.join(HEAL_DIR, f"stderr_attempt_{attempt}.log"), "w", encoding="utf-8") as f:
            f.write(stderr_tail)

    metrics = coverage_metrics()
    coverage = {
        "status": status,
        "attempts": attempt,
        "max_retries": MAX_RETRIES,
        **metrics,
        **test_counts(),
        "threshold": THRESHOLD,
        "threshold_met": all(v >= THRESHOLD for v in metrics.values()),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    with open(COVERAGE_FILE, "w", encoding="utf-8") as f:
        json.dump(coverage, f, indent=2)

    print(f"{status.upper()} (attempt {attempt}/{MAX_RETRIES + 1})")
    if status == "passed":
        return 0
    return 2 if status == "escalated" else 1


if __name__ == "__main__":
    sys.exit(main())
