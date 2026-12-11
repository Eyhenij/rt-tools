#!/usr/bin/env bash
# The scenarios of the kit approval check: which kit files need approvals, how the record is read,
# what the window of the owner shows. The real sessions are not asked: the check reads no record of a
# conversation, and the guard asks the owner by a window instead. The history of the archive is
# read in a one-off repository.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the kit approval check"

CHECK="$TOOLS/check-kit-approval.mjs"
GUARD="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)/.claude/hooks/kit-approval-guard.sh"

run() {
    node --input-type=module -e "
import * as m from '$CHECK';
$1" 2>&1
}

report "a component template needs approvals" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/x/x.component.html'))")" true
report "a kit style needs approvals" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/x/x.scss'))")" true
report "a spec goes without them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/x/x.spec.ts'))")" false
report "a snapshot reference goes without them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/__snapshots__/a.png'))")" false
report "a showcase page goes without them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/x/Overview.mdx'))")" false
report "pure logic goes without them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/x/x.logic.ts'))")" false
report "the core of the tables goes without them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/table-core/rt-table-sort.core.ts'))")" false
report "a barrel goes without them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/table-core/index.ts'))")" false
report "the key registry goes without them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/platform/storage-keys.enum.ts'))")" false
report "a storage service goes without them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/data-table/rt-data-table-config.service.ts'))")" false
report "a service outside the storage list still needs them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/platform/theme.service.ts'))")" true
report "a component class still needs them" \
    "$(run "console.log(m.isVisibleKitFile('projects/ui-kit-v2/src/lib/components/x/x.component.ts'))")" true
report "a file outside the kits goes without them" \
    "$(run "console.log(m.isVisibleKitFile('apps/message-bus-admin/src/app/a.html'))")" false

RECORD='- **Макет:** «Да, макет одобряю» — https://www.figma.com/design/abc/Kit?node-id=1-2
- **Совпадение:** 12 из 12 чисел
- **Витрина:** «витрину одобряю»'

report "the record gives both quotes and the link" \
    "$(run "const r = m.parseApprovals(\`$RECORD\`); console.log([r.mockup, r.figma, r.showcase].join('|'))")" \
    'Да, макет одобряю|https://www.figma.com/design/abc/Kit?node-id=1-2|витрину одобряю'

report "a record with both quotes passes the check" \
    "$(run "console.log(m.faultsOf('b', { path: 'r', text: \`$RECORD\` }).length)")" 0
report "the check reads no record of a conversation" \
    "$(run "console.log(typeof m.ownerSaid)")" undefined
WINDOW_JS='console.log(m.quotesLine({ path: "r", text: process.env.RECORD }))'
export RECORD
report "the window line carries both quotes and the link" \
    "$(run "$WINDOW_JS")" \
    'Макет: «Да, макет одобряю» — https://www.figma.com/design/abc/Kit?node-id=1-2 · Витрина: «витрину одобряю» (r)'
report "a mockup line without a Figma link is refused" \
    "$(run "console.log(m.faultsOf('b', { path: 'r', text: '- **Макет:** «да»\n- **Совпадение:** 3 из 3 чисел\n- **Витрина:** «да»' }).length)")" 1
report "a match below 100% is refused" \
    "$(run "console.log(m.faultsOf('b', { path: 'r', text: \`$RECORD\`.replace('12 из 12', '11 из 12') }).length)")" 1
report "a record without the match line is refused" \
    "$(run "console.log(m.faultsOf('b', { path: 'r', text: \`$RECORD\`.replace(/^- \*\*Совпадение.*$/m, '') }).length)")" 1

# The guard on `gh pr create`: a check that passes with quotes opens the window, a check that passes
# with nothing to confirm lets the call through, a failing check refuses. The check is a double that
# answers by the variables of the case.
GUARD_TREE="$(mktemp -d)"
mkdir -p "$GUARD_TREE/tools"
cat >"$GUARD_TREE/tools/check-kit-approval.mjs" <<'STUB'
if (process.argv.includes('--quotes')) {
    if (process.env.STUB_QUOTES) console.log(process.env.STUB_QUOTES);
    process.exit(0);
}
if (process.env.STUB_FAIL) {
    console.error('no approval record');
    process.exit(1);
}
process.exit(0);
STUB
guard_decision() {
    local out
    out="$(printf '{"tool_name":"Bash","tool_input":{"command":"gh pr create --title x"}}' \
        | CLAUDE_PROJECT_DIR="$GUARD_TREE" bash "$GUARD" 2>/dev/null)"
    if [ -z "$out" ]; then echo PASS; else printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision'; fi
}
report "a record in place opens the owner's window" "$(STUB_QUOTES='Макет: «да» · Витрина: «да»' guard_decision)" ask
report "no visible kit edit lets the PR through" "$(guard_decision)" PASS
report "a missing record is refused" "$(STUB_FAIL=1 guard_decision)" deny
rm -rf "$GUARD_TREE"

INVISIBLE='- **Без вида:** «Да, макет одобряю»'
report "a no-look line passes without the mockup, the match and the showcase" \
    "$(run "console.log(m.faultsOf('b', { path: 'r', text: \`$INVISIBLE\` }).length)")" 0
report "a no-look line goes to the owner's window instead of the two quotes" \
    "$(RECORD="$INVISIBLE" run "$WINDOW_JS")" 'Без вида: «Да, макет одобряю» (r)'

MATCH="$TOOLS/kit-match.mjs"
match() {
    local body="$1"
    shift
    node --input-type=module -e "
import * as k from '$MATCH';
$body" "$@" 2>&1
}

report "a hex colour and its rgb spelling are one value" \
    "$(match "console.log(k.normalize('#1A73E8') === k.normalize('rgb(26, 115, 232)'))")" true
report "a length with and without px is one value" \
    "$(match "console.log(k.normalize('16px') === k.normalize(16))")" true
report "every key of the mockup equal — 100%" \
    "$(match "const r = k.compareNumbers(JSON.parse(process.argv[1]), JSON.parse(process.argv[2])); console.log(r.matched + '/' + r.total)" \
        '{"a.gap":"8px","a.color":"#000000"}' '{"a.gap":"8px","a.color":"rgb(0, 0, 0)"}')" 2/2
report "a key the showcase did not measure is a miss" \
    "$(match "const r = k.compareNumbers(JSON.parse(process.argv[1]), JSON.parse(process.argv[2])); console.log(r.matched + '/' + r.total)" \
        '{"a.gap":"8px","b.gap":"4px"}' '{"a.gap":"8px"}')" 1/2
report "a frame laid over itself diverges by nothing" \
    "$(match "const p = new k.PNG(JSON.parse(process.argv[1])); p.data.fill(200); const f = k.PNG.sync.write(p); console.log(k.overlay(f, f).diverged)" \
        '{"width":4,"height":4}')" 0
report "frames of different sizes are refused" \
    "$(match "const a = k.PNG.sync.write(new k.PNG(JSON.parse(process.argv[1]))); const b = k.PNG.sync.write(new k.PNG(JSON.parse(process.argv[2]))); console.log(Boolean(k.overlay(a, b).error))" \
        '{"width":4,"height":4}' '{"width":5,"height":4}')" true
report "no record at all is refused" \
    "$(run "console.log(m.faultsOf('b', null).length)")" 1

# A branch without its own record — an epic branch: a merged task answers for its files, main
# brought in answers for nothing, a commit made in the branch itself still needs the branch record.
KIT='projects/ui-kit-v2/src/lib/components/x/x.component.html'
OTHER='projects/ui-kit-v2/src/lib/components/y/y.component.html'
report "an epic branch whose kit edit came by a task merge is judged by that task" \
    "$(run "const r = m.answerersOf([
  { sha: 'a', subject: \"Merge remote-tracking branch 'origin/main' into RT-1-epic\", merge: true, files: ['$OTHER'] },
  { sha: 'b', subject: '[RT-2] Блоки ответа (#9)', merge: true, files: ['$KIT'] },
], ['$KIT']); console.log(r.own.length + '|' + r.tasks.map((t) => t.task).join(','))")" '0|RT-2'
report "a file the branch and a merged task both edited is judged by both records" \
    "$(run "const r = m.answerersOf([
  { sha: 'c', subject: 'fix: правка прямо в эпике', merge: false, files: ['$KIT'] },
  { sha: 'b', subject: '[RT-2] Блоки ответа (#9)', merge: true, files: ['$KIT'] },
], ['$KIT']); console.log(r.own.join(',') + '|' + r.tasks.length)")" "$KIT|1"
report "a kit file only main's merge touched is a conflict the branch resolved" \
    "$(run "const r = m.answerersOf([
  { sha: 'a', subject: \"Merge remote-tracking branch 'origin/main' into RT-1-epic\", merge: true, files: ['$KIT'] },
], ['$KIT']); console.log(r.own.length + '|' + r.tasks.length)")" '1|0'
report "a file main's merge and a merged task touched is the task's alone" \
    "$(run "const r = m.answerersOf([
  { sha: 'a', subject: \"Merge remote-tracking branch 'origin/main' into RT-1-epic\", merge: true, files: ['$KIT'] },
  { sha: 'b', subject: '[RT-2] Блоки ответа (#9)', merge: true, files: ['$KIT'] },
], ['$KIT']); console.log(r.own.length + '|' + r.tasks.length)")" '0|1'
report "a merge that names no task leaves its files to the branch" \
    "$(run "const r = m.answerersOf([
  { sha: 'd', subject: \"Merge branch 'RT-2-blocks' into RT-1-epic\", merge: true, files: ['$KIT'] },
], ['$KIT']); console.log(r.own.join(',') + '|' + r.tasks.length)")" "$KIT|0"

# A branch with a record of its own answers by it only for the kit files its own commits brought; a
# merged task answers by its own record, whatever the branch record says.
# The code goes through a variable: bash 3.2 expands braces with commas inside "$(… "…")".
MERGED="const merged = [{ sha: 'b00000000', subject: '[RT-2] Блоки ответа (#9)', merge: true, files: ['$KIT'] }];"
OWN_EDIT="const ownEdit = [{ sha: 'c', subject: 'fix: правка', merge: false, files: ['$KIT'] }];"
JUDGE_TASK_ONLY="$MERGED
const own = { path: 'own.md', text: '- **Без вида:** «x»' };
const f = m.judgeBranch({ name: 'RT-1-epic', own, visible: ['$KIT'], recordOfTask: () => null, commits: merged });
console.log(f.length + '|' + f[0].startsWith('b00000000'));"
JUDGE_NO_LINE="$MERGED
const own = { path: 'own.md', text: '' };
const task = { path: 'docs/archive/RT-2-x.md', text: '- **Без вида:** «да»' };
const f = m.judgeBranch({ name: 'RT-1-epic', own, visible: ['$KIT'], recordOfTask: () => task, commits: merged });
console.log(f.length);"
JUDGE_OWN_EDIT="$OWN_EDIT
const f = m.judgeBranch({ name: 'RT-1-x', own: null, visible: ['$KIT'], recordOfTask: () => null, commits: ownEdit });
console.log(f.length + '|' + f[0].startsWith('RT-1-x'));"
report "own record answers only for its own kit edits" "$(run "$JUDGE_TASK_ONLY")" '1|true'
report "a branch with a record and no kit edit of its own needs no line in it" "$(run "$JUDGE_NO_LINE")" '0'
report "a branch's own kit edit is judged by its own record" "$(run "$JUDGE_OWN_EDIT")" '1|true'

# Kit edits that reach a branch by other roads than a merged PR: the epic branch merged into a task,
# an epic merged into main, a commit of an earlier branch of a chain.
EPIC_IN_TASK="const commits = [{ sha: 'e', subject: \"Merge branch 'RT-1-epic' into RT-9-x\", merge: true, files: ['$KIT'],
  children: [{ sha: 'b', subject: '[RT-2] Блоки ответа (#9)', merge: true, files: ['$KIT'] }] }];
const task = { path: 'docs/archive/RT-2-x.md', text: '- **Без вида:** «да»' };
const f = m.judgeBranch({ name: 'RT-9-x', own: null, visible: ['$KIT'], recordOfTask: (t) => (t === 'RT-2' ? task : null), commits });
console.log(f.length);"
EPIC_IN_MAIN="const commits = [{ sha: 'p', subject: '[RT-1] Эпик (#10)', merge: true, files: ['$KIT'],
  children: [{ sha: 'b', subject: '[RT-2] Блоки ответа (#9)', merge: true, files: ['$KIT'] }] }];
const r = m.answerersOf(commits, ['$KIT'], { recordOfTask: (t) => (t === 'RT-2' ? { path: 'x', text: '' } : null) });
console.log(r.own.length + '|' + r.tasks.map((t) => t.task).join(','));"
CHAIN="const commits = [{ sha: 'k', subject: 'fix(rt:ui-kit-v2): правка (RT-8)', merge: false, files: ['$KIT'] },
  { sha: 'l', subject: 'docs: план (RT-9)', merge: false, files: [] }];
const r = m.answerersOf(commits, ['$KIT'], { ownTask: 'RT-9' });
console.log(r.own.length + '|' + r.tasks.map((t) => t.task).join(','));"
OWN_TASK="const commits = [{ sha: 'k', subject: 'fix(rt:ui-kit-v2): правка (RT-9)', merge: false, files: ['$KIT'] }];
const r = m.answerersOf(commits, ['$KIT'], { ownTask: 'RT-9' });
console.log(r.own.length + '|' + r.tasks.length);"
QUOTES="$MERGED
const own = { path: 'own.md', text: '- **Без вида:** «чужое»' };
const task = { path: 'docs/archive/RT-2-x.md', text: '- **Без вида:** «да»' };
const q = m.quotedRecords({ name: 'RT-1-epic', own, visible: ['$KIT'], recordOfTask: () => task, commits: merged });
console.log(q.length);"
QUOTES_OWN="$OWN_EDIT
const own = { path: 'own.md', text: '- **Без вида:** «да»' };
const q = m.quotedRecords({ name: 'RT-1-x', own, visible: ['$KIT'], recordOfTask: () => null, commits: ownEdit });
console.log(q.map((r) => r.path).join(','));"
FORGED="const commits = [{ sha: 'k', subject: 'fix(rt:ui-kit-v2): кнопка крупнее (RT-2)', merge: false, files: ['$KIT'] }];
const task = { path: 'docs/archive/RT-2-x.md', text: '- **Без вида:** «да»' };
const f = m.judgeBranch({ name: 'RT-9-x', own: null, visible: ['$KIT'], recordOfTask: () => task, inBranchOf: () => false, commits });
console.log(f.length);"
EMPTY_RECORD="const commits = [{ sha: 'p', subject: '[RT-1] Эпик (#10)', merge: true, files: ['$KIT'],
  children: () => [{ sha: 'b', subject: '[RT-2] Блоки ответа (#9)', merge: true, files: ['$KIT'] }] }];
const records = { 'RT-1': { path: 'docs/archive/RT-1-epic.md', text: 'итог эпика' }, 'RT-2': { path: 'x', text: '- **Без вида:** «да»' } };
const f = m.judgeBranch({ name: 'main', own: null, visible: ['$KIT'], recordOfTask: (t) => records[t] ?? null, commits });
console.log(f.length);"
report "the epic branch merged into a task is taken apart by its merges" "$(run "$EPIC_IN_TASK")" '0'
report "an epic merged into main is judged by its tasks" "$(run "$EPIC_IN_MAIN")" '0|RT-2'
report "a commit of an earlier branch of the chain answers by its task" "$(run "$CHAIN")" '0|RT-8'
report "a commit of the branch's own task is its own edit" "$(run "$OWN_TASK")" '1|0'
report "a branch with no kit edit of its own opens no window" "$(run "$QUOTES")" '0'
report "the window shows the branch record for its own kit edit" "$(run "$QUOTES_OWN")" 'own.md'
report "a branch's own commit naming another task stays its own" "$(run "$FORGED")" '1'
report "a merge whose record has no approval lines is taken apart" "$(run "$EMPTY_RECORD")" '0'
report "a task is read from a merged PR and from a closing number" \
    "$(run "console.log([m.taskOf('[RT-2] x (#9)'), m.taskOf('fix: y (RT-3)'), m.taskOf('Merge branch main')].join(','))")" 'RT-2,RT-3,'
report "a revert and a number in passing name no task" \
    "$(run "console.log([m.taskOf('Revert \"[RT-2] x (#9)\"'), m.taskOf('fix: поправлен [RT-2] отступ')].join(','))")" ','

# The archive keeps a record a week, and a release may come later: the record is read from the history.
# Neither the settings of the machine nor the variables of a git hook leak into the one-off repository.
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE
# An empty name would send the commands below into the working copy: without the directory the suite ends.
HISTORY_TREE="$(mktemp -d)" && [ -n "$HISTORY_TREE" ] || exit 1
trap 'rm -rf "$HISTORY_TREE"' EXIT
in_history() { (cd "$HISTORY_TREE" && run "console.log(m.taskRecordOf('$1')?.text.trim() ?? null)"); }
hgit() { git -C "$HISTORY_TREE" -c user.name=t -c user.email=t@t -c commit.gpgsign=false "$@" >/dev/null 2>&1; }
write_record() { mkdir -p "$HISTORY_TREE/docs/archive" && printf '%s\n' "$2" >"$HISTORY_TREE/docs/archive/$1"; }
# The record is written, completed and pruned: the words it ended with are the ones to be read.
record_lived() {
    write_record "$1" 'the first words' && hgit add -A && hgit commit -qm 'a record of the work'
    write_record "$1" "$2" && hgit commit -qam 'the record is completed'
    hgit rm -q "docs/archive/$1" && hgit commit -qm 'the expired records are gone'
}
hgit init -q -b main
record_lived RT-2-blocks.md 'the words of the work'
record_lived RT-30-next.md 'the words of a task with a longer number'
hgit checkout -q -b epic && record_lived RT-4-fields.md 'the words inside the epic'
hgit checkout -q main && hgit commit -q --allow-empty -m 'the next work' && hgit merge -q --no-ff -m 'the epic' epic
hgit update-ref refs/remotes/origin/main main
hgit checkout -q -b other && record_lived RT-5-other.md 'the words of another branch'
# The branch under the check shares no commit with main: what it reads of main, it reads by origin/main.
hgit checkout -q --orphan task && record_lived RT-6-own.md 'the words of the branch itself'
report "a record the archive no longer holds is read from the history" "$(in_history RT-2)" 'the words of the work'
report "a record that came and went inside a merged epic is read too" "$(in_history RT-4)" 'the words inside the epic'
report "a record the branch itself pruned is read too" "$(in_history RT-6)" 'the words of the branch itself'
report "a task that never had a record has none" "$(in_history RT-3)" null
report "a record of a branch not merged is nobody's approval" "$(in_history RT-5)" null
write_record RT-2-blocks.md 'the words on the disk'
report "a record on the disk goes before the history" "$(in_history RT-2)" 'the words on the disk'

suite_result
