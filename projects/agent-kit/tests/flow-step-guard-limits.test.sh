#!/usr/bin/env bash
# Сценарии стража хода работы на машине без `timeout`: страж судит правку и запись плана под первым
# ограничителем времени, который есть на машине, а без них — без предела. Сценарий SC-AK-2021.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "страж хода работы: ограничитель времени"

GUARD=flow-step-guard.sh
TMPS=()
cleanup() { rm -rf "${TMPS[@]}"; }
trap cleanup EXIT

. "$(dirname "${BASH_SOURCE[0]}")/flow-step-guard-lib.sh"

# Каталог команд случая — ссылки на всё из PATH, кроме `timeout`, `gtimeout` и perl; ограничитель
# вида кладётся заглушкой, которая пишет свои доводы в отметку и передаёт ход дальше.
REAL_PERL="$(command -v perl)"
LIMIT_BASE="$(mktemp -d)"
TMPS+=("$LIMIT_BASE")
# Каталог PATH берётся абсолютным: под nx первым стоит `./node_modules/.bin`, и ссылка из него вела
# в никуда, а имя команды было уже занято.
( IFS=:; for dir in $PATH; do dir="$(cd "$dir" 2>/dev/null && pwd)" || continue; for f in "$dir"/*; do n="${f##*/}"
    case "$n" in timeout | gtimeout | perl) continue ;; esac
    [ -x "$f" ] && [ ! -e "$LIMIT_BASE/$n" ] && ln -s "$f" "$LIMIT_BASE/$n"; done; done )
# Каталог вида: $1 — имя переменной для пути, дальше — заглушки вида: gtimeout, perl или ни одной.
# Каталог заводится в этой оболочке, а не в подстановке: иначе его не видит уборка по выходу.
limit_bin() {
    local var="$1" bin
    shift
    bin="$(mktemp -d)/bin"
    TMPS+=("${bin%/bin}")
    cp -RP "$LIMIT_BASE" "$bin"
    for stub in "$@"; do
        case "$stub" in
            timeout | gtimeout) printf '#!/bin/sh\necho "%s $*" >> "%s"\nshift\nexec "$@"\n' "$stub" "${bin%/bin}/mark" > "$bin/$stub" ;;
            # Ограничитель без права на запуск: bash 3.2 всё равно называет его в `command -v`.
            noexec-perl) printf '#!/bin/sh\necho "perl $*" >> "%s"\n' "${bin%/bin}/mark" > "$bin/perl"; continue ;;
            perl) printf '#!/bin/sh\necho "perl $*" >> "%s"\nexec "%s" "$@"\n' "${bin%/bin}/mark" "$REAL_PERL" > "$bin/perl" ;;
        esac
        chmod +x "$bin/$stub"
    done
    printf -v "$var" '%s' "$bin"
}
B8=RT-11-limits
R8="$(task_repo "$B8")"
TMPS+=("$R8")
P8="$R8/docs/tasks/$B8/progress.md"
progress_text 'этап-идёт' '>' ' ' > "$P8"
limit_bin K1 gtimeout
limit_bin K2 perl
limit_bin K3
limit_bin K4 gtimeout perl
limit_bin K5 noexec-perl gtimeout
limit_bin K6 timeout gtimeout perl
limit_bin K7 timeout gtimeout
limit_bin K8 timeout gtimeout
PATH_KEEP="$PATH"
PLAN8="$(printf '# Plan\n\n## Decision\n\nNo decision: probe fixture\n\n## Stages\n\n### 1. Этап\n\n- **Steps:**\n    1. Первый шаг\n       Check: `cat a.txt | tail -1` → `готово`\n')"

PATH="$K1"
d "guard: SC-AK-2021 — только gtimeout: [x] рукой отказан" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" deny
expect_reason "guard: SC-AK-2021 — только gtimeout: отказ называет команду шага" "$GUARD" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" 'task-flow-script.mjs step 1.1'
d "guard: SC-AK-2021 — только gtimeout: законная правка проходит" "$(edit_input Edit "$P8" '# Ход работы' '# Ход работы.' "$R8")" PASS
d "guard: SC-AK-2021 — только gtimeout: запись плана со скрытой проверкой отказана" "$(edit_input Write "$R8/docs/tasks/$B8/plan.md" '' "$PLAN8" "$R8")" deny
PATH="$PATH_KEEP"
report "guard: SC-AK-2021 — только gtimeout: отметка вызова записи плана под пределом" "$(grep -q '^gtimeout 60 node .*flow-plan.mjs written' "${K1%/bin}/mark" 2>/dev/null && echo есть || echo нет)" есть
report "guard: SC-AK-2021 — только gtimeout: отметка вызова с пределом 60" "$(grep -q '^gtimeout 60 node ' "${K1%/bin}/mark" 2>/dev/null && echo есть || echo нет)" есть

PATH="$K2"
d "guard: SC-AK-2021 — только perl: [x] рукой отказан" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" deny
d "guard: SC-AK-2021 — только perl: запись плана со скрытой проверкой отказана" "$(edit_input Write "$R8/docs/tasks/$B8/plan.md" '' "$PLAN8" "$R8")" deny
expect_reason "guard: SC-AK-2021 — только perl: отказ записи плана называет трубу" "$GUARD" "$(edit_input Write "$R8/docs/tasks/$B8/plan.md" '' "$PLAN8" "$R8")" 'a pipe without'
expect_reason "guard: SC-AK-2021 — только perl: отказ называет команду шага" "$GUARD" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" 'task-flow-script.mjs step 1.1'
d "guard: SC-AK-2021 — только perl: законная правка проходит" "$(edit_input Edit "$P8" '# Ход работы' '# Ход работы.' "$R8")" PASS
PATH="$PATH_KEEP"
# Код perl занимает в отметке несколько строк: первая начинается с `perl -e`, последняя несёт предел.
report "guard: SC-AK-2021 — только perl: отметка вызова с группой процессов и пределом 60" "$(grep -q '^perl -e ' "${K2%/bin}/mark" 2>/dev/null && grep -q 'setpgrp' "${K2%/bin}/mark" && grep -q "' 60 node \|; 60 node " "${K2%/bin}/mark" && echo есть || echo нет)" есть
report "guard: SC-AK-2021 — только perl: отметка вызова записи плана под пределом" "$(grep -q 'setpgrp' "${K2%/bin}/mark" 2>/dev/null && grep -q ' 60 node .*flow-plan.mjs written' "${K2%/bin}/mark" && echo есть || echo нет)" есть

PATH="$K3"
d "guard: SC-AK-2021 — без ограничителя: [x] рукой отказан" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" deny
expect_reason "guard: SC-AK-2021 — без ограничителя: отказ называет команду шага" "$GUARD" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" 'task-flow-script.mjs step 1.1'
d "guard: SC-AK-2021 — без ограничителя: законная правка проходит" "$(edit_input Edit "$P8" '# Ход работы' '# Ход работы.' "$R8")" PASS
d "guard: SC-AK-2021 — без ограничителя: запись плана со скрытой проверкой отказана" "$(edit_input Write "$R8/docs/tasks/$B8/plan.md" '' "$PLAN8" "$R8")" deny
expect_reason "guard: SC-AK-2021 — без ограничителя: отказ записи плана называет трубу" "$GUARD" "$(edit_input Write "$R8/docs/tasks/$B8/plan.md" '' "$PLAN8" "$R8")" 'a pipe without'
PATH="$PATH_KEEP"

# perl и gtimeout рядом: берётся первый по порядку, gtimeout не зовётся.
PATH="$K4"
d "guard: SC-AK-2021 — gtimeout и perl: [x] рукой отказан" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" deny
PATH="$PATH_KEEP"
report "guard: SC-AK-2021 — gtimeout и perl: отметка только у perl" "$(grep -q 'setpgrp' "${K4%/bin}/mark" 2>/dev/null && ! grep -q '^gtimeout ' "${K4%/bin}/mark" && echo да || echo нет)" да

# perl без права на запуск не выбирается: зовётся gtimeout.
PATH="$K5"
d "guard: SC-AK-2021 — perl без права на запуск: [x] рукой отказан" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" deny
PATH="$PATH_KEEP"
report "guard: SC-AK-2021 — perl без права на запуск: отметка только у gtimeout" "$(grep -q '^gtimeout 60 ' "${K5%/bin}/mark" 2>/dev/null && ! grep -q '^perl ' "${K5%/bin}/mark" && echo да || echo нет)" да

# perl рядом с timeout и gtimeout: берётся perl.
PATH="$K6"
d "guard: SC-AK-2021 — timeout, gtimeout и perl: [x] рукой отказан" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" deny
PATH="$PATH_KEEP"
report "guard: SC-AK-2021 — timeout, gtimeout и perl: отметка только у perl" "$(grep -q 'setpgrp' "${K6%/bin}/mark" 2>/dev/null && ! grep -qE '^(g?timeout) ' "${K6%/bin}/mark" && echo да || echo нет)" да

# timeout рядом с gtimeout без perl: берётся timeout.
PATH="$K7"
d "guard: SC-AK-2021 — timeout и gtimeout без perl: [x] рукой отказан" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" deny
PATH="$PATH_KEEP"
# Под пределом судит бинарник набора `rt-kit guard`, движок на node не запускается.
report "guard: SC-AK-2021 — timeout и gtimeout без perl: отметка только у timeout" "$(grep -qE '^timeout 60 [^ ]*rt-kit[^ /]* guard ' "${K7%/bin}/mark" 2>/dev/null && ! grep -q '^timeout 60 node ' "${K7%/bin}/mark" && ! grep -q '^gtimeout ' "${K7%/bin}/mark" && echo да || echo нет)" да

# Тот же случай без бинарника: под пределом судит движок на node.
PATH="$K8"
RT_KIT_BIN=/nonexistent/rt-kit CLAUDE_PROJECT_DIR=/nonexistent d "guard: SC-AK-2021 — без бинарника: [x] рукой отказан" "$(edit_input Edit "$P8" '- [>] 1.1' '- [x] 1.1' "$R8")" deny
PATH="$PATH_KEEP"
report "guard: SC-AK-2021 — без бинарника: под timeout судит node" "$(grep -q '^timeout 60 node ' "${K8%/bin}/mark" 2>/dev/null && ! grep -qE 'rt-kit[^ /]* guard' "${K8%/bin}/mark" && echo да || echo нет)" да

# Предел срабатывает на деле: файл ограничителя подключается сам, с одним perl в PATH. Потомок вызова
# пишет свой файл через 3 с; после снятия по пределу 1 с набор ждёт ещё 3 с и файла не находит.
LIMIT_OUT="$(mktemp -d)"
TMPS+=("$LIMIT_OUT")
limited() ( PATH="$K2"; . "$HOOKS/time-limit.sh"; rt_limited "$@" )
limited 1 sh -c "(sleep 3; touch '$LIMIT_OUT/after-limit') & wait"
report "limit: SC-AK-2032 — предел 1 с снимает вызов с кодом 124" "$?" 124
# Сигнал получает сам perl: он лежит под фоновой оболочкой набора, на один или два уровня ниже.
# Поиск ждёт его до 5 с; не найден — сигнал не шлётся, и случай красный, а не зелёный впустую.
limit_perl() {
    local pid tries=0 level
    while [ "$tries" -lt 25 ]; do
        pid="$1"
        for level in 1 2 3; do
            case "$(ps -o comm= -p "$pid" 2>/dev/null)" in *perl*) printf '%s' "$pid"; return 0 ;; esac
            pid="$(pgrep -P "$pid" | head -1)"
            [ -n "$pid" ] || break
        done
        sleep 0.2
        tries=$((tries + 1))
    done
    return 1
}
# Потомок не слушает ни один из четырёх сигналов: группу добивает KILL через полсекунды после сигнала.
# Вызовы идут разом, каждый под своим сигналом; код — 128 плюс номер сигнала.
LIMIT_JOBS=()
for sig in TERM HUP INT QUIT; do
    limited 30 sh -c "(trap '' TERM HUP INT QUIT; sleep 3; touch '$LIMIT_OUT/after-$sig') & wait" &
    LIMIT_JOBS+=("$!")
done
LIMIT_N=0
for sig in TERM HUP INT QUIT; do
    LIMIT_PERL="$(limit_perl "${LIMIT_JOBS[$LIMIT_N]}")" && kill "-$sig" "$LIMIT_PERL"
    LIMIT_N=$((LIMIT_N + 1))
done
LIMIT_N=0
for want in TERM:143 HUP:129 INT:130 QUIT:131; do
    wait "${LIMIT_JOBS[$LIMIT_N]}"
    report "limit: SC-AK-2032 — ${want%:*} ограничителю отдаёт код ${want#*:}" "$?" "${want#*:}"
    LIMIT_N=$((LIMIT_N + 1))
done
sleep 3
report "limit: SC-AK-2032 — потомок вызова не пережил предел" "$([ -e "$LIMIT_OUT/after-limit" ] && echo пережил || echo снят)" снят
for sig in TERM HUP INT QUIT; do
    report "limit: SC-AK-2032 — потомок вызова не пережил $sig ограничителю" "$([ -e "$LIMIT_OUT/after-$sig" ] && echo пережил || echo снят)" снят
done
report "limit: SC-AK-2032 — ввод, вывод и код вызова проходят под пределом" "$(printf 'ввод' | limited 5 sh -c 'cat; exit 7'; printf ' %s' "$?")" 'ввод 7'
report "limit: SC-AK-2032 — команда, которой нет, отдаёт 127" "$(limited 5 "$LIMIT_OUT/no-such-command" 2>/dev/null; printf '%s' "$?")" 127

suite_result "страж хода работы: ограничитель времени"
