#!/usr/bin/env bash
# Проверки шагов плана, которые лгут о дереве.
# SC-AK-2541: рекурсивный поиск по корню или по `.claude` доходит до соседних копий в `.claude/worktrees` —
# ошибка плана; поиск ниже корня, `git grep` и `rg` без чтения скрытых и пропущенных каталогов проходят.
# SC-AK-2542: флаг, который проверка шага передаёт скрипту и которого нет в коде дерева на коммите плана, —
# ошибка плана: старый скрипт его молча пропускает. Проверка с `grep -q -- '<флаг>' <скрипт> &&` проходит,
# флаги самого node и флаги до `--` у pnpm и npm не судятся.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "проверки шагов плана"

CLAIMS="$CHECKS/plan-claims.mjs"

# Да или нет: ищет ли команда $1 рекурсивно по корню или по `.claude`.
recurses() {
    node --input-type=module -e "
const { recursesTree } = await import('$CLAIMS');
console.log(recursesTree(process.argv[1]) ? 'да' : 'нет');
" "$1"
}

# Неизвестные флаги команды $1 через пробел; $2 — флаги, которые код дерева знает, через запятую.
unknown() {
    node --input-type=module -e "
const { unknownFlags } = await import('$CLAIMS');
const known = new Set(process.argv[2].split(',').filter(Boolean));
console.log(unknownFlags(process.argv[1], (flag) => known.has(flag)).join(' ') || 'нет');
" "$1" "${2:-}"
}

# Ошибки плана с одним шагом: $1 — команда шага, $2 — флаги, которые знает код дерева.
faults() {
    node --input-type=module -e "
const { claimsFault } = await import('$CLAIMS');
const known = new Set(process.argv[2].split(',').filter(Boolean));
const steps = [{ number: '1.1', command: process.argv[1], expected: 'exit 0' }];
for (const fault of claimsFault({ text: '', steps, expect: {}, lines: () => null, coupling: () => null, flagKnown: (flag) => known.has(flag) })) console.log(fault);
" "$1" "${2:-}"
}

report "SC-AK-2541 — grep -rn по корню" "$(recurses "grep -rn 'x' .")" да
report "SC-AK-2541 — grep -R без пути" "$(recurses "grep -R x")" да
report "SC-AK-2541 — grep -r по .claude" "$(recurses "grep -r x .claude/")" да
report "SC-AK-2541 — grep -r внутри bash -c" "$(recurses "bash -c 'grep -rq x ./'")" да
report "SC-AK-2541 — rg -uu по корню" "$(recurses "rg -uu x")" да
report "SC-AK-2541 — rg --no-ignore по .claude" "$(recurses "rg --no-ignore x .claude")" да
report "SC-AK-2541 — grep -r ниже корня проходит" "$(recurses "grep -rn x projects/agent-kit")" нет
report "SC-AK-2541 — git grep проходит" "$(recurses "git grep -n x")" нет
report "SC-AK-2541 — rg по корню без скрытых проходит" "$(recurses "rg x .")" нет
report "SC-AK-2541 — grep -e без -r проходит" "$(recurses "grep -c -e x .claude/a.md")" нет
report "SC-AK-2541 — отказ называет git grep" "$(faults "grep -rn x ." | grep -c 'use `git grep`')" 1

report "SC-AK-2542 — неизвестный флаг node назван" "$(unknown "node tools/a.mjs --steps --json" --json)" --steps
report "SC-AK-2542 — флаг с =значением назван без значения" "$(unknown "node tools/a.mjs --since=2026-01-01")" --since
report "SC-AK-2542 — флаг под grep той же проверки проходит" "$(unknown "grep -q -- '--steps' tools/a.mjs && node tools/a.mjs --steps")" нет
report "SC-AK-2542 — флаги самого node не судятся" "$(unknown "node --input-type=module --import x tools/a.mjs")" нет
report "SC-AK-2542 — pnpm run после -- судится" "$(unknown "pnpm run session:time -- --rules")" --rules
report "SC-AK-2542 — npm run без -- не судится" "$(unknown "npm run check:all")" нет
report "SC-AK-2542 — grep после вызова не защищает" "$(unknown "node tools/a.mjs --steps; grep -q -- '--steps' tools/a.mjs")" --steps
report "SC-AK-2542 — grep через ; не защищает" "$(unknown "grep -q -- '--steps' tools/a.mjs; node tools/a.mjs --steps")" --steps
report "SC-AK-2542 — grep через || не защищает" "$(unknown "grep -q -- '--steps' tools/a.mjs || node tools/a.mjs --steps")" --steps
report "SC-AK-2542 — чужой флаг git не глушит флаг шага" "$(unknown "git diff --name-only && node tools/a.mjs --name")" --name
report "SC-AK-2542 — код node -e не скрипт" "$(unknown "node -e 'x' --steps")" нет
report "SC-AK-2542 — флаг стороннего инструмента после -- не судится" "$(node --input-type=module -e "
const { unknownFlags } = await import('$CLAIMS');
console.log(unknownFlags('pnpm run test -- --updateSnapshot', () => false, (name) => name !== 'test').join(' ') || 'нет');")" нет
report "SC-AK-2542 — известный флаг проходит" "$(unknown "node tools/a.mjs --json" --json)" нет
report "SC-AK-2542 — отказ называет проходящую форму" "$(faults "node tools/a.mjs --steps" | grep -c "grep -q -- '--steps' <script> && node tools/a.mjs --steps")" 1

# Флаг, который знает дерево на коммите: настройка его называет, текст плана — нет.
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
(cd "$TMP" && git init -q && printf '{"args": ["--configuration"]}\n' >project.json && printf 'Check: `node a.mjs --ghost`\n' >plan.md \
    && printf '{"scripts": {"x": "node a.mjs", "t": "jest"}}\n' >package.json && printf 'x\n' >a.mjs \
    && git add -A && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm base)
at() {
    node --input-type=module -e "
const { flagKnownAt } = await import('$CLAIMS');
console.log(flagKnownAt(process.argv[1], 'HEAD')(process.argv[2]) ? 'знает' : 'не знает');
" "$TMP" "$1"
}
report "SC-AK-2542 — флаг из настройки дерева известен" "$(at --configuration)" знает
report "SC-AK-2542 — флаг, который называет только текст, неизвестен" "$(at --ghost)" "не знает"
report "SC-AK-2542 — флаг ищется целым словом" "$(at --config)" "не знает"
# Скрипты пакета на коммите плана: `x` запускает node, `t` — сторонний инструмент.
of_package() {
    node --input-type=module -e "
const { claimsOf } = await import('$CLAIMS');
const steps = [{ number: '1.1', command: process.argv[2], expected: 'exit 0' }];
console.log(claimsOf({ root: process.argv[1], text: '', sha: 'HEAD', steps, expect: {} }).some((fault) => fault.includes('passes \`--new\`')) ? 'отказ' : 'нет');
" "$TMP" "$1"
}
report "SC-AK-2542 — флаг после -- у скрипта node из package.json судится" "$(of_package 'pnpm run x -- --new')" отказ
report "SC-AK-2542 — флаг после -- у стороннего инструмента не судится" "$(of_package 'pnpm run t -- --new')" нет

suite_result "проверки шагов плана"
