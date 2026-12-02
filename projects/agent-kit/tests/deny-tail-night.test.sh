#!/usr/bin/env bash
# Сценарии SC-AK-2075: проверка, которая сама составляет общий хвост отказа, ночью получает ночные слова.
# Слова те же, что у решателя: они читаются из таблицы решений. Хвост стоит один раз, форма обхода
# называется с оговоркой, а днём, без списка к утру и без таблицы хвост прежний.
#
# Проверка-образец ниже зовёт `rt_deny_tail` так же, как зовут её настоящие проверки: вход берётся из
# `RT_HOOK_INPUT`, форма обхода идёт первым параметром.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "общий хвост отказа ночью"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_HANDOFF_DIR RT_NIGHT_CALL_LIMIT RT_FLOW_TRANSCRIPT RT_DECIDE_NIGHT RT_DECISION_TABLE

ORDER='работай без остановок'
P="$TMP/record.jsonl"
HOME_DIR="$TMP/.claude/handoff"
LIST="$HOME_DIR/2198-01-01-ночь.md"

fresh() { rm -rf "$TMP/.claude" "$TMP/.rt-handoff"; mkdir -p "$HOME_DIR"; : >"$P"; }
list() { printf '# Список к утру\n\n%b' "$1" >"$LIST"; }
by_moment() { fresh; list 'Автономно до: 2199-01-02T08:00\n'; }
by_words() { fresh; list "Граница: до слова владельца — «${ORDER}».\n"; jq -cn --arg t "$ORDER" '{type:"user",message:{content:[{type:"text",text:$t}]}}' >>"$P"; }
# Проверка-образец: отказывает вызову и закрывает отказ общим хвостом; $1 — форма обхода.
cat >"$TMP/guard.sh" <<'EOF'
#!/usr/bin/env bash
. "$HOOKS/deny-tail.sh"
printf 'BLOCKED: the call is refused. %s' "$(rt_deny_tail "$1")"
EOF
input() { jq -cn --arg p "$P" --arg d "$TMP" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Bash",tool_input:{command:"x"},transcript_path:$p,cwd:$d}'; }
refusal() { (cd "$TMP" && CLAUDE_PROJECT_DIR="$TMP" HOOKS="$HOOKS" RT_HOOK_INPUT="$(input)" bash "$TMP/guard.sh" "$1" 2>/dev/null); }
count() { printf '%s' "$1" | grep -o "$2" | wc -l | tr -d ' '; }
case_of() { report "SC-AK-2075 — $1" "$2" "$3"; }

by_moment; r="$(refusal '')"
case_of 'ночь по границе: ночной хвост один раз' "$(count "$r" 'This is the night: nothing is asked of the owner')" 1
case_of 'ночью нет слов о цене обхода и ожидании слова' "$(count "$r" 'wait for their word\|bring the owner the price')" 0
case_of 'ночью хвост называет список' "$(count "$r" '2198-01-01-ночь.md')" 1
case_of 'ночью без формы обхода сказано, что её нет' "$(count "$r" 'There is no lawful form of bypass')" 1
case_of 'ночью нет пустого места вместо формы' "$(count "$r" '{bypass}\|{list}\|{form}')" 0

r="$(refusal 'the line `Docs-skip: <reason>` in the commit body')"
case_of 'ночью форма обхода названа с оговоркой' "$(count "$r" 'where it needs no word of the owner: the line `Docs-skip: <reason>` in the commit body')" 1
case_of 'ночью при названной форме нет слов об её отсутствии' "$(count "$r" 'There is no lawful form of bypass')" 0

by_words; r="$(refusal '')"
case_of 'ночь по словам: ночной хвост один раз' "$(count "$r" 'This is the night: nothing is asked of the owner')" 1

fresh; r="$(refusal '')"
case_of 'без списка хвост дневной' "$(count "$r" 'bring the owner the price of a bypass and wait for their word')" 1
case_of 'без списка нет ночных слов' "$(count "$r" 'This is the night')" 0
r="$(refusal 'the line `Docs-skip: <reason>` in the commit body')"
case_of 'днём форма обхода названа как прежде' "$(count "$r" 'The lawful form of bypass: the line `Docs-skip: <reason>` in the commit body')" 1

by_moment; r="$(RT_DECIDE_NIGHT=null refusal '')"
case_of 'ночь, названная вызывающим, второй раз не спрашивается' "$(count "$r" 'wait for their word')" 1

printf 'process.exit(1)\n' >"$TMP/broken.mjs"
r="$(RT_FLOW_ENGINE="$TMP/broken.mjs" refusal '')"
case_of 'сломанный движок оставляет дневной хвост' "$(count "$r" 'wait for their word')" 1

printf 'not json' >"$TMP/table.json"
r="$(RT_DECISION_TABLE="$TMP/table.json" refusal '')"
case_of 'сломанная таблица оставляет дневной хвост без пустой строки' "$(count "$r" 'wait for their word')" 1

by_moment; { printf '# rt-kit v0 · checks/decision-table.json · 000 · правится надстройкой, не здесь\n'; cat "$HOOKS/../checks/decision-table.json"; } >"$TMP/headed.json"
r="$(RT_DECISION_TABLE="$TMP/headed.json" refusal '')"
case_of 'таблица с шапкой пакета, как в разложенном дереве, даёт ночной хвост' "$(count "$r" 'This is the night')" 1

by_moment; mkdir -p "$TMP/other"
r="$(cd "$TMP" && CLAUDE_PROJECT_DIR="$TMP" HOOKS="$HOOKS" RT_HOOK_INPUT= bash "$TMP/guard.sh" '' 2>/dev/null)"
case_of 'без входа вызова ночь по границе всё равно ночь' "$(count "$r" 'This is the night')" 1

suite_result "общий хвост отказа ночью"
