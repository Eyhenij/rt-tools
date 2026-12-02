#!/usr/bin/env bash
# Сценарии SC-AK-2046: пока ночь идёт по новейшему списку к утру, окно вопроса владельцу отказано, а отказ
# называет умолчание. Днём, без списка и там, где приказ сверить не с чем, вопрос проходит.
#
# Каждый случай кладёт список в дерево, пишет запись разговора так, как её пишет хост, и зовёт проверку на
# входе хука перед вызовом.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "вопрос владельцу ночью"

H="$HOOKS/night-ask-guard.sh"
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
named 'ожидание кода без одобрения' 'its code waits for it'
report 'SC-AK-2073 — отказ не откладывает задачу целиком из-за плана' "$(grep -c 'A plan approval has no default: its code waits for it' "$TMP/reason")" 1
named 'откладывание без умолчания' 'postpones that task'
named 'строку конца' 'opens with «Работа ночи кончилась»'
named 'возврат владельца' 'a complaint about a stop apart'
named 'запрет вопросов среди возвратов' 'a ban on questions apart'
named 'строку конца после жалобы' 'put that message into the quote of «Граница:», ask the queue again'
named 'нетронутую строку без сообщения владельца' 'the line stays untouched'
got='не велит'; grep -qF 'wait for their word' "$TMP/reason" && got='велит'; case_of 'отказ не велит ждать' "$got" 'не велит'
case_of 'одобрение плана ночью' "$(decision "$(call "$P" AskUserQuestion 'Одобряете план RT-1?')")" deny
case_of 'другой инструмент' "$(decision "$(call "$P" Read)")" PASS
case_of 'записи нет, ночь с границей' "$(decision "$(call "$TMP/none.jsonl")")" deny
printf 'process.exit(3);\n' >"$TMP/broken.mjs"
case_of 'сломанный движок' "$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(call)")" PASS
printf "setTimeout(() => console.log('{\"refuse\":true,\"list\":\"x\",\"end\":\"y\"}'), 2000);\n" >"$TMP/slow.mjs"
case_of 'движок в пределе' "$(RT_FLOW_ENGINE="$TMP/slow.mjs" decision "$(call)")" deny
mkdir -p "$TMP/.claude/rt-kit/overrides/task-flow"; printf '({ release: \n' >"$TMP/.claude/rt-kit/overrides/task-flow/flow.js"
case_of 'надстройка дерева не собирается' "$(decision "$(call)")" deny
rm -rf "$TMP/.claude/rt-kit"
got="$(decision "$(call)" "$HOOKS/dispatch.sh" PreToolUse)"; grep -q 'night-ask-guard' "$TMP/reason" || got="$got чужой"
case_of 'через диспетчер' "$got" deny
by_moment; printf 'Работа ночи кончилась: очередь пуста.\n' >>"$HOME_DIR/2198-01-01-ночь.md"
case_of 'работа ночи кончилась' "$(decision "$(call)")" deny
by_moment 2001-01-02T08:00; case_of 'прошедшая граница' "$(decision "$(call)")" PASS
list 'Граница: до утра\n'; case_of 'список дневной' "$(decision "$(call)")" PASS
fresh; said "$ORDER"; case_of 'списка нет' "$(decision "$(call)")" PASS

fresh; by_words; said "$ORDER"; case_of 'приказ словами' "$(decision "$(call)")" deny
said 'почему ты стоишь?'; case_of 'жалоба после приказа' "$(decision "$(call)")" deny
said 'не задавай мне вопросов'; case_of 'запрет вопросов после приказа' "$(decision "$(call)")" deny
fresh; by_words; said "$ORDER"; said 'стой, не задавай мне вопросов'; case_of 'запрет вопросов со стопом' "$(decision "$(call)")" PASS
fresh; by_words; said "$ORDER"; said 'стоп, хватит спрашивать'; case_of 'стоп перед запретом вопросов' "$(decision "$(call)")" PASS
fresh; by_words; said "$ORDER"
said 'что лежит в ветке?'; case_of 'новое сообщение без приказа' "$(decision "$(call)")" PASS
case_of 'записи нет, ночь по словам' "$(decision "$(call "$TMP/none.jsonl")")" PASS
fresh; by_words; said 'привет'; chose "$ORDER"; case_of 'приказ ответом окна' "$(decision "$(call)")" deny
fresh; by_words; worked; case_of 'слов владельца нет' "$(decision "$(call)")" PASS
fresh; by_words; said 'почему ты стоишь?'; case_of 'одни жалобы без приказа' "$(decision "$(call)")" PASS

# SC-AK-2053 — вход в режим плана среды: из него выходят только окном одобрения плана, ночью он отказан.
plan_case() { report "SC-AK-2053 — $1" "$2" "$3"; }
fresh; by_moment; said 'делай'
plan_case 'вход в режим плана ночью' "$(decision "$(call "$P" EnterPlanMode)")" deny
got='не назван'; grep -qF '.claude/handoff/2198-01-01-ночь.md' "$TMP/reason" && got=назван; plan_case 'отказ входа называет список' "$got" назван
plan_case 'выход из режима плана ночью' "$(decision "$(call "$P" ExitPlanMode)")" PASS
got="$(decision "$(call "$P" EnterPlanMode)" "$HOOKS/dispatch.sh" PreToolUse)"; grep -q 'night-ask-guard' "$TMP/reason" || got="$got чужой"
plan_case 'вход через диспетчер' "$got" deny
fresh; said 'делай'; plan_case 'вход в режим плана днём' "$(decision "$(call "$P" EnterPlanMode)")" PASS

# SC-AK-2069 — движок ночи за пределом запрещает действие. Заглушки сами отвечают «день», поэтому запрет
# даёт только предел.
limit_case() { report "SC-AK-2069 — $1" "$2" "$3"; }
day_after() { printf "setTimeout(() => console.log('{\"refuse\":false}'), %s);\n" "$1" >"$TMP/day-$1.mjs"; printf '%s' "$TMP/day-$1.mjs"; }
# Решение при движке $1 с пределом $2; $3 — инструмент вызова.
limited() { RT_FLOW_ENGINE="$1" RT_NIGHT_CALL_LIMIT="$2" decision "$(call "$P" "${3:-AskUserQuestion}")"; }
says() { grep -qF -- "$1" "$TMP/reason" && echo да || echo нет; }
fresh; said 'делай'; slow="$(day_after 2500)"
limit_case 'вопрос за пределом движка запрещён' "$(limited "$slow" 1)" deny
limit_case 'отказ вопроса называет переменную предела' "$(says 'ran past its limit of 1 s') $(says 'RT_NIGHT_CALL_LIMIT')" 'да да'
limit_case 'отказ называет ход ночи без повтора' "$(says 'do not repeat it again') $(says 'add the question to the morning list')" 'да да'
limit_case 'вход в режим плана за пределом запрещён' "$(limited "$slow" 1 EnterPlanMode)" deny
limit_case 'поднятая переменная меняет исход' "$(limited "$slow" 1) $(limited "$slow" 8)" 'deny PASS'
limit_case 'нечисло в переменной не снимает предел' "$(limited "$(day_after 12500)" abc)" deny
limit_case 'движок в пределе днём пропускает' "$(RT_FLOW_ENGINE="$slow" decision "$(call)")" PASS
limit_case 'отсутствующий движок пропускает' "$(limited "$TMP/absent.mjs" 1)" PASS
# Потомок движка через 3 с пишет файл: снятый вместе с движком файла не оставляет.
cat >"$TMP/child.mjs" <<'EOF'
import { spawn } from 'node:child_process';
spawn('sh', ['-c', `sleep 3; touch "${process.env.CHILD}"`], { stdio: 'ignore' });
setTimeout(() => {}, 20000);
EOF
CHILD="$TMP/child-left" limited "$TMP/child.mjs" 1 >/dev/null; sleep 4
limit_case 'потомок движка снят по пределу' "$([ -e "$TMP/child-left" ] && echo жив || echo снят)" снят
# Повторный конец хода отказ ночи отпускает: иначе зависший движок держит сессию в петле.
stop_refused() { (export RT_HOOK_CWD="$TMP"; . "$HOOKS/night-call.sh"; rt_night_refused Stop zz-stop.sh "$1" | jq -r '.decision // empty'); }
limit_case 'первый конец хода запрещён, повторный отпущен' \
    "$(stop_refused '{}') [$(stop_refused '{"stop_hook_active":true}')]" 'block []'

# Каталог списка из профиля дерева: профиль присваивает его без `export`.
fresh; said 'делай'; mkdir -p "$TMP/elsewhere" "$TMP/.claude/rt-kit"
printf 'RT_HANDOFF_DIR=elsewhere\n' >"$TMP/.claude/rt-kit/project.sh"
printf 'Автономно до: 2199-01-02T08:00\n' >"$TMP/elsewhere/2198-01-01-ночь.md"
case_of 'свой каталог списка' "$(decision "$(call)")" deny

# Каталог по умолчанию — `.rt-handoff`: список прежнего каталога читается, пока в новом нет ни одного.
new_list() { printf '# Список к утру\n\nАвтономно до: %s\n' "$1" >"$TMP/.rt-handoff/2198-01-02-ночь.md"; }
fresh; rm -rf "$TMP/.rt-handoff"; mkdir -p "$TMP/.rt-handoff"; by_moment; said 'делай'
printf '*\n' >"$TMP/.rt-handoff/.gitignore"; printf '# Передача\n' >"$TMP/.rt-handoff/RT-1-probe.md"
report 'SC-AK-2085 — список прежнего каталога держит ночь, пока в новом нет списка' "$(decision "$(call)")" deny
got='не назван'; grep -qF '.claude/handoff/2198-01-01-ночь.md' "$TMP/reason" && got=назван
report 'SC-AK-2085 — отказ называет прочитанный путь' "$got" назван
new_list 2001-01-02T08:00
report 'SC-AK-2085 — список нового каталога главнее прежнего' "$(decision "$(call)")" PASS
new_list 2199-01-02T08:00; by_moment 2001-01-02T08:00
report 'SC-AK-2085 — ночь по новому списку' "$(decision "$(call)")" deny
got='не назван'; grep -qF '.rt-handoff/2198-01-02-ночь.md' "$TMP/reason" && got=назван
report 'SC-AK-2085 — отказ называет новый путь' "$got" назван
rm -rf "$TMP/.rt-handoff"

fresh; by_moment; said 'делай'; mkdir -p "$TMP/elsewhere" "$TMP/.claude/rt-kit"
printf 'RT_HANDOFF_DIR=elsewhere\n' >"$TMP/.claude/rt-kit/project.sh"
report 'SC-AK-2086 — свой каталог дерева: прежний не читается' "$(decision "$(call)")" PASS

suite_result "вопрос владельцу ночью"
