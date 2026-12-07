#!/usr/bin/env bash
# Сценарии диспетчера событий: какие ветки он зовёт, как сверяет образец вызова и что делает с
# отказом ветки.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "диспетчер событий"

# Фикстура — свой каталог гардов: набор судит механику диспетчера, а не карту этого дерева.
DISPATCH_DIR="$(mktemp -d)"
cp "$ASSETS/hooks/dispatch.sh" "$ASSETS/hooks/hook-input.sh" "$ASSETS/hooks/utf8.sh" "$ASSETS/hooks/time-limit.sh" "$ASSETS/hooks/facts.sh" "$ASSETS/hooks/answers.sh" "$ASSETS/hooks/binary.sh" "$DISPATCH_DIR/" 2>/dev/null

# Ветка с объявлением: имя файла, событие, образец вызова и код возврата.
branch() {
    {
        printf '#!/usr/bin/env bash\n'
        printf '# rt-hook: %s %s\n' "$2" "$3"
        printf 'printf "звали %s\\n"\n' "$1"
        printf 'exit %s\n' "$4"
    } > "$DISPATCH_DIR/$1.sh"
    chmod +x "$DISPATCH_DIR/$1.sh"
}

# Вывод диспетчера на заданном событии и вводе.
# Выходной поток: отказ с кодом 2 дублируется ещё и в поток ошибок, и склейка потоков удвоила бы
# строку (поток ошибок смотрит SC-AK-1223 отдельно).
dispatch_says() {
    printf '%s' "$2" | bash "$DISPATCH_DIR/dispatch.sh" "$1" 2>/dev/null
}
dispatch_code() {
    printf '%s' "$2" | bash "$DISPATCH_DIR/dispatch.sh" "$1" >/dev/null 2>&1
    printf '%s' "$?"
}

INPUT_BASH='{"tool_name":"Bash","tool_input":{"command":"git status"},"cwd":"/tmp"}'
INPUT_EDIT='{"tool_name":"Edit","tool_input":{"file_path":"/tmp/a.ts"},"cwd":"/tmp"}'

# --- SC-AK-522 — зовутся только ветки своего события --------------------------------------------
branch first PreToolUse '.*' 0
branch second PostToolUse '.*' 0
report "SC-AK-522 — ветка своего события позвана" "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'звали first')" 1
report "SC-AK-522 — ветка чужого события не позвана" "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'звали second')" 0

# --- SC-AK-523 — образец вызова сверяет диспетчер -----------------------------------------------
rm -f "$DISPATCH_DIR/first.sh" "$DISPATCH_DIR/second.sh"
branch only_edit PreToolUse 'Edit|Write|MultiEdit' 0
branch any_tool PreToolUse '.*' 0
report "SC-AK-523 — ветка с чужим образцом не позвана" "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'звали only_edit')" 0
report "SC-AK-523 — та же ветка на своём вызове позвана" "$(dispatch_says PreToolUse "$INPUT_EDIT" | grep -c 'звали only_edit')" 1
report "SC-AK-523 — ветка без образца зовётся на любом" "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'звали any_tool')" 1

# Образец сверяется с именем целиком, а не куском: иначе `Edit` ловил бы `NotebookEdit`.
INPUT_OTHER='{"tool_name":"NotebookEdit","tool_input":{"file_path":"/tmp/a.ipynb"},"cwd":"/tmp"}'
report "SC-AK-523 — образец сверяется с именем целиком" "$(dispatch_says PreToolUse "$INPUT_OTHER" | grep -c 'звали only_edit')" 0

# --- SC-AK-860 — отказ, сказанный в поток ошибок, доходит до исполнителя -------------------------
# Гард, печатающий отказ в поток ошибок, приходил строкой о сломанном файле — при целом файле и
# понятном тексте, которого никто не видел. За один заход так пропало два отказа подряд.
rm -f "$DISPATCH_DIR"/*.sh 2>/dev/null
cp "$ASSETS/hooks/dispatch.sh" "$ASSETS/hooks/hook-input.sh" "$ASSETS/hooks/utf8.sh" "$ASSETS/hooks/time-limit.sh" "$ASSETS/hooks/facts.sh" "$ASSETS/hooks/answers.sh" "$ASSETS/hooks/binary.sh" "$DISPATCH_DIR/" 2>/dev/null
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse .*\n'
    printf 'echo "отказ ветки словами" >&2\n'
    printf 'exit 2\n'
} > "$DISPATCH_DIR/talks_to_stderr.sh"
chmod +x "$DISPATCH_DIR/talks_to_stderr.sh"
report "SC-AK-860 — текст из потока ошибок отдан агенту" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'отказ ветки словами')" 1
report "SC-AK-860 — о сломанном файле при этом не говорится" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'похоже, файл сломан')" 0
report "SC-AK-860 — код возврата ветки сохранён" "$(dispatch_code PreToolUse "$INPUT_BASH")" 2

# Пустые оба потока по-прежнему дают имя ветки: чинить тогда действительно нечего.
rm -f "$DISPATCH_DIR/talks_to_stderr.sh"
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse .*\n'
    printf 'exit 3\n'
} > "$DISPATCH_DIR/silent_fail.sh"
chmod +x "$DISPATCH_DIR/silent_fail.sh"
report "SC-AK-860 — ветка без вывода названа по имени" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'silent_fail.sh')" 1

# Поток ошибок удачной ветки наружу не идёт: это шум, а не решение.
rm -f "$DISPATCH_DIR/silent_fail.sh"
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse .*\n'
    printf 'echo "шум ветки" >&2\n'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/noisy_ok.sh"
chmod +x "$DISPATCH_DIR/noisy_ok.sh"
report "SC-AK-860 — шум удачной ветки наружу не идёт" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'шум ветки')" 0

rm -f "$DISPATCH_DIR/noisy_ok.sh"

# --- SC-AK-1223 — отказ при коде 2 дублируется в поток ошибок -----------------------------------
# При коде 2 агент читает только поток ошибок, а отказ ветки диспетчер печатал только в выходной
# поток: отказ приходил пустым. Потоки здесь разделены, в отличие от `2>&1` выше.
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse .*\n'
    printf 'echo "отказ ветки в потоке ошибок" >&2\n'
    printf 'exit 2\n'
} > "$DISPATCH_DIR/refuses_by_stderr.sh"
chmod +x "$DISPATCH_DIR/refuses_by_stderr.sh"
dispatch_stderr_only() {
    printf '%s' "$2" | bash "$DISPATCH_DIR/dispatch.sh" "$1" 2>&1 >/dev/null
}
dispatch_stdout_only() {
    printf '%s' "$2" | bash "$DISPATCH_DIR/dispatch.sh" "$1" 2>/dev/null
}
report "SC-AK-1223 — отказ ветки доходит до агента по потоку ошибок" \
    "$(dispatch_stderr_only PreToolUse "$INPUT_BASH" | grep -c 'отказ ветки в потоке ошибок')" 1
report "SC-AK-1223 — выходной поток отказа прежний" \
    "$(dispatch_stdout_only PreToolUse "$INPUT_BASH" | grep -c 'отказ ветки в потоке ошибок')" 1
rm -f "$DISPATCH_DIR/refuses_by_stderr.sh"
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse .*\n'
    printf 'echo "шум удачной ветки" >&2\n'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/noisy_ok2.sh"
chmod +x "$DISPATCH_DIR/noisy_ok2.sh"
report "SC-AK-1223 — удачная ветка в поток ошибок не пишет" \
    "$(dispatch_stderr_only PreToolUse "$INPUT_BASH" | grep -c 'шум удачной ветки')" 0
rm -f "$DISPATCH_DIR/noisy_ok2.sh"

# --- SC-AK-856 — событие без имени инструмента сверяет род запуска ------------------------------
# У входа в сессию имени инструмента нет, и образец там называет род запуска. Сверка с пустым
# именем не совпадала ни разу: через диспетчер не вызывался ни один хук входа — заход начинался
# без свода законов, без словаря и без состояния работы, с нулевым кодом и пустым выводом.
rm -f "$DISPATCH_DIR"/*.sh 2>/dev/null
cp "$ASSETS/hooks/dispatch.sh" "$ASSETS/hooks/hook-input.sh" "$ASSETS/hooks/utf8.sh" "$ASSETS/hooks/time-limit.sh" "$ASSETS/hooks/facts.sh" "$ASSETS/hooks/answers.sh" "$ASSETS/hooks/binary.sh" "$DISPATCH_DIR/" 2>/dev/null
branch on_start SessionStart 'startup|resume|compact|clear' 0
branch on_clear SessionStart 'clear' 0
INPUT_START='{"source":"startup","cwd":"/tmp"}'
INPUT_COMPACT='{"source":"compact","cwd":"/tmp"}'
report "SC-AK-856 — ветка входа вызвана на своём роде запуска" \
    "$(dispatch_says SessionStart "$INPUT_START" | grep -c 'звали on_start')" 1
report "SC-AK-856 — ветка с чужим родом запуска не вызвана" \
    "$(dispatch_says SessionStart "$INPUT_START" | grep -c 'звали on_clear')" 0
report "SC-AK-856 — второй род запуска ловится тем же образцом" \
    "$(dispatch_says SessionStart "$INPUT_COMPACT" | grep -c 'звали on_start')" 1

# Имя инструмента остаётся главным там, где оно есть: род запуска его не подменяет.
rm -f "$DISPATCH_DIR/on_start.sh" "$DISPATCH_DIR/on_clear.sh"
branch only_bash PreToolUse 'Bash' 0
report "SC-AK-856 — имя инструмента проверяется прежде рода запуска" \
    "$(dispatch_says PreToolUse '{"tool_name":"Edit","source":"Bash","tool_input":{},"cwd":"/tmp"}' | grep -c 'звали only_bash')" 0

# --- SC-AK-833 — сломанная ветка названа по имени ------------------------------------------------
# Ветка, вышедшая ненулём и не сказавшая ничего, снаружи неотличима от отказа по делу, а
# починить нечего: вывод ошибок веток диспетчер глушит, и какой файл сломан, не знает никто.
rm -f "$DISPATCH_DIR"/*.sh 2>/dev/null
cp "$ASSETS/hooks/dispatch.sh" "$ASSETS/hooks/hook-input.sh" "$ASSETS/hooks/utf8.sh" "$ASSETS/hooks/time-limit.sh" "$ASSETS/hooks/facts.sh" "$ASSETS/hooks/answers.sh" "$ASSETS/hooks/binary.sh" "$DISPATCH_DIR/" 2>/dev/null
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse .*\n'
    printf 'exit 3\n'
} > "$DISPATCH_DIR/broken_branch.sh"
chmod +x "$DISPATCH_DIR/broken_branch.sh"
report "SC-AK-833 — имя сломанной ветки названо" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'broken_branch.sh')" 1
report "SC-AK-833 — код возврата отдан как есть" "$(dispatch_code PreToolUse "$INPUT_BASH")" 3
rm -f "$DISPATCH_DIR/broken_branch.sh"

# --- SC-AK-524 — отказ ветки доходит до агента --------------------------------------------------
rm -f "$DISPATCH_DIR"/only_edit.sh "$DISPATCH_DIR"/any_tool.sh
branch aaa_denies PreToolUse '.*' 2
branch zzz_after PreToolUse '.*' 0
report "SC-AK-524 — код отказа отдан как есть" "$(dispatch_code PreToolUse "$INPUT_BASH")" 2
report "SC-AK-524 — вывод отказавшей ветки виден" "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'звали aaa_denies')" 1
report "SC-AK-524 — ветки за отказом не зовутся" "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'звали zzz_after')" 0

# --- SC-AK-525 — отказ в пользу работы ----------------------------------------------------------
#
# Ветка-отказ отсюда убрана: её код возврата законен и на битом вводе, а проверяется здесь другое —
# что сам диспетчер не падает и не заклинивает работу.
rm -f "$DISPATCH_DIR/aaa_denies.sh"
report "SC-AK-525 — без события выход нулём" "$(printf '%s' "$INPUT_BASH" | bash "$DISPATCH_DIR/dispatch.sh" >/dev/null 2>&1; printf '%s' "$?")" 0
report "SC-AK-525 — пустой ввод выход нулём" "$(dispatch_code PreToolUse '')" 0
report "SC-AK-525 — битый ввод веток не роняет" "$(dispatch_code PreToolUse 'не JSON')" 0

# --- SC-AK-577 — у файла читаются все объявления события ----------------------------------------
#
# Гард, стоящий и на вызове инструмента, и на завершении хода, называет оба события своими
# строками. Пока читалась одна, вторая ветка не звалась ни разу — и снаружи это неотличимо от
# гарда, который посмотрел и пропустил.
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse AskUserQuestion\n'
    printf '# Требует: hooks/deny-tail.sh\n'
    printf '# rt-hook: Stop\n'
    printf 'printf "звали two_events\\n"\n'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/two_events.sh"
chmod +x "$DISPATCH_DIR/two_events.sh"

INPUT_ASK='{"tool_name":"AskUserQuestion","tool_input":{},"cwd":"/tmp"}'
INPUT_STOP='{"transcript_path":"/tmp/нет.jsonl","cwd":"/tmp"}'
report "SC-AK-577 — ветка первого объявления позвана" "$(dispatch_says PreToolUse "$INPUT_ASK" | grep -c 'звали two_events')" 1
report "SC-AK-577 — ветка второго объявления позвана" "$(dispatch_says Stop "$INPUT_STOP" | grep -c 'звали two_events')" 1
report "SC-AK-577 — чужой вызов первое объявление не ловит" "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'звали two_events')" 0
report "SC-AK-577 — на своём событии ветка зовётся один раз" "$(dispatch_says Stop "$INPUT_STOP" | grep -c 'звали two_events')" 1
rm -f "$DISPATCH_DIR/two_events.sh"


# --- SC-AK-578 — отбой в выводе ветки останавливает обход ---------------------------------------
#
# Гарды завершения хода отбивают решением в выводе, а выходят нулём. Склеенный с выводом
# следующей ветки такой объект не разбирается вовсе — и отбой пропадает целиком.
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: Stop\n'
    printf '%s\n' 'printf "{\"decision\":\"block\",\"reason\":\"aaa не пускает\"}\n"'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/aaa_blocks.sh"
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: Stop\n'
    printf '%s\n' 'printf "{\"decision\":\"block\",\"reason\":\"zzz тоже\"}\n"'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/zzz_blocks.sh"
chmod +x "$DISPATCH_DIR/aaa_blocks.sh" "$DISPATCH_DIR/zzz_blocks.sh"

STOP_OUT="$(printf '%s' '{"transcript_path":"/tmp/нет.jsonl","cwd":"/tmp"}' | bash "$DISPATCH_DIR/dispatch.sh" Stop 2>/dev/null)"
report "SC-AK-578 — вывод остаётся разбираемым" "$(printf '%s' "$STOP_OUT" | jq -r '.reason' 2>/dev/null)" 'aaa не пускает'
report "SC-AK-578 — ветки за отбоем не зовутся" "$(printf '%s' "$STOP_OUT" | grep -c 'zzz тоже')" 0
rm -f "$DISPATCH_DIR/aaa_blocks.sh" "$DISPATCH_DIR/zzz_blocks.sh"

# --- SC-AK-881 — запрет вызова при нулевом коде опознаётся наравне с блокировкой ---------------
#
# Гарды правки отвечают решением о запрете вызова, а выходят нулём. Эта форма не опознавалась
# вовсе: отказ уезжал в общий собранный вывод и склеивался с выводом соседней ветки — гард,
# вызванный сам по себе, отвечал запретом, а через диспетчер отказ пропадал целиком.
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse Bash\n'
    printf '%s\n' 'printf "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"aaa запрещает\"}}\n"'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/aaa_denies.sh"
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse Bash\n'
    printf '%s\n' 'printf "zzz сказал своё\n"'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/zzz_says.sh"
chmod +x "$DISPATCH_DIR/aaa_denies.sh" "$DISPATCH_DIR/zzz_says.sh"

DENY_OUT="$(printf '%s' "$INPUT_BASH" | bash "$DISPATCH_DIR/dispatch.sh" PreToolUse 2>/dev/null)"
report "SC-AK-881 — запрет остаётся разбираемым" \
    "$(printf '%s' "$DENY_OUT" | jq -r '.hookSpecificOutput.permissionDecisionReason' 2>/dev/null)" 'aaa запрещает'
report "SC-AK-881 — ветки за запретом не зовутся" "$(printf '%s' "$DENY_OUT" | grep -c 'zzz сказал своё')" 0
rm -f "$DISPATCH_DIR/aaa_denies.sh" "$DISPATCH_DIR/zzz_says.sh"


# --- SC-AK-2058 — отказ окна разрешения останавливает обход ------------------------------------
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PermissionRequest\n'
    printf '%s\n' 'printf "{\"hookSpecificOutput\":{\"hookEventName\":\"PermissionRequest\",\"decision\":{\"behavior\":\"deny\",\"message\":\"aaa окно не открывает\"}}}\n"'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/aaa_window.sh"
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PermissionRequest\n'
    printf '%s\n' 'printf "zzz сказал своё\n"'
    printf 'exit 0\n'
} > "$DISPATCH_DIR/zzz_says.sh"
chmod +x "$DISPATCH_DIR/aaa_window.sh" "$DISPATCH_DIR/zzz_says.sh"

WINDOW_OUT="$(printf '%s' "$INPUT_BASH" | bash "$DISPATCH_DIR/dispatch.sh" PermissionRequest 2>/dev/null)"
report "SC-AK-2058 — отказ окна разрешения остаётся разбираемым" \
    "$(printf '%s' "$WINDOW_OUT" | jq -r '.hookSpecificOutput.decision.message' 2>/dev/null)" 'aaa окно не открывает'
report "SC-AK-2058 — ветки за отказом окна не зовутся" "$(printf '%s' "$WINDOW_OUT" | grep -c 'zzz сказал своё')" 0
rm -f "$DISPATCH_DIR/aaa_window.sh" "$DISPATCH_DIR/zzz_says.sh"


# --- SC-AK-2059 — вход крупнее предела окружения доходит до ветки потоком --------------------------
{
    printf '#!/usr/bin/env bash\n'
    printf '# rt-hook: PreToolUse Bash\n'
    # Поток читается самой веткой: общий читатель кладёт вход в окружение, а на Linux предел одной переменной
    # меньше этой команды.
    printf 'printf "длина %%s, в окружении [%%s]\\n" "$(jq -r .tool_input.command | wc -c | tr -d " ")" "${RT_HOOK_INPUT+да}${RT_HOOK_CMD+да}"\n'
} > "$DISPATCH_DIR/aaa_large.sh"
chmod +x "$DISPATCH_DIR/aaa_large.sh"
head -c 600000 /dev/zero | tr '\0' a > "$DISPATCH_DIR/large.txt"
LARGE_OUT="$(jq -cn --rawfile c "$DISPATCH_DIR/large.txt" '{tool_name:"Bash",tool_input:{command:$c},cwd:"/tmp"}' | bash "$DISPATCH_DIR/dispatch.sh" PreToolUse 2>/dev/null)"
report "SC-AK-2059 — ветка получила большую команду потоком" "$(printf '%s' "$LARGE_OUT" | grep -o 'длина [0-9]*, в окружении \[[^]]*\]')" 'длина 600001, в окружении []'
rm -f "$DISPATCH_DIR/aaa_large.sh" "$DISPATCH_DIR/large.txt"

# --- SC-AK-700, SC-AK-701 — отбой настоящего стража доходит до вывода --------------------------
#
# Сценарий выше судит плотницкую работу: рукописная ветка печатает решение, диспетчер его не
# склеивает. Чего он не судит — что настоящий страж объявлен тем событием, что диспетчер его
# находит и что его отказ доходит как есть. Гард, чей отказ теряется по дороге, защитой не
# считается, а молчание его читается как согласие.
# Страж зовёт движок task flow, который лежит в пакете, а не рядом с копией диспетчера: путь к
# нему передаётся явно. Дерево фикстуры получает коммит — движку нужна история ветки.
# Своя временная папка: страж читает в ней метку окна по номеру сессии `tests`, и метка с этим
# номером, оставленная в общей папке машины чем угодно ещё, отпускала бы ход раньше решения
export TMPDIR="$DISPATCH_DIR/tmp/"
mkdir -p "$TMPDIR"
cp "$ASSETS/hooks/turn-exit-guard.sh" "$ASSETS/hooks/turn-exit-role.sh" "$ASSETS/hooks/facts.sh" \
    "$ASSETS/hooks/decide.sh" "$ASSETS/hooks/deny-tail.sh" "$DISPATCH_DIR/" 2>/dev/null
# Решение стража берётся из таблицы: решатель лежит в пакете, путь к нему передаётся так же явно.
export RT_DECIDE_CMD="$ASSETS/checks/decide.mjs"
export RT_FLOW_ENGINE="$ASSETS/checks/task-flow-script.mjs"

REAL_REPO="$(fixture_repo RT-9-real)"
git -C "$REAL_REPO" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m 'основание' >/dev/null 2>&1

# Ход без записи начинается просьбой без подталкивания: «продолжай» по описанию держит ход и без записи.
READ_TURN="$(mktemp)"
{
    jq -c -n '{type:"user",message:{content:[{type:"text",text:"покажи, что с прогоном"}]}}'
    jq -c -n '{type:"assistant",message:{content:[{type:"tool_use",name:"Bash",input:{command:"gh run watch 1"}}]}}'
} > "$READ_TURN"

WORK_TURN="$(mktemp)"
{
    jq -c -n '{type:"user",message:{content:[{type:"text",text:"продолжай"}]}}'
    jq -c -n '{type:"assistant",message:{content:[{type:"tool_use",name:"Edit",input:{file_path:"a.md"}}]}}'
} > "$WORK_TURN"

# Ввод собирается тем же приёмом, что у самого стража: путь записи хода и корень дерева.
real_input() {
    jq -n --arg p "$1" --arg d "$REAL_REPO" \
        '{session_id:"tests",transcript_path:$p,cwd:$d,stop_hook_active:false}'
}

REAL_OUT="$(printf '%s' "$(real_input "$WORK_TURN")" | CLAUDE_PROJECT_DIR="$REAL_REPO" bash "$DISPATCH_DIR/dispatch.sh" Stop 2>/dev/null)"
report "SC-AK-700 — решение стража дошло до вывода" \
    "$(printf '%s' "$REAL_OUT" | jq -r '.decision' 2>/dev/null)" 'block'
report "SC-AK-700 — довод в выводе от стража, а не общий" \
    "$(printf '%s' "$REAL_OUT" | jq -r '.reason' 2>/dev/null | grep -c 'просьба-не-разобрана')" 1
report "SC-AK-700 — код возврата диспетчера нулевой" \
    "$(printf '%s' "$(real_input "$WORK_TURN")" | CLAUDE_PROJECT_DIR="$REAL_REPO" bash "$DISPATCH_DIR/dispatch.sh" Stop >/dev/null 2>&1; printf '%s' "$?")" 0

READ_OUT="$(printf '%s' "$(real_input "$READ_TURN")" | CLAUDE_PROJECT_DIR="$REAL_REPO" bash "$DISPATCH_DIR/dispatch.sh" Stop 2>/dev/null)"
report "SC-AK-701 — ход без записи отбоя не получает" \
    "$(printf '%s' "$READ_OUT" | grep -cE '"decision": ?"block"')" 0

# --- SC-AK-1438, SC-AK-1464 — ветка Stop за пределом: первый конец хода запрещён, повторный отпущен -
JOURNAL="$REAL_REPO/.git/rt-kit/turn-exit.log"
rm -f "$JOURNAL" "$REAL_REPO/.git/rt-kit/turn-exit.read"
printf '#!/usr/bin/env bash\n# rt-hook: Stop\n# rt-hook-timeout: 1\nsleep 5\n' > "$DISPATCH_DIR/zz_slow_stop.sh"
SLOW_OUT="$(printf '%s' "$(real_input "$READ_TURN")" | CLAUDE_PROJECT_DIR="$REAL_REPO" bash "$DISPATCH_DIR/dispatch.sh" Stop 2>/dev/null)"
report "end: SC-AK-1438 — dispatch.sh не дождался ветки Stop — конец хода запрещён" \
    "$(printf '%s' "$SLOW_OUT" | jq -r 'select(.decision == "block") | .reason' 2>/dev/null | grep -c 'zz_slow_stop.sh ran past its limit of 1 s')" 1
SLOW_CODE="$(printf '%s' "$(real_input "$READ_TURN" | jq -c '.stop_hook_active = true')" | CLAUDE_PROJECT_DIR="$REAL_REPO" bash "$DISPATCH_DIR/dispatch.sh" Stop >/dev/null 2>&1; printf '%s' "$?")"
report "end: SC-AK-1438 — повторная остановка за пределом отпущена с записью" "$SLOW_CODE $(grep -c 'движок упал: the repeated stop is released' "$JOURNAL" 2>/dev/null)" '0 1'
rm -f "$DISPATCH_DIR/zz_slow_stop.sh"
NEXT="$(jq -n --arg d "$REAL_REPO" '{session_id:"tests",prompt:"дальше",cwd:$d}' | CLAUDE_PROJECT_DIR="$REAL_REPO" bash "$DISPATCH_DIR/dispatch.sh" UserPromptSubmit 2>/dev/null)"
report "end: SC-AK-1464 — после сбоя движка следующий ход начинается строкой о сбое" "$(printf '%s' "$NEXT" | grep -c 'released by a failure of the exit check')" 1
NEXT2="$(jq -n --arg d "$REAL_REPO" '{session_id:"tests",prompt:"дальше",cwd:$d}' | CLAUDE_PROJECT_DIR="$REAL_REPO" bash "$DISPATCH_DIR/dispatch.sh" UserPromptSubmit 2>/dev/null)"
report "end: SC-AK-1464 — строка о сбое приходит один раз" "$(printf '%s' "$NEXT2" | grep -c 'released by a failure of the exit check')" 0

unset RT_FLOW_ENGINE
rm -f "$DISPATCH_DIR/turn-exit-guard.sh" "$DISPATCH_DIR/turn-exit-role.sh" "$READ_TURN" "$WORK_TURN"
rm -rf "$REAL_REPO"

# --- SC-AK-1268 — ответы нескольких веток доходят одним объектом --------------------------------
# Два объекта подряд — уже не один JSON: агент читал их сырым текстом, и законы со сменой дел
# приходили в сессию обрезанными.
rm -f "$DISPATCH_DIR"/*.sh 2>/dev/null
cp "$ASSETS/hooks/dispatch.sh" "$ASSETS/hooks/hook-input.sh" "$ASSETS/hooks/utf8.sh" "$ASSETS/hooks/time-limit.sh" "$ASSETS/hooks/facts.sh" "$ASSETS/hooks/answers.sh" "$ASSETS/hooks/binary.sh" "$DISPATCH_DIR/" 2>/dev/null
say_branch() {
    {
        printf '#!/usr/bin/env bash\n'
        printf '# rt-hook: %s\n' "$2"
        printf 'cat <<%sOUT%s\n%s\nOUT\n' "'" "'" "$3"
    } > "$DISPATCH_DIR/$1.sh"
}
INPUT_START='{"source":"startup","cwd":"/tmp"}'
say_branch a_laws SessionStart '{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"законы"}}'
say_branch b_map SessionStart 'карта хода'
MERGED="$(dispatch_says SessionStart "$INPUT_START")"
report "SC-AK-1268 — два ответа разбираются как один объект" \
    "$(printf '%s' "$MERGED" | jq -s 'length' 2>/dev/null)" 1
report "SC-AK-1268 — в контексте оба текста" \
    "$(printf '%s' "$MERGED" | jq -r '.hookSpecificOutput.additionalContext' 2>/dev/null | grep -cE '^(законы|карта хода)$')" 2
report "SC-AK-1268 — имя события проставлено" \
    "$(printf '%s' "$MERGED" | jq -r '.hookSpecificOutput.hookEventName' 2>/dev/null)" SessionStart
rm -f "$DISPATCH_DIR/b_map.sh"
rm -f "$DISPATCH_DIR/a_laws.sh"
# Один ответ сверяется побайтно файлами: подстановка команды срезала бы хвост и скрыла разницу.
# Хвостовые переводы строки сводятся к одному — и без него, и при двух.
ONE='{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"законы"}}'
WANT_FILE="$(mktemp)"; GOT_FILE="$(mktemp)"
printf '%s\n' "$ONE" > "$WANT_FILE"
for tail_nl in '' '\n\n'; do
    {
        printf '#!/usr/bin/env bash\n'
        printf '# rt-hook: SessionStart\n'
        printf "printf '%%s%s' '%s'\n" "$tail_nl" "$ONE"
    } > "$DISPATCH_DIR/a_one.sh"
    printf '%s' "$INPUT_START" | bash "$DISPATCH_DIR/dispatch.sh" SessionStart > "$GOT_FILE" 2>/dev/null
    if cmp -s "$WANT_FILE" "$GOT_FILE"; then got=same; else got=differs; fi
    report "SC-AK-1268 — один ответ выходит как есть, хвост «${tail_nl:-нет}» сведён к одной строке" "$got" same
done
rm -f "$DISPATCH_DIR/a_one.sh" "$WANT_FILE" "$GOT_FILE"

# Два системных сообщения соединяются пустой строкой, а простой текст встаёт на место своей ветки,
# а не за контексты объектов.
say_branch a_sys PreToolUse '{"systemMessage":"первое"}'
say_branch b_sys PreToolUse '{"systemMessage":"второе"}'
report "SC-AK-1268 — два системных сообщения соединены пустой строкой" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | jq -r '.systemMessage' 2>/dev/null)" "$(printf 'первое\n\nвторое')"
rm -f "$DISPATCH_DIR/a_sys.sh" "$DISPATCH_DIR/b_sys.sh"
say_branch a_text SessionStart 'простой текст'
say_branch b_obj SessionStart '{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"контекст"}}'
report "SC-AK-2381 — простой текст стоит на месте своей ветки, не за объектами" \
    "$(dispatch_says SessionStart "$INPUT_START" | jq -r '.hookSpecificOutput.additionalContext' 2>/dev/null)" "$(printf 'простой текст\n\nконтекст')"
rm -f "$DISPATCH_DIR/a_text.sh" "$DISPATCH_DIR/b_obj.sh"
say_branch a_alone SessionStart 'один текст'
report "SC-AK-2381 — единственный ответ старта простым текстом выходит объектом с полем контекста" \
    "$(dispatch_says SessionStart "$INPUT_START" | jq -r '.hookSpecificOutput.additionalContext' 2>/dev/null)" 'один текст'
rm -f "$DISPATCH_DIR/a_alone.sh"
# Место ветки старта — строка `# rt-start: <место> <потолок>`; без места — после всех с местом.
placed() { say_branch "$1" SessionStart "$3"; [ -n "$2" ] && sed -i.bak "2a\\
# rt-start: $2 100
" "$DISPATCH_DIR/$1.sh" && rm -f "$DISPATCH_DIR/$1.sh.bak"; }
placed a_late 20 'вторая'; placed z_first 10 'первая'; placed m_none '' 'без места'
report "SC-AK-2382 — ветви старта идут по объявленному месту, без места — последней" \
    "$(dispatch_says SessionStart "$INPUT_START" | jq -r '.hookSpecificOutput.additionalContext' 2>/dev/null | grep -v '^$' | tr '\n' '|')" 'первая|вторая|без места|'
rm -f "$DISPATCH_DIR/a_late.sh" "$DISPATCH_DIR/z_first.sh" "$DISPATCH_DIR/m_none.sh"
say_branch a_low SessionStart 'строчная'; say_branch B_up SessionStart 'заглавная'
for loc in C en_US.UTF-8; do
    report "SC-AK-2382 — порядок по байтам имени при локали $loc" \
        "$(printf '%s' "$INPUT_START" | LC_ALL="$loc" bash "$DISPATCH_DIR/dispatch.sh" SessionStart 2>/dev/null | jq -r '.hookSpecificOutput.additionalContext' | grep -v '^$' | tr '\n' '|')" 'заглавная|строчная|'
done
rm -f "$DISPATCH_DIR/a_low.sh" "$DISPATCH_DIR/B_up.sh"
say_branch a_note Stop '{"systemMessage":"первое"}'
say_branch b_note Stop 'второе'
STOP_OUT="$(dispatch_says Stop '{"cwd":"/tmp"}')"
report "SC-AK-1268 — в конце хода текст уходит в системное сообщение" \
    "$(printf '%s' "$STOP_OUT" | jq -r '.systemMessage' 2>/dev/null | grep -cE '^(первое|второе)$')" 2
report "SC-AK-1268 — в конце хода поля контекста нет" \
    "$(printf '%s' "$STOP_OUT" | jq -r 'has("hookSpecificOutput")' 2>/dev/null)" false
rm -f "$DISPATCH_DIR/a_note.sh" "$DISPATCH_DIR/b_note.sh"
# Перед сжатием простой текст — указания итогу: системное сообщение до итога не доходит.
say_branch a_other PreCompact 'второй текст'
say_branch b_handoff PreCompact 'First, before any other call: load the rules `task-flow` by the tool Skill.'
PRE_OUT="$(dispatch_says PreCompact '{"cwd":"/tmp","trigger":"auto"}')"
report "SC-AK-2385 — две ветви перед сжатием: ответ — простой текст, приказ первым" \
    "$(printf '%s' "$PRE_OUT" | head -n 1)" 'First, before any other call: load the rules `task-flow` by the tool Skill.'
report "SC-AK-2385 — перед сжатием системного сообщения нет, оба текста на месте" \
    "$(printf '%s' "$PRE_OUT" | grep -c 'systemMessage'):$(printf '%s' "$PRE_OUT" | grep -c 'второй текст')" '0:1'
rm -f "$DISPATCH_DIR/a_other.sh" "$DISPATCH_DIR/b_handoff.sh"

# --- SC-AK-1945 — защита с метками слияния называет команду восстановления --------------------------
marked_guard() {
    {
        printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n'
        printf '<<<<<<< HEAD\nexit 0\n=======\nexit 1\n>>>>>>> origin/main\n'
    } > "$DISPATCH_DIR/m_marked.sh"
}
input_git() { jq -cn --arg c "$1" '{tool_name:"Bash",tool_input:{command:$c},cwd:"/tmp"}'; }
marked_guard
report "SC-AK-1945 — вне слияния отказ команды восстановления не называет" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'no merge goes on')/$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'checkout --ours')" '1/0'
report "SC-AK-1945 — вне слияния команда восстановления не проходит" "$(dispatch_code PreToolUse "$(input_git 'git checkout --ours -- .claude/hooks')")" 2
git -C "$DISPATCH_DIR" init -q && git -C "$DISPATCH_DIR" -c user.name=t -c user.email=t@e -c commit.gpgsign=false commit -q --allow-empty -m one
git -C "$DISPATCH_DIR" rev-parse HEAD > "$DISPATCH_DIR/.git/MERGE_HEAD"
report "SC-AK-1945 — защита с метками слияния: отказ называет команду восстановления" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'git checkout --ours -- .claude/hooks/m_marked.sh')" 1
report "SC-AK-1945 — команда восстановления одной защиты проходит" "$(dispatch_code PreToolUse "$(input_git 'git checkout --ours -- .claude/hooks/m_marked.sh')")" 0
report "SC-AK-1945 — путь из каталога защит наружу не проходит" "$(dispatch_code PreToolUse "$(input_git 'git checkout --ours -- .claude/hooks/../a.sh')")" 2
report "SC-AK-1945 — защита с метками слияния: отказ называет защиту" \
    "$(dispatch_says PreToolUse "$INPUT_BASH" | grep -c 'm_marked.sh does not parse')" 1
report "SC-AK-1945 — команда восстановления проходит" "$(dispatch_code PreToolUse "$(input_git 'git checkout --ours -- .claude/hooks')")" 0
report "SC-AK-1945 — она же с каталогом дерева проходит" "$(dispatch_code PreToolUse "$(input_git 'git -C /tmp/tree checkout --ours -- .claude/hooks')")" 0
report "SC-AK-1945 — отмена слияния проходит" "$(dispatch_code PreToolUse "$(input_git 'git merge --abort')")" 0
report "SC-AK-1945 — отмена переноса проходит" "$(dispatch_code PreToolUse "$(input_git 'git rebase --abort')")" 0
report "SC-AK-1945 — хвост за командой восстановления не проходит" "$(dispatch_code PreToolUse "$(input_git 'git checkout --ours -- .claude/hooks && git push')")" 2
report "SC-AK-1945 — соседний путь не проходит" "$(dispatch_code PreToolUse "$(input_git 'git checkout --ours -- src')")" 2
branch n_denies PreToolUse '.*' 2
rm -f "$DISPATCH_DIR/m_marked.sh"
report "SC-AK-1945 — защиты целы — команда восстановления судится как прежде" "$(dispatch_code PreToolUse "$(input_git 'git checkout --ours -- .claude/hooks')")" 2
rm -f "$DISPATCH_DIR/n_denies.sh"

rm -rf "$DISPATCH_DIR"

suite_result "диспетчер событий"
