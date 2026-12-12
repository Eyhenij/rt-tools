#!/usr/bin/env bash
# The yield of the review roles: the model is driven on short calls and commits made here, the command on
# a repository and journals made here. The real journals lie outside the tree and hold what people wrote,
# so a case reads only its own.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "role yield"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# The helpers of the model cases: a moment `MM-DDTHH:MM` of 2026, a commit of the log the command reads
# (`path@from,count`, `path@del` for a whole deletion), a call of a role, the table of the model.
cat > "$WORK/h.mjs" <<EOF
import { callsOf, commitsOf, findingsOf, yieldOf } from '$TOOLS/role-yield-model.mjs';
export { callsOf, commitsOf, findingsOf };
export const at = (when) => Date.parse(\`2026-\${when}:00Z\`);
let n = 0;
export function commit(when, subject, ...files) {
    const diff = files.map((file) => {
        const [path, hunk = '1,1'] = file.split('@');
        return \`diff --git a/\${path} b/\${path}\n\` + (hunk === 'del' ? 'deleted file mode 100644\n@@ -1,5 +0,0 @@' : \`@@ -\${hunk} +\${hunk} @@\`);
    });
    return [\`\0c\${(n += 1)}\t\${at(when) / 1000}\t\${subject}\`, ...diff].join('\n');
}
export function call(fields) {
    const answers = (fields.ids ?? []).map((id) => ({ id, model: 'claude-opus-5-5', usage: { input_tokens: 1e6 } }));
    return { role: 'qa-engineer', model: 'claude-opus-5-5', branch: 'RT-1-x', prompt: 'Round one of RT-1: review the diff.', reply: '', ...fields, answers, launchedAt: at(fields.launched), at: at(fields.at ?? fields.launched) };
}
export const BASE = [
    commit('12-05T09:00', 'docs: план RT-1', 'docs/tasks/RT-1-x/plan.md'),
    commit('12-05T10:00', 'feat: команда (RT-1)', 'tools/a.mjs@1,50'),
    commit('12-05T12:00', 'fix: правка после первого круга ревью (RT-1)', 'tools/a.mjs@10,1'),
];
export const table = (calls, log = BASE) => yieldOf({ calls, commits: commitsOf(log.join('\n')), copy: /^\/.*?\/tree(?:-\d+)?\// });
export const total = (rows, key, keep = () => true) => rows.filter(keep).reduce((sum, row) => sum + row[key], 0);
export const rounds = (rows) => rows.map((row) => \`\${row.role}:\${row.round}:\${row.calls}\`).sort().join(' ');
export const FOUND = '## Findings\n\n1. **tools/a.mjs:10 — high.** It breaks.';
EOF

# The cases of the model: a name, the value it gives and the value expected, one line each.
cat > "$WORK/cases.mjs" <<'EOF'
import { inspect } from 'node:util';
import * as h from './h.mjs';
const { at, commit, call, BASE, table, total, rounds, FOUND } = h;
const CASES = [
    ["two replies in one journal are two calls", () => h.callsOf([{ type: 'user', timestamp: '2026-12-05T11:00:00Z', message: { content: 'Round one' } }, { type: 'assistant', timestamp: '2026-12-05T11:01:00Z', gitBranch: 'RT-1-x', message: { id: 'a', usage: {}, stop_reason: 'end_turn', content: [{ type: 'text', text: 'one' }] } }, { type: 'user', timestamp: '2026-12-05T11:02:00Z', message: { content: 'Round two' } }, { type: 'assistant', timestamp: '2026-12-05T11:03:00Z', gitBranch: 'RT-1-y', message: { id: 'b', usage: {}, content: [{ type: 'tool_use', id: 't', name: 'SubagentHandback', input: { message: 'two' } }] } }], 'qa-engineer').map((c) => c.prompt + '/' + c.reply + '/' + c.branch).join(' '), "Round one/one/RT-1-x Round two/two/RT-1-y"],
    ["a notification before the prompt is no launch prompt", () => h.callsOf([{ type: 'user', timestamp: '2026-12-05T11:00:00Z', message: { content: '[SYSTEM NOTIFICATION: x]' } }, { type: 'user', timestamp: '2026-12-05T11:05:00Z', message: { content: 'Review round two of task RT-1' } }, { type: 'assistant', timestamp: '2026-12-05T11:06:00Z', message: { id: 'a', stop_reason: 'end_turn', content: [{ type: 'text', text: 'ok' }] } }], 'qa-engineer').map((c) => c.prompt + '@' + new Date(c.launchedAt).toISOString().slice(11, 16)), "[ 'Review round two of task RT-1@11:05' ]"],
    ["a round sent by SendMessage loses the coordinator prefix", () => h.callsOf([{ type: 'user', timestamp: '2026-12-05T11:00:00Z', message: { content: 'The coordinator sent a message while you were working: Второй круг ревью RT-1' } }, { type: 'assistant', timestamp: '2026-12-05T11:06:00Z', message: { id: 'a', stop_reason: 'end_turn', content: [{ type: 'text', text: 'ok' }] } }], 'goal-critic')[0].prompt, "Второй круг ревью RT-1"],
    ["a repeated message id is paid once", () => total(table([call({ launched: '12-05T11:00', ids: ['a', 'b'] }), call({ launched: '12-05T11:01', ids: ['a'] })]), 'money'), "8"],
    ["a call before the first code commit reads the plan", () => rounds(table([call({ launched: '12-05T09:30' }), call({ launched: '12-05T11:00' })])), "qa-engineer:1:1 qa-engineer:план:1"],
    ["a plan revision with places in code is a plan reading", () => rounds(table([call({ launched: '12-05T11:00', prompt: 'Plan v3 of RT-1 is committed. What changed: /tmp/plan-v2-v3.diff', reply: FOUND })])), "qa-engineer:план:1"],
    ["a round beside the set with plan-diff-read is a round", () => rounds(table([call({ launched: '12-05T11:00', prompt: 'Read the diff by plan-diff-read against plan v3 of RT-1.' })])), "qa-engineer:1:1"],
    ["a round prompt that names plan.md is a round", () => rounds(table([call({ launched: '12-05T11:00', prompt: 'Round two of RT-1: review the fixes; plan v2 in docs/tasks/RT-1-x/plan.md.' })])), "qa-engineer:1:1"],
    ["a plan revision about the rounds is a plan reading", () => rounds(table([call({ launched: '12-05T11:00', prompt: 'RT-1 plan v4 is committed: the one round rule.' })])), "qa-engineer:план:1"],
    ["a word background opens no round", () => rounds(table([call({ launched: '12-05T11:00', prompt: 'Plan v5 of RT-1 is committed, read it in the background.' })])), "qa-engineer:план:1"],
    ["the early form of a plan reading counts before 03.12 only", () => [table([call({ launched: '12-02T11:00', prompt: 'Review the plan of task RT-1 before its first stage.' })], [commit('12-01T09:00', 'feat: x (RT-1)', 'tools/a.mjs'), commit('12-04T09:00', 'fix: y после первого круга ревью (RT-1)', 'tools/a.mjs')]), table([call({ launched: '12-05T11:00', prompt: 'Review the plan of task RT-1 before its first stage.' })])].map(rounds).join(' '), "qa-engineer:план:1 qa-engineer:1:1"],
    ["Review round two of task is a round", () => rounds(table([call({ launched: '12-05T11:00', prompt: 'Review round two of task RT-1, plan v2 aside.' })])), "qa-engineer:1:1"],
    ["a PLAN-REVIEW reply is a plan reading", () => rounds(table([call({ launched: '12-05T11:00', reply: 'Cause: x — PLAN-REVIEW c0f3 ok' })])), "qa-engineer:план:1"],
    ["an agreement with a spec before the code is no bound", () => rounds(table([call({ launched: '12-05T09:45' })], [commit('12-05T09:30', 'docs: договорённость и план (RT-1)', 'docs/specs/x/proposed/a.md', 'docs/tasks/RT-1-x/plan.md'), ...BASE])), "qa-engineer:план:1"],
    ["an epic plan edited before the task plan is no bound", () => rounds(table([call({ launched: '12-05T08:45' })], [commit('12-05T08:30', 'docs: разбор RT-1', 'docs/plans/epic.md', 'docs/tasks/RT-1-x/grill.md'), commit('12-05T09:00', 'docs: план RT-1', 'docs/tasks/RT-1-x/plan.md'), commit('12-05T09:30', 'docs: эпик (RT-1)', 'docs/plans/epic.md'), commit('12-05T12:00', 'docs: текст после первого круга ревью (RT-1)', 'docs/plans/epic.md')])), "qa-engineer:план:1"],
    ["a text-only branch has rounds after its plan", () => rounds(table([call({ launched: '12-05T10:00' })], [commit('12-05T09:00', 'docs: план RT-1', 'docs/tasks/RT-1-x/plan.md'), commit('12-05T09:30', 'docs: эпик (RT-1)', 'docs/plans/epic.md'), commit('12-05T12:00', 'docs: текст после первого круга ревью (RT-1)', 'docs/plans/epic.md')])), "qa-engineer:1:1"],
    ["a plan commit with no key in its subject is the branch's by its folder", () => [...h.commitsOf(commit('12-05T09:00', 'план RT-1 v3 — круги', 'docs/tasks/RT-1-x/plan.md')).at(0).keys].join(), "RT-1"],
    ["a plan revised after round one keeps the rounds", () => rounds(table([call({ launched: '12-05T13:00' })], [...BASE, commit('12-05T12:30', 'docs: план RT-1 v2', 'docs/tasks/RT-1-x/plan.md'), commit('12-05T14:00', 'fix: z после второго круга ревью (RT-1)', 'tools/a.mjs@20,1')])), "qa-engineer:2:1"],
    ["two rounds seven minutes apart are two rounds", () => rounds(table([call({ launched: '12-05T11:55' }), call({ launched: '12-05T12:02' })], [...BASE, commit('12-05T12:07', 'fix: z после второго круга ревью (RT-1)', 'tools/a.mjs@20,1')])), "qa-engineer:1:1 qa-engineer:2:1"],
    ["a role asked again before the round commit stays in round one", () => rounds(table([call({ launched: '12-05T11:00' }), call({ launched: '12-05T11:30' })])), "qa-engineer:1:2"],
    ["a branch with no round commit is a row without rounds and findings", () => table([call({ launched: '12-05T11:00', reply: FOUND })], BASE.slice(0, 2)).map((row) => row.round + ':' + row.findings).join(), "без кругов:0"],
    ["a branch with no task key is a row of its own", () => table([call({ launched: '12-05T11:00', branch: 'main', ids: ['a'] })]).map((row) => row.round + ':' + row.money).join(), "без ключа:4"],
    ["a commit of the round after the call confirms the finding", () => total(table([call({ launched: '12-05T11:00', reply: FOUND })]), 'confirmed'), "1"],
    ["a place three lines away is near, four lines away is not", () => [13, 14].map((line) => total(table([call({ launched: '12-05T11:00', reply: '1. tools/a.mjs:' + line + ' — x' })]), 'confirmed')).join(), "1,0"],
    ["a place in the task folder never confirms", () => total(table([call({ launched: '12-05T11:00', reply: '1. docs/tasks/RT-1-x/plan.md:10 — x' })], [...BASE, commit('12-05T11:30', 'docs: план после первого круга ревью (RT-1)', 'docs/tasks/RT-1-x/plan.md@10,1')]), 'confirmed'), "0"],
    ["a stage commit in the window of the round does not confirm", () => total(table([call({ launched: '12-05T11:00', reply: '1. tools/b.mjs:5 — x' })], [...BASE, commit('12-05T11:30', 'feat: этап (RT-1)', 'tools/b.mjs@5,1')]), 'confirmed'), "0"],
    ["five commits of one round each confirm what came before them", () => rounds(table([call({ launched: '12-05T11:00', reply: '1. tools/b.mjs:5 — x' }), call({ launched: '12-05T11:40', reply: '1. tools/b.mjs:5 — x' })], [...BASE, ...[10, 20, 30, 50, 55].map((minute) => commit('12-05T11:' + minute, 'fix: часть ' + minute + ' после первого круга ревью (RT-1)', 'tools/b.mjs@5,1'))])) + ' ' + total(table([call({ launched: '12-05T11:00', reply: '1. tools/b.mjs:5 — x' }), call({ launched: '12-05T11:40', reply: '1. tools/b.mjs:5 — x' })], [...BASE, ...[10, 20, 30, 50, 55].map((minute) => commit('12-05T11:' + minute, 'fix: часть ' + minute + ' после первого круга ревью (RT-1)', 'tools/b.mjs@5,1'))]), 'confirmed'), "qa-engineer:1:2 2"],
    ["a bare file name is the one file of that name its round edits", () => total(table([call({ launched: '12-05T11:00', reply: '1. a.mjs:10 — x' })]), 'confirmed'), "1"],
    ["a bare file name two files of its round share confirms nothing", () => total(table([call({ launched: '12-05T11:00', reply: '1. a.mjs:10 — x' })], [...BASE, commit('12-05T11:50', 'fix: z после первого круга ревью (RT-1)', 'libs/a.mjs@10,1')]), 'confirmed'), "0"],
    ["a reply after a report with no prompt between joins its call", () => h.callsOf([{ type: 'user', timestamp: '2026-12-05T11:00:00Z', message: { content: 'Round one' } }, { type: 'assistant', timestamp: '2026-12-05T11:01:00Z', message: { id: 'a', usage: {}, content: [{ type: 'tool_use', id: 't', name: 'SubagentHandback', input: { message: 'one' } }] } }, { type: 'assistant', timestamp: '2026-12-05T11:02:00Z', message: { id: 'b', usage: {}, stop_reason: 'end_turn', content: [{ type: 'text', text: 'done' }] } }], 'qa-engineer').map((c) => c.reply.replace('\n', '+') + ':' + c.answers.length).join(' '), "one+done:2"],
    ["a round commit made before the call started does not confirm", () => total(table([call({ launched: '12-05T11:30', reply: '1. tools/b.mjs:5 — x' })], [...BASE, commit('12-05T11:10', 'fix: b после первого круга ревью (RT-1)', 'tools/b.mjs@5,1')]), 'confirmed'), "0"],
    ["an empty round commit numbers the round and confirms nothing", () => table([call({ launched: '12-05T12:30', reply: FOUND })], [...BASE, commit('12-05T13:00', 'fix: списано после второго круга ревью (RT-1)')]).map((row) => row.round + ':' + row.confirmed).join(), "2:0"],
    ["the squash commit of a PR does not confirm", () => total(table([call({ launched: '12-05T11:00', reply: '1. tools/b.mjs:5 — x' })], [...BASE, commit('12-05T11:30', '[RT-1] команда после первого круга ревью (#9)', 'tools/b.mjs@5,1')]), 'confirmed'), "0"],
    ["taking the folder apart does not confirm", () => total(table([call({ launched: '12-05T11:00', reply: '1. tools/b.mjs:5 — x' })], [...BASE, commit('12-05T11:30', 'docs: папка разобрана после первого круга ревью (RT-1)', 'tools/b.mjs@del')]), 'confirmed'), "0"],
    ["a call after the last round commit gets no confirmation", () => table([call({ launched: '12-05T12:30', reply: FOUND })]).map((row) => row.round + ':' + row.confirmed).join(), "2:0"],
    ["folders of two tasks in one commit make it a commit of both", () => [...h.commitsOf(commit('12-05T09:00', 'docs: перенос', 'docs/tasks/RT-1-x/plan.md', 'docs/tasks/RT-2-y/progress.md')).at(0).keys].sort().join(), "RT-1,RT-2"],
    ["a subject with two keys belongs to the key of its last brackets", () => [...h.commitsOf(commit('12-05T09:00', 'docs: находки RT-4021 в плане (RT-4018)', 'docs/plans/a.md')).at(0).keys].join(), "RT-4018"],
    ["a rebased copy of a commit counts once", () => h.commitsOf([commit('12-05T09:00', 'feat: x (RT-1)', 'tools/a.mjs'), commit('12-05T10:00', 'feat: x (RT-1)', 'tools/a.mjs')].join('\n')).length, "1"],
    ["a finding no other role named in its round is this role's only", () => table([call({ launched: '12-05T11:00', reply: FOUND }), call({ launched: '12-05T11:00', role: 'goal-critic', reply: '1. tools/a.mjs:11 — same' }), call({ launched: '12-05T11:00', role: 'product-strategist', reply: '1. tools/a.mjs:9 — near' })]).map((row) => row.role + ':' + row.confirmed + ':' + row.only).sort().join(' '), "goal-critic:1:0 product-strategist:1:0 qa-engineer:1:0"],
    ["a finding only one role named is its only", () => table([call({ launched: '12-05T11:00', reply: FOUND }), call({ launched: '12-05T11:00', role: 'goal-critic', reply: '1. tools/z.mjs:90 — other' })]).map((row) => row.role + ':' + row.only).sort().join(' '), "goal-critic:0 qa-engineer:1"],
    ["the path is full with a strategist in round one, light without, before paths before 25.11", () => [table([call({ launched: '12-05T11:00', role: 'product-strategist' })]), table([call({ launched: '12-05T11:00' })]), table([call({ launched: '11-20T11:00' })], [commit('11-20T10:00', 'feat: x (RT-1)', 'tools/a.mjs'), commit('11-20T12:00', 'fix: y после первого круга ревью (RT-1)', 'tools/a.mjs')])].map((rows) => rows[0].path).join(), "полный,лёгкий,до путей"],
    ["a bold numbered paragraph is one finding with the places of its list", () => h.findingsOf('**2. Средняя. `tools/a.mjs:10`: x.**\n- деталь\n- ещё `tools/b.mjs:3`\n\n**3. Низкая. c.md:4.** текст').map((f) => f.places.map((p) => p.path).join(' ')).join('|'), "tools/a.mjs tools/b.mjs|c.md"],
    ["a short line before a list names its section", () => h.findingsOf('Что выдержало попытки опровергнуть.\n- tools/a.mjs:1 — держит\n\nОстальное в силе:\n- tools/b.mjs:2 — x').map((f) => f.places[0].path).join(), "tools/b.mjs"],
    ["a sources section holds no finding", () => h.findingsOf('## Sources\n\n- tools/a.mjs:10 — read\n\n## Findings\n\n1. tools/a.mjs:12 — x').length, "1"],
    ["a short line inside a sources section keeps it skipped", () => h.findingsOf('## Sources\n\nФайлы:\n- tools/a.mjs:10 — read\n\n## Findings\n\n1. tools/a.mjs:12 — x').length, "1"],
    ["a single hypothesis and assumptions hold no finding", () => h.findingsOf('**Гипотеза, которую стоит проверить:**\n- tools/a.mjs:1 — x\n\n## Assumptions\n\n- tools/b.mjs:2 — y').length, "0"],
    ["the same report sent again joins its call once", () => h.callsOf([{ type: 'user', timestamp: '2026-12-05T11:00:00Z', message: { content: 'Round one' } }, { type: 'assistant', timestamp: '2026-12-05T11:01:00Z', message: { id: 'a', usage: {}, stop_reason: 'end_turn', content: [{ type: 'text', text: 'one' }] } }, { type: 'user', timestamp: '2026-12-05T11:01:30Z', message: { content: '[handback-send-enforce] send it' } }, { type: 'assistant', timestamp: '2026-12-05T11:02:00Z', message: { id: 'b', usage: {}, content: [{ type: 'tool_use', id: 't', name: 'SubagentHandback', input: { message: 'one' } }] } }], 'qa-engineer').map((c) => c.reply + ':' + c.answers.length).join(' '), "one:2"],
    ["a table row done is no finding, not reached is one", () => h.findingsOf('| Шаг | Итог |\n| --- | --- |\n| 1 | **выполнено** |\n| 2 | не достигнута |').length, "1"],
    ["a header row of a table is no finding", () => h.findingsOf('| tools/a.mjs:1 | x |\n| --- | --- |').length, "0"],
    ["a finding under Шаг на каждый промах counts", () => h.findingsOf('## Шаг на каждый промах\n\n- tools/a.mjs:3 — нет случая').map((f) => f.places.length).join(), "1"],
    ["an item with sub-items is one finding with every place", () => h.findingsOf('1. **a — high.**\n   - tools/a.mjs:1\n   - tools/b.mjs:2-4\n   - c.md:5').map((f) => f.places.map((p) => p.path + ':' + p.from + '-' + p.to).join(' ')).join('|'), "tools/a.mjs:1-1 tools/b.mjs:2-4 c.md:5-5"],
    ["an absolute path of a copy and of a worktree is a tree path", () => h.findingsOf('- /home/u/tree-3/tools/a.mjs:7\n- /home/u/tree/.claude/worktrees/w/libs/b.ts:8', /^\/.*?\/tree(?:-\d+)?\//).map((f) => f.places[0].path).join(), "tools/a.mjs,libs/b.ts"],
];
for (const [name, value, expected] of CASES) {
    let got;
    try {
        const result = value();
        got = typeof result === 'string' ? result : inspect(result);
    } catch (error) {
        got = `throws ${error.message}`;
    }
    process.stdout.write(`${name}\x1f${got.replace(/\n/g, ' ')}\x1f${expected}\n`);
}
EOF
while IFS=$'\x1f' read -r name got expected; do report "$name" "$got" "$expected"; done < <(cd "$WORK" && node cases.mjs 2>&1)

# The command on a repository and journals made here.
REPO="$WORK/repo"
git init -q "$REPO"
commit_at() { (cd "$REPO" && mkdir -p "$(dirname "$2")" && seq 1 30 > "$2" && git add -A && GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm "$3"); }
commit_at 2026-12-05T10:00:00Z tools/a.mjs 'feat: x (RT-1)'
(cd "$REPO" && sed -i.bak '10s/.*/ten/' tools/a.mjs && rm tools/a.mjs.bak && git add -A && GIT_AUTHOR_DATE=2026-12-05T12:00:00Z GIT_COMMITTER_DATE=2026-12-05T12:00:00Z git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm 'fix: y после первого круга ревью (RT-1)')
# The name of the tree as the command reads it: a working copy under .claude/worktrees is cut off first.
NAME="$(basename "$(cd "$TOOLS/.." && pwd | sed 's#/\.claude/worktrees/.*##')" | sed 's/-[0-9]*$//')"
DIR="$WORK/projects/-home-tree/s1/subagents"
mkdir -p "$DIR"
journal() {
    printf '{"agentType":"%s"}\n' "$2" > "$DIR/agent-$1.meta.json"
    printf '%s\n' \
        "{\"type\":\"user\",\"timestamp\":\"$3\",\"message\":{\"content\":\"Round one of RT-1\"}}" \
        "{\"type\":\"assistant\",\"timestamp\":\"$3\",\"gitBranch\":\"RT-1-x\",\"message\":{\"id\":\"$1\",\"model\":\"claude-opus-5-5\",\"usage\":{\"input_tokens\":1000000},\"stop_reason\":\"end_turn\",\"content\":[{\"type\":\"text\",\"text\":\"1. /home/u/$NAME-3/tools/a.mjs:10 — x\"}]}}" > "$DIR/agent-$1.jsonl"
}
journal q1 qa-engineer 2026-12-05T11:00:00Z
journal g1 goal-critic 2026-12-05T11:00:00Z
journal q2 qa-engineer 2026-12-07T11:00:00Z
# A probe started from a scratchpad holds the name of the tree in its directory and is no copy.
mkdir -p "$WORK/projects/-private-tmp--home-tree-scratchpad-probe/s1/subagents"
cp "$DIR/agent-q1.meta.json" "$WORK/projects/-private-tmp--home-tree-scratchpad-probe/s1/subagents/agent-p1.meta.json"
sed 's/"id":"q1"/"id":"p1"/' "$DIR/agent-q1.jsonl" > "$WORK/projects/-private-tmp--home-tree-scratchpad-probe/s1/subagents/agent-p1.jsonl"
mkdir -p "$WORK/projects/-home-tree-scratchpad-probe/s1/subagents"
cp "$WORK/projects/-private-tmp--home-tree-scratchpad-probe/s1/subagents/"* "$WORK/projects/-home-tree-scratchpad-probe/s1/subagents/"
run() { node "$TOOLS/role-yield.mjs" --root "$WORK/projects" --match -home-tree --repo "$REPO" "$@" 2>&1; }
report "the all line of a role carries two prices" \
    "$(run --until 2026-12-06 | grep '^qa-engineer  all')" "qa-engineer  all  1  4.00  0  1  1  0  0  4.00  4.00"
report "a call on the day of --until is outside the period" \
    "$(run --until 2026-12-07 | grep -c '^qa-engineer  claude')$(run --until 2026-12-08 | grep '^qa-engineer  all' | cut -d' ' -f5)" "12"
report "a wrong day is refused with code 2" "$(run --since 2026-02-30 > /dev/null; echo $?)" 2
report "no repository is refused with code 2" "$(node "$TOOLS/role-yield.mjs" --root "$WORK/projects" --match -home-tree --repo "$WORK/none" > /dev/null 2>&1; echo $?)" 2

suite_result "role yield"
