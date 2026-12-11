#!/usr/bin/env bash
# Сценарии SC-AK-2713–SC-AK-2717: полный прогон наборов пакета не делает одну работу дважды — сборку
# бинарника, вложенный набор, пробы таблицы решений — и общие файлы хуков не запускают программу там,
# где хватает средств bash. Прогон судится на пакете-образце: настоящие `run.sh`, `lib.sh` и
# `select-suites.sh` рядом с наборами в одну строку.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "время прогона наборов"

TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TMP="$(mktemp -d)" || exit 1
TMP="$(cd "${TMP:?}" && pwd -P)" || exit 1
trap 'rm -rf "${TMP:?}"' EXIT

# --- пакет-образец --------------------------------------------------------------------------------
# Подставной cargo пишет строку в журнал и кладёт бинарник крейта, в папке которого его позвали.
cat >"$TMP/cargo" <<'SH'
#!/usr/bin/env bash
echo built >>"$FIXTURE_LOG/cargo"
while [ $# -gt 0 ]; do [ "$1" = --manifest-path ] && manifest="$2"; shift; done
mkdir -p "${manifest%/*}/target/debug"
printf '#!/bin/sh\n' >"${manifest%/*}/target/debug/rt-kit"
chmod +x "${manifest%/*}/target/debug/rt-kit"
SH
chmod +x "$TMP/cargo"

# Пакет в папке $1: каталоги, которые читает обвязка, и наборы a, b, c. Набор пишет в журнал своё имя,
# путь бинарника и git, который он видит.
package() {
    local kit="$1/projects/agent-kit" name
    mkdir -p "$kit/tests" "$kit/assets/hooks" "$kit/assets/checks" "$kit/assets/defaults" "$kit/rust"
    cp "$TESTS/run.sh" "$TESTS/lib.sh" "$TESTS/select-suites.sh" "$kit/tests/"
    : >"$kit/rust/Cargo.toml"
    for name in a b c; do
        printf '#!/usr/bin/env bash\n. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"\necho "%s" >>"$FIXTURE_LOG/ran"\necho "$RT_KIT_BIN" >>"$FIXTURE_LOG/bin"\ncommand -v git >>"$FIXTURE_LOG/git"\nd="$(mktemp -d)"; git init -q "$d"; [ -d "$d/.git/hooks" ] && echo hooks >>"$FIXTURE_LOG/template"\necho "набор %s"\n' \
            "$name" "$name" >"$kit/tests/$name.test.sh"
    done
}

# Вызов в чистом окружении прогона, журнал — новый каталог. Первые слова — переменные, дальше команда.
fresh() {
    FIXTURE_LOG="$(mktemp -d "$TMP/log.XXXXXX")"
    export FIXTURE_LOG
    env -u KIT_SUITES_BIN -u KIT_PROBES_DIR CARGO="$TMP/cargo" TMPDIR="$TMP/tmp" "$@"
}
logged() { paste -s -d ' ' "$FIXTURE_LOG/$1" 2>/dev/null; }
lines() { grep -c . "$FIXTURE_LOG/$1" 2>/dev/null || true; }

mkdir -p "$TMP/tmp"
package "$TMP/one"
KIT="$TMP/one/projects/agent-kit"

# --- SC-AK-2713 — бинарник собирается один раз за прогон --------------------------------------------
fresh bash "$KIT/tests/run.sh" >/dev/null 2>&1
report "SC-AK-2713 — прогон трёх наборов собирает бинарник один раз" "$(lines ran)|$(lines cargo)" '3|1'
report "SC-AK-2714 — git прогона заводит репозиторий с каталогом хуков" "$(lines template)" 3
report "SC-AK-2713 — каждый набор получил бинарник своего пакета" "$(sort -u "$FIXTURE_LOG/bin")" "$KIT/assets/../rust/target/debug/rt-kit-suites"
# Бинарник, названный окружением до прогона, мог быть собран до правки: прогон собирает свой.
fresh KIT_SUITES_BIN="$KIT/assets/../rust/target/debug/rt-kit-suites" bash "$KIT/tests/run.sh" >/dev/null 2>&1
report "SC-AK-2713 — прогон не верит бинарнику из окружения" "$(lines cargo)" 1
fresh bash "$KIT/tests/a.test.sh" >/dev/null 2>&1
report "SC-AK-2713 — набор без прогона собирает бинарник сам" "$(lines cargo)" 1
package "$TMP/two"
fresh KIT_SUITES_BIN="$KIT/assets/../rust/target/debug/rt-kit-suites" bash "$TMP/two/projects/agent-kit/tests/a.test.sh" >/dev/null 2>&1
report "SC-AK-2713 — копия пакета в другой папке чужой бинарник не берёт" \
    "$(lines cargo)|$(logged bin)" "1|$TMP/two/projects/agent-kit/assets/../rust/target/debug/rt-kit-suites"
rm -f "$KIT/rust/target/debug/rt-kit-suites"
fresh KIT_SUITES_BIN="$KIT/assets/../rust/target/debug/rt-kit-suites" bash "$KIT/tests/a.test.sh" >/dev/null 2>&1
report "SC-AK-2713 — путь без файла на диске ведёт к сборке" "$(lines cargo)" 1

# Прогон подключает обвязку, а она снимает переменные RT_: входы самого прогона должны остаться.
G="git -C $TMP/one -c user.name=t -c user.email=t@t -c commit.gpgsign=false"
git init -q "$TMP/one" && $G add -A && $G commit -q -m base
printf '# правка\n' >>"$KIT/tests/b.test.sh" && $G commit -q -am edit
fresh RT_SUITES_BASE=HEAD~1 bash "$KIT/tests/run.sh" >/dev/null 2>&1
report "SC-AK-2713 — база отбора наборов доходит до прогона" "$(logged ran)" b

# --- SC-AK-2714 — длинный набор начинается первым, git — без обёртки ---------------------------------
SECONDS_FILE="$TMP/tmp/rt-kit-suites/seconds"
printf '1 a.test.sh\n9 b.test.sh\n' >"$SECONDS_FILE"
out="$(fresh RT_SUITES_JOBS=1 bash "$KIT/tests/run.sh" 2>/dev/null)"
printf '%s\n' "$out" >"$TMP/out"
printf '1 a.test.sh\n9 b.test.sh\n' >"$SECONDS_FILE"
fresh RT_SUITES_JOBS=1 bash "$KIT/tests/run.sh" >/dev/null 2>&1
report "SC-AK-2714 — первым идёт набор без записи, за ним самый долгий" "$(logged ran)" 'c b a'
report "SC-AK-2714 — вывод стоит в прежнем порядке" "$(grep '^набор' "$TMP/out" | paste -s -d ' ' -)" 'набор a набор b набор c'
report "SC-AK-2714 — секунды записаны по разу на набор" "$(awk '{ print $2 }' "$SECONDS_FILE" | sort | paste -s -d ' ' -)" 'a.test.sh b.test.sh c.test.sh'
# Ждущий набор идёт рядом с местами: в одном месте c ждёт w, а w по порядку стоит за ним.
package "$TMP/w"
WK="$TMP/w/projects/agent-kit/tests"
printf '#!/usr/bin/env bash\n# rt-suite-waits: образец\ntouch "$FIXTURE_LOG/w-up"\n' >"$WK/w.test.sh"
printf '#!/usr/bin/env bash\nfor i in 1 2 3 4 5 6 7 8; do [ -e "$FIXTURE_LOG/w-up" ] && break; sleep 0.5; done\n[ -e "$FIXTURE_LOG/w-up" ] && echo saw >>"$FIXTURE_LOG/seen"\n' >"$WK/c.test.sh"
mkdir -p "$TMP/wtmp"
fresh RT_SUITES_JOBS=1 TMPDIR="$TMP/wtmp" bash "$WK/run.sh" >"$TMP/wout" 2>&1
report "SC-AK-2714 — ждущий набор не ждёт места" "$(logged seen)|$(tail -1 "$TMP/wout")" 'saw|ВСЕ НАБОРЫ ЗЕЛЁНЫЕ'

mkdir -p "$TMP/wrapped" "$TMP/real"
printf '#!/bin/sh\necho "%s/real/git"\n' "$TMP" >"$TMP/wrapped/xcrun"
printf '#!/bin/sh\n' | tee "$TMP/wrapped/git" >"$TMP/real/git"
chmod +x "$TMP/wrapped/xcrun" "$TMP/wrapped/git" "$TMP/real/git"
fresh RT_SUITES_JOBS=1 PATH="$TMP/wrapped:$PATH" KIT_GIT_WRAPPER="$TMP/wrapped/git" bash "$KIT/tests/run.sh" >/dev/null 2>&1
report "SC-AK-2714 — вместо обёртки набор видит git прогона" "$(sort -u "$FIXTURE_LOG/git" | grep -c '/real/git$')|$(grep -c 'wrapped' "$FIXTURE_LOG/git")" '1|0'
fresh RT_SUITES_JOBS=1 PATH="$TMP/wrapped:$PATH" KIT_GIT_WRAPPER=/elsewhere/git bash "$KIT/tests/run.sh" >/dev/null 2>&1
report "SC-AK-2714 — git, который не обёртка, остаётся" "$(sort -u "$FIXTURE_LOG/git")" "$TMP/wrapped/git"

# --- SC-AK-2715 — ответы проб переживают прогон ------------------------------------------------------
TABLE_CMD="$ASSETS/checks/decision-table.mjs"
jq '{hooks, states: [], rows: [.rows[] | select(.probe and .decision == "allow")][:1]} + (del(.rows, .hooks, .states))' \
    "$ASSETS/checks/decision-table.json" >"$TMP/one.json"
printf 'binary one' >"$TMP/bin-one"
printf 'binary two' >"$TMP/bin-two"
# Сверка одной строки: $1 — временный каталог набора, дальше переменные.
sweep() {
    local tmpdir="$TMP/$1"
    shift
    mkdir -p "$tmpdir"
    env -u KIT_PROBES_DIR TMPDIR="$tmpdir" RT_DECISION_TABLE="$TMP/one.json" "$@" node "$TABLE_CMD" --conform 2>&1 | tail -1
}
report "SC-AK-2715 — первая сверка запускает пробу" "$(sweep s1 KIT_PROBES_DIR="$TMP/probes" RT_KIT_BIN="$TMP/bin-one")" 'rows 1, mismatch 0'
kept="$(ls "$TMP/probes/"*.json 2>/dev/null | head -1)"
report "SC-AK-2715 — ответ лёг в названный каталог" "$([ -s "$kept" ] && echo yes)|$(ls "$TMP/s1" | grep -c rt-decision-probes)" 'yes|0'
jq '.answers |= map_values(.decision = "deny")' "$kept" >"$kept.x" && mv "$kept.x" "$kept"
report "SC-AK-2715 — набор с другим временным каталогом читает тот же ответ" \
    "$(sweep s2 KIT_PROBES_DIR="$TMP/probes" RT_KIT_BIN="$TMP/bin-one" | grep -c ', mismatch 0$')" 0
report "SC-AK-2715 — другой бинарник даёт новый отпечаток, проба идёт заново" \
    "$(sweep s3 KIT_PROBES_DIR="$TMP/probes" RT_KIT_BIN="$TMP/bin-two")|$(ls "$TMP/probes/"*.json | grep -c .)" 'rows 1, mismatch 0|2'
report "SC-AK-2715 — бинарника нет на диске, сверка идёт" \
    "$(sweep s4 KIT_PROBES_DIR="$TMP/probes" RT_KIT_BIN="$TMP/none")" 'rows 1, mismatch 0'
cp -R "$ASSETS/hooks" "$TMP/hooks"
sweep s5 KIT_PROBES_DIR="$TMP/probes-own" RT_DECISION_HOOKS="$TMP/hooks" >/dev/null
report "SC-AK-2715 — сверка чужих хуков в общий каталог не пишет" "$([ -e "$TMP/probes-own" ] && echo yes || echo no)" no
# Срок ответов считается от первого ответа: запись нового ключа его не продлевает.
jq '.born = 0' "$kept" >"$kept.x" && mv "$kept.x" "$kept"
report "SC-AK-2715 — ответ старше получаса не читается" \
    "$(sweep s6 KIT_PROBES_DIR="$TMP/probes" RT_KIT_BIN="$TMP/bin-one")" 'rows 1, mismatch 0'
report "SC-AK-2715 — сверка без названного бинарника ответов не хранит" \
    "$(sweep s7 KIT_PROBES_DIR="$TMP/probes-nobin" RT_KIT_BIN=)|$([ -e "$TMP/probes-nobin" ] && echo yes || echo no)" 'rows 1, mismatch 0|no'
# Хук, оборванный кодом не 0 и не 2, даёт «allow» случайно: такой ответ не хранится.
answers() { jq '.answers | length' "$TMP/$1/rt-decision-probes/"*.json; }
sweep s9 RT_DECISION_HOOKS="$TMP/hooks" RT_KIT_BIN="$TMP/bin-one" >/dev/null
hook="$(jq -r '.rows[0].hook' "$TMP/one.json")"
printf '#!/bin/sh\nexit 1\n' >"$TMP/hooks/$hook"
sweep s8 RT_DECISION_HOOKS="$TMP/hooks" RT_KIT_BIN="$TMP/bin-one" >/dev/null
report "SC-AK-2715 — ответ оборванной пробы не хранится" "$(($(answers s9) - $(answers s8)))" 1

# --- SC-AK-2717 — вложенный набор не идёт второй раз --------------------------------------------------
part() { printf '#!/usr/bin/env bash\n# rt-suite-part-of: a.test.sh\necho part >>"$FIXTURE_LOG/ran"\n'; }
part >"$KIT/tests/a-part.test.sh"
printf 'bash "$(dirname "${BASH_SOURCE[0]}")/a-part.test.sh"\n' >>"$KIT/tests/a.test.sh"
fresh bash "$KIT/tests/run.sh" >/dev/null 2>&1
report "SC-AK-2717 — часть рядом со старшим набором идёт один раз" "$(sort "$FIXTURE_LOG/ran" | paste -s -d ' ' -)" 'a b c part'
$G add -A && $G commit -q -m part
printf '# правка\n' >>"$KIT/tests/a-part.test.sh" && $G commit -q -am edit
fresh RT_SUITES_BASE=HEAD~1 bash "$KIT/tests/run.sh" >/dev/null 2>&1
report "SC-AK-2717 — часть без старшего набора идёт сама" "$(logged ran)" part
fresh env -u RT_SUITES_BASE bash "$KIT/tests/run.sh" >"$TMP/out" 2>&1
report "SC-AK-2717 — прогон с частью зелёный" "$(tail -1 "$TMP/out")" 'ВСЕ НАБОРЫ ЗЕЛЁНЫЕ'
# Метка без вызова убрала бы набор из прогона молча: старший набор обязан часть подключать.
lost=""
for file in $(grep -l '^# rt-suite-part-of: ' "$TESTS"/*.test.sh); do
    elder="$TESTS/$(sed -n 's/^# rt-suite-part-of: //p' "$file")"
    name="${file##*/}"
    # Набор языка подключает свои части циклом по именам.
    looped="${name%-*}-\$fl_part.test.sh"
    short="${name%.test.sh}" short="${short##*-}"
    grep -qE "^ *(\.|bash) .*/$name\"|&& \. .*/$name\"" "$elder" 2>/dev/null && continue
    grep -qF "/$looped\"" "$elder" 2>/dev/null && grep -qE "^for fl_part in .*\b$short\b" "$elder" && continue
    lost="$lost $name"
done
report "SC-AK-2717 — каждую часть пакета подключает её старший набор" "[$lost]" '[]'

# --- SC-AK-2716 — общие файлы хуков не запускают лишних программ --------------------------------------
# Подставные программы пишут своё имя и запускают настоящую.
mkdir -p "$TMP/stand" "$TMP/tree/.claude"
for p in jq tr cut dirname date sed; do
    printf '#!/bin/sh\necho %s >>"%s/starts"\nexec "%s" "$@"\n' "$p" "$TMP" "$(command -v "$p")" >"$TMP/stand/$p"
    chmod +x "$TMP/stand/$p"
done
# Ответ строки bash $1 и программы, которые она запустила; остальные слова — переменные.
starts() {
    local script="$1" got
    shift
    : >"$TMP/starts"
    got="$(env PATH="$TMP/stand:$PATH" CLAUDE_PROJECT_DIR="$TMP/tree" "$@" bash -c "$script" 2>/dev/null)"
    printf '%s|%s' "$got" "$(paste -s -d ' ' "$TMP/starts")"
}
OBSERVE=". '$ASSETS/hooks/observe.sh'; : >'$TMP/starts'"
report "SC-AK-2716 — значение наблюдения чистится без программ" "$(starts "$OBSERVE; rt_observe_clean 'Имя a-b_c.d:e!'")" 'a-b_c.d:e|'
report "SC-AK-2716 — путь в наблюдение не попадает" "$(starts "$OBSERVE; rt_observe_clean 'a/b'")" '|'
report "SC-AK-2716 — значение длиннее 48 знаков обрезано" "$(starts "$OBSERVE; rt_observe_clean '$(printf 'x%.0s' {1..60})'")" "$(printf 'x%.0s' {1..48})|"
report "SC-AK-2716 — буква со знаком под UTF-8 не проходит" "$(starts "$OBSERVE; rt_observe_clean 'aéb'" LC_ALL=en_US.UTF-8)" 'ab|'
report "SC-AK-2716 — запись наблюдения спрашивает время один раз" \
    "$(starts "$OBSERVE; rt_note guard-deny res=x" RT_KIT_TEST=1 >/dev/null; grep -c '^date$' "$TMP/starts")" 1
PROFILE=". '$ASSETS/defaults/project.sh'"
report "SC-AK-2716 — профиль дерева подключается без dirname" "$(starts "$PROFILE" >/dev/null; grep -c '^dirname$' "$TMP/starts")" 0
PROFILE="$PROFILE; : >'$TMP/starts'"
report "SC-AK-2716 — настройки нет: умолчание без jq" "$(starts "$PROFILE; rt_flow_field base main; rt_tree_host")" 'maingithub|'
printf '{"layout":{}}' >"$TMP/tree/.claude/rt-kit.json"
report "SC-AK-2716 — ключа нет: умолчание без jq" "$(starts "$PROFILE; rt_flow_field base main; rt_tree_host")" 'maingithub|'
printf '{"flow":{"base":"trunk"},"variants":{"host":"azure"}}' >"$TMP/tree/.claude/rt-kit.json"
report "SC-AK-2716 — ключ есть: значение читает jq" "$(starts "$PROFILE; rt_flow_field base main; rt_tree_host")" 'trunkazure|jq jq'
chmod 000 "$TMP/tree/.claude/rt-kit.json"
report "SC-AK-2716 — нечитаемая настройка: умолчание без шума" \
    "$(cd "$TMP/tree" && CLAUDE_PROJECT_DIR="$TMP/tree" bash -c "$PROFILE; rt_flow_field base main" 2>&1)" 'main'
chmod 644 "$TMP/tree/.claude/rt-kit.json"
# Файл, подключённый голым именем из своего каталога, находит соседей, как прежде с dirname.
report "SC-AK-2716 — профиль голым именем подключает соседей" \
    "$(cd "$ASSETS/defaults" && bash -c '. project.sh; type -t rt_push_checks')" 'function'
report "SC-AK-2716 — наблюдения голым именем подключают соседей" \
    "$(cd "$ASSETS/hooks" && bash -c '. observe.sh; type -t rt_use_utf8_locale')" 'function'

suite_result "время прогона наборов"
[ "$FAILED" -eq 0 ]
