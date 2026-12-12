#!/usr/bin/env bash
# Сценарии SC-AK-2536 и SC-AK-2537: вызов роли после одного `cd` на абсолютный путь засчитан и в чтении
# плана, и в чтении диффа; другие формы `cd` не засчитаны, и отказ называет голую форму; подсказка велит
# отдельный вызов на каждую часть. Хост сбрасывает каталог роли, и роль ставит `cd` перед вызовом сама.
#
# Записи ролей подаются функциям проверок как в записи хоста: { agentType, finished, calls, answer }.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "чтение роли после cd"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
printf '# План\n\nстрока\n' >"$TMP/plan.md"
READ="$(node "$CHECKS/task-flow-script.mjs" plan-read "$TMP/plan.md" 2>&1)"
HASH="$(head -1 <<<"$READ" | cut -d' ' -f2)"
export READ HASH CHECKS

# Ответ проверки на запись роли с одним вызовом: $1 — команда, $2 — выражение над модулем `m` и записью `r`.
judge() {
    node --input-type=module -e '
        const m = await import(process.env.CHECKS + "/plan-proof.mjs");
        const r = { agentType: "product-strategist", finished: true, calls: [{ command: process.argv[1], output: process.env.READ }], answer: `Cause: probe\nPLAN-REVIEW ${process.env.HASH} ok` };
        console.log(eval(process.argv[2]));' "$1" "$2"
}
bare() { judge "$1" 'm.bareCall(process.argv[1]) ?? "null"'; }
counted() { judge "$1" 'm.readProof(r, process.env.HASH)?.whole ? "засчитан" : "нет"'; }
CALL="node tools/task-flow-script.mjs plan-read $TMP/plan.md"

# --- SC-AK-2536 — подсказка велит отдельный голый вызов на каждую часть -----------------------------
report "SC-AK-2536 — подсказка: вызов на часть, без пайпа и другой команды" \
    "$(judge "$CALL" 'm.planProofFault({ hash: process.env.HASH, roles: ["goal-critic"], records: [] }).text.includes("each as a call of its own") ? "названо" : "нет"')" названо

# --- SC-AK-2537 — один `cd` на абсолютный путь засчитан, другие формы нет ---------------------------
report "SC-AK-2537 — голый вызов остаётся как есть" "$(bare "$CALL")" "$CALL"
report "SC-AK-2537 — cd на абсолютный путь снимается" "$(bare "cd /abs/tree && $CALL")" "$CALL"
for form in 'cd rel && ' 'cd ~/x && ' 'cd "$X" && ' 'cd /a; ' 'cd /a && cd b && '; do
    report "SC-AK-2537 — «${form}» не снимается" "$(bare "${form}${CALL}")" null
done
report "SC-AK-2537 — чтение после cd на абсолютный путь засчитано" "$(counted "cd $TMP && $CALL")" засчитан
report "SC-AK-2537 — чтение после cd с пайпом не засчитано" "$(counted "cd $TMP && $CALL | head")" нет
report "SC-AK-2537 — чтение после cd с переменной не засчитано" "$(counted "cd $TMP && VAR=1 $CALL")" нет
report "SC-AK-2537 — отказ называет голую форму" \
    "$(judge "cd rel && $CALL" 'm.planProofFault({ hash: process.env.HASH, roles: ["product-strategist"], records: [r], cause: false }).text.includes("the bare form is") ? "названо" : "нет"')" названо

report "SC-AK-2537 — часть прочитана голой, другая после cd rel: отказ называет и счёт, и голую форму" \
    "$(judge "cd rel && $CALL" 'm.planProofFault({ hash: process.env.HASH, roles: ["product-strategist"], records: [{ ...r, calls: [...r.calls, { command: "'"$CALL"' --part 1", output: "PLAN-SHA256 " + process.env.HASH + " 1/2\nстрока\nPLAN-END " + process.env.HASH + " 1/2" }] }], cause: false }).text.match(/read \d+ of \d+ parts; the call .* the bare form is/) ? "названо" : "нет"')" названо

# Чтение диффа: одна часть, голая и после `cd`.
D=$(printf 'a%.0s' {1..64}) H=$(printf 'b%.0s' {1..64})
diff_counted() {
    node --input-type=module -e '
        const m = await import(process.env.CHECKS + "/plan-drift.mjs");
        const [d, h, command] = process.argv.slice(1);
        const r = { agentType: "qa-engineer", finished: true, calls: [{ command, output: `DIFF-SHA256 ${d} ${h} 1/1\nтекст\nDIFF-END ${d} ${h} 1/1` }], answer: `PLAN-DIFF ${d} ${h} match` };
        console.log(m.diffProofFault([r], { diff: d, hash: h }) === null ? "засчитан" : "нет");' "$D" "$H" "$1"
}
report "SC-AK-2537 — чтение диффа после cd на абсолютный путь засчитано" "$(diff_counted "cd /abs && node tools/task-flow-script.mjs plan-diff-read")" засчитан
report "SC-AK-2537 — чтение диффа после cd на относительный путь не засчитано" "$(diff_counted "cd rel && node tools/task-flow-script.mjs plan-diff-read")" нет

suite_result "чтение роли после cd"
