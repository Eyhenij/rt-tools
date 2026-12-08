#!/usr/bin/env bash
# Сценарии SC-AK-2184, SC-AK-2185 и SC-AK-2280: запуск плана — предел, наборы строки «Вход» разом и
# заменённая проверка шага. Дерево и помощники — из `plan-proof-lib.sh`.
. "$(dirname "${BASH_SOURCE[0]}")/plan-proof-lib.sh"

echo "гейт плана: запуск"

# --- SC-AK-2184 — предел запуска плана называет шаг или набор ----------------------------------------------
# Наборы строки Input идут раньше шагов: долгий шаг проверяется планом без набора.
mkdir -p "$R/t" && printf 'sleep 3\n' >"$R/t/slow.test.sh"
ran_out() {
    node_in "
const { runPlanText, PLAN_RUN_LIMIT_MS } = await import('$CHECKS/plan-run.mjs');
const steps = { ofPlan: () => [{ number: '1.1', command: '$1', expected: 'exit 0' }] };
const lines = await runPlanText({ text: '| Input | ${2:-\`t/slow.test.sh\`} |', hash: 'h', steps, expect: {}, root: '$R', limitMs: 1000 });
console.log(\`\${PLAN_RUN_LIMIT_MS < 180000} \${lines.filter((line) => / timeout\$/.test(line)).join(' / ')}\`);"
}
report "SC-AK-2184 — долгая проверка шага — строка шага и конец с timeout" "$(ran_out 'sleep 3' 'нет набора')" 'true STEP 1.1 timeout / PLAN-RUN-END h 1/1 timeout'
report "SC-AK-2184 — долгий набор строки «Вход» — строка набора и конец с timeout" "$(ran_out 'true')" 'true SUITE t/slow.test.sh timeout / PLAN-RUN-END h 1/1 timeout'

# --- SC-AK-2280 — наборы строки «Вход» идут разом, в корне дерева, каждый в остатке предела ----------------
printf 'sleep 3\ntest -f t/a.test.sh\n' >"$R/t/a.test.sh" && cp "$R/t/a.test.sh" "$R/t/b.test.sh"
together() {
    (cd "$R/t" && node --input-type=module -e "const { runPlanText } = await import('$CHECKS/plan-run.mjs');
const start = Date.now(), lines = await runPlanText({ text: '| Input | \`t/a.test.sh\`, \`t/b.test.sh\` |', hash: 'h', steps: { ofPlan: () => [] }, expect: {}, root: '$R', limitMs: $1 });
console.log(\`\${Date.now() - start < $2} \${lines.join(' / ')}\`);" 2>&1)
}
report "SC-AK-2280 — два набора по 3 с — меньше 6 с, оба зелёные в корне" "$(together 20000 6000)" 'true SUITE t/a.test.sh green / SUITE t/b.test.sh green / PLAN-RUN-END h 1/1'
report "SC-AK-2280 — два набора за пределом — две строки и конец с timeout" "$(together 1000 2000)" 'true SUITE t/a.test.sh timeout / SUITE t/b.test.sh timeout / PLAN-RUN-END h 1/1 timeout'
got="$(node_in "const { runPlanText } = await import('$CHECKS/plan-run.mjs');
console.log((await runPlanText({ text: '', hash: 'h', steps: { ofPlan: () => [{ number: '1.1', command: 'echo x timeout', expected: 'exit 0' }] }, expect: {}, root: '$R' })).at(-1));")"; report "SC-AK-2280 — вывод шага на слове timeout не ставит timeout концу" "$got" 'PLAN-RUN-END h 1/1'
got="$(node_in "const { effectivePlan } = await import('$ASSETS/task-flow/source/plan-text.mjs');
console.log(effectivePlan('# P\n', '- **Файл добавлен:** \`a.mjs\` — x  y\n').includes('x  y'));")"; report "SC-AK-2281 — однострочный «Файл добавлен» в конце хода не сжат" "$got" true
rm -rf "$R/t"
got="$(node_in "
const { runProof } = await import('$CHECKS/plan-proof.mjs');
const r = (output) => runProof({ finished: true, calls: [{ command: 'node tools/task-flow-script.mjs plan-run p.md', output }] }, 'h');
console.log([r('STEP 1.2 timeout\nPLAN-RUN-END h 1/1 timeout'), r('SUITE a.test.sh timeout\nPLAN-RUN-END h 1/1 timeout')].join(' / '));
")"
report "SC-AK-2184 — доказательство называет место предела" "$got" 'timeout on step 1.2 / timeout on suite a.test.sh'
got="$(node_in "
const { planProofFault } = await import('$CHECKS/plan-proof.mjs');
const h = (await import('node:crypto')).createHash('sha256').update('x\\n').digest('hex');
const call = (command, output) => ({ command: 'node tools/task-flow-script.mjs ' + command + ' p.md', output });
const calls = [call('plan-read', 'PLAN-SHA256 ' + h + ' p.md 1/1\\nx\\nPLAN-END ' + h + ' 1/1'), call('plan-run', 'STEP 1.2 timeout\\nPLAN-RUN-END ' + h + ' 1/1 timeout')];
console.log(planProofFault({ hash: h, roles: ['qa-engineer'], records: [{ agentType: 'qa-engineer', finished: true, calls }] })?.missing?.[0]?.prompt ?? '');
")"
report "SC-AK-2184 — подсказка при пределе велит укоротить проверку, а не повторить запуск" "$(printf '%s' "$got" | grep -c 'step 1.2 outlives the limit of the run — shorten it in the plan')" 1

# --- SC-AK-2185 — запуск плана гоняет заменённую проверку шага ---------------------------------------------
cat >"$TMP/replaced.md" <<'PLAN'
# Plan

## Stages

### 1. Run

- **Steps:**
    1. A step whose check the owner replaced
       Check: `false` → exit 0

## Revisions

- **Проверка шага 1.1 заменена:** `true` → exit 0
PLAN
run="$(eng plan-run "$TMP/replaced.md")"
report "SC-AK-2185 — замена из хода работы — шаг зелёный по новой команде" "$(printf '%s' "$run" | grep -c '^STEP 1.1 green')" 1
sed -i.bak '/^## Revisions$/d' "$TMP/replaced.md"
report "SC-AK-2185 — строка замены вне раздела Revisions — шаг гоняет свою команду" "$(eng plan-run "$TMP/replaced.md" | grep -c '^STEP 1.1 red')" 1

suite_result "гейт плана: запуск"
