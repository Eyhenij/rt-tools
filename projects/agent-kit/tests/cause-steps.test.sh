#!/usr/bin/env bash
# Сценарии SC-AK-2269…SC-AK-2272, SC-AK-2545, SC-AK-2547 и SC-AK-2548: причину держит машина на каждом шаге хода задачи. Окно о плане задачи и выход
# из режима плана судят строку причины плана и разбора; ответ роли о плане называет причину; ответ о сверке
# итога с планом говорит, как причина снята.
#
# Дерево с главной веткой и веткой задачи строится во временной папке; записи ролей несут настоящий вывод
# движка, как их пишет хост.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "причина на каждом шаге"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_FLOW_TASKS_DIR
ENGINE="$CHECKS/task-flow-script.mjs"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
BR=RT-1-probe F="docs/tasks/RT-1-probe" R="$TMP/tree"
CAUSE='**Cause:** the probe broke — #1'
PLAN="# Plan

$CAUSE

## Stages

### 1. Probe

- **Steps:**
    1. A probe
       Check: \`true\` → exit 0
"

# Дерево: на ветке задачи план $1 и разбор $2 одним коммитом; «-» вместо разбора — разбора нет.
tree() {
    rm -rf "$R" && mkdir -p "$R" && cd "$R" || exit 1
    git init -q -b main && "${G[@]}" commit -q --allow-empty -m base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb "$BR" && mkdir -p "$F" && printf '%s' "$1" >"$F/plan.md"
    [ "$2" = - ] || printf '# Grill\n\n> просьба\n\n%s\n' "$2" >"$F/grill.md"
    git add -A && "${G[@]}" commit -qm plan && cd - >/dev/null || exit 1
}
eng() { (cd "$R" && node "$ENGINE" "$@" 2>&1); }
# Запись роли: $1 — роль, $2 — ответ, дальше — аргументы движка.
rec() {
    local type="$1" answer="$2" calls='[]' a
    shift 2
    for a in "$@"; do calls="$(jq -c --arg c "node tools/task-flow-script.mjs $a" --arg o "$(eng $a)" '. + [{command:$c,output:$o}]' <<<"$calls")"; done
    jq -cn --arg t "$type" --arg a "$answer" --argjson c "$calls" '{agentType:$t,finished:true,calls:$c,answer:$a}'
}
# Ответ гейта: $1 — инструмент (окно точной формы или выход с планом $3), $2 — записи роли qa-engineer.
ask() {
    local input
    if [ "$1" = exit ]; then input="$(jq -cn --arg p "$3" '{tool_name:"ExitPlanMode",tool_input:{plan:$p}}')"; else input="$(jq -cn --argjson t "$(eng plan-window)" '{tool_name:"AskUserQuestion",tool_input:$t}')"; fi
    # Хук всегда передаёт вызовы сессии: проход окна идёт с отдачей файла плана, как в бою.
    local h; h="$(eng plan-read "$F/plan.md" | head -1 | cut -d' ' -f2)"
    (cd "$R" && node --input-type=module -e "
const { planAsk } = await import('$CHECKS/plan-commands.mjs');
const git = (await import('$ASSETS/task-flow/source/git.mjs')).open();
const hand = { name: 'SendUserFile', input: { files: ['.claude/handoff/plan-${h:0:12}.md'], display: 'render' }, blocked: false, failed: false };
const ctx = { input: $input, git, root: '$R', marksDir: '$TMP/marks', tasksDir: 'docs/tasks', holds: () => ${HOLDS:-false}, ready: () => ({ planSha256: '$h' }), records: () => [${2:-}], roles: () => ['qa-engineer'],
    handed: { tool: 'SendUserFile', dir: '.claude/handoff', calls: () => [hand] } };
console.log(planAsk(ctx).text || 'PASS');" 2>&1)
}
has() { case "$1" in *"$2"*) echo названо ;; *) echo "${1:-молчит}" ;; esac; }
qa() { rec qa-engineer "$1
PLAN-REVIEW $(eng plan-read "$F/plan.md" | head -1 | cut -d' ' -f2) ok" "plan-read $F/plan.md" "plan-run $F/plan.md"; }

# --- SC-AK-2269 — окно о плане задачи и выход из режима плана судят строку причины плана ---------------
tree "${PLAN/$CAUSE/}" "$CAUSE"
report "SC-AK-2269 — план без строки причины — окно отказано" "$(has "$(ask window)" 'plan header carries no cause line')" названо
report "SC-AK-2269 — план режима без строки причины — выход отказан" "$(has "$(ask exit '' '# План режима')" 'the exit from plan mode: the plan header carries no cause line')" названо
tree "$PLAN" "$CAUSE"
report "SC-AK-2269 — план и разбор со строкой — дальше судит чтение ролями" "$(has "$(ask window)" 'not proven for')" названо

# --- SC-AK-2270 — разбор просьбы несёт строку причины -------------------------------------------------
tree "$PLAN" 'причина не названа'
report "SC-AK-2270 — разбор без строки причины — окно отказано" "$(has "$(ask window)" 'the grill carries no cause line')" названо
report "SC-AK-2270 — разбор без строки причины — выход отказан" "$(has "$(ask exit '' "$PLAN")" 'the grill carries no cause line')" названо
tree "$PLAN" -
report "SC-AK-2270 — разбора нет — разбор не судится" "$(has "$(ask window)" 'not proven for')" названо

# --- SC-AK-2271 — ответ роли о плане называет причину ---------------------------------------------------
tree "$PLAN" "$CAUSE"
report "SC-AK-2271 — ответ ok без строки «Cause:» — окно отказано с подсказкой" "$(has "$(ask window "$(qa 'прочитано')")" 'give the cause as a line')" названо
report "SC-AK-2271 — строка-заглушка «Cause: <…>» — окно отказано" "$(has "$(ask window "$(qa 'Cause: <what is broken at the root>')")" 'names no cause')" названо
report "SC-AK-2271 — ответ называет причину — окно стоит" "$(ask window "$(qa 'Cause: the probe broke')")" PASS
report "SC-AK-2271 — пустая строка «Cause:» перед вердиктом — окно отказано" "$(has "$(ask window "$(qa 'Cause:')")" 'names no cause')" названо
report "SC-AK-2271 — причина начинается с кода — окно стоит" "$(ask window "$(qa 'Cause: `probe` broke')")" PASS
fault() { (cd "$R" && node --input-type=module -e "const { planProofFault } = await import('$CHECKS/plan-proof.mjs'); const r = [$1]; console.log(planProofFault({ hash: '$(eng plan-read "$F/plan.md" | head -1 | cut -d' ' -f2)', grillHash: '$(eng plan-read "$F/grill.md" | head -1 | cut -d' ' -f2)', roles: [r[0].agentType], records: r, grillFile: '$F/grill.md', $2 })?.text ?? 'PASS');" 2>&1); }
GC() { rec goal-critic "$1
PLAN-REVIEW $(eng plan-read "$F/grill.md" | head -1 | cut -d' ' -f2) ok" "plan-read $F/grill.md"; }
report "SC-AK-2271 — goal-critic о разборе без «Cause:» — отказ" "$(has "$(fault "$(GC 'прочитано')" '')" 'goal-critic — the answer names no cause')" названо
report "SC-AK-2271 — goal-critic о разборе с причиной — проход" "$(fault "$(GC 'Cause: the probe broke')" '')" PASS
report "SC-AK-2271 — список старых меток (cause: false) — ответ без «Cause:» доказывает чтение" "$(fault "$(qa 'прочитано')" 'cause: false')" PASS
tree "${PLAN/$CAUSE/}" "$CAUSE"
report "SC-AK-2269 — отметка держит план — окно о нём отказано, причина не судится" "$(has "$(HOLDS=true ask window)" 'already holds this plan text')" названо
# Список старых меток пишет окно: метка, чьё окно прочитал qa-engineer ответом без «Cause:», остаётся в списке.
tree "$PLAN" "$CAUSE"
rm -rf "$TMP/marks" && mkdir -p "$TMP/marks/approval" && : >"$TMP/old.jsonl"
printf '{"plan":"%s","planPath":"%s/plan.md","place":{"record":"%s","uuid":"u"}}\n' "$(git -C "$R" rev-parse HEAD)" "$F" "$TMP/old.jsonl" >"$TMP/marks/approval/RT-9-old.json"
ask window "$(qa 'прочитано')" >/dev/null
report "SC-AK-2271 — старая метка с ответом без «Cause:» остаётся в списке старых меток" "$(jq -r '[.[].branch] | join(",")' "$TMP/marks/approval-legacy.json")" RT-9-old

# --- SC-AK-2272 — ответ о сверке итога говорит, как снята причина --------------------------------------
proof() {
    node --input-type=module -e "
const { diffProofFault } = await import('$CHECKS/plan-drift.mjs');
const d = 'a'.repeat(64), h = 'b'.repeat(64);
const call = { command: 'node tools/task-flow-script.mjs plan-diff-read', output: 'DIFF-SHA256 ' + d + ' ' + h + ' 1/1\nтело\nDIFF-END ' + d + ' ' + h + ' 1/1' };
const answer = '$1' + 'PLAN-DIFF ' + d + ' ' + h + ' match';
console.log(diffProofFault([{ agentType: 'qa-engineer', finished: true, calls: [call], answer }], { diff: d, hash: h, cause: $2 }) ?? 'PASS');" 2>&1
}
report "SC-AK-2272 — план с причиной, ответ без «Cause removed:» — отправка отказана" "$(has "$(proof 'Сверено.\n' true)" 'не сказала, как снята причина')" названо
report "SC-AK-2272 — ответ говорит, как снята причина — отправка проходит" "$(proof 'Cause removed: the probe runs — the suite\n' true)" PASS
report "SC-AK-2272 — строка начинается с кода — отправка проходит" "$(proof 'Cause removed: `planAsk` refuses — the suite\n' true)" PASS
report "SC-AK-2272 — пустая строка «Cause removed:» — отправка отказана" "$(has "$(proof 'Cause removed:\n' true)" 'не сказала, как снята причина')" названо
report "SC-AK-2272 — заглушка в обратных кавычках — отправка отказана" "$(has "$(proof 'Cause removed: `<how>`\n' true)" 'не сказала, как снята причина')" названо
report "SC-AK-2272 — план без строки причины — строка не требуется" "$(proof 'Сверено.\n' false)" PASS

# --- SC-AK-2545 — незаконченное чтение qa-engineer названо своим отказом -------------------------------
lacks() { case "$1" in *"$2"*) echo названо ;; *) echo 'не названо' ;; esac; }
reading() {
    node --input-type=module -e "
const { diffProofFault } = await import('$CHECKS/plan-drift.mjs');
const d = 'a'.repeat(64), h = 'b'.repeat(64);
const call = { command: '$1', output: '${3:-}' === 'empty' ? '' : 'DIFF-SHA256 ' + ('${2:-}' || d) + ' ' + h + ' 1/2\nтело' };
console.log(diffProofFault([{ agentType: 'qa-engineer', finished: false, calls: [call], answer: '' }], { diff: d, hash: h, cause: true }) ?? 'PASS');" 2>&1
}
report "SC-AK-2545 — чтение идёт — отказ называет идущее чтение" "$(has "$(reading 'node tools/task-flow-script.mjs plan-diff-read')" 'чтение qa-engineer ещё идёт')" названо
report "SC-AK-2545 — идущее чтение не названо пропущенным" "$(lacks "$(reading 'node tools/task-flow-script.mjs plan-diff-read')" 'роль не сверила итог')" 'не названо'
report "SC-AK-2545 — первый вызов чтения ещё без вывода — отказ называет идущее чтение" "$(has "$(reading 'node tools/task-flow-script.mjs plan-diff-read' '' empty)" 'чтение qa-engineer ещё идёт')" названо
report "SC-AK-2545 — незаконченное чтение прежнего диффа — отказ о пропущенной сверке" "$(has "$(reading 'node tools/task-flow-script.mjs plan-diff-read' "$(printf 'c%.0s' $(seq 64))")" 'роль не сверила итог')" названо
report "SC-AK-2545 — незаконченная запись без чтения диффа — отказ о пропущенной сверке" "$(has "$(reading 'git diff')" 'роль не сверила итог')" названо

# --- SC-AK-2547, SC-AK-2548 — законченное, но не засчитанное чтение называет свой ход ----------------------
answered() {
    node --input-type=module -e "
const { diffProofFault } = await import('$CHECKS/plan-drift.mjs');
const d = 'a'.repeat(64), h = 'b'.repeat(64), old = 'c'.repeat(64);
const said = { diff: '$2' === 'old-diff' ? old : d, plan: '$2' === 'old-plan' ? old : h };
const call = { command: '$1', output: 'DIFF-SHA256 ' + said.diff + ' ' + said.plan + ' 1/${3:-1}\nтело' + ('${3:-1}' === '1' ? '\nDIFF-END ' + said.diff + ' ' + said.plan + ' 1/1' : '') };
const answer = 'Cause removed: the probe runs — the suite\nPLAN-DIFF ' + said.diff + ' ' + said.plan + ' match';
console.log(diffProofFault([{ agentType: 'qa-engineer', finished: true, calls: [call], answer }], { diff: d, hash: h, cause: true }) ?? 'PASS');" 2>&1
}
BARE='node tools/task-flow-script.mjs plan-diff-read'
report "SC-AK-2547 — ответ о прежнем диффе — отказ велит читать заново после коммита" "$(has "$(answered "$BARE" old-diff)" 'ответ сверил прежний дифф: коммит после чтения его сдвинул')" названо
report "SC-AK-2547 — ответ о прежнем плане — отказ называет план" "$(has "$(answered "$BARE" old-plan)" 'ответ сверил прежний план')" названо
report "SC-AK-2547 — ответ о прежнем диффе — шаблон формы не печатается" "$(lacks "$(answered "$BARE" old-diff)" 'по всем частям')" 'не названо'
report "SC-AK-2548 — чтение через конвейер, ответ о текущем диффе (форма RT-4124) — отказ называет голую команду" "$(has "$(answered "$BARE | grep DIFF" current)" 'текущий дифф прочитан не голой командой')" названо
report "SC-AK-2548 — чтение с приставкой — тот же отказ, прежняя фраза на месте" "$(has "$(answered "cd . && $BARE" current)" 'роль не сверила итог с планом — текущий дифф прочитан не голой командой')" названо
report "SC-AK-2548 — голое чтение одной части из двух — отказ велит дочитать части" "$(has "$(answered "$BARE" current 2)" 'прочитаны не все части текущего диффа')" названо
report "SC-AK-2547 — план с причиной — отказ называет строку «Cause removed:» и последнюю строку ответа" "$(has "$(answered "$BARE" old-diff)" 'в ответе строка `Cause removed:')" названо
report "SC-AK-2548 — план с причиной — отказ о конвейере тоже называет строку «Cause removed:»" "$(has "$(answered "$BARE | grep DIFF" current)" 'в ответе строка `Cause removed:')" названо
report "SC-AK-2548 — полное голое чтение и верный ответ — отправка проходит" "$(answered "$BARE" current)" PASS

suite_result "причина на каждом шаге"
