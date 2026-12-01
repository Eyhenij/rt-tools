#!/usr/bin/env bash
# Сценарии SC-AK-2054: ход, который среда закончила сама после отказов конца подряд, называется строкой в
# начале следующего хода. Об обрыве знает только среда: без её служебной строки в записи проверка молчит.
#
# Записи собраны в той форме, в какой их пишет среда: служебная строка снята с живого вызова.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "обрыв хода по отказам"

H="$ASSETS/hooks/turn-capped-notice.sh"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
P="$TMP/record.jsonl"

asked() { jq -cn --arg t "$1" '{type:"user",message:{content:$t},timestamp:"2026-12-01T01:00:00.000Z"}' >>"$P"; }
answered() { jq -cn '{type:"assistant",message:{content:[{type:"text",text:"дальше"}]}}' >>"$P"; }
woke() { jq -cn '{type:"user",origin:{kind:"task-notification"},message:{content:"<task-notification><task-id>b1</task-id></task-notification>"}}' >>"$P"; }
refusal() { jq -cn --arg t "$1" --arg at "$2" '{type:"user",isMeta:true,timestamp:$at,message:{content:("Stop hook feedback:\n"+$t)}}' >>"$P"; }
OURS='BLOCKED by turn-exit-guard: The scenario is not over: the work stands in the state `этап-идёт` (7 of 13), whose exit is not met.
The next move is step 3.3 «Строка об обрыве»: do it.'
capped() { jq -cn --arg n "${1:-8}" '{type:"system",subtype:"informational",level:"warning",isSidechain:false,timestamp:"2026-12-01T02:30:09.000Z",content:("A hook blocked the turn from ending "+$n+" consecutive times—overriding and ending turn. For Stop/SubagentStop hooks, check stop_hook_active.")}' >>"$P"; }
fresh() { : >"$P"; asked 'делай'; answered; refusal "$OURS" 2026-12-01T02:30:00.000Z; answered; refusal "$OURS" 2026-12-01T02:30:05.000Z; }
call() { jq -cn --arg p "$P" --arg d "$TMP" '{session_id:"s",hook_event_name:"UserPromptSubmit",prompt:"продолжай",transcript_path:$p,cwd:$d}'; }
said() { call | (cd "$TMP" && CLAUDE_PROJECT_DIR="$TMP" bash "${1:-$H}" ${2:-} 2>/dev/null) | jq -r '.hookSpecificOutput.additionalContext // empty' 2>/dev/null; }
named() { grep -qF -- "$1" <<<"$line" && echo да || echo нет; }
silent() { [ -z "$(said)" ] && echo молчит || echo говорит; }
case_of() { report "SC-AK-2054 — $1" "$2" "$3"; }

fresh; capped; line="$(said)"
case_of 'следующий ход называет обрыв по отказам' "$(named 'ended by the host')" да
case_of 'строка несёт состояние, шаг, время и число' "$(named 'after 8 refusals') $(named 'at 2026-12-01T02:30:05.000Z, in the state `этап-идёт`, step 3.3.')" 'да да'
asked 'продолжай'; case_of 'новый запрос уже в записи' "$(silent)" говорит
answered; case_of 'строка приходит один раз' "$(silent)" молчит
asked 'что дальше?'; case_of 'обрыв до прошлого запроса не повторяется' "$(silent)" молчит
fresh; capped; woke; answered; case_of 'ход по уведомлению не съедает строку' "$(silent)" говорит
fresh; case_of 'отзывы без строки среды, строки нет' "$(silent)" молчит
fresh; jq -cn '{type:"user",message:{content:[{type:"tool_result",content:"A hook blocked the turn from ending 8 consecutive times"}]},toolUseResult:"x"}' >>"$P"
case_of 'цитата строки в выводе вызова обрывом не считается' "$(silent)" молчит
: >"$P"; asked 'делай'; answered; refusal 'BLOCKED by other-guard: the work stands in the state `чужое`' 2026-12-01T02:00:00.000Z; capped 4; line="$(said)"
case_of 'без отзыва проверки конца хода строка идёт без состояния' "$(named 'after 4 refusals') $(named '2026-12-01T02:30:09.000Z') $(named 'in the state') $(named ', step ')" 'да да нет нет'
fresh; capped; line="$(said "$ASSETS/hooks/dispatch.sh" UserPromptSubmit)"
case_of 'строка доходит через диспетчер' "$(named 'ended by the host')" да
P="$TMP/none.jsonl"; case_of 'записи нет, проверка молчит' "$(silent)" молчит

# Записи среды после обрыва, которые не просьба человека, строку не съедают.
typed_by_host() { jq -cn --arg t "$1" '{type:"user",message:{content:$t},timestamp:"2026-12-01T03:00:00.000Z"}' >>"$P"; }
fresh; capped; typed_by_host '<command-name>/model</command-name>'; typed_by_host '<local-command-stdout>Set model</local-command-stdout>'
case_of 'команда без ответа модели не съедает строку' "$(silent)" говорит
fresh; capped; typed_by_host '<agent-message from="a1">готово</agent-message>'; answered; typed_by_host 'Another Claude session sent a message: готово'; answered
case_of 'ход по сообщению другой сессии не съедает строку' "$(silent)" говорит
fresh; capped; typed_by_host '<command-name>/model</command-name>'; typed_by_host '<local-command-stdout>Set model</local-command-stdout>'; woke; answered
case_of 'команда, потом пробуждение с ответом строку не съедают' "$(silent)" говорит
peer() { jq -cn '{type:"user",isMeta:true,origin:{kind:"peer"},message:{content:"Another Claude session sent a message: готово"}}' >>"$P"; }
: >"$P"; asked 'делай'; answered; refusal "$OURS" 2026-12-01T02:00:00.000Z; peer; answered; refusal 'BLOCKED by other-guard: другое' 2026-12-01T02:30:00.000Z; capped 4; line="$(said)"
case_of 'ход по сообщению другой сессии в записи среды не берёт старый отзыв' "$(named '2026-12-01T02:30:09.000Z') $(named 'in the state') $(named ', step ')" 'да нет нет'
fresh; capped; jq -cn '{type:"user",message:{content:[{type:"text",text:"<ide_opened_file>a.ts</ide_opened_file>"},{type:"text",text:"продолжай"}]}}' >>"$P"; answered
case_of 'запрос из редактора с отметкой файла считается' "$(silent)" молчит
fresh; capped; asked '<br> не переносит строку'; answered
case_of 'запрос, начатый тегом разметки, считается' "$(silent)" молчит
fresh; capped; asked 'продолжай'; jq -cn '{type:"assistant",message:{model:"<synthetic>",content:[{type:"text",text:"No response requested."}]}}' >>"$P"
case_of 'служебный ответ без модели запрос не закрывает' "$(silent)" говорит
fresh; capped; jq -cn '{type:"user",message:{content:[{type:"image",source:{}}]}}' >>"$P"; answered
case_of 'запрос одной картинкой с ответом считается' "$(silent)" молчит
: >"$P"; asked 'делай'; answered; refusal "$OURS" 2026-12-01T02:00:00.000Z; asked 'дальше'; answered; refusal 'BLOCKED by other-guard: другое' 2026-12-01T02:30:00.000Z; capped 4; line="$(said)"
case_of 'отзыв из прошлого хода в строку не берётся' "$(named '2026-12-01T02:30:09.000Z') $(named 'in the state') $(named ', step ')" 'да нет нет'

suite_result "обрыв хода по отказам"
