#!/usr/bin/env bash
# Сценарии строки отказа: `checks/refusal-line.mjs` и команда `checks/refusal-read.mjs`.
#
# Журналы собраны здесь из записей того вида, какой пишет Claude Code: запрет хука, запрет режима,
# отказ конца хода, шаг плана с ответом и фоновый набор, о конце которого говорит уведомление.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "строка отказа"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# Заготовка записи журнала: вид, номер, содержимое.
entry() {
    jq -nc --arg t "$1" --arg u "$2" --argjson c "$3" \
        '{type:$t,uuid:$u,sessionId:"s1",gitBranch:"RT-1-a",timestamp:"2026-12-10T10:00:00.000Z",message:{content:$c}}'
}
# Вызов оболочки и его ответ: номер, команда, ответ, отказ ли это.
call() {
    entry assistant "a-$1" "$(jq -nc --arg i "$1" --arg c "$2" '[{type:"tool_use",id:$i,name:"Bash",input:{command:$c}}]')"
    entry user "u-$1" "$(jq -nc --arg i "$1" --arg t "$3" --argjson e "${4:-false}" '[{type:"tool_result",tool_use_id:$i,content:$t,is_error:$e}]')"
}
notice() { printf '<task-notification>\n<tool-use-id>%s</tool-use-id>\n<status>failed</status>\n<summary>failed with exit code %s</summary>\n</task-notification>' "$1" "$2"; }
set_run() {
    call "$1" 'bash .claude/hooks/git-guard-push-ahead.sh > log 2>&1' 'Command running in background with ID: b1'
    entry user "n-$1" "$(notice "$1" "$2" | jq -Rs .)"
}
read_at() { node "$CHECKS/refusal-read.mjs" "$@" 2>"$WORK/err"; }

# Слова ответа берутся у самого движка: сменит он их — набор покраснеет, а не счёт упадёт до нуля.
MISS="1.1 $(node --input-type=module -e 'const { stepLine } = await import(process.argv[1]); process.stdout.write(stepLine({ expected: "= 3", got: "2", matched: false }));' "$CHECKS/flow-step.mjs")"
HOOK='PreToolUse:Bash hook error: BLOCKED by task-flow: there is no plan'

{
    call h1 'ls' "$HOOK" true
    call p1 'ls' 'Permission for this action was denied by the Claude Code auto mode classifier.' true
    entry user st1 '"Stop hook feedback:\nBLOCKED by turn-exit-guard: x"'
    call t1 'for n in 1.1; do node tools/task-flow-script.mjs step $n; done; echo ok' "$MISS
ok"
    set_run g1 1
} > "$WORK/all.jsonl"
report "SC-AK-2720 — каждый источник даёт строку" "$(read_at "$WORK/all.jsonl")" \
    "RT-1-a: 5 — hook 1, permission 1, stop 1, result 2, orchestrator 0"
report "SC-AK-2720 — строка несёт версию, время, сессию, ветку, источник и проверку" \
    "$(read_at --lines "$WORK/all.jsonl" | tail -1)" \
    '{"v":2,"at":"2026-12-10T10:00:00.000Z","session":"s1","branch":"RT-1-a","source":"result","check":"push-set"}'
report "SC-AK-2720 — набор, красный на переднем плане, тоже отказ" \
    "$(call f1 'bash .claude/hooks/git-guard-push-ahead.sh' 'Exit code 1
red' true > "$WORK/front.jsonl"; read_at --lines "$WORK/front.jsonl" | jq -r .check)" "push-set"

red() { read_at --lines "$WORK/one.jsonl" | jq -r '"\(.source):\(.check)"' | paste -sd' ' -; }
set_run c3 3 > "$WORK/one.jsonl"
report "SC-AK-2720 — набор, отказавшийся начать, тоже отказ" "$(red)" "result:push-set"
call s1 'node tools/task-flow-script.mjs step 1.1' 'step: the branch carries no plan' > "$WORK/one.jsonl"
report "SC-AK-2720 — шаг, который не начался, тоже отказ" "$(red)" "result:step"
for command in 'A="a b" node tools/task-flow-script.mjs step 1.1' 'timeout 60 /usr/bin/node  tools/task-flow-script.mjs step 1.1' 'cd x && node tools/task-flow-script.mjs step 1.1 | tail -1'; do
    call s2 "$command" "$MISS" > "$WORK/one.jsonl"
    report "SC-AK-2720 — шаг узнан: $command" "$(red)" "result:step"
done
for command in 'cd .claude/hooks && bash git-guard-push-ahead.sh' 'bash "$PWD/.claude/hooks/git-guard-push-ahead.sh"'; do
    call s4 "$command" 'Exit code 1' true > "$WORK/one.jsonl"
    report "SC-AK-2720 — набор узнан: $command" "$(red)" "result:push-set"
done
call s3 'node tools/task-flow-script.mjs step 1.1 && x' "$HOOK
$MISS" true > "$WORK/one.jsonl"
report "SC-AK-2720 — шаг, отбитый хуком, — отказ одного хука" "$(red)" "hook:task-flow"
set_run b1 1 | sed 's#"bash #"node tools/task-flow-script.mjs step 1.1 \&\& ./#' > "$WORK/one.jsonl"
report "SC-AK-2720 — красный набор после шага в одном вызове" "$(red)" "result:push-set"
set_run b2 1 | jq -c 'if .uuid == "n-b2" then . + {gitBranch:"RT-9-z",timestamp:"2026-12-10T10:40:00.000Z"} else . end' > "$WORK/one.jsonl"
report "SC-AK-2720 — время и ветка результата — его вызова" "$(read_at --lines "$WORK/one.jsonl" | jq -r '.branch + " " + .at')" "RT-1-a 2026-12-10T10:00:00.000Z"

{
    call ok1 'node tools/task-flow-script.mjs step 1.1' '1.1 ожидалось = 3 · получено 3 · совпало'
    call pr1 'node tools/task-flow-script.mjs step 1.1 --pr' 'step: the plan is read, nothing to measure before the PR'
    for code in 0 101 102 129 143; do set_run "s$code" "$code"; done
    call e1 'npm test' 'Exit code 1
npm ERR!' true
    call v1 'ls' 'The server-side auto mode classifier gave no verdict on this action.' true
    call w1 'python3 - <<'"'"'E'"'"'
node tools/task-flow-script.mjs step 1.1
E' "$MISS"
    call w2 'grep -rn "task-flow-script.mjs step" docs' "$MISS"
    call w4 'grep -hE "x|node tools/task-flow-script.mjs step" notes.md' "$MISS"
    set_run q1 0 | sed 's/failed with/\\"why exit code 1\\" completed with/'
    call w5 'grep -n foo \
 .claude/hooks/git-guard-push-ahead.sh' 'Exit code 1' true
    call w3 'cat notes/task-flow-script.mjs step' "$MISS"
} > "$WORK/none.jsonl"
report "SC-AK-2721 — заготовка полна" "$(jq -s length "$WORK/none.jsonl")" "36"
report "SC-AK-2721 — что не отказ, строки не даёт" "$(read_at "$WORK/none.jsonl" | wc -l | tr -d ' ')" "0"

mkdir -p "$WORK/dir/s1/subagents"
entry user m1 '"делай"' > "$WORK/dir/s1.jsonl"
call r1 'ls' "$HOOK" true | jq -c '. + {isSidechain:true,gitBranch:"RT-2-b"}' > "$WORK/dir/s1/subagents/agent-1.jsonl"
for path in "$WORK/dir/s1.jsonl" "$WORK/dir"; do
    report "SC-AK-2722 — отказ роли считается: $(basename "$path")" "$(read_at "$path")" \
        "RT-2-b: 1 — hook 1, permission 0, stop 0, result 0, orchestrator 0"
done

{
    set_run g1 1
    jq -nc --arg p "$(notice g1 1)" '{type:"attachment",uuid:"x1",sessionId:"s1",gitBranch:"RT-1-a",timestamp:"2026-12-10T10:05:00.000Z",attachment:{type:"queued_command",prompt:$p}}'
    jq -nc --arg p "$(notice g1 1)" '{type:"queue-operation",operation:"enqueue",content:$p}'
} > "$WORK/twice.jsonl"
report "SC-AK-2723 — красный набор, названный тремя записями, один отказ" "$(read_at "$WORK/twice.jsonl")" \
    "RT-1-a: 1 — hook 0, permission 0, stop 0, result 1, orchestrator 0"
{
    set_run g2 1 | head -2
    jq -nc --arg p "$(notice g2 1)" '{type:"attachment",uuid:"x2",sessionId:"s1",gitBranch:"RT-1-a",timestamp:"2026-12-10T10:05:00.000Z",attachment:{type:"queued_command",prompt:$p}}'
} > "$WORK/one.jsonl"
report "SC-AK-2723 — уведомление, пришедшее только вложением" "$(red)" "result:push-set"
cp "$WORK/all.jsonl" "$WORK/copy.jsonl"
report "SC-AK-2723 — повторённый журнал не удваивает счёт" "$(read_at "$WORK/all.jsonl" "$WORK/copy.jsonl")" \
    "$(read_at "$WORK/all.jsonl")"

call l1 'ls' "$HOOK" true | jq -c '.gitBranch=""' > "$WORK/one.jsonl"
call l3 'ls' "$HOOK" true | jq -c 'del(.gitBranch)' >> "$WORK/one.jsonl"
report "SC-AK-2722 — запись без ветки считается отдельной строкой" "$(read_at "$WORK/one.jsonl")" \
    "нет ветки: 2 — hook 2, permission 0, stop 0, result 0, orchestrator 0"

GOOD='{"v":2,"at":"2026-12-10T11:00:00Z","session":"s9","branch":"RT-1-a","source":"orchestrator","check":"stage"}'
printf '%s\n' "$GOOD" > "$WORK/good.jsonl"
report "SC-AK-2724 — строка по схеме прибавлена" "$(read_at --written "$WORK/good.jsonl" "$WORK/all.jsonl")" \
    "RT-1-a: 6 — hook 1, permission 1, stop 1, result 2, orchestrator 1"
read_at --lines "$WORK/all.jsonl" > "$WORK/own.jsonl"
: > "$WORK/empty.jsonl"
report "SC-AK-2724 — строки команды принимаются обратно" "$(read_at --written "$WORK/own.jsonl" "$WORK/empty.jsonl")" \
    "$(read_at "$WORK/all.jsonl")"
refused() {
    printf '%s\n%s\n' "$GOOD" "$2" > "$WORK/bad.jsonl"
    read_at --written "$WORK/bad.jsonl" "$WORK/all.jsonl" > "$WORK/out"
    report "SC-AK-2724 — отклонена: $1" "$?:$(wc -c < "$WORK/out" | tr -d ' '):$(grep -cF "bad.jsonl:2 $3" "$WORK/err")" "1:0:1"
}
refused "без поля" "$(jq -c 'del(.branch)' <<< "$GOOD")" 'lacks «branch»'
refused "чужой источник" "$(jq -c '.source="other"' <<< "$GOOD")" 'holds a wrong «source»: "other"'
refused "другая версия" "$(jq -c '.v=1' <<< "$GOOD")" 'holds a wrong «v»: 1'
refused "незнакомое поле" "$(jq -c '.text="x"' <<< "$GOOD")" 'holds an unknown «text»'
refused "не JSON" '{"v":1' 'is not JSON'

report "SC-AK-2724 — строки двух файлов складываются" "$(read_at --written "$WORK/good.jsonl" --written "$WORK/good.jsonl" "$WORK/empty.jsonl")" \
    "RT-1-a: 2 — hook 0, permission 0, stop 0, result 0, orchestrator 2"
{ printf '{"type":"us\n'; call l2 'ls' "$HOOK" true | jq -c 'del(.sessionId)'; } > "$WORK/one.jsonl"
read_at "$WORK/one.jsonl" > "$WORK/out"
report "SC-AK-2724 — своя строка не по схеме названа с местом" "$?:$(grep -cF 'one.jsonl:3 holds a wrong «session»' "$WORK/err")" "1:1"
{ printf '{"type":"us\n'; cat "$WORK/all.jsonl"; } > "$WORK/one.jsonl"
report "SC-AK-2725 — сломанная строка журнала названа числом" "$(read_at "$WORK/one.jsonl" | wc -l | tr -d ' '):$(grep -c 'not JSON: 1$' "$WORK/err")" "1:1"

read_at > "$WORK/out"; report "SC-AK-2725 — без журнала отказ" "$?:$(wc -c < "$WORK/out" | tr -d ' ')" "1:0"
read_at "$WORK/absent.jsonl" > "$WORK/out"
report "SC-AK-2725 — журнала нет на диске" "$?:$(grep -c 'no such journal' "$WORK/err")" "1:1"

{ cat "$WORK/all.jsonl"; cat "$WORK/dir/s1/subagents/agent-1.jsonl"; } > "$WORK/metrics.jsonl"
report "SC-AK-2726 — метрики дня считают главную сессию и три класса" "$(node --input-type=module -e '
import { readFileSync } from "node:fs";
const { eventsOf } = await import(process.argv[1]);
const entries = readFileSync(process.argv[2], "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
process.stdout.write(eventsOf(entries).filter((e) => e.ev === "refusal").map((e) => e.kind).join(" "));' \
    "$CHECKS/record-count.mjs" "$WORK/metrics.jsonl")" "hook permission stop"

call three 'node tools/task-flow-script.mjs step 1.1; node tools/task-flow-script.mjs step 1.2; node tools/task-flow-script.mjs step 1.3' "$MISS
1.2 ожидалось = 1 · получено 1 · совпало
1.3 ожидалось = 3 · получено 2 · не совпало" > "$WORK/three.jsonl"
report "SC-AK-2727 — один вызов — один отказ" "$(read_at --lines "$WORK/three.jsonl" | wc -l | tr -d ' ')" "1"

stop_of() { entry user "$1" "$(printf 'Stop hook feedback:\n%s' "$2" | jq -Rs .)"; }
{
    call d1 'ls' 'PreToolUse:Edit hook error: BLOCKED by flow-step-guard: x' true
    call d2 'ls' "$HOOK" true
    stop_of d3 'BLOCKED by plan-drift-stop: x'
    call d4 'ls' 'PreToolUse:Edit hook error: Refused by the rules gate: x' true
    stop_of d5 'BLOCKED by turn-exit-guard: x'
    stop_of d6 '/x/.claude/hooks/dispatch.sh: line 3: syntax error'
    call d7 'ls' 'PreToolUse:Edit hook error: BLOCKED by prose-style-guard: x' true
    call d8 'node tools/task-flow-script.mjs step 1.1' "$MISS"
} > "$WORK/series.jsonl"
sources() { read_at --sources "$WORK/series.jsonl" | sed -n "$1p"; }
report "SC-AK-2742 — дрейф плана: проверки плана любого поля источника" "$(sources 1)" \
    "plan-drift: 3 — flow-step-guard 1, plan-drift-stop 1, task-flow 1"
report "SC-AK-2742 — вход из передачи: шлюз правил" "$(sources 2)" "handover-entry: 1 — skill-gate 1"
report "SC-AK-2742 — стоп-вызовы: прочие отказы конца хода" "$(sources 3)" \
    "stop-calls: 2 — dispatch-broken 1, turn-exit-guard 1"
report "SC-AK-2742 — отказы вне трёх источников и итог на ветку" "$(read_at --sources "$WORK/series.jsonl" | tail -2 | paste -sd'|' -)" \
    "other: 2 on 1 branches, 2.00 per branch|three sources: 6 on 1 branches, 6.00 per branch"

at_of() { call "$1" 'ls' "$HOOK" true | jq -c --arg t "$2" '.timestamp=$t'; }
{ at_of t1 2026-12-09T18:00:00.000Z; at_of t2 2026-12-11T18:00:00.000Z; at_of t3 2026-12-11T16:00:00.000Z; } > "$WORK/days.jsonl"
local_days() { (export TZ=Asia/Novosibirsk; read_at --since 2026-12-10 --until 2026-12-11 "$@" "$WORK/days.jsonl"); }
report "SC-AK-2743 — окно по местным суткам режет строки с обоих концов" "$(local_days --lines | jq -r .at | paste -sd' ' -)" \
    "2026-12-09T18:00:00.000Z 2026-12-11T16:00:00.000Z"
report "SC-AK-2743 — печать по веткам отбирает те же сутки" "$(local_days)" "RT-1-a: 2 — hook 2, permission 0, stop 0, result 0, orchestrator 0"
report "SC-AK-2743 — три источника отбирают те же сутки" "$(local_days --sources | tail -1)" "three sources: 2 on 1 branches, 2.00 per branch"

report "SC-AK-2744 — названная ветка без отказов в знаменателе" \
    "$(read_at --sources --branches RT-1-a,RT-7-q "$WORK/all.jsonl" | tail -3 | sed -n '1p;3p' | paste -sd'|' -)" \
    "without refusals: RT-7-q|three sources: 2 on 2 branches, 1.00 per branch"
report "SC-AK-2744 — без списка веток знаменатель — ветки со строками окна" "$(read_at --sources "$WORK/all.jsonl" "$WORK/dir" | tail -1)" \
    "three sources: 3 on 2 branches, 1.50 per branch"
report "SC-AK-2744 — пустое окно даёт ноль" "$(read_at --sources --since 2027-01-01 "$WORK/all.jsonl" | tail -1)" \
    "three sources: 0 on 0 branches, 0.00 per branch"

denied() {
    read_at "$@" "$WORK/all.jsonl" > "$WORK/out"
    printf '%s:%s:%s' "$?" "$(wc -c < "$WORK/out" | tr -d ' ')" "$(grep -c '^refusal-read: ' "$WORK/err")"
}
report "SC-AK-2745 — неверная и несуществующая дата отказаны" \
    "$(denied --sources --since 12.10) $(denied --sources --until 2026-02-30) $(denied --sources --since 2026-04-31)" "1:0:1 1:0:1 1:0:1"
report "SC-AK-2745 — начало позже конца отказано" "$(denied --sources --since 2026-12-11 --until 2026-12-10)" "1:0:1"
report "SC-AK-2745 — пустой список веток и ключ на месте списка отказаны" \
    "$(denied --sources --branches '') $(denied --branches --sources)" "1:0:1 1:0:1"
report "SC-AK-2745 — повтор ветки и повтор ключа окна отказаны" \
    "$(denied --sources --branches RT-1-a,RT-1-a) $(denied --sources --branches RT-1-a --branches RT-7-q) $(denied --sources --since 2026-12-10 --since 2026-12-11)" \
    "1:0:1 1:0:1 1:0:1"
report "SC-AK-2745 — три источника и строки вместе отказаны" "$(denied --sources --lines)" "1:0:1"
report "SC-AK-2745 — пробелы вокруг имени снимаются" "$(read_at --sources --branches ' RT-1-a , RT-7-q ' "$WORK/all.jsonl" | tail -1)" \
    "three sources: 2 on 2 branches, 1.00 per branch"

# Слова превышения срока и требования начала берутся у самих хуков: сменят они их — набор покраснеет,
# а не отказы в журналах снова станут безымянными.
limit_text() { (. "$HOOKS/time-limit.sh"; rt_refusal_answer() { printf '%s' "$2"; }; rt_limit_refused "$@"); }
night_text() { (. "$HOOKS/night-call.sh"; rt_refusal_answer() { printf '%s' "$2"; }; rt_night_refused PreToolUse "$1"); }
START_TEXT="$(sed -n 's/.*reason="\(Refused by the start requirement:[^"]*\)".*/\1/p' "$HOOKS/skill-gate-start.sh")"
named() { call n1 'ls' "PreToolUse:Edit hook error: $1" true > "$WORK/one.jsonl"; read_at --lines "$WORK/one.jsonl" | jq -r "$2"; }
report "SC-AK-2746 — превышение срока хука и движка ночи названо хуком" \
    "$(named "$(limit_text PreToolUse flow-step-guard.sh 60 RT_X)" .check) $(named "$(night_text night-ask-guard.sh)" .check)" \
    "flow-step-guard night-ask-guard"
report "SC-AK-2746 — исчерпанный срок записи назван хуком" "$(named "$(limit_text PreToolUse flow-step-guard.sh 12 RT_X '' 75)" .check)" "flow-step-guard"
report "SC-AK-2746 — превышение срока окна названо его хуком" "$(named "$(limit_text PreToolUse plan-ask-guard.sh 75 RT_X)" .check)" "plan-ask-guard"
report "SC-AK-2746 — требование начала — шлюз правил" "$(named "$START_TEXT" .check)" "skill-gate"
report "SC-AK-2746 — строка несёт версию 2" "$(named "$START_TEXT" .v)" "2"

suite_result "строка отказа"
