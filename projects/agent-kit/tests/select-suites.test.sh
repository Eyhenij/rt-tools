#!/usr/bin/env bash
# Scenarios of choosing the scenario files a package change reaches. The selection is asked about
# the live package: the hooks and the scenario files themselves are what it reads.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the push set: scenario files a package change reaches"

pick() { printf '%s\n' "$@" | bash "$(dirname "${BASH_SOURCE[0]}")/select-suites.sh"; }
has() { printf '%s\n' "$1" | grep -qx -- "$2" && printf yes || printf no; }
count() { printf '%s\n' "$1" | grep -c .; }

total="$(ls "$(dirname "${BASH_SOURCE[0]}")"/*.test.sh | grep -c .)"

one_hook="$(pick projects/agent-kit/assets/hooks/push-set.sh)"
report "SC-AK-1352 — a hook change runs its own scenario file" "$(has "$one_hook" pre-push.test.sh)" yes
report "SC-AK-1352 — a hook change runs the file of a hook that sources it" "$(has "$one_hook" git-guard-push-tests.test.sh)" yes
report "SC-AK-1605 — a hook change runs the kind of the hooks, the run on saved data among it" "$(has "$one_hook" hooks-kind.test.sh)" yes
report "SC-AK-1352 — a hook change skips a file that never reaches it" "$(has "$one_hook" sql-guard.test.sh)" no
report "SC-AK-1352 — a hook change runs fewer files than all" "$([ "$(count "$one_hook")" -lt "$total" ] && echo yes)" yes

with_defaults="$(pick projects/agent-kit/assets/defaults/push.sh)"
report "SC-AK-1352 — a defaults change runs the scenarios of the defaults" "$(has "$with_defaults" defaults.test.sh)" yes
report "SC-AK-1352 — a defaults change runs a file of a hook that loads them" "$(has "$with_defaults" pre-push.test.sh)" yes

report "SC-AK-1352 — a changed scenario file runs itself" "$(has "$(pick projects/agent-kit/tests/push-over-budget.test.sh)" push-over-budget.test.sh)" yes

# The harness, the runner, the selection or a source of the package: every file runs, the answer is empty.
report "SC-AK-1352 — a change of the harness runs every file" "[$(pick projects/agent-kit/tests/lib.sh)]" '[]'
report "SC-AK-1352 — a change of the runner runs every file" "[$(pick projects/agent-kit/tests/run.sh)]" '[]'
report "SC-AK-1352 — a change of the selection runs every file" "[$(pick projects/agent-kit/tests/select-suites.sh)]" '[]'
report "SC-AK-1352 — a change of a source runs every file" "[$(pick projects/agent-kit/src/lib/snapshot.ts)]" '[]'
flow="$(pick projects/agent-kit/assets/task-flow/measure/footprint.mjs)"
report "SC-AK-1352 — a measurer of the task flow runs the files that run the flow" \
    "$(has "$flow" flow-design.test.sh)$(has "$flow" plan-drift.test.sh)$([ "$(count "$flow")" -lt "$total" ] && echo yes)" yesyesyes
report "SC-AK-1352 — a change outside the package runs every file" "[$(pick docs/x.md)]" '[]'

# A file of the assets: the scenarios that name it, or a hook or a check naming it; nobody — `none`.
# The names are put together here, so that this file names neither of them and is not picked itself.
unnamed="projects/agent-kit/assets/checks/nobody-$$-names.mjs"
rules_dir="assets/""rules"
report "SC-AK-1352 — a check nobody names next to a hook runs the hook's files" \
    "$(has "$(pick projects/agent-kit/assets/hooks/push-set.sh "$unnamed")" pre-push.test.sh)" yes
report "SC-AK-1352 — a file of the assets nobody names runs none" "$(pick "$unnamed")" none
shared="$(pick projects/agent-kit/assets/checks/rt-kit-checks.config.mjs)"
report "SC-AK-1352 — a shared check runs the files of the checks naming it" "$([ "$(count "$shared")" -ge 32 ] && [ "$(count "$shared")" -lt "$total" ] && echo yes)" yes
report "SC-AK-1352 — a rule text runs the files that read the rules" \
    "$(count "$(pick "projects/agent-kit/$rules_dir/test""ing.md")")" "$(grep -lF "$rules_dir" "$(dirname "${BASH_SOURCE[0]}")"/*.test.sh | grep -c .)"
report "SC-AK-1352 — a shared file of the scenarios runs the files that source it" \
    "$(has "$(pick projects/agent-kit/tests/plan-proof-lib.sh)" plan-proof.test.sh)" yes

suite_result "select-suites"
