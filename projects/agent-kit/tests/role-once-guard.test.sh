#!/usr/bin/env bash
# Сценарии SC-AK-2150…2153: второй запуск роли с файлом в каталоге ролей на той же ветке отказан, пока
# хост может продолжить прежний экземпляр; отказ называет его id. Встроенный тип, первый запуск,
# экземпляр, который хост продолжить не может, другая ветка, вызов изнутри роли и сессия без записи
# проходят.
#
# Случаи собирают запись сессии так, как её пишет хост, и зовут хук на вызове Agent. Вторая половина —
# строки настоящей записи хоста, файл fixtures/role-once-record.jsonl: запуски двух ролей, их
# результаты с agentId и сообщения им через SendMessage.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "один экземпляр роли"

H="$ASSETS/hooks/role-once-guard.sh"
FIXTURE="$(dirname "${BASH_SOURCE[0]}")/fixtures/role-once-record.jsonl"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/.claude/agents"
for r in qa-engineer goal-critic product-strategist; do printf -- '---\nname: %s\n---\n' "$r" >"$TMP/.claude/agents/$r.md"; done

n=0
fresh() { n=$((n + 1)); P="$TMP/r$n.jsonl"; : >"$P"; }
put() { printf '%s\n' "$1" >>"$P"; }
# A launch of a role on a branch and the host's answer: its id and whether it can be continued.
launch() {
    put "$(jq -cn --arg id "$1" --arg r "$2" --arg b "$3" '{type:"assistant",gitBranch:$b,message:{content:[{type:"tool_use",id:("t"+$id),name:"Agent",input:{subagent_type:$r,description:"ревью",prompt:"x"}}]}}')"
    put "$(jq -cn --arg id "$1" --arg b "$3" --argjson c "${4:-true}" '{type:"user",gitBranch:$b,toolUseResult:{isAsync:true,status:"async_launched",agentId:("a"+$id),canContinueAgent:$c},message:{content:[{type:"tool_result",tool_use_id:("t"+$id),content:"x"}]}}')"
}
# A message to an instance and the host's answer; the third argument «fail» makes it a refusal.
send() {
    put "$(jq -cn --arg id "$1" --arg to "$2" '{type:"assistant",gitBranch:"RT-7-x",message:{content:[{type:"tool_use",id:("s"+$id),name:"SendMessage",input:{to:$to,message:"x"}}]}}')"
    if [ "${3:-}" = fail ]; then
        put "$(jq -cn --arg id "$1" '{type:"user",message:{content:[{type:"tool_result",tool_use_id:("s"+$id),is_error:true,content:"no such agent"}]}}')"
    else
        put "$(jq -cn --arg id "$1" --arg to "$2" '{type:"user",toolUseResult:{success:true,resumedAgentId:$to},message:{content:[{type:"tool_result",tool_use_id:("s"+$id),content:"x"}]}}')"
    fi
}
# The call of Agent: «deny» or «PASS»; the reason lands in $TMP/reason. The branch of the call is the
# last field of the record where the directory of the call is no repository.
call() {
    local out
    out="$(jq -cn --arg p "${3-$P}" --arg r "$1" --arg w "$TMP" --arg a "${2:-}" --arg u "${4:-}" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Agent",tool_input:{subagent_type:$r,description:"ревью RT-99",prompt:"x"},transcript_path:$p,cwd:$w} + (if $a == "" then {} else {agent_id:$a} end) + (if $u == "" then {} else {tool_use_id:$u} end)' |
        (cd "$TMP" && CLAUDE_PROJECT_DIR="$TMP" bash "$H" 2>/dev/null))"
    printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecisionReason // empty' >"$TMP/reason" 2>/dev/null
    [ -z "$out" ] && echo PASS || printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "deny"'
}

# --- SC-AK-2150 — повторный запуск на той же ветке отказан ---------------------------------------
fresh; launch 1 qa-engineer RT-7-x
report 'SC-AK-2150 — второй запуск той же роли на той же ветке' "$(call qa-engineer)" deny
report 'SC-AK-2150 — отказ называет экземпляр и SendMessage' "$(grep -c 'a1.*SendMessage\|SendMessage.*a1' "$TMP/reason")" 1
send 1 a1
report 'SC-AK-2150 — экземпляр, которому писали, держит роль' "$(call qa-engineer)" deny
fresh; launch 2 qa-engineer RT-7-x; launch 3 qa-engineer RT-7-y; put '{"type":"user","gitBranch":"RT-7-x","message":{"content":"x"}}'
report 'SC-AK-2150 — ветки одной задачи, имя после ключа другое' "$(call qa-engineer)" deny
fresh; launch 9 qa-engineer feature/x; put '{"type":"user","gitBranch":"feature/x","message":{"content":"x"}}'
report 'SC-AK-2150 — ветка без ключа сравнивается целиком' "$(call qa-engineer)" deny
put '{"type":"user","gitBranch":"feature/y","message":{"content":"x"}}'
report 'SC-AK-2152 — другая ветка без ключа' "$(call qa-engineer)" PASS

# A call the host wrote into the record before asking, with no result yet, in the message of the model $3.
asked() { put "$(jq -cn --arg id "$1" --arg r "$2" --arg m "$3" '{type:"assistant",gitBranch:"RT-7-x",message:{id:$m,content:[{type:"tool_use",id:("p"+$id),name:"Agent",input:{subagent_type:$r,prompt:"x",run_in_background:"true"}}]}}')"; }
fresh; launch 10 goal-critic RT-7-x; asked 1 qa-engineer m1; asked 2 qa-engineer m1
report 'SC-AK-2150 — второй вызов той же роли в том же сообщении' "$(call qa-engineer '' "$P" p2)" deny
report 'SC-AK-2150 — отказ говорит, что id придёт' "$(grep -c 'once its id comes' "$TMP/reason")" 1
report 'SC-AK-2151 — первый вызов того же сообщения проходит' "$(call qa-engineer '' "$P" p1)" PASS
report 'SC-AK-2151 — хост не дал tool_use_id' "$(call qa-engineer)" PASS
fresh; launch 11 goal-critic RT-7-x; asked 3 qa-engineer m0; asked 4 qa-engineer m2
report 'SC-AK-2151 — вызов без результата из другого сообщения не держит роль' "$(call qa-engineer '' "$P" p4)" PASS
fresh; launch 12 qa-engineer HEAD
report 'SC-AK-2153 — оторванная голова не судится' "$(call qa-engineer)" PASS
fresh; launch 13 qa-engineer RT-7-x; send 13 a13 fail; send 14 a13
report 'SC-AK-2150 — удачный SendMessage после ошибки снова держит роль' "$(call qa-engineer)" deny

# --- SC-AK-2151 — встроенный тип и первый запуск проходят ----------------------------------------
fresh; launch 4 qa-engineer RT-7-x
report 'SC-AK-2151 — встроенный тип без файла' "$(call Explore)$(call general-purpose)" PASSPASS
report 'SC-AK-2151 — другая роль с файлом, первый запуск' "$(call goal-critic)" PASS

# --- SC-AK-2152 — экземпляр не продолжить, другая ветка ------------------------------------------
fresh; launch 5 qa-engineer RT-7-x false
report 'SC-AK-2152 — хост сказал canContinueAgent: false' "$(call qa-engineer)" PASS
fresh; launch 6 qa-engineer RT-7-x; send 6 a6 fail
report 'SC-AK-2152 — SendMessage экземпляру отказан' "$(call qa-engineer)" PASS
fresh; launch 7 qa-engineer RT-7-x; put '{"type":"user","gitBranch":"RT-8-y","message":{"content":"x"}}'
report 'SC-AK-2152 — запуск на ветке другой задачи' "$(call qa-engineer)" PASS

# --- SC-AK-2153 — вызов изнутри роли, нет записи ---------------------------------------------------
fresh; launch 8 qa-engineer RT-7-x
report 'SC-AK-2153 — вызов изнутри роли' "$(call qa-engineer a8)" PASS
report 'SC-AK-2153 — нет записи сессии' "$(call qa-engineer '' "$TMP/missing.jsonl")" PASS
# A PATH with every command the hook calls but jq.
mkdir -p "$TMP/nojq"
for c in dirname cat git grep sed head; do ln -s "$(command -v "$c")" "$TMP/nojq/$c"; done
nojq_in="$(jq -cn --arg p "$P" '{tool_name:"Agent",tool_input:{subagent_type:"qa-engineer"},transcript_path:$p}')"
report 'SC-AK-2153 — без jq' "$(printf '%s' "$nojq_in" | (cd "$TMP" && PATH="$TMP/nojq" CLAUDE_PROJECT_DIR="$TMP" /bin/bash "$H" 2>/dev/null) | wc -c | tr -d ' ')" 0

# --- SC-AK-2150 на строках настоящей записи хоста --------------------------------------------------
cp "$FIXTURE" "$TMP/real.jsonl"
report 'SC-AK-2150 — настоящая запись: второй product-strategist' "$(call product-strategist '' "$TMP/real.jsonl")" deny
report 'SC-AK-2150 — настоящая запись: отказ называет его id' "$(grep -c 'a20dff171df2abd45' "$TMP/reason")" 1
report 'SC-AK-2150 — настоящая запись: второй goal-critic' "$(call goal-critic '' "$TMP/real.jsonl")" deny
report 'SC-AK-2151 — настоящая запись: qa-engineer ещё не запускался' "$(call qa-engineer '' "$TMP/real.jsonl")" PASS

suite_result "один экземпляр роли"
