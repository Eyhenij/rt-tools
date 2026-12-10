#!/usr/bin/env bash
# The scenarios of the report of the series: the numbers of a branch, the milestone, the rules gate after
# the release and the base.
#
# Covers SC-AK-2728…SC-AK-2734 of the spec `docs/specs/agent-kit/series-report`. The journals are made here:
# the real ones lie outside the tree and hold what people wrote. The tree is a one-off repository of its
# own, since the versions, the rework and the moment of the release are read from the history.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the report of the series"

# The days of the window are the days of the machine.
export TZ=UTC

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
TREE="$WORK/tree"
mkdir -p "$TREE/projects/agent-kit" "$TREE/docs/plans"
ENC="$(cd "$TREE" && node -p 'process.cwd().replace(/[^a-zA-Z0-9]/g, "-")')"

g() { git -C "$TREE" -c user.email=t@example.com -c user.name=t -c commit.gpgsign=false "$@"; }
# release <version> <subject>: a commit that leaves the package at the version.
release() {
    printf '{"version":"%s"}\n' "$1" > "$TREE/projects/agent-kit/package.json"
    g add -A && g commit -q -m "$2"
}
g init -q -b main
release 0.49.0 'feat(x): один (RT-1)'
printf 'a\nb\nc\n' > "$TREE/code.txt"
g add -A && g commit -q -m 'fix(x): правки после первого круга ревью (RT-1)'
release 0.50.0 'feat(x): два (RT-2)'
release 0.51.0 'chore(x): выпуск'
GIT_COMMITTER_DATE=2026-12-01T00:00:00Z g commit -q --allow-empty -m 'метка'
g tag rt-agent-kit@0.51.0

# A new home with no journals; the next ones lie in it.
fresh_home() {
    HOUSE="$WORK/home-$1"
    JOURNALS="$HOUSE/.claude/projects/$ENC"
    mkdir -p "$JOURNALS"
}

# journal <file> <session> <moment> <word>...: an entry a minute from the moment. The words: `on:<branch>` — the
# branch of what follows; ask — a message of the owner; use — an answer for $4; odd — an answer of a model without
# a price; role:<name>, set, pr — a call; full — the three roles, the set and the PR; hook, gate, perm, stop,
# step — a refusal of that kind. SIDE=1 — the journal of a role.
journal() {
    mkdir -p "$(dirname "$JOURNALS/$1")"
    node - "$JOURNALS/$1" "${@:2}" <<'JS'
const { writeFileSync } = require('node:fs');
const [file, session, start, ...words] = process.argv.slice(2);
const id = require('node:path').basename(file);
let branch = 'main';
let n = 0;
const out = [];
const push = (type, message, extra = {}) => {
    n += 1;
    const at = new Date(Date.parse(start) + n * 60000).toISOString();
    out.push({ type, uuid: `${id}-${n}`, sessionId: session, gitBranch: branch, timestamp: at, isSidechain: process.env.SIDE === '1', message, ...extra });
};
const call = (name, input) => push('assistant', { content: [{ type: 'tool_use', id: `${id}-c${n}`, name, input }] });
const answer = (content, is_error) => push('user', { content: [{ type: 'tool_result', tool_use_id: out.at(-1).message.content[0].id, content, is_error }] });
const refused = (text) => (call('Bash', { command: 'ls' }), answer(text, true));
const acts = {
    ask: () => push('user', { content: 'секрет владельца' }, { origin: { kind: 'human' } }),
    use: () => push('assistant', { id: `${id}-m${n}`, model: 'claude-opus-5-5', usage: { input_tokens: 1000000 }, content: [] }),
    odd: () => push('assistant', { id: `${id}-m${n}`, model: 'claude-unknown-9', usage: { input_tokens: 1000000 }, content: [] }),
    role: (name) => call('Agent', { subagent_type: name }),
    set: () => call('Bash', { command: 'bash .claude/hooks/git-guard-push-ahead.sh' }),
    pr: () => call('Bash', { command: '/opt/homebrew/bin/gh pr create --title x' }),
    hook: () => refused('PreToolUse:Bash hook error: BLOCKED by task-flow: there is no plan'),
    gate: () => refused('PreToolUse:Bash hook error: Refused by the rules gate: load the rule'),
    perm: () => refused('Permission for this action was denied by the Claude Code auto mode classifier.'),
    stop: () => push('user', { content: 'Stop hook feedback:\nBLOCKED by turn-exit-guard: x' }),
    step: () => (call('Bash', { command: 'node tools/task-flow-script.mjs step 1.1' }), answer('1.1 ожидалось = 3 · получено 2 · не совпало')),
    on: (name) => (branch = name),
};
acts.full = () => (['qa-engineer', 'goal-critic', 'product-strategist'].forEach(acts.role), acts.set(), acts.pr());
for (const word of words) {
    const [name, value] = word.split(':');
    acts[name](value);
}
writeFileSync(file, out.map((entry) => JSON.stringify(entry) + '\n').join(''));
JS
}

asked() { (cd "$TREE" && HOME="$HOUSE" node "$TOOLS/series-report.mjs" "$@" 2>"$WORK/err"); }
field() { node -e 'const j = JSON.parse(require("fs").readFileSync(0)); console.log(String(eval(process.argv[1])))' "$1"; }
WINDOW='--since 2026-11-10 --until 2026-12-09'

# SC-AK-2728. Two branches, a session on both, a repeat of a session, a role, entries on either side of the
# window, one on its last day, and refusals with a session of their own on other branches.
fresh_home numbers
journal a.jsonl s1 2026-11-20T10:00:00Z on:RT-1-a ask full use hook perm stop
SIDE=1 journal a/subagents/agent-r.jsonl s1 2026-11-20T11:00:00Z on:RT-1-a hook
head -4 "$JOURNALS/a.jsonl" | sed 's/"sessionId":"s1"/"sessionId":"s9"/' > "$JOURNALS/repeat.jsonl"
journal b.jsonl s2 2026-12-09T10:00:00Z on:RT-1-a ask use step on:RT-2-b full use hook
journal c.jsonl s3 2026-10-01T10:00:00Z on:RT-1-a ask use hook hook
journal d.jsonl s4 2026-12-10T00:30:00Z on:RT-1-a ask use hook
journal e.jsonl s5 2026-11-22T10:00:00Z on:RT-9-z ask hook hook on:main hook
mkdir -p "$TREE/dist/agent-kit/bin"
printf 'console.log(process.argv[3] === "--json" ? "{\\"entry\\":{\\"chars\\":7000}}" : "");\n' > "$TREE/dist/agent-kit/bin/agent-kit.js"
OUT="$(asked $WINDOW)"
line() { printf '%s\n' "$OUT" | grep -F -- "$1"; }
report 'SC-AK-2728 — a branch shows its refusals, sessions, money, messages, rework and version' "$(line '  RT-1-a')" \
    '  RT-1-a: отказов 5 (хук 2, режим 1, конец хода 1, шаг и набор 1, оркестратор 0), сессий 2, денег $8.00, сообщений 2, переделка 3, пакет 0.49.0'
report 'SC-AK-2728 — the next branch has its own version' "$(line '  RT-2-b')" \
    '  RT-2-b: отказов 1 (хук 1, режим 0, конец хода 0, шаг и набор 0, оркестратор 0), сессий 1, денег $4.00, сообщений 0, переделка нет данных, пакет 0.50.0'
report 'SC-AK-2728 — a session on two branches counts once, the other branches stand out of both numbers' \
    "$(line '- отказов на сессию' | cut -d, -f1) $(line '- отказов на ветку' | cut -d, -f1)" '- отказов на сессию: 3 - отказов на ветку: 3'
report 'SC-AK-2728 — the entry with its commit and day, the version of the report' \
    "$(line 'Вход в сессию') $(line 'Отчёт серии' | cut -d: -f1)" \
    "Вход в сессию: 7000 знаков на $(g rev-parse --short HEAD), $(date +%Y-%m-%d) Отчёт серии, версия 1"
report 'SC-AK-2728 — the money and the messages are those of session:time' \
    "$(asked $WINDOW --json | field 'j.rows.map((r) => `${r.branch} ${r.dollars} ${r.owner}`).join(", ")')" \
    "$(cd "$TREE" && HOME="$HOUSE" node "$TOOLS/session-time.mjs" --copies --cost --json $WINDOW | field '["RT-1-a", "RT-2-b"].map((b) => `${b} ${j.cost.perBranch[b].total} ${j.cost.perBranch[b].owner}`).join(", ")')"

# SC-AK-2729. A branch per sign that is missing.
fresh_home course
journal a.jsonl s1 2026-11-20T10:00:00Z on:RT-1-a full use hook \
    on:RT-2-b role:goal-critic role:product-strategist set pr hook \
    on:RT-3-c role:qa-engineer role:product-strategist set pr hook \
    on:RT-4-d role:qa-engineer role:goal-critic set pr hook \
    on:RT-5-e role:qa-engineer role:goal-critic role:product-strategist pr hook \
    on:RT-6-f role:qa-engineer role:goal-critic role:product-strategist set hook \
    on:main hook hook
JSON="$(asked $WINDOW --json)"
report 'SC-AK-2729 — a branch that lacks one of the signs is out' "$(printf '%s' "$JSON" | field 'j.rows.map((r) => r.branch).join(" ")')" RT-1-a
report 'SC-AK-2729 — the refusals of the other branches are summed apart' \
    "$(printf '%s' "$JSON" | field '`${j.refusals.full} ${j.refusals.tasks} ${j.refusals.outside} ${j.refusals.total}`')" '1 5 2 8'
report 'SC-AK-2729 — the text says the same' "$(asked $WINDOW | grep '^Отказы: ')" \
    'Отказы: на этих ветках 1, на других ветках задач 5, вне задач 2, всего 8'
report 'SC-AK-2729 — all of them are the count of the refusal line' \
    "$(HOME="$HOUSE" node "$TOOLS/refusal-read.mjs" --lines "$JOURNALS" | wc -l | tr -d ' ')" 8

# SC-AK-2730. No price, no base, no built package.
fresh_home none
rm -rf "$TREE/dist"
journal a.jsonl s1 2026-11-20T10:00:00Z on:RT-1-a ask full odd on:RT-2-b ask full use
OUT="$(asked $WINDOW)"
report 'SC-AK-2730 — a branch without a price has no money and no messages' \
    "$(line '  RT-1-a' | grep -o 'денег.*переделка')" 'денег нет данных, сообщений нет данных, переделка'
report 'SC-AK-2730 — the means leave the branch out' "$(line '- денег на ветку' | cut -d, -f1) $(line '- сообщений на ветку' | cut -d, -f1)" \
    '- денег на ветку: $4.00 - сообщений на ветку: 1'
report 'SC-AK-2730 — without a base its threshold and numbers are not known' "$(line '- отказов на ветку')" \
    '- отказов на ветку: 0, порог нет данных — нет данных; в базе нет данных'
report 'SC-AK-2730 — without the built package the entry is not known' "$(line 'Вход в сессию')" 'Вход в сессию: нет данных'
mkdir -p "$TREE/dist/agent-kit/bin"
printf 'console.log("старый текст");\n' > "$TREE/dist/agent-kit/bin/agent-kit.js"
report 'SC-AK-2730 — nor with a package that answers no JSON' "$(asked $WINDOW | grep '^Вход в сессию')" 'Вход в сессию: нет данных'
rm -rf "$TREE/dist"
report 'SC-AK-2730 — the model without a price is named' "$(line 'Ответов без цены')" 'Ответов без цены: claude-unknown-9 1'

# SC-AK-2731. The thresholds, judged by a call.
milestone() {
    node --input-type=module -e 'const { milestoneOf } = await import(process.argv[1]); const [numbers, base] = JSON.parse(process.argv[2]);
        console.log(milestoneOf(numbers, base).map((row) => `${row.limit}:${row.passed}`).join(" "));' "$TOOLS/series-report-model.mjs" "$1"
}
report 'SC-AK-2731 — a number equal to its threshold passes' \
    "$(milestone '[{"perSession":5,"perBranch":3,"dollars":30,"owner":6.6},{"perBranch":30}]')" '5:true 3:true 30:true 6.6:true'
report 'SC-AK-2731 — a number above its threshold does not' \
    "$(milestone '[{"perSession":5.01,"perBranch":3.01,"dollars":30.01,"owner":6.61},{"perBranch":30}]')" '5:false 3:false 30:false 6.6:false'
report 'SC-AK-2731 — the threshold of a branch is not less than two' \
    "$(milestone '[{"perSession":1,"perBranch":2,"dollars":1,"owner":1},{"perBranch":10}]')" '5:true 2:true 30:true 6.6:true'
printf '{"window":{},"numbers":{"perSession":50,"perBranch":30,"dollars":50,"owner":6.6}}\n' > "$TREE/docs/plans/series-base.jsonl"
OUT="$(asked $WINDOW)"
report 'SC-AK-2731 — the report says the verdict beside the threshold and the base' "$(line '- денег на ветку')" \
    '- денег на ветку: $4.00, порог $30.00 — прошло; в базе $50.00'

# SC-AK-2732. The rules gate after the release.
fresh_home gate
printf '{"window":{},"numbers":{},"gate":{"refusals":40,"sessions":10}}\n' > "$TREE/docs/plans/series-base.jsonl"
journal a.jsonl s1 2026-11-30T10:00:00Z on:RT-1-a gate use
journal b.jsonl s2 2026-12-02T10:00:00Z on:RT-1-a gate gate hook
journal c.jsonl s3 2026-12-02T10:00:00Z on:RT-2-b ask
journal m.jsonl s8 2026-12-02T10:00:00Z on:main gate
gate_line() { asked "$@" | grep '^Отказы шлюза'; }
report 'SC-AK-2732 — two sessions after the release are too few' "$(gate_line)" \
    'Отказы шлюза правил на сессию: в базе 4 (отказов 40, сессий 10); после 0.51.0 данных мало, сессий 2'
journal d.jsonl s4 2026-11-30T23:58:30Z on:RT-3-c ask ask
report 'SC-AK-2732 — three are enough, one began before the release' "$(gate_line)" \
    'Отказы шлюза правил на сессию: в базе 4 (отказов 40, сессий 10); после 0.51.0 0.67 (отказов 2, сессий 3)'
report 'SC-AK-2732 — the end of the window does not cut the time after the release' "$(gate_line --until 2026-11-30 | sed 's/.*; //')" \
    'после 0.51.0 0.67 (отказов 2, сессий 3)'
g tag -d rt-agent-kit@0.51.0 >/dev/null
report 'SC-AK-2732 — a tree without the tag has no such number' "$(gate_line | sed 's/.*; //')" 'после 0.51.0 нет данных'

# SC-AK-2733. The base is written, the journals of two branches leave, the base is read back.
fresh_home base
BASE="$TREE/docs/plans/series-base.jsonl"
rm -f "$BASE"
journal a.jsonl s1 2026-11-20T10:00:00Z on:RT-1-a full use hook gate
journal b.jsonl s2 2026-11-20T10:00:00Z on:RT-2-b full use
journal c.jsonl s3 2026-11-20T10:00:00Z on:RT-3-c full use
asked $WINDOW --write-base "$BASE"
report 'SC-AK-2733 — the base holds a line per branch' "$(grep -c '"branch":"RT-' "$BASE")" 3
report 'SC-AK-2733 — its first line holds the version, the window, the rules gate and the sessions' \
    "$(head -1 "$BASE" | field '`${j.report} ${j.window.since} ${j.window.until} ${j.gate.refusals}/${j.gate.sessions} ${j.sessions}`')" \
    '1 2026-11-10 2026-12-09 1/3 3'
sed -e '1s/}$/,"note":"прежний счёт"}/' -e '/RT-3-c/s/}$/,"note":"журнал удалён"}/' "$BASE" > "$WORK/noted" && mv "$WORK/noted" "$BASE"
grep -v 'pr create' "$JOURNALS/b.jsonl" > "$WORK/cut" && mv "$WORK/cut" "$JOURNALS/b.jsonl"
rm "$JOURNALS/c.jsonl"
OUT="$(asked $WINDOW)"
report 'SC-AK-2733 — a branch the journals no longer show is named' "$(printf '%s\n' "$OUT" | grep 'нет в журналах' | sed -E 's/^  ([^:]*):.* — /\1 /' | paste -sd, -)" \
    'RT-2-b нет в журналах,RT-3-c нет в журналах: журнал удалён'
report 'SC-AK-2733 — a branch found has no such line' "$(line '  RT-1-a' | grep -c 'нет в журналах')" 0
report 'SC-AK-2733 — the numbers and the note of the base stand beside' "$(line '- денег на ветку' | sed 's/.*; //') $(line '- прежний счёт')" 'в базе $4.00 - прежний счёт'
report 'SC-AK-2733 — the window and the version of the base are said' "$(line '- база:')" '- база: с 2026-11-10 по 2026-12-09, версия 1'
sed 's/"report":1/"report":2/' "$BASE" > "$WORK/second.jsonl"
report 'SC-AK-2733 — a base of another version is not compared in silence' "$(asked $WINDOW --base "$WORK/second.jsonl" | grep -- '- база:')" \
    '- база: с 2026-11-10 по 2026-12-09, версия 2 — числа разных версий несравнимы'
report 'SC-AK-2733 — another window names no branch of the base' "$(asked --since 2026-11-10 | grep -c 'нет в журналах')" 0

# SC-AK-2734. Nothing to count.
refused() { asked "${@:2}" >/dev/null; report "SC-AK-2734 — $1" "$? $(grep -c '^series-report: ' "$WORK/err")" '1 1'; }
refused 'a window that ends before it begins' --since 2026-12-09 --until 2026-11-10
refused 'an unknown argument' --sinse 2026-12-09
refused 'a day that is none' --since 2026-13-45
report 'SC-AK-2734 — and the day is named' "$(cat "$WORK/err")" 'series-report: not a day: 2026-13-45'
refused 'a year for a day' --since 2026
report 'SC-AK-2734 — and it is named too' "$(cat "$WORK/err")" 'series-report: not a day: 2026'
refused 'a base over a standing one' $WINDOW --write-base "$BASE"
refused 'a window without time' --since 2026-12-20
printf '{"numbers":{},"window":{}}\nnot json\n' > "$WORK/broken.jsonl"
refused 'a broken line of the base' --base "$WORK/broken.jsonl"
journal d.jsonl s4 2026-11-20T10:00:00Z on:RT-4-d ask full
OUT="$(asked $WINDOW; asked $WINDOW --json)"
report 'SC-AK-2734 — no words of the owner stand in the report' \
    "$(grep -c 'секрет' "$JOURNALS/d.jsonl") $(printf '%s' "$OUT" | grep -c 'RT-4-d') $(printf '%s' "$OUT" | grep -c 'секрет')" '1 2 0'
fresh_home empty
refused 'no journal'

suite_result 'series-report'
