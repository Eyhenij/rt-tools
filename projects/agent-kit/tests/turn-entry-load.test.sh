#!/usr/bin/env bash
# Сценарии хука входа в заход: на запуске в контекст уезжают передача и карта хода.
#
# Хук ничего не отбивает — он печатает. Поэтому сценарии судят не решение, а вывод: что в нём
# стоит, чего в нём нет и не роняет ли хук запуск, когда читать нечего.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "хук входа в заход"

REPO="$(fixture_repo RT-1-probe)"
export CLAUDE_PROJECT_DIR="$REPO"
cleanup() { rm -rf "$REPO"; }
trap cleanup EXIT

mkdir -p "$REPO/.claude/handoff" "$REPO/.claude/rt-kit/defaults" "$REPO/.claude/skills/task-flow"
HANDOFF="$REPO/.claude/handoff/RT-1-probe.md"
MAP="$REPO/.claude/rt-kit/defaults/turn-map.md"

printf '# Передача\n\nПрошлый заход встал на пробе.\n' > "$HANDOFF"
printf '# Передача\n\nЭто чужая ветка.\n' > "$REPO/.claude/handoff/RT-2-alien.md"
cp "$DEFAULTS/turn-map.md" "$MAP"

# Хук читает свой профиль от каталога гардов пакета, а разложенной карты рядом с ним нет:
# фикстура кладёт её туда, куда смотрит второй адрес — каталог умолчаний дерева.
out_of() {
    "$HOOKS/turn-entry-load.sh" 2>/dev/null
}

has() {
    local got='нет'
    printf '%s' "$2" | grep -qF "$3" && got='есть'
    report "$1" "$got" "${4:-есть}"
}

OUT="$(out_of)"

has 'SC-AK-436 — передача прошлого захода приходит в контекст' "$OUT" 'Прошлый заход встал на пробе'
has 'SC-AK-437 — передача берётся по имени текущей ветки' "$OUT" 'Это чужая ветка' 'нет'
has 'SC-AK-439 — карта приходит тем же запуском, что и передача' "$OUT" '# Turn map'
has 'SC-AK-440 — карта называет обязательное действие состояния' "$OUT" 'finish the stage: `step N.M` measures each step and marks it done'
has 'SC-AK-441 — карта называет концы хода: конец сценария' "$OUT" 'the end of the scenario'
has 'SC-AK-441 — карта называет концы хода: слово остановки' "$OUT" 'a stop word of the owner'
has 'SC-AK-441 — карта называет концы хода: прерывание владельца' "$OUT" 'the owner interrupted the turn'
has 'SC-AK-442 — карта берётся из ресурса, а не из разметки правила' "$OUT" 'States and mandatory actions'

# Передача ветки с папкой задачи лежит разделом её хода работы: он коммитится и едет в ветку,
# поэтому переживает переход на другую машину. Хук, записав раздел, убирает файл ветки вне дерева.
mkdir -p "$REPO/docs/tasks/RT-1-probe"
printf '# Ход работы\n\n## Где стоим\n\n- **Состояние:** `этап-идёт`\n\n## Передача захода\n\nСостояние лежит в ходе работы.\n' \
    > "$REPO/docs/tasks/RT-1-probe/progress.md"
mv "$HANDOFF" "$HANDOFF.off"
SECTION_OUT="$(out_of)"
has 'SC-AK-803 — передача из хода работы приходит в контекст' "$SECTION_OUT" 'Состояние лежит в ходе работы'
has 'SC-AK-803 — вход называет, где раздел лежит' "$SECTION_OUT" 'docs/tasks/RT-1-probe/progress.md'
mv "$HANDOFF.off" "$HANDOFF"

# SC-AK-2097 — файл ветки без метки набора рядом с разделом проигрывает разделу: его записало
# закрытие сеанса или прежний хук, и он старше.
printf '\nСтрока хода после передачи.\n' >> "$REPO/docs/tasks/RT-1-probe/progress.md"
OLD_OUT="$(out_of)"
has 'SC-AK-2097 — файл без метки рядом с разделом не читается' "$OLD_OUT" 'Прошлый заход встал на пробе' 'нет'
has 'SC-AK-2097 — раздел хода при этом читается' "$OLD_OUT" 'Состояние лежит в ходе работы'
# Файл с меткой записал хук под идущим набором вместо раздела: он новее раздела.
cp "$HANDOFF" "$HANDOFF.plain"
{ printf '<!-- rt-handoff: written while a push set ran -->\n\n'; cat "$HANDOFF.plain"; } > "$HANDOFF"
FRESH_OUT="$(out_of)"
has 'SC-AK-2097, SC-AK-2345 — файл набора рядом с разделом читается: он новее' "$FRESH_OUT" 'Прошлый заход встал на пробе'
has 'SC-AK-2097, SC-AK-2345 — раздел хода при этом не читается' "$FRESH_OUT" 'Состояние лежит в ходе работы' 'нет'
report 'SC-AK-2097 — файл после чтения остаётся' "$([ -f "$HANDOFF" ] && echo есть || echo нет)" 'есть'
mv "$HANDOFF.plain" "$HANDOFF"
rm -rf "$REPO/docs/tasks/RT-1-probe"

# Правило в дереве есть и переписано до неузнаваемости: карта от этого не меняется — она лежит
# своим файлом, а не вынимается разбором.
printf '# Ведение работы\n\nТаблицы состояний здесь больше нет.\n' > "$REPO/.claude/skills/task-flow/SKILL.md"
has 'SC-AK-442 — переписанное правило карту не ломает' "$(out_of)" 'finish the stage: `step N.M` measures each step and marks it done'

# SC-AK-443 — предел размера карты. Судит его проверка дерева, а не хук: здесь проверяется, что
# карта, которую хук кладёт в контекст, эту проверку проходит.
SIZE="$(wc -c < "$MAP" | tr -d ' ')"
if [ "$SIZE" -lt 6144 ]; then
    report 'SC-AK-443 — карта короче объявленного предела' 'короче' 'короче'
else
    report 'SC-AK-443 — карта короче объявленного предела' "$SIZE" 'короче 6144'
fi

# SC-AK-444 — вход подаётся на всех четырёх запусках. Род запуска хук не спрашивает вовсе:
# объявлен он на четыре матчера сразу, и вывод от рода не зависит. Проверяется это тем, что
# при любом входе на стандартном потоке вывод один и тот же.
FIRST="$(printf '{"hook_event_name":"SessionStart","source":"startup"}' | out_of)"
COMPACT="$(printf '{"hook_event_name":"SessionStart","source":"compact"}' | out_of)"
if [ "$FIRST" = "$COMPACT" ] && [ -n "$FIRST" ]; then
    report 'SC-AK-444 — вход одинаков на первом запуске и после сжатия' 'одинаков' 'одинаков'
else
    report 'SC-AK-444 — вход одинаков на первом запуске и после сжатия' 'разный' 'одинаков'
fi

# SC-AK-438 — передачи нет, и вход об этом молчит.
mv "$HANDOFF" "$HANDOFF.off"
OUT_NO_HANDOFF="$(out_of)"
has 'SC-AK-438 — передачи нет: о ней в контексте ни строки' "$OUT_NO_HANDOFF" 'HANDOVER OF THE PREVIOUS SESSION' 'нет'
has 'SC-AK-438 — карта при этом приходит' "$OUT_NO_HANDOFF" '# Turn map'
mv "$HANDOFF.off" "$HANDOFF"

# ОТКАЗ В ПОЛЬЗУ РАБОТЫ: нечитаемая передача и отсутствующая карта запуск не отбивают.
chmod 000 "$HANDOFF"
OUT_UNREADABLE="$(out_of)"
CODE_UNREADABLE=$?
chmod 644 "$HANDOFF"
has 'SC-AK-445 — нечитаемая передача: о ней ни строки' "$OUT_UNREADABLE" 'HANDOVER OF THE PREVIOUS SESSION' 'нет'
has 'SC-AK-445 — карта при нечитаемой передаче приходит' "$OUT_UNREADABLE" '# Turn map'
report 'SC-AK-445 — нечитаемая передача запуска не отбивает' "$CODE_UNREADABLE" '0'

mv "$MAP" "$MAP.off"
OUT_NO_MAP="$(out_of)"
CODE_NO_MAP=$?
has 'SC-AK-446 — карты нет: о ней ни строки' "$OUT_NO_MAP" '# Turn map' 'нет'
has 'SC-AK-446 — передача при этом приходит' "$OUT_NO_MAP" 'Прошлый заход встал на пробе'
report 'SC-AK-446 — отсутствующая карта запуска не отбивает' "$CODE_NO_MAP" '0'

# Ни передачи, ни карты: вывод пуст, код нулевой. Хук, промолчавший с ненулевым кодом, читается
# как отбитый запуск.
mv "$HANDOFF" "$HANDOFF.off"
OUT_EMPTY="$(out_of)"
CODE_EMPTY=$?
report 'SC-AK-446 — без обеих частей вывод пуст' "${#OUT_EMPTY}" '0'
report 'SC-AK-446 — без обеих частей код нулевой' "$CODE_EMPTY" '0'
mv "$HANDOFF.off" "$HANDOFF"
mv "$MAP.off" "$MAP"

# Передача и карта держат потолки старта: передача — свой, карта — остаток потолка хука.
rm -rf "$REPO/docs/tasks/RT-1-probe"
chars() { printf '%s' "$1" | LC_ALL=en_US.UTF-8 wc -m | tr -d ' '; }
FIT_OUT="$(out_of)"
report 'SC-AK-2343 — передача в потолке дана текстом и стоит раньше карты' \
    "$(printf '%s' "$FIT_OUT" | grep -n 'Прошлый заход встал на пробе\|^TURN MAP\|turn map' | head -n 1 | grep -c 'Прошлый заход')" 1
{ printf '# Передача\n\n'; i=0; while [ "$i" -lt 200 ]; do printf -- '- длинная строка передачи, которая переросла свой потолок\n'; i=$((i + 1)); done; } > "$HANDOFF"
BIG_OUT="$(out_of)"
has 'SC-AK-2344 — передача сверх потолка дана путём' "$BIG_OUT" 'does not fit its start ceiling of 4500 characters: read it whole — .claude/handoff/RT-1-probe.md'
has 'SC-AK-2344 — обрезка передачи в старт не идёт' "$BIG_OUT" 'длинная строка передачи' 'нет'
report 'SC-AK-2399 — вывод хука в потолке 5400 символов' "$([ "$(chars "$BIG_OUT")" -le 5400 ] && echo да || echo нет)" да
RT_START_HANDOFF=100 SMALL_OUT="$(RT_START_HANDOFF=100 out_of)"
has 'SC-AK-2399 — потолок передачи задаётся RT_START_HANDOFF' "$SMALL_OUT" 'ceiling of 100 characters'
WIDE_OUT="$(RT_START_HANDOFF=20000 out_of)"
has 'SC-AK-2399 — RT_START_HANDOFF выше потолка хука не поднимает потолок передачи' "$WIDE_OUT" 'ceiling of 5000 characters: read it whole — .claude/handoff/RT-1-probe.md'
{ printf '# Передача\n\n'; i=0; while [ "$i" -lt 92 ]; do printf -- '- строка передачи у самого потолка хука, рядом с картой\n'; i=$((i + 1)); done; } > "$HANDOFF"
NEAR_OUT="$(RT_START_HANDOFF=20000 out_of)"
report 'SC-AK-2399 — передача у потолка хука с картой путём не выводит хук за 5400 символов' "$([ "$(chars "$NEAR_OUT")" -le 5400 ] && echo да || echo нет)" да
{ printf '# Turn map\n\n'; i=0; while [ "$i" -lt 300 ]; do printf -- '- строка карты сверх остатка потолка\n'; i=$((i + 1)); done; } > "$MAP"
has 'SC-AK-2352 — карта сверх остатка потолка дана путём' "$(out_of)" 'read it whole — .claude/rt-kit/defaults/turn-map.md'
cp "$DEFAULTS/turn-map.md" "$MAP"

# Карта держит потолок дерева `RT_START_MAP`, если он ниже остатка потолка хука.
printf '# Передача\n\nПрошлый заход встал на пробе.\n' > "$HANDOFF"
MAP_PATH='read it whole — .claude/rt-kit/defaults/turn-map.md'
ZERO_OUT="$(RT_START_MAP=0 out_of)"
has 'SC-AK-2541 — RT_START_MAP=0 даёт карту путём' "$ZERO_OUT" "$MAP_PATH"
has 'SC-AK-2541 — при нуле текста карты в старте нет' "$ZERO_OUT" 'States and mandatory actions' 'нет'
has 'SC-AK-2541 — передача при нуле карты приходит' "$ZERO_OUT" 'Прошлый заход встал на пробе'
has 'SC-AK-2542 — число меньше карты даёт её путём' "$(RT_START_MAP=500 out_of)" "$MAP_PATH"
has 'SC-AK-2542 — число больше карты оставляет её текстом' "$(RT_START_MAP=20000 out_of)" 'States and mandatory actions'
has 'SC-AK-2543 — пустое значение — как без переменной' "$(RT_START_MAP='' out_of)" 'States and mandatory actions'
has 'SC-AK-2543 — нечисловое значение — как без переменной' "$(RT_START_MAP=abc out_of)" 'States and mandatory actions'

suite_result "хук входа в заход"
