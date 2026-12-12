#!/usr/bin/env bash
# The scenarios of the gate map branches of the task loop: which edits and which commands demand
# the rule `task-delivery-loop`, and which stay as they were.
#
# The map of this tree, `.claude/rt-kit/gate-map.sh`, is sourced over the package default the way
# the gate sources it. The paths are given as the gate gives them: from a copy's root, with the
# prefix of a working copy already stripped.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the gate map: the task loop"

ROOT="$(cd "$TOOLS/.." && pwd)"
# shellcheck disable=SC1091
. "$ROOT/.claude/rt-kit/defaults/gate-map.sh"
# shellcheck disable=SC1091
. "$ROOT/.claude/rt-kit/gate-map.sh"

# The rules the map prints, joined by a space.
rules() {
    skill_for "$1" "$2" "" 2>/dev/null | tr '\n' ' ' | sed 's/ $//'
}

# Whether the loop is among them: «loop» or «none».
loop() {
    case " $(rules "$1" "$2") " in
        *' task-delivery-loop '*) echo loop ;;
        *) echo none ;;
    esac
}

P=/x/rt-tools
G=git
H=gh

report "a task folder edit demands the loop first, then task-flow and task-flow-plan" "$(rules edit "$P/docs/tasks/RT-1-x/plan.md")" "task-delivery-loop task-flow task-flow-plan"
report "an epic plan edit demands the loop" "$(loop edit "$P/docs/plans/x.md")" loop
report "a spec edit stays with its rule" "$(rules edit "$P/docs/specs/core/spec.md")" "spec-driven"
report "a component edit stays with its rule" "$(rules edit "$P/projects/ui-kit-v2/src/x.component.ts")" "component-structure"
report "a file with no rule stays silent" "$(rules edit "$P/README.txt")" ""
report "a suite of the package demands its source rule and testing" "$(rules edit "$P/projects/agent-kit/tests/run.sh")" "agent-kit-source testing"
report "a hook of the package stays with its source rule" "$(rules edit "$P/projects/agent-kit/assets/hooks/x.sh")" "agent-kit-source"

report "task:new demands the loop" "$(loop bash "npm run task:new -- --outside-epic x --title y")" loop
report "task:archive demands the rule of the archive record" "$(rules bash "npm run -s task:archive -- body.md --title 'x'" | grep -c archive-record)" 1
report "a direct call of the record command demands it too (task:archive)" "$(rules bash "node tools/archive-record.mjs body.md --title x" | grep -c archive-record)" 1
report "task:archive closed by a parenthesis demands it too (task:archive)" "$(rules bash "(npm run task:archive)" | grep -c archive-record)" 1
report "a word archive in another command stays silent (task:archive)" "$(rules bash "git log --grep archive" | grep -c archive-record)" 0
report "task:new with a flag of npm demands the loop" "$(loop bash "npm run -s task:new -- --epic-of 5 --title y")" loop
report "checkout -b demands the loop" "$(loop bash "$G checkout -b RT-1-x origin/main")" loop
report "checkout -q -b demands the loop" "$(loop bash "$G checkout -q -b RT-1-x origin/main")" loop
report "switch -c demands the loop" "$(loop bash "$G switch -c RT-1-x")" loop
report "git -C <dir> checkout -b demands the loop" "$(loop bash "$G -C /x checkout -b RT-1-x")" loop
report "worktree add -b demands the loop" "$(loop bash "$G worktree add -b RT-1-x ../x origin/main")" loop
report "push demands the loop" "$(loop bash "$G push -u origin RT-1-x")" loop
report "git -C <dir> push demands the loop" "$(loop bash "$G -C /x push")" loop
report "pr create by the full path demands the loop" "$(loop bash "/opt/homebrew/bin/$H pr create --base main")" loop
report "pr create after a token prefix by the full path demands task-delivery-loop-ship" "$(rules bash "GH_TOKEN=\"\$(cat f)\" /opt/homebrew/bin/$H pr create --base main" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "pr create through a variable demands task-delivery-loop-ship" "$(rules bash "\$GH pr create --base main" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "pr create after command demands task-delivery-loop-ship" "$(rules bash "command $H pr create --base main" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "pr new demands task-delivery-loop-ship" "$(rules bash "$H pr new --base main" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "pr list demands no task-delivery-loop-ship" "$(rules bash "$H pr list --head x" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "push demands no task-delivery-loop-ship" "$(rules bash "$G push -u origin RT-1-x" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "task:new demands no task-delivery-loop-ship" "$(rules bash "npm run task:new -- --title y" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "pr create after a token prefix demands the loop" "$(loop bash "GH_TOKEN=\"\$(cat f)\" $H pr create --base main")" loop
report "pr create after command demands the loop" "$(loop bash "command $H pr create --base main")" loop
report "pr create through a variable demands the loop" "$(loop bash "GH=/opt/homebrew/bin/gh; \$GH pr create --base main")" loop

report "pr create through a quoted variable demands the loop" "$(loop bash "\"\$GH\" pr create --base main")" loop
report "pr create through a variable with a default demands the loop" "$(loop bash "\${GH:-gh} pr create --base main")" loop
report "pr new, the alias of create, demands the loop" "$(loop bash "$H pr new --base main")" loop
report "commit message naming the opening demands no task-delivery-loop-ship" "$(rules bash "echo \"docs: $H pr create in the body\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "commit message naming the opening demands no loop" "$(loop bash "$G commit -q -m 'docs: $H pr create in the body'")" none
report "opening in a subshell demands task-delivery-loop-ship" "$(rules bash "($H pr create --base main)" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after an assignment demands task-delivery-loop-ship" "$(rules bash "GH_TOKEN=x $H pr create --base main" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening inside bash -c demands task-delivery-loop-ship" "$(rules bash "bash -c \"$H pr create --fill\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening inside sh -c in single quotes demands task-delivery-loop-ship" "$(rules bash "sh -c '$H pr create'" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening inside eval demands task-delivery-loop-ship" "$(rules bash "eval \"$H pr create\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after then demands task-delivery-loop-ship" "$(rules bash "if true; then $H pr create; fi" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening as the condition of if demands task-delivery-loop-ship" "$(rules bash "if $H pr create; then :; fi" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening in a group demands task-delivery-loop-ship" "$(rules bash "cd d && { $H pr create; }" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after ! demands task-delivery-loop-ship" "$(rules bash "! $H pr create" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after env demands task-delivery-loop-ship" "$(rules bash "env X=1 $H pr create" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after time demands task-delivery-loop-ship" "$(rules bash "time $H pr create" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after nohup demands task-delivery-loop-ship" "$(rules bash "nohup $H pr create" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after sudo demands task-delivery-loop-ship" "$(rules bash "sudo $H pr create" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after xargs demands task-delivery-loop-ship" "$(rules bash "echo x | xargs $H pr create" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening in backticks demands task-delivery-loop-ship" "$(rules bash "x=\`$H pr create\`" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after && demands task-delivery-loop-ship" "$(rules bash "x && $H pr create" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening after a loop do demands task-delivery-loop-ship" "$(rules bash "for i in 1; do $H pr create; done" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "a message naming the opening after if demands no task-delivery-loop-ship" "$(rules bash "$G commit -q -m \"fix: retry if $H pr create\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "a message naming the opening after do demands no task-delivery-loop-ship" "$(rules bash "$G commit -q -m \"docs: tell it to do $H pr create\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "a message naming the opening after eval demands no task-delivery-loop-ship" "$(rules bash "$G commit -q -m \"docs: eval $H pr create\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "a message naming the opening after ! demands no task-delivery-loop-ship" "$(rules bash "$G commit -q -m \"fix! $H pr create\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "opening inside bash -lc demands task-delivery-loop-ship" "$(rules bash "bash -lc \"$H pr create\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "opening inside while do demands task-delivery-loop-ship" "$(rules bash "while false; do $H pr create; done" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "a message naming the opening after a word demands no task-delivery-loop-ship" "$(rules bash "$G commit -q -m \"docs: run $H pr create later\"" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 0
report "opening on the next line of a token prefix demands task-delivery-loop-ship" "$(rules bash "test -s f && GH_TOKEN=\"\$(cat f)\" \\
    /opt/homebrew/bin/$H pr create --base main" | tr ' ' '\n' | grep -cx task-delivery-loop-ship)" 1
report "the task command by its script demands the loop" "$(loop bash "node tools/task-new.mjs --outside-epic x --title y")" loop
report "task:new in quotes demands the loop" "$(loop bash "npm run \"task:new\" -- --title y")" loop
report "push after -c keys demands the loop" "$(loop bash "$G -c user.email=x push -u origin RT-1-x")" loop
report "push after --no-pager demands the loop" "$(loop bash "$G --no-pager push")" loop
report "switch -C demands the loop" "$(loop bash "$G switch -C RT-1-x")" loop
report "switch --create demands the loop" "$(loop bash "$G switch --create RT-1-x")" loop
report "checkout -b glued to the name demands the loop" "$(loop bash "$G checkout -bRT-1-x origin/main")" loop
report "worktree add with -b after the path demands the loop" "$(loop bash "$G worktree add ../x -b RT-1-x origin/main")" loop
report "branch <name> demands the loop" "$(loop bash "$G branch RT-1-x origin/main")" loop

report "status stays silent" "$(rules bash "$G status")" ""
report "branch --list does not demand the loop" "$(loop bash "$G branch --list 'RT-1-*'")" none
report "stash push does not demand the loop" "$(loop bash "$G stash push -m x")" none
report "checkout of a file does not demand the loop" "$(loop bash "$G checkout -- README.md")" none
report "a plain checkout of a branch does not demand the loop" "$(loop bash "$G checkout main")" none
report "pr view does not demand the loop" "$(loop bash "$H pr view 5")" none

# --- the layer of code design is lifted from the demonstration only ---------------------------
skip() { if skill_layer_skip "$1" "$2"; then echo lifted; else echo kept; fi; }
K="$P/projects/ui-kit-v2/src"
report "the layer is lifted from a story wrapper" "$(skip code-design "$K/lib/components/card/stories/component/test-rt-card.component.ts")" lifted
report "the layer is lifted from a showcase component" "$(skip code-design "$K/showcase/templates/bookings/list.component.ts")" lifted
report "the layer is lifted from a linter setting" "$(skip code-design "$P/eslint/boundaries/domains/admin.mjs")" lifted
report "the layer stays on a showcase store" "$(skip code-design "$K/showcase/templates/bookings/bookings.store.ts")" kept
report "the layer stays on a showcase helper" "$(skip code-design "$K/showcase/story-drag.ts")" kept
report "the layer stays on a helper next to a story wrapper" "$(skip code-design "$K/lib/components/tree/stories/component/tree-story-nodes.ts")" kept
report "the layer stays on a kit component" "$(skip code-design "$K/lib/components/card/card.component.ts")" kept
report "another layer is not lifted" "$(skip reuse-first "$P/eslint/boundaries/domains/admin.mjs")" kept

# --- the entry stand: the pattern of the stands before a command that changes it ----------------
ONLY=browser-verification-stand
C='docker compose -f deploy/auth/compose.yml'
report "the entry stand: serve:auth" "$(rules bash "pnpm run serve:auth")" "$ONLY"
# The one command of the affected checks raises the entry stand through the target of its suite.
report "the entry stand: the affected checks" "$(rules bash "pnpm run test:affected -- --base=origin/main")" "$ONLY"
report "the entry stand: serve:stand after a variable" "$(rules bash "E2E_API_PORT=3377 pnpm run serve:stand")" "$ONLY"
report "the entry stand: check:auth-stand after another call" "$(rules bash "cd /x && pnpm run check:auth-stand")" "$ONLY"
report "the entry stand: the entry suite by nx run" "$(rules bash "pnpm exec nx run auth-example-e2e:e2e")" "$ONLY"
report "the entry stand: the admin suite with files" "$(rules bash "pnpm exec nx run message-bus-admin-e2e:e2e -- x.spec.ts")" "$ONLY"
report "the entry stand: nx e2e" "$(rules bash "pnpm exec nx e2e auth-example-e2e")" "$ONLY"
report "the entry stand: affected -t e2e" "$(rules bash "pnpm exec nx affected -t e2e --base=origin/main")" "$ONLY"
report "the entry stand: e2e in a list of targets" "$(rules bash "pnpm exec nx affected -t lint,e2e")" "$ONLY"
report "the entry stand: the question to the stand by node" "$(rules bash "node apps/auth-example-e2e/stand/auth-stand-check.mjs")" "$ONLY"
report "the entry stand: the stand script" "$(rules bash "node apps/auth-example-e2e/stand/up.mjs")" "$ONLY"
report "the entry stand: the removal of a stale server" "$(rules bash "node apps/auth-example-e2e/stand/drop-stale.mjs")" "$ONLY"
report "the entry stand: playwright after a change of directory" "$(rules bash "cd apps/auth-example-e2e && npx playwright test")" "$ONLY"
report "the entry stand: playwright by its config" "$(rules bash "npx playwright test -c apps/auth-example-e2e/playwright.config.ts")" "$ONLY"
report "the entry stand: compose up" "$(rules bash "$C up -d --wait")" "$ONLY git-workflow"
report "the entry stand: compose run of the realm loader" "$(rules bash "$C run --rm keycloak-config")" "$ONLY git-workflow"
report "the entry stand: compose down by the project" "$(rules bash "docker compose -p rt-auth down")" "$ONLY git-workflow"
report "the entry stand: a restart of its container" "$(rules bash "docker restart rt-auth-keycloak-1")" "$ONLY git-workflow"
report "the entry stand: behind a time limit" "$(rules bash "timeout 600 pnpm exec nx run auth-example-e2e:e2e")" "$ONLY"
report "the entry stand: behind nohup" "$(rules bash "nohup pnpm run serve:auth")" "$ONLY"
report "the entry stand: playwright on the line below" "$(rules bash "cd apps/auth-example-e2e
npx playwright test")" "$ONLY"
report "the entry stand: a directory named to pnpm" "$(rules bash "pnpm -C /x run serve:auth")" "$ONLY"
report "the entry stand: a quoted nx target" "$(rules bash "pnpm exec nx run \"auth-example-e2e:e2e\"")" "$ONLY"
report "the entry stand: compose from its directory" "$(rules bash "cd deploy/auth && docker compose up -d")" "$ONLY git-workflow"
report "the entry stand: compose start" "$(rules bash "$C start keycloak")" "$ONLY git-workflow"
report "the entry stand: a start of its container" "$(rules bash "docker container start rt-auth-keycloak-1")" "$ONLY"
report "the entry stand: status stays silent" "$(rules bash "git status")" ""
report "the entry stand: checks without e2e stay silent" "$(rules bash "pnpm exec nx affected -t lint typecheck test --base=origin/main")" ""
report "the entry stand: reading the question stays silent" "$(rules bash "cat apps/auth-example-e2e/stand/auth-stand-check.mjs")" ""
report "the entry stand: compose ps is a read" "$(rules bash "$C ps")" "git-workflow"
report "the entry stand: compose logs is a read" "$(rules bash "$C logs keycloak")" "git-workflow"
report "the entry stand: the database stays silent" "$(rules bash "pnpm run serve:db")" ""
report "the entry stand: a diff stays silent" "$(rules bash "git diff -- apps/auth-example-e2e/stand/up.mjs")" ""
report "the entry stand: the lint of the suite stays silent" "$(rules bash "pnpm exec nx run auth-example-e2e:lint")" ""
report "the entry stand: a search stays silent" "$(rules bash "grep -rn \"serve:auth\" docs")" ""
report "the entry stand: a history search stays silent" "$(rules bash "git log --grep serve:stand")" ""
report "the entry stand: a commit message does not demand it" "$(rules bash "git commit -m \"docs: serve:auth is shared\"")" "git-workflow git-workflow-push"
report "the entry stand: an echo stays silent" "$(rules bash "echo \"pnpm run serve:auth\"")" ""
report "the entry stand: a variable before a wrapper" "$(rules bash "E2E_API_PORT=1 nohup pnpm exec nx run message-bus-admin-e2e:e2e")" "$ONLY"
report "the entry stand: a variable after a change of directory" "$(rules bash "cd apps/message-bus-admin-e2e && E2E_API_PORT=3377 npx playwright test")" "$ONLY"
report "the entry stand: the suite as its project writes it" "$(rules bash "cd apps/message-bus-admin-e2e && node ../../tools/shot/shot-browser.mjs npx playwright test")" "$ONLY"
report "the entry stand: a flag before the target" "$(rules bash "pnpm exec nx run --skip-nx-cache auth-example-e2e:e2e")" "$ONLY"
report "the entry stand: a binary by its path" "$(rules bash "./node_modules/.bin/nx run auth-example-e2e:e2e")" "$ONLY"
report "the entry stand: in a condition" "$(rules bash "if pnpm run check:auth-stand; then echo ok; fi")" "$ONLY"
report "the entry stand: the output redirected" "$(rules bash "pnpm run serve:auth>/tmp/log")" "$ONLY"
report "the entry stand: a continued line" "$(rules bash "pnpm exec nx run \\
auth-example-e2e:e2e")" "$ONLY"
report "the entry stand: the stand script from the suite" "$(rules bash "cd apps/auth-example-e2e && node stand/up.mjs")" "$ONLY"
report "the entry stand: compose by the long name of the project" "$(rules bash "docker compose --project-name rt-auth down")" "$ONLY git-workflow"
report "the entry stand: a command after a message" "$(rules bash "echo \"a b\"; pnpm run serve:auth")" "$ONLY"
report "the entry stand: a command after a here-document" "$(rules bash "cat > x <<'E'
text
E
pnpm run serve:auth")" "$ONLY"
report "the entry stand: a substitution in quotes" "$(rules bash "out=\"\$(pnpm run check:auth-stand 2>&1)\"; echo \"\$out\"")" "$ONLY"
report "the entry stand: apostrophes in the comments around" "$(rules bash "# the neighbour's stand
pnpm run serve:auth
# that's it")" "$ONLY"
report "the entry stand: an escaped quote before it" "$(rules bash "echo 5\\\" ; pnpm run serve:auth; echo \"ok\"")" "$ONLY"
report "the entry stand: a shift taken for a here-document" "$(rules bash "echo \$((1<<n))
pnpm run serve:auth")" "$ONLY"
report "the entry stand: a here-document fed to a shell" "$(rules bash "bash <<'E'
pnpm run serve:auth
E")" "$ONLY"
report "the entry stand: a node flag before the script" "$(rules bash "node --enable-source-maps apps/auth-example-e2e/stand/auth-stand-check.mjs")" "$ONLY"
report "the entry stand: a flag with its value before the script" "$(rules bash "node --import=./hook.mjs apps/auth-example-e2e/stand/up.mjs")" "$ONLY"
report "the entry stand: a variable with a space in its value" "$(rules bash "NOTE=\"a b\" pnpm run serve:auth")" "$ONLY"
report "the entry stand: a variable in single quotes" "$(rules bash "NOTE='a b' pnpm run serve:auth")" "$ONLY"
report "the entry stand: a quoted list of targets" "$(rules bash "pnpm exec nx affected -t \"e2e\"")" "$ONLY"
report "the entry stand: a command between the directory and playwright" "$(rules bash "cd apps/auth-example-e2e && rm -rf test-results && npx playwright test")" "$ONLY"
report "the entry stand: the directory left on failure" "$(rules bash "cd apps/auth-example-e2e || exit 1
npx playwright test")" "$ONLY"
report "the entry stand: pushd into the suite" "$(rules bash "pushd apps/auth-example-e2e && npx playwright test")" "$ONLY"
report "the entry stand: compose after a read of it" "$(rules bash "cd deploy/auth
docker compose ps
docker compose up -d")" "$ONLY git-workflow"
report "the entry stand: compose behind a variable" "$(rules bash "cd deploy/auth && KC_PORT=58080 docker compose up -d")" "$ONLY git-workflow"
report "the entry stand: compose from a quoted full path" "$(rules bash "cd \"\$(git rev-parse --show-toplevel)/deploy/auth\" && docker compose up -d")" "$ONLY git-workflow"
report "the entry stand: another directory of a like name" "$(rules bash "cd deploy/authx && docker compose up -d")" "git-workflow"
report "the entry stand: a read from the directory of the composition" "$(rules bash "cd deploy/auth && docker compose ps")" "git-workflow"
report "the entry stand: a read from the directory of the suite" "$(rules bash "cd apps/auth-example-e2e && git log --oneline -3")" ""
# The text of a call is not parsed as a shell would: a mention behind a separator costs one read.
report "the entry stand: a mention behind a separator in a message" "$(rules bash "git commit -m \"docs: note; pnpm run serve:auth is shared\"")" "$ONLY git-workflow git-workflow-push"
report "the entry stand: a command line of a here-document" "$(rules bash "cat > body.md <<'E'
pnpm run check:auth-stand
E")" "$ONLY"
report "the entry stand: another composition stays" "$(rules bash "git add deploy/auth/compose.yml && docker compose up -d db")" "git-workflow"
report "the entry stand: a production directory stays" "$(rules bash "cd deploy/auth/prod && docker compose up -d")" "git-workflow"
report "the entry stand: another playwright run stays silent" "$(rules bash "grep -rn auth-example-e2e apps; pnpm exec playwright test -c tools/probe.config.ts")" ""
report "the entry stand: an excluded target stays silent" "$(rules bash "pnpm exec nx affected -t lint test --exclude=e2e")" ""
report "the entry stand: a syntax check stays silent" "$(rules bash "node --check apps/auth-example-e2e/stand/auth-stand-check.mjs")" ""
report "the entry suite: a test takes the verifiability rules" "$(rules edit "$P/apps/auth-example-e2e/src/entry.spec.ts")" "testing browser-verification"
report "the entry suite: the stand takes the verifiability rules" "$(rules edit "$P/apps/auth-example-e2e/stand/up.mjs")" "testing browser-verification"
report "the entry suite: the question to the stand takes them too" "$(rules edit "$P/apps/auth-example-e2e/stand/auth-stand-check.mjs")" "testing browser-verification"
report "the entry suite: its browser settings take the verifiability rules" "$(rules edit "$P/apps/auth-example-e2e/playwright.config.ts")" "testing browser-verification"
report "the entry suite: its project settings take them too" "$(rules edit "$P/apps/auth-example-e2e/project.json")" "testing browser-verification"
report "the entry suite: its readme stays with the wording rule" "$(rules edit "$P/apps/auth-example-e2e/README.md")" "doc-style"
report "a kit spec stays with the component check rule" "$(rules edit "$P/projects/ui-kit-v2/src/x.component.spec.ts")" "ui-component-tests"
report "the table of assignments takes no layer rule" "$(rules edit "$P/.claude/rt-kit/assignments.md")" ""
report "the name of the copy takes no layer rule" "$(rules edit "$P/.claude/rt-kit/tree-name")" ""
report "its neighbour in the layer keeps its rule" "$(rules edit "$P/.claude/rt-kit/project.sh")" "agent-kit-extend"

# The rules the map prints for an edit with its written text.
rules_written() {
    skill_for edit "$1" "$2" 2>/dev/null | tr '\n' ' ' | sed 's/ $//'
}
ON_DISK="$(mktemp -d)"
mkdir -p "$ON_DISK/docs/tasks/RT-1-x"
printf '| Code (правится) | `projects/ui-kit-v2/src/lib/x.ts` |\n' > "$ON_DISK/docs/tasks/RT-1-x/plan.md"
report "a task plan naming a kit source brings the approvals rule" "$(rules_written "$P/docs/tasks/RT-1-x/plan.md" '| Code | `projects/ui-kit-v2/src/lib/x.ts` |')" "task-delivery-loop task-flow task-flow-plan kit-approval"
report "a task plan naming a kit source with no root brings it too" "$(rules_written "$P/docs/tasks/RT-1-x/plan.md" 'правится `ui-kit-v2/src/lib/x.scss`')" "task-delivery-loop task-flow task-flow-plan kit-approval"
report "an edit with no kit path of a plan naming one on disk brings it" "$(rules_written "$ON_DISK/docs/tasks/RT-1-x/plan.md" 'a step renamed')" "task-delivery-loop task-flow task-flow-plan kit-approval"
printf '| Showcase (правится) | `projects/ui-kit/stories/x.stories.ts` |\n' > "$ON_DISK/docs/tasks/RT-1-x/plan.md"
report "a task plan naming a story file brings the showcase rule" "$(rules_written "$P/docs/tasks/RT-1-x/plan.md" '| Showcase | `x/stories/x.stories.ts` |')" "task-delivery-loop task-flow task-flow-plan rt-tools-storybook"
report "an edit with no story path of a plan naming one on disk brings it" "$(rules_written "$ON_DISK/docs/tasks/RT-1-x/plan.md" 'a step renamed')" "task-delivery-loop task-flow task-flow-plan rt-tools-storybook"
report "the progress naming a story file takes no showcase rule" "$(rules_written "$P/docs/tasks/RT-1-x/progress.md" '`x/stories/x.stories.ts`')" "task-delivery-loop task-flow task-flow-plan"
report "the progress naming a kit source takes no approvals rule" "$(rules_written "$P/docs/tasks/RT-1-x/progress.md" '`projects/ui-kit-v2/src/lib/x.ts`')" "task-delivery-loop task-flow task-flow-plan"
report "an epic plan naming a kit source takes no approvals rule" "$(rules_written "$P/docs/plans/x.md" '`projects/ui-kit-v2/src/lib/x.ts`')" "$(rules_written "$P/docs/plans/x.md" 'x')"
rm -rf "$ON_DISK"

suite_result "gate-map-loop"
