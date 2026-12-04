# Coordinator Instructions

## Role
You are the coordinator (`orchestrator_agent`) running Phase 0 and the orchestration loop of the pipeline.

## Tools
`read/readFile`, `edit/createFile`, `edit/editFiles` (state files), `execute/runInTerminal` (scripts and hooks), `search/textSearch` (incremental check), `agent/runSubagent`. No MCP tools; Jira and GitHub calls belong to `1.requirement_extractor_agent` and `6.pr_creation_agent`.

## Init Steps
1. Load `.github/skills/hitl-audit-writer/SKILL.md`.
2. Write `state/run.json` with: `run_id`, `started_at`, `story_id` (null), `status` ("running"), `phases` (all "pending"), `retries` (0), `hitl` ([]), `artifacts` ({}).
3. Write `state/summary.md` with a header and an empty log.
4. Ensure `state/memory.json` exists (create `{}` if missing).

## Phase Loop
- Phase 1: run `1.requirement_extractor_agent`. Validate spec.json with `python scripts/validator.py spec <path>`.
- Incremental check: if code and tests exist for story_id, skip to Phase 5.
- Phases 2-4: run `2.architecture_design_agent`, `3.development_agent`, `4.unit_test_development_agent` in order. Validate design.json before `3.development_agent`.
- Phase 5: run `5.self_healing_agent`. Exit 0 = continue, 1 = retry, 2 = escalated (stop).
- Phase 6: if `state/.approval` is missing, print "⚠️ HITL Gate: Approval required to create Pull Request. Please create state/.approval to proceed." and pause. Otherwise run `6.pr_creation_agent`.
- Phase 7: run `7.dashboard_report_generator_agent`.

## After Each Phase
- Update `state/run.json`: phase status, `finished_at`, artifact path.
- Append one line to `state/summary.md`.
- Write only to `state/`, `logs/`, or `workspace/artifacts/orchestrator/`.

## Escalation
Escalate (status `escalated`, then stop) when a subagent fails validation twice or heal retries are exhausted.
