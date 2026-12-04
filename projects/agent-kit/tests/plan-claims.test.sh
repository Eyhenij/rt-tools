#!/usr/bin/env bash
# Сценарии SC-AK-2174…SC-AK-2179: заявления плана сверяются с деревом до чтения ролями. Проверка шага,
# которая ждёт код выхода набора тестов, бюджет ниже строк файла, неверное число зацепления «было», файл кода
# следа без числа зацепления и лишние новые пути Modules — ошибка плана.
#
# Решение судится на числах, которые подставляет набор: число строк и число связей приходят аргументом.
# Чтение дерева git и командой зацепления проверяет отдельный случай на временном дереве.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "заявления плана"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
CLAIMS="$CHECKS/plan-claims.mjs"
STEPS="$CHECKS/work-steps-lib.mjs"
EXPECT='{"exit":{"pattern":"^exit (\\d+)$","compare":"exit"},"line":{"pattern":"^`(.*)`$","compare":"line"},"regex":{"pattern":"^/(.*)/$","compare":"regex"},"number":{"pattern":"^(=|>=|<=) ?(-?\\d+)$","compare":"number"}}'

# План: $1 — строка Budget, $2 — строка Coupling, $3 — строка Code следа, $4 — проверка шага 1.1, $5 — строка Modules.
plan() {
    cat <<EOF
# Plan

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | ${5:-\`src/a.mjs:run\` — запуск} |
| Coupling | $2 |
| Budget | $1 |

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | $3 |
| Tests (правится) | \`tests/a.test.sh\` |

## Stages

### 1. Этап

- **Steps:**
    1. Шаг
       Check: ${4:-\`grep -q x src/a.mjs\` → exit 1}
EOF
}

# Ошибки решения: $1 — файл плана, $2 — строки по путям (JSON), $3 — связи по путям; «none» — команда не ответила.
claims() {
    node --input-type=module -e "
import { readFileSync } from 'node:fs';
const { claimsFault } = await import('$CLAIMS');
const { stepsOfPlan } = await import('$STEPS');
const [file, lines, links] = process.argv.slice(1).map((one, at) => (at === 0 ? readFileSync(one, 'utf8') : JSON.parse(one)));
const line = (path) => (path in lines ? lines[path] : null);
const coupling = (path) => (links[path] === 'none' ? undefined : path in links ? links[path] : null);
for (const fault of claimsFault({ text: file, steps: stepsOfPlan(file), expect: $EXPECT, lines: line, coupling })) console.log(fault);
" "$@" 2>&1
}
count() { [ -z "$1" ] && echo 0 || printf '%s\n' "$1" | grep -c .; }
has() { printf '%s' "$1" | grep -qF -- "$2" && echo названо || echo 'не названо'; }

P="$TMP/plan.md"
GOOD_BUDGET='`src/a.mjs` up to 10 lines; new code files: 0; new dependencies: 0'
GOOD_COUPLING='`src/a.mjs` outgoing 2 → 3'
GOOD_CODE='`src/a.mjs`, `src/data.json`'
LINES='{"src/a.mjs":8}'
LINKS='{"src/a.mjs":2}'

plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2179 — план, чьи заявления держатся, — без ошибок" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0

# --- SC-AK-2174 — проверка шага ждёт код выхода набора тестов ----------------------------------------
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`bash tests/a.test.sh` → exit 1' >"$P"
out="$(claims "$P" "$LINES" "$LINKS")"
report "SC-AK-2174 — набор с ожиданием exit 1 — ошибка шага" "$(has "$out" 'the check of step 1.1 runs a test suite')" названо
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`pnpm exec nx test @rt/a` → exit 0' >"$P"
report "SC-AK-2174 — nx test с ожиданием exit 0 — ошибка шага" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 1
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`bash tests/a.test.sh` → /^a: \d+ ok, 0 провалов$/' >"$P"
report "SC-AK-2174 — набор по числу пройденных случаев — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`grep -q x src/a.mjs` → exit 1' >"$P"
report "SC-AK-2174 — grep -q с ожиданием exit 1 — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0

# --- SC-AK-2175 — бюджет ниже строк файла -------------------------------------------------------------
plan '`src/a.mjs` up to 5 lines; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
out="$(claims "$P" "$LINES" "$LINKS")"
report "SC-AK-2175 — up to 5 при 8 строках — ошибка" "$(has "$out" 'gives `src/a.mjs` up to 5 lines, and the file has 8 now')" названо
plan '`src/a.mjs` up to 5 lines — сокращается; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2175 — «сокращается» — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan '`src/a.mjs` plus 2; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2175 — plus N — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan '`src/a.mjs` up to 10 lines; `src/new.mjs` up to 3; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2175 — новый файл в бюджете — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0

# --- SC-AK-2176 — число зацепления «было» расходится с командой ---------------------------------------
plan "$GOOD_BUDGET" '`src/a.mjs` outgoing 1 → 3' "$GOOD_CODE" >"$P"
out="$(claims "$P" "$LINES" "$LINKS")"
report "SC-AK-2176 — было 1 при счёте 2 — ошибка" "$(has "$out" 'gives `src/a.mjs` outgoing 1 before the work, and the coupling command counts 2')" названо
report "SC-AK-2176 — команда не ответила — ошибка" "$(has "$(claims "$P" "$LINES" '{"src/a.mjs":"none"}')" 'the coupling command did not answer')" названо
plan "$GOOD_BUDGET" "$GOOD_COUPLING; \`src/new.mjs\` outgoing 0 → 1" "$GOOD_CODE, \`src/new.mjs\`" >"$P"
report "SC-AK-2176 — новый файл считается с нуля — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0

# --- SC-AK-2177 — файл кода следа без числа зацепления ------------------------------------------------
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE, \`src/b.sh\`" >"$P"
out="$(claims "$P" '{"src/a.mjs":8,"src/b.sh":4}' '{"src/a.mjs":2,"src/b.sh":1}')"
report "SC-AK-2177 — хук без числа — ошибка" "$(has "$out" 'names `src/b.sh` in the footprint of code')" названо
report "SC-AK-2177 — файл, которого команда не читает, — проход" "$(count "$(claims "$P" '{"src/a.mjs":8,"src/b.sh":4}' "$LINKS")")" 0
report "SC-AK-2177 — строка тестов следа не судится" "$(has "$out" 'tests/a.test.sh')" 'не названо'

# --- SC-AK-2178 — лишние новые пути Modules ----------------------------------------------------------
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '' '`src/a.mjs:run` — запуск; `src/n1.mjs:x` — одно; `src/n2.mjs:y` — другое' >"$P"
out="$(claims "$P" "$LINES" "$LINKS")"
report "SC-AK-2178 — два новых пути при обещанном 0 — ошибка" "$(has "$out" 'names 2 new paths in Modules and promises «new code files: 0»')" названо
plan '`src/a.mjs` up to 10 lines; new code files: 2; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" '' '`src/a.mjs:run` — запуск; `src/n1.mjs:x` — одно; `src/n2.mjs:y` — другое' >"$P"
report "SC-AK-2178 — обещано 2 — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0

# --- Чтение дерева: число строк коммита и счёт команды зацепления ------------------------------------
R="$TMP/tree"
mkdir -p "$R/src" "$R/tools" && cd "$R" || exit 1
git init -q -b main
printf '1\n2\n3\n4\n5\n6\n7\n8\n' >src/a.mjs
cat >tools/check-coupling.mjs <<'EOF'
const arg = process.argv[2] ?? '';
if (arg.startsWith('--base=')) process.exit(0);
const path = arg.replace('--module=', '');
if (path === 'src/a.mjs') console.log('src/a.mjs: incoming 0, outgoing 2, past an entry 0');
else { console.error(`check-coupling: the module «${path}» is not among 1 read`); process.exit(1); }
EOF
git add -A && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm base
plan '`src/a.mjs` up to 5 lines; new code files: 0; new dependencies: 0' '`src/a.mjs` outgoing 1 → 3' "$GOOD_CODE" >"$P"
out="$(node --input-type=module -e "
import { readFileSync } from 'node:fs';
const { claimsOf } = await import('$CLAIMS');
const { stepsOfPlan } = await import('$STEPS');
const text = readFileSync('$P', 'utf8');
for (const fault of claimsOf({ root: process.cwd(), text, sha: 'HEAD', steps: stepsOfPlan(text), expect: $EXPECT })) console.log(fault);
" 2>&1)"
report "claimsOf — строки берутся с коммита" "$(has "$out" 'the file has 8 now')" названо
report "claimsOf — связи берутся у команды дерева" "$(has "$out" 'the coupling command counts 2')" названо
cd - >/dev/null || exit 1

suite_result "заявления плана"
