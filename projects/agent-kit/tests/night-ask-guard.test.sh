#!/usr/bin/env bash
# Сценарии SC-AK-2046: пока ночь идёт по новейшему списку к утру, окно вопроса владельцу отказано, а отказ
# называет умолчание. Днём, без списка и там, где приказ сверить не с чем, вопрос проходит.
#
# Каждый случай кладёт список в дерево, пишет запись разговора так, как её пишет хост, и зовёт проверку на
# входе хука перед вызовом.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "вопрос владельцу ночью"

H="$ASSETS/hooks/night-ask-guard.sh"
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_HANDOFF_DIR RT_NIGHT_CALL_LIMIT RT_FLOW_TRANSCRIPT

ORDER='работай без остановок'
P="$TMP/record.jsonl"
HOME_DIR="$TMP/.claude/handoff"

# Дерево заново: без списка, без профиля, с пустой записью.
fresh() { rm -rf "$TMP/.claude" "$TMP/elsewhere"; mkdir -p "$HOME_DIR"; : >"$P"; }
list() { printf '# Список к утру\n\n%b' "$1" >"$HOME_DIR/2198-01-01-ночь.md"; }
by_moment() { list "Автономно до: ${1:-2199-01-02T08:00}\n"; }
by_words() { list "Граница: до слова владельца — «${ORDER}».\n"; }
said() { jq -cn --arg t "$1" '{type:"user",message:{content:[{type:"text",text:$t}]}}' >>"$P"; }
chose() { jq -cn --arg t "$1" '{type:"user",toolUseResult:{answers:{q:$t}},message:{content:[{type:"tool_result",content:("The user answered: \"q\"=\""+$t+"\"")}]}}' >>"$P"; }
worked() { printf '%s\n' '{"type":"assistant","message":{"content":[{"type":"text","text":"дальше"}]}}' >>"$P"; }
# Вход хука перед вызовом; $1 — путь записи, $2 — инструмент, $3 — текст вопроса.
call() { jq -cn --arg p "${1-$P}" --arg t "${2:-AskUserQuestion}" --arg q "${3:-Какой цвет взять?}" --arg d "$TMP" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:$t,tool_input:{questions:[{question:$q,header:"Выбор",multiSelect:false,options:[{label:"синий"},{label:"белый"}]}]},transcript_path:$p,cwd:$d}'; }
# Ответ проверки на вход: «deny» или «PASS»; причина последнего вызова — в файле $TMP/reason.
decision() {
    local out
    out="$(printf '%s' "$1" | (cd "$TMP" && CLAUDE_PROJECT_DIR="$TMP" bash "${2:-$H}" ${3:-} 2>/dev/null))"
    printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecisionReason // empty' >"$TMP/reason" 2>/dev/null
    [ -z "$out" ] && echo PASS || printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "deny"'
}
case_of() { report "SC-AK-2046 — $1" "$2" "$3"; }

fresh; by_moment; said 'делай'; case_of 'граница впереди' "$(decision "$(call)")" deny
named() { grep -qF -- "$2" "$TMP/reason" && got=названо || got='не названо'; case_of "отказ называет $1" "$got" названо; }
named 'список' '.claude/handoff/2198-01-01-ночь.md'
named 'умолчание' 'chosen default into the grill'
named 'строку в список' 'add a line about the question to'
named 'следующую работу' 'take the next work'
named 'откладывание без одобрения' 'that task is postponed'
named 'строку конца' 'opens with «Работа ночи кончилась»'
named 'возврат владельца' 'a complaint about a stop apart'
case_of 'одобрение плана ночью' "$(decision "$(call "$P" AskUserQuestion 'Одобряете план RT-1?')")" deny
case_of 'другой инструмент' "$(decision "$(call "$P" Read)")" PASS
case_of 'записи нет, ночь с границей' "$(decision "$(call "$TMP/none.jsonl")")" deny
printf 'process.exit(3);\n' >"$TMP/broken.mjs"
case_of 'сломанный движок' "$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(call)")" PASS
got="$(decision "$(call)" "$ASSETS/hooks/dispatch.sh" PreToolUse)"; grep -q 'night-ask-guard' "$TMP/reason" || got="$got чужой"
case_of 'через диспетчер' "$got" deny
by_moment; printf 'Работа ночи кончилась: очередь пуста.\n' >>"$HOME_DIR/2198-01-01-ночь.md"
case_of 'работа ночи кончилась' "$(decision "$(call)")" deny
by_moment 2001-01-02T08:00; case_of 'прошедшая граница' "$(decision "$(call)")" PASS
list 'Граница: до утра\n'; case_of 'список дневной' "$(decision "$(call)")" PASS
fresh; said "$ORDER"; case_of 'списка нет' "$(decision "$(call)")" PASS

fresh; by_words; said "$ORDER"; case_of 'приказ словами' "$(decision "$(call)")" deny
said 'почему ты стоишь?'; case_of 'жалоба после приказа' "$(decision "$(call)")" deny
said 'что лежит в ветке?'; case_of 'новое сообщение без приказа' "$(decision "$(call)")" PASS
case_of 'записи нет, ночь по словам' "$(decision "$(call "$TMP/none.jsonl")")" PASS
fresh; by_words; said 'привет'; chose "$ORDER"; case_of 'приказ ответом окна' "$(decision "$(call)")" deny
fresh; by_words; worked; case_of 'слов владельца нет' "$(decision "$(call)")" PASS
fresh; by_words; said 'почему ты стоишь?'; case_of 'одни жалобы без приказа' "$(decision "$(call)")" PASS

# Каталог списка из профиля дерева: профиль присваивает его без `export`.
fresh; said 'делай'; mkdir -p "$TMP/elsewhere" "$TMP/.claude/rt-kit"
printf 'RT_HANDOFF_DIR=elsewhere\n' >"$TMP/.claude/rt-kit/project.sh"
printf 'Автономно до: 2199-01-02T08:00\n' >"$TMP/elsewhere/2198-01-01-ночь.md"
case_of 'свой каталог списка' "$(decision "$(call)")" deny

suite_result "вопрос владельцу ночью"
