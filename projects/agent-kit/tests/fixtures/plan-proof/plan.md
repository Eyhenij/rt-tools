# Plan: a fixture of the plan gate

A plan the canonical reading and the canonical run are measured on. Its checks are fast and write nothing.

## Decision

| Row | Value |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault` (calls unchanged) — the gate; `projects/agent-kit/assets/checks/plan-fixture-absent.mjs:absent` — a new file |
| Input | no input: a fixture |

## Stages

### 1. The fixture

- **Steps:**
    1. The gate is a function
       Check: `node -e "import('./projects/agent-kit/assets/checks/plan-proof.mjs').then((m) => console.log(typeof m.planProofFault))"` → `function`
    2. A file that is not written yet
       Check: `test -f projects/agent-kit/assets/checks/plan-fixture-absent.mjs` → exit 0
