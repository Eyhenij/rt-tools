#!/usr/bin/env bash
# Сценарии хука передачи: перед сжатием контекста на диске оказывается свежая передача.
#
# Хук ничего не отбивает — он пишет файл. Поэтому сценарии судят не решение, а то, что легло на
# диск: есть ли файл, что в нём стоит и не роняет ли хук сжатие на битом входе.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "хук передачи"

REPO="$(fixture_repo RT-1-probe)"
export CLAUDE_PROJECT_DIR="$REPO"
cleanup() { rm -rf "$REPO"; }
trap cleanup EXIT

TASK="$REPO/docs/tasks/RT-1-probe"
mkdir -p "$TASK"
HANDOFF="$REPO/.claude/handoff/RT-1-probe.md"
PROGRESS="$TASK/progress.md"

printf '# Ход работы\n\n## Где стоим\n\n- **Состояние:** `этап-идёт`\n- **Этап:** 2 из 5 — хук\n- **Следующий шаг:** сценарии хука\n- **PR:** #1396, черновик\n' > "$TASK/progress.md"

compact_in() {
    jq -n --arg d "$REPO" --arg t "${1:-auto}" \
        '{session_id:"tests",hook_event_name:"PreCompact",trigger:$t,cwd:$d}'
}

# Ход работы возвращается к исходному перед каждым прогоном: передача ложится его разделом, и
# прошлый прогон оставил бы в нём свой.
PROGRESS_TEXT="$(cat "$PROGRESS")"

# Запуск хука и чтение того, что он положил. Решения у хука нет — судится записанное.
run_hook() {
    rm -f "$HANDOFF"
    [ -f "$PROGRESS" ] && printf '%s\n' "$PROGRESS_TEXT" > "$PROGRESS"
    printf '%s' "$1" | "$HOOKS/handoff-write.sh" >/dev/null 2>&1
}

# Передача ветки с папкой задачи стоит разделом её хода работы, а не своим файлом вне дерева.
has_line() {
    run_hook "$2"
    if [ -f "$PROGRESS" ] && grep -qF "$3" "$PROGRESS" 2>/dev/null; then
        report "$1" 'есть' 'есть'
    else
        report "$1" 'нет' 'есть'
    fi
}

# То же для запасного пути: файл вне дерева.
has_file_line() {
    run_hook "$2"
    if [ -f "$HANDOFF" ] && grep -qF "$3" "$HANDOFF" 2>/dev/null; then
        report "$1" 'есть' 'есть'
    else
        report "$1" 'нет' 'есть'
    fi
}

has_line 'состояние работы попадает в передачу' "$(compact_in auto)" 'этап-идёт'
has_line 'следующий шаг попадает в передачу' "$(compact_in auto)" 'сценарии хука'
has_line 'открытая заявка попадает в передачу' "$(compact_in auto)" '#1396'
has_line 'ветка названа' "$(compact_in auto)" 'RT-1-probe'
has_line 'ручное сжатие пишет передачу так же' "$(compact_in manual)" 'этап-идёт'
has_line 'род сжатия назван в заголовке' "$(compact_in manual)" 'manual'

# Работа вне папки задачи: состояние взять неоткуда, но ветка и дерево известны. Передача без
# состояния лучше отсутствующей — заход после сжатия хотя бы знает, где он.
mv "$TASK/progress.md" "$TASK/progress.off"
has_file_line 'работа вне папки задачи передачу тоже получает' "$(compact_in auto)" 'This branch has no task folder'
mv "$TASK/progress.off" "$TASK/progress.md"

# Раздел передачи один: второе сжатие переписывает прежний, а не дописывает второй.
run_hook "$(compact_in auto)"
run_hook "$(compact_in auto)"
report 'второе сжатие раздел не удваивает' \
    "$(grep -c '^## Handover of the session' "$PROGRESS" 2>/dev/null)" 1
report 'раздел «Где стоим» остаётся на месте' \
    "$(grep -c '^## Где стоим' "$PROGRESS" 2>/dev/null)" 1

# SC-AK-804: та же выемка под локалью с национальными настройками. Сравнение строк по правилам
# локали на этой системе считает разные кириллические заголовки равными, и раздел «Где стоим»
# уезжал вместе с прежней передачей — виден промах был только на прогоне конвейера, где локаль
# объявлена, а у исполнителя с `C.UTF-8` набор оставался зелёным.
rm -f "$HANDOFF"
printf '%s\n' "$PROGRESS_TEXT" > "$PROGRESS"
printf '%s' "$(compact_in auto)" | LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 "$HOOKS/handoff-write.sh" >/dev/null 2>&1
report 'SC-AK-804: под локалью с национальными настройками «Где стоим» остаётся' \
    "$(grep -c '^## Где стоим' "$PROGRESS" 2>/dev/null)" 1
report 'SC-AK-804: под той же локалью передача ложится разделом' \
    "$(grep -c '^## Handover of the session' "$PROGRESS" 2>/dev/null)" 1
# Ход работы с папкой задачи файла вне дерева не заводит вовсе: второй записи об одном и том же
# не бывает.
run_hook "$(compact_in auto)"
if [ -f "$HANDOFF" ]; then
    report 'файл вне дерева при папке задачи не пишется' 'есть' 'нет'
else
    report 'файл вне дерева при папке задачи не пишется' 'нет' 'нет'
fi

# Отсоединённая голова: имени у ветки нет, а всё остальное дерево знает целиком. Прежде хук
# выходил здесь нулём, и сжатие приходило без передачи — заход после него начинал с пустого
# места, и молчание было полным. Дерево тут своё: отсоединиться можно только там, где коммит
# уже есть.
DREPO="$(fixture_repo_branched main RT-1-probe)"
git -C "$DREPO" checkout -q --detach 2>/dev/null
short="$(git -C "$DREPO" rev-parse --short HEAD 2>/dev/null)"
DETACHED="$DREPO/.claude/handoff/detached-$short.md"
printf '%s' "$(jq -n --arg d "$DREPO" '{session_id:"tests",hook_event_name:"PreCompact",trigger:"auto",cwd:$d}')" \
    | "$HOOKS/handoff-write.sh" >/dev/null 2>&1

detached_line() {
    if [ -f "$DETACHED" ] && grep -qF "$2" "$DETACHED" 2>/dev/null; then
        report "$1" 'есть' 'есть'
    else
        report "$1" 'нет' 'есть'
    fi
}

if [ -f "$DETACHED" ]; then
    report 'на отсоединённой голове передача пишется' 'есть' 'есть'
else
    report 'на отсоединённой голове передача пишется' 'нет' 'есть'
fi
detached_line 'передача называет голову вместо имени ветки' 'a detached head'
detached_line 'передача говорит, как её искать' 'by the last record of the directory'
rm -rf "$DREPO"

# SC-AK-910 — ключи хода работы читаются под английским именем: образец папки задачи в пакете
# английский, а папки дерева до перевода русские, и передача собирается одинаково с обоих.
ENGLISH_PROGRESS='# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 2 of 5 — the hook
- **Next step:** the scenarios of the hook
- **PR:** #1396, a draft'
RUSSIAN_PROGRESS="$PROGRESS_TEXT"
PROGRESS_TEXT="$ENGLISH_PROGRESS"
has_line 'SC-AK-910 — состояние из английского ключа попадает в передачу' "$(compact_in auto)" 'этап-идёт'
has_line 'SC-AK-910 — этап из английского ключа попадает в передачу' "$(compact_in auto)" '2 of 5'
has_line 'SC-AK-910 — следующий шаг из английского ключа попадает в передачу' "$(compact_in auto)" 'the scenarios of the hook'
PROGRESS_TEXT="$RUSSIAN_PROGRESS"

# Незакоммиченное берётся из дерева, а не из хода работы: оно там устаревает первым.
printf 'проба\n' > "$REPO/probe.txt"
has_line 'незакоммиченное берётся из дерева' "$(compact_in auto)" 'probe.txt'
rm -f "$REPO/probe.txt"

# ОТКАЗ В ПОЛЬЗУ РАБОТЫ: сломанный хук не роняет сжатие и не оставляет мусора.
exit_code_of() {
    printf '%s' "$2" | "$HOOKS/handoff-write.sh" >/dev/null 2>&1
    report "$1" "код:$?" 'код:0'
}
exit_code_of 'пустой вход пропускается' ''
exit_code_of 'неразбираемый вход пропускается' 'не json'
exit_code_of 'вход без рабочего каталога пропускается' "$(jq -n '{hook_event_name:"PreCompact",trigger:"auto"}')"

# Не репозиторий вовсе — писать нечего: ветки нет, состояния нет.
BARE="$(mktemp -d)"
printf '%s' "$(jq -n --arg d "$BARE" '{hook_event_name:"PreCompact",trigger:"auto",cwd:$d}')" \
    | "$HOOKS/handoff-write.sh" >/dev/null 2>&1
code=$?
if [ "$code" -eq 0 ] && [ ! -d "$BARE/.claude/handoff" ]; then
    report 'вне репозитория передача не пишется' 'пусто' 'пусто'
else
    report 'вне репозитория передача не пишется' "код:$code" 'пусто'
fi
rm -rf "$BARE"

# SC-AK-2391…SC-AK-2393 — ответ хука — указания итогу сжатия: приказ первой строкой, путь передачи,
# состояние и следующий шаг; ручное сжатие получает тот же текст; длинный ход режется в потолке.
said_of() { printf '%s\n' "$PROGRESS_TEXT" > "$PROGRESS"; rm -f "$HANDOFF"; printf '%s' "$(compact_in "$1")" | "$HOOKS/handoff-write.sh" 2>/dev/null; }
for rule in task-flow task-delivery-loop; do mkdir -p "$REPO/.claude/skills/$rule" && printf '# x\n' > "$REPO/.claude/skills/$rule/SKILL.md"; done
AUTO="$(RT_START_RULES=task-delivery-loop said_of auto)"
report 'SC-AK-2391 — указания называют путь передачи, состояние и следующий шаг' \
    "$(printf '%s' "$AUTO" | grep -c 'handover `docs/tasks/RT-1-probe/progress.md`.*state «`этап-идёт`».*next step «сценарии хука»')" 1
report 'SC-AK-2392 — первая строка указаний — слово о том, что оба правила начала придут сами' \
    "$(printf '%s' "$AUTO" | head -n 1)" 'First, before any other call: nothing is loaded by hand, the rules `task-flow` and `task-delivery-loop` come by themselves with it.'
report 'SC-AK-2392 — на главной ветке первая строка велит загрузить правила' \
    "$(RT_MAIN_BRANCH=RT-1-probe RT_START_RULES=task-delivery-loop said_of auto | head -n 1)" \
    'First, before any other call of the work: the rules `task-flow` and `task-delivery-loop` are loaded by the tool Skill.'
report 'SC-AK-2393 — ручное сжатие получает те же указания' "$(RT_START_RULES=task-delivery-loop said_of manual)" "$AUTO"
LONG="$(i=0; while [ "$i" -lt 400 ]; do printf 'шаг '; i=$((i + 1)); done)"
printf '# Ход работы\n\n## Где стоим\n\n- **Состояние:** `этап-идёт`\n- **Следующий шаг:** %s\n' "$LONG" > "$PROGRESS"
said="$(rm -f "$HANDOFF"; printf '%s' "$(compact_in)" | RT_START_RULES=task-delivery-loop "$HOOKS/handoff-write.sh" 2>/dev/null)"
report 'SC-AK-2392 — длинный следующий шаг режется: указания в потолке 1000 символов' \
    "$([ "$(printf '%s' "$said" | LC_ALL=en_US.UTF-8 wc -m | tr -d ' ')" -le 1000 ] && echo да || echo нет)" да
printf '%s\n' "$PROGRESS_TEXT" > "$PROGRESS"
rm -rf "$REPO/.claude/skills/task-delivery-loop"

# SC-AK-2095, SC-AK-2096 — набор перед отправкой этой копии жив: передача уходит в запасной файл.
MARK="$(git -C "$REPO" rev-parse --absolute-git-dir)/rt-push-ahead.pid"
FAKE="$(mktemp -d)"
printf 'sleep 30\n' > "$FAKE/git-guard-push-ahead.sh"
bash "$FAKE/git-guard-push-ahead.sh" &
SET_PID=$!
sleep 30 &
OTHER_PID=$!
section_and_file() {
    printf '%s' "$(grep -c '^## Handover of the session' "$PROGRESS" 2>/dev/null)"
    [ -f "$HANDOFF" ] && printf ':file' || printf ':none'
}
printf '%s\n' "$SET_PID" > "$MARK"
said="$(rm -f "$HANDOFF"; printf '%s\n' "$PROGRESS_TEXT" > "$PROGRESS"; printf '%s' "$(compact_in)" | "$HOOKS/handoff-write.sh" 2>/dev/null)"
report 'SC-AK-2394 — под живым набором указания называют файл вне дерева, не ход работы' \
    "$(printf '%s' "$said" | grep -c 'handover `.claude/handoff/RT-1-probe.md`')" 1
run_hook "$(compact_in)"
report 'SC-AK-2095 — под живым набором ход задачи не трогается, передача в запасном файле' "$(section_and_file)" '0:file'
report 'SC-AK-2095 — запасной файл под набором несёт метку набора' "$(head -1 "$HANDOFF" 2>/dev/null)" '<!-- rt-handoff: written while a push set ran -->'
printf 'слова владельца при закрытии сеанса\n' > "$HANDOFF"
printf '%s' "$(compact_in)" | "$HOOKS/handoff-write.sh" >/dev/null 2>&1
report 'SC-AK-2095 — файл закрытия сеанса под набором не теряется: его текст ниже новой передачи' \
    "$(head -1 "$HANDOFF" | cut -c1-15):$(grep -c 'слова владельца' "$HANDOFF")" '<!-- rt-handoff:1'
printf '%s' "$(compact_in)" | "$HOOKS/handoff-write.sh" >/dev/null 2>&1
report 'SC-AK-2095 — второе сжатие под тем же набором текст закрытия сеанса сохраняет' "$(grep -c 'слова владельца' "$HANDOFF")" 1
printf '%s\n' "$OTHER_PID" > "$MARK"
run_hook "$(compact_in)"
report 'SC-AK-2096 — номер чужого процесса не уводит передачу из хода' "$(section_and_file)" '1:none'
kill "$SET_PID" 2>/dev/null; wait "$SET_PID" 2>/dev/null
printf '%s\n' "$SET_PID" > "$MARK"
run_hook "$(compact_in)"
report 'SC-AK-2096 — номер мёртвого набора не уводит передачу из хода' "$(section_and_file)" '1:none'
rm -f "$MARK"
printf '%s\n' "$PROGRESS_TEXT" > "$PROGRESS"
mkdir -p "$(dirname "$HANDOFF")"
printf '<!-- rt-handoff: written while a push set ran -->\n\nпередача под набором\n' > "$HANDOFF"
printf '%s' "$(compact_in)" | "$HOOKS/handoff-write.sh" >/dev/null 2>&1
report 'SC-AK-2096 — запись раздела в ход удаляет запасной файл набора' "$(section_and_file)" '1:none'
printf '%s\n' "$PROGRESS_TEXT" > "$PROGRESS"
printf 'передача, записанная закрытием сеанса\n' > "$HANDOFF"
printf '%s' "$(compact_in)" | "$HOOKS/handoff-write.sh" >/dev/null 2>&1
report 'SC-AK-2096 — файл без метки набора запись раздела не удаляет' "$(section_and_file)" '1:file'
rm -f "$HANDOFF"
kill "$OTHER_PID" 2>/dev/null; wait "$OTHER_PID" 2>/dev/null
rm -rf "$FAKE"

# Посреди этапа незакоммиченных файлов много: передача держит список в десяти строках и называет остаток.
mkdir -p "$REPO/many" && i=0 && while [ "$i" -lt 20 ]; do : > "$REPO/many/f$i"; i=$((i + 1)); done
git -C "$REPO" config status.showUntrackedFiles all
run_hook "$(compact_in)"
report 'SC-AK-2343 — двадцать незакоммиченных файлов: десять строк и строка остатка' \
    "$(grep -c '^… and [0-9]* more$' "$PROGRESS")" 1
report 'SC-AK-2343 — из двадцати файлов в передаче названо не больше десяти' \
    "$([ "$(grep -c 'many/f' "$PROGRESS")" -le 10 ] && echo да || echo нет)" да
rm -rf "$REPO/many"

suite_result "хук передачи"
