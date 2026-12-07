#!/usr/bin/env bash
# Сценарии SC-AK-2058: пока ночь идёт по новейшему списку к утру, окно разрешения самой среды отклоняется, а
# отказ называет другой путь. Днём и там, где о ночи сказать нельзя, окно открывается. Проверка ничего не
# разрешает.
#
# Каждый случай кладёт список в дерево, пишет запись разговора так, как её пишет хост, и зовёт проверку на
# входе события разрешения.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "окно разрешения ночью"

H="$HOOKS/night-permission-guard.sh"
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_HANDOFF_DIR RT_NIGHT_CALL_LIMIT RT_FLOW_TRANSCRIPT

ORDER='работай без остановок'
P="$TMP/record.jsonl"
HOME_DIR="$TMP/.claude/handoff"
LIST="$HOME_DIR/2198-01-01-ночь.md"
: >"$TMP/answers"

fresh() { rm -rf "$TMP/.claude" "$TMP/elsewhere"; mkdir -p "$HOME_DIR"; : >"$P"; }
list() { printf '# Список к утру\n\n%b' "$1" >"$LIST"; }
by_moment() { fresh; list 'Автономно до: 2199-01-02T08:00\n'; }
by_words() { fresh; list "Граница: до слова владельца — «${ORDER}».\n"; }
said() { jq -cn --arg t "$1" '{type:"user",message:{content:[{type:"text",text:$t}]}}' >>"$P"; }
# Вход события разрешения; $1 — инструмент, $2 — путь файла правки.
window() { jq -cn --arg p "$P" --arg t "${1:-Bash}" --arg f "${2:-}" --arg d "$TMP" '{session_id:"s",hook_event_name:"PermissionRequest",tool_name:$t,tool_input:(if $f == "" then {command:"rm -r build"} else {file_path:$f} end),transcript_path:$p,cwd:$d}'; }
# Ответ проверки: «deny», «PASS» или названное ею решение; причина — в $TMP/reason, весь вывод — в $TMP/answers.
decision() {
    local out
    out="$(printf '%s' "$1" | (cd "$TMP" && CLAUDE_PROJECT_DIR="$TMP" bash "${2:-$H}" ${3:-} 2>/dev/null))"
    printf '%s\n' "$out" >>"$TMP/answers"
    printf '%s' "$out" | jq -r '.hookSpecificOutput.decision.message // empty' >"$TMP/reason" 2>/dev/null
    [ -z "$out" ] && echo PASS || printf '%s' "$out" | jq -r '.hookSpecificOutput.decision.behavior // "разобрать нечего"' 2>/dev/null
}
case_of() { report "SC-AK-2058 — $1" "$2" "$3"; }

by_moment; case_of 'окно разрешения ночью отказано' "$(decision "$(window)")" deny
named() { grep -qF -- "$2" "$TMP/reason" && got=названо || got='не названо'; case_of "отказ $1" "$got" названо; }
named 'называет другой путь' 'take another way to the same result that needs no permission'
named 'называет список' '.claude/handoff/2198-01-01-ночь.md'
named 'называет откладывание' 'postpone the task'
named 'запрещает повтор в другой форме' 'is not repeated in another form'
named 'называет конец ночи вернувшегося' 'that line then gets the current moment'
case_of 'выход из режима плана проходит' "$(decision "$(window ExitPlanMode)")" PASS
case_of 'вопрос проходит' "$(decision "$(window AskUserQuestion)")" PASS
case_of 'правка списка ночи не трогается' "$(decision "$(window Edit "$LIST")")" PASS
case_of 'новое содержимое списка ночи не трогается' "$(decision "$(window Write '.claude/handoff/2198-01-01-ночь.md')")" PASS
case_of 'правка другого файла ночью отказана' "$(decision "$(window Edit "$HOME_DIR/заметки.md")")" deny
case_of 'правка настроек ночью отказана' "$(decision "$(window Write "$TMP/.claude/settings.json")")" deny

# Диспетчер: отказ доходит и тогда, когда после проверки отвечает ещё одна ветка того же события.
got="$(decision "$(window)" "$HOOKS/dispatch.sh" PermissionRequest)"; grep -q 'night-permission-guard' "$TMP/reason" || got="$got чужой"
case_of 'отказ через диспетчер' "$got" deny
mkdir -p "$TMP/assets"; cp -R "$HOOKS" "$HOOKS/../checks" "$HOOKS/../task-flow" "$HOOKS/../defaults" "$TMP/assets/"
printf '#!/usr/bin/env bash\n# rt-hook: PermissionRequest\nprintf %s\n' "'{\"systemMessage\":\"вторая ветка\"}'" >"$TMP/assets/hooks/zz-note.sh"
got="$(decision "$(window)" "$TMP/assets/hooks/dispatch.sh" PermissionRequest)"
case_of 'отказ доходит при двух ветках' "$got" deny

# Вход большого вызова длиннее предела доводов системы: окно отказано и напрямую, и через диспетчер.
head -c 600000 /dev/zero | tr '\0' a >"$TMP/big.txt"
big() { jq -cn --arg p "$P" --arg d "$TMP" --arg f "$TMP/big.out" --rawfile c "$TMP/big.txt" '{session_id:"s",hook_event_name:"PermissionRequest",tool_name:"Write",tool_input:{file_path:$f,content:$c},transcript_path:$p,cwd:$d}'; }
case_of 'большое содержимое вызова ночью отказано' "$(decision "$(big)")" deny
case_of 'большое содержимое через диспетчер отказано' "$(decision "$(big)" "$HOOKS/dispatch.sh" PermissionRequest)" deny
# Команду диспетчер клал в окружение второй раз, а вход за мегабайт не проходил в него и один.
long_command() { jq -cn --arg p "$P" --arg d "$TMP" --rawfile c "$TMP/big.txt" '{session_id:"s",hook_event_name:"PermissionRequest",tool_name:"Bash",tool_input:{command:$c},transcript_path:$p,cwd:$d}'; }
case_of 'большая команда через диспетчер отказана' "$(decision "$(long_command)" "$HOOKS/dispatch.sh" PermissionRequest)" deny
head -c 1500000 /dev/zero | tr '\0' a >"$TMP/big.txt"
case_of 'содержимое за мегабайт через диспетчер отказано' "$(decision "$(big)" "$HOOKS/dispatch.sh" PermissionRequest)" deny

by_words; said "$ORDER"; case_of 'ночь по словам отказывает' "$(decision "$(window)")" deny
by_words; case_of 'ночь по словам без записи оставляет окно' "$(decision "$(window)")" PASS
printf 'process.exit(3);\n' >"$TMP/broken.mjs"
by_moment; case_of 'сломанный движок оставляет окно' "$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(window)")" PASS
fresh; case_of 'окно разрешения днём не трогается' "$(decision "$(window)")" PASS

# SC-AK-2069 — движок ночи за пределом запрещает окно. Заглушка сама отвечает «день».
limit_case() { report "SC-AK-2069 — $1" "$2" "$3"; }
printf "setTimeout(() => console.log('{\"refuse\":false}'), 3000);\n" >"$TMP/slow-day.mjs"
fresh
limit_case 'окно разрешения за пределом движка запрещено' "$(RT_FLOW_ENGINE="$TMP/slow-day.mjs" RT_NIGHT_CALL_LIMIT=1 decision "$(window)")" deny
got="$(grep -qF 'ran past its limit of 1 s' "$TMP/reason" && echo да || echo нет) $(grep -qF 'RT_NIGHT_CALL_LIMIT' "$TMP/reason" && echo да || echo нет)"
limit_case 'отказ окна называет переменную предела' "$got" 'да да'

got="$(grep -c 'allow' "$TMP/answers")"; case_of 'проверка ничего не разрешает' "$got" 0

suite_result "окно разрешения ночью"
