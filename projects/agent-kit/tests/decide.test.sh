#!/usr/bin/env bash
# Сценарии решателя: ответ по таблице для хука, действия и фактов. Решатель отвечает за каждую строку
# таблицы так, как она записана, а строки «сначала отказ соседа» вычисляет сам — набор убирает их из
# таблицы перед прогоном и сверяет вычисленный текст с записанным. Последняя строка набора —
# `rows N, ok M`: её читает проверка шага плана.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "решатель по таблице"

DECIDE="$ASSETS/checks/decide.mjs"
TABLE_JSON="$ASSETS/checks/decision-table.json"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Каждая записанная строка воспроизведена решателем как есть, и каждое состояние таблицы получает
# отказ, который несёт свой образец и отказ соседа: строк «сначала отказ соседа» в таблице нет.
counts="$(DECIDE="$DECIDE" TABLE_JSON="$TABLE_JSON" node --input-type=module -e '
const { readFileSync } = await import("node:fs");
const { decide } = await import(process.env.DECIDE);
const table = JSON.parse(readFileSync(process.env.TABLE_JSON, "utf8").replace(/^#[^\n]*\n/, ""));
let ok = 0;
for (const r of table.rows) {
    const d = decide(table, { hook: r.hook, action: r.action, facts: r.when ?? {} });
    const same = d && d.decision === r.decision && d.text === (r.text ?? "") && (d.move ?? null) === (r.move ?? null);
    if (same) ok++;
    else console.error(`  diverges: ${r.hook} ${r.action} ${JSON.stringify(r.when)}`);
}
for (const s of table.states ?? []) {
    const d = decide(table, { hook: s.hook, action: s.action, facts: s.when ?? {} });
    const same = d && d.decision === "deny" && new RegExp(s.says).test(d.text) && /this comes first/.test(d.text);
    if (same) ok++;
    else console.error(`  state diverges: ${s.hook} ${s.action} ${JSON.stringify(s.when)}`);
}
console.log(`${table.rows.length + (table.states ?? []).length} ${ok}`);
')"
rows="${counts% *}"
ok="${counts#* }"
report "решатель отвечает за каждую строку таблицы так, как она записана" "$ok" "$rows"

# Отказ проверки вне таблицы — молчание: решатель отвечает только за то, что в ней есть.
report "действие без строки не отказано" "$(node "$DECIDE" '{"hook":"exam-guard.sh","action":"no_such_action","facts":{}}')" ""

# Под обвязкой переворот строки делает её решение «разрешено»: на этом стоит проверка --mutate.
key="$(TABLE_JSON="$TABLE_JSON" node -e '
const t = JSON.parse(require("fs").readFileSync(process.env.TABLE_JSON, "utf8").replace(/^#[^\n]*\n/, ""));
const r = t.rows.find((x) => x.hook === "browser-guard-no-listing.sh");
process.stdout.write(`${r.area}|${r.hook}|${r.action}|${JSON.stringify(Object.fromEntries(Object.entries(r.when ?? {}).sort()))}`);
')"
query="$(TABLE_JSON="$TABLE_JSON" node -e '
const t = JSON.parse(require("fs").readFileSync(process.env.TABLE_JSON, "utf8").replace(/^#[^\n]*\n/, ""));
const r = t.rows.find((x) => x.hook === "browser-guard-no-listing.sh");
process.stdout.write(JSON.stringify({ hook: r.hook, action: r.action, facts: r.when }));
')"
report "строка без переворота отказывает" "$(node "$DECIDE" "$query" | jq -r .decision)" deny
report "перевёрнутая строка разрешает" "$(RT_KIT_TEST=1 RT_DECISION_FLIP="$key" node "$DECIDE" "$query")" ""
report "переворот вне обвязки не действует" "$(env -u RT_KIT_TEST RT_DECISION_FLIP="$key" node "$DECIDE" "$query" | jq -r .decision)" deny

# FAIL-OPEN: сломанная таблица и сломанный запрос — молчание и код 0, хук пропускает действие.
printf 'not json' > "$TMP/broken.json"
out="$(RT_DECISION_TABLE="$TMP/broken.json" node "$DECIDE" "$query")"
code=$?
report "сломанная таблица — молчание" "$out" ""
report "сломанная таблица — код 0" "$code" 0
report "сломанный запрос — молчание" "$(node "$DECIDE" '{oops')" ""

# rt_decide в хуке: отказ таблицы — JSON решения и код 1; разрешение — молчание и код 0.
dec_out="$(. "$HOOKS/decide.sh"; rt_decide browser-guard-no-listing.sh "$(printf '%s' "$query" | jq -r .action)" "$(printf '%s' "$query" | jq -c .facts)")"
dec_code=$?
report "rt_decide: отказ выдан решением JSON" "$(printf '%s' "$dec_out" | jq -r .hookSpecificOutput.permissionDecision)" deny
report "rt_decide: отказ — код 1" "$dec_code" 1
report "rt_decide: текст несёт общий хвост" "$(printf '%s' "$dec_out" | jq -r .hookSpecificOutput.permissionDecisionReason | grep -c 'Two moves from here')" 1
report "rt_decide: ход, которого нет в таблице, — молчание" "$(. "$HOOKS/decide.sh"; rt_decide browser-guard-no-listing.sh no_such_action '{}')" ""
stop_out="$(. "$HOOKS/decide.sh"; rt_decide browser-guard-no-listing.sh "$(printf '%s' "$query" | jq -r .action)" "$(printf '%s' "$query" | jq -c .facts)" '{}' Stop)"
report "rt_decide: хук Stop получает форму block" "$(printf '%s' "$stop_out" | jq -r .decision)" block

# FAIL-OPEN хука: решателя нет — молчание и код 0, действие пропущено.
mkdir -p "$TMP/bare/hooks"
cp "$HOOKS/decide.sh" "$TMP/bare/hooks/"
bare_out="$(cd "$TMP/bare" && CLAUDE_PROJECT_DIR="$TMP/bare" bash -c ". hooks/decide.sh; rt_decide x.sh y '{}'")"
bare_code=$?
report "rt_decide без решателя — молчание" "$bare_out" ""
report "rt_decide без решателя — код 0" "$bare_code" 0
broken_out="$(RT_DECISION_TABLE="$TMP/broken.json" bash -c ". '$HOOKS/decide.sh'; rt_decide browser-guard-no-listing.sh x '{}'")"
broken_code=$?
report "rt_decide со сломанной таблицей — молчание и код 0" "$broken_out:$broken_code" ":0"

[ "$code" = 0 ] && [ -z "$out" ] && [ "$bare_code" = 0 ] && [ -z "$bare_out" ] && [ "$broken_code" = 0 ] && echo "FAIL-OPEN ok"

# SC-AK-1680 — правило, которое шлюз положит в заход тем же вызовом, загружено для соседей. Хуки
# одного вызова идут рядом, и запись доставки может быть ещё не сделана; сосед, назвавший загрузку
# такого правила, посылает заход в круг, который шлюз убрал.
FT="$TMP/deliverable"
mkdir -p "$FT/.claude/skills/git-workflow" "$FT/.tmp/claude-skill-gate"
printf -- '---\nname: git-workflow\nkind: rule\n---\n' > "$FT/.claude/skills/git-workflow/SKILL.md"
fact() { CLAUDE_PROJECT_DIR="$FT" TMPDIR="$FT/.tmp/" bash -c ". '$HOOKS/utf8.sh' 2>/dev/null; . '$HOOKS/facts.sh'; $1"; }
report "SC-AK-1680 — доставляемое правило загружено" "$(fact 'rt_fact_rule_loaded git-workflow s1')" yes
report "SC-AK-1680 — правило длиннее предела не загружено" \
    "$(RT_GATE_CONTEXT_LIMIT=1 fact 'rt_fact_rule_loaded git-workflow s1')" no
report "SC-AK-1680 — без id сессии доставки нет" "$(fact 'rt_fact_rule_loaded git-workflow nosession')" no
report "SC-AK-1680 — решатель не ждёт загрузки доставляемого правила" \
    "$(fact "rt_fact_move_gate_rule Bash '{\"command\":\"git commit -m x\"}' s1")" ""
report "SC-AK-1680 — правило длиннее предела решатель ждёт" \
    "$(RT_GATE_CONTEXT_LIMIT=1 fact "rt_fact_move_gate_rule Bash '{\"command\":\"git commit -m x\"}' s1")" git-workflow

# SC-AK-2052 — пока идёт ночь, ответ ask уходит отказом: окно ночью некому закрыть. Дерево случая
# несёт свой список к утру и свою запись разговора, ночь спрашивается настоящим движком.
NT="$TMP/night"
ORDER='работай без остановок'
night_tree() { rm -rf "$NT"; mkdir -p "$NT/.claude/handoff"; : >"$NT/record.jsonl"; }
night_list() { printf '# Список к утру\n\n%b' "$1" >"$NT/.claude/handoff/2198-01-01-ночь.md"; }
night_moment() { night_tree; night_list 'Автономно до: 2199-01-02T08:00\n'; }
night_words() { night_tree; night_list "Граница: до слова владельца — «${ORDER}».\n"; }
owner_said() { jq -cn --arg t "$1" '{type:"user",message:{content:[{type:"text",text:$t}]}}' >>"$NT/record.jsonl"; }
# Вызов проверки на входе перед вызовом: $1 — проверка, $2 — действие, $3 — факты, $4 — слова строки.
asked() {
    local input
    input="$(jq -cn --arg p "$NT/record.jsonl" --arg d "$NT" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Bash",tool_input:{command:"x"},transcript_path:$p,cwd:$d}')"
    cd "$NT" && CLAUDE_PROJECT_DIR="$NT" RT_NOTE=0 bash -c '. "$0/utf8.sh" 2>/dev/null; . "$0/decide.sh"; rt_decide "$1" "$2" "$3" "$4" PreToolUse "$5"' "$HOOKS" "$1" "$2" "${3:-"{}"}" "${4:-"{}"}" "$input" 2>/dev/null
}
step_ask() { asked flow-step-guard.sh replace_step_check '{}' '{"verdict":"проба"}'; }
answer_of() { printf '%s' "$1" | jq -r '.hookSpecificOutput.permissionDecision // "молчит"' 2>/dev/null; }
night_case() { report "SC-AK-2052 — $1" "$2" "$3"; }

night_moment; at_night="$(step_ask)"
night_case 'ночью ask уходит отказом' "$(answer_of "$at_night")" deny
night_tree; night_case 'днём остаётся ask' "$(answer_of "$(step_ask)")" ask
night_words; owner_said "$ORDER"; night_case 'ночь по словам отказывает' "$(answer_of "$(step_ask)")" deny
night_words; night_case 'ночь по словам без записи оставляет окно' "$(answer_of "$(step_ask)")" ask
printf 'process.exit(3);\n' >"$TMP/engine-broken.mjs"
night_moment; night_case 'сломанный движок оставляет окно' "$(answer_of "$(RT_FLOW_ENGINE="$TMP/engine-broken.mjs" step_ask)")" ask
# SC-AK-2069 — движок ночи за пределом: вопрос проверки уходит отказом. Заглушка сама отвечает «день».
printf "setTimeout(() => console.log('{\"refuse\":false}'), 3000);\n" >"$TMP/engine-slow.mjs"
night_moment; past_limit="$(RT_FLOW_ENGINE="$TMP/engine-slow.mjs" RT_NIGHT_CALL_LIMIT=1 step_ask)"
report "SC-AK-2069 — вопрос проверки за пределом движка запрещён" "$(answer_of "$past_limit")" deny
past_words="$(printf '%s' "$past_limit" | jq -r '.hookSpecificOutput.permissionDecisionReason // ""' 2>/dev/null)"
report "SC-AK-2069 — отказ вопроса проверки называет переменную предела" \
    "$(grep -qF 'ran past its limit of 1 s' <<<"$past_words" && grep -qF 'RT_NIGHT_CALL_LIMIT' <<<"$past_words" && echo да || echo нет)" да

said="$(printf '%s' "$at_night" | jq -r '.hookSpecificOutput.permissionDecisionReason // ""')"
says() { grep -qF -- "$1" <<<"$said" && echo да || echo нет; }
night_case 'отказ ночи несёт текст окна' "$(says 'Allow it if you replace this check')" да
night_case 'отказ ночи называет список' "$(says '.claude/handoff/2198-01-01-ночь.md')" да
night_case 'отказ ночи называет путь без слова владельца' "$(says 'take a way that needs no word of the owner')" да
night_case 'отказ ночи называет откладывание' "$(says 'postpone the task')" да
night_case 'просьбы окна названы недействующими' "$(says 'The requests of the window below do not apply at night')" да
night_case 'строка обхода названа запрещённой' "$(says 'no line of bypass lifts this refusal')" да

# Каждая строка таблицы с ответом ask ночью отвечает отказом, а без ночи — по-прежнему ask.
counts="$(DECIDE="$DECIDE" TABLE_JSON="$TABLE_JSON" node --input-type=module -e '
const { readFileSync } = await import("node:fs");
const { decide } = await import(process.env.DECIDE);
const table = JSON.parse(readFileSync(process.env.TABLE_JSON, "utf8").replace(/^#[^\n]*\n/, ""));
const rows = table.rows.filter((r) => r.decision === "ask");
const night = { list: "x.md", end: "y" };
const held = rows.filter((r) => {
    const query = { hook: r.hook, action: r.action, facts: r.when ?? {} };
    return decide(table, { ...query, night })?.decision === "deny" && decide(table, query)?.decision === "ask";
});
console.log(`${rows.length} ${held.length}`);
')"
night_case 'каждая строка ask ночью отказывает' "${counts#* }:$([ "${counts% *}" -gt 0 ] && echo есть)" "${counts% *}:есть"

# Проверки, чьи вопросы зовёт настоящий вызов: запись в хранилище и правка закона.
guard_night() {
    local input
    input="$(printf '%s' "$2" | jq -c --arg p "$NT/record.jsonl" '. + {session_id:"s",hook_event_name:"PreToolUse",transcript_path:$p}')"
    printf '%s' "$input" | (cd "$NT" && CLAUDE_PROJECT_DIR="$NT" RT_NOTE=0 bash "$HOOKS/$1" 2>/dev/null) | jq -r '.hookSpecificOutput.permissionDecision // "молчит"' 2>/dev/null
}
sql_call="$(input_cmd 'psql -h db.internal -c "UPDATE bookings SET status = 1 WHERE id = 5"' Bash "$NT")"
night_moment; night_case 'проверка SQL отказывает ночью' "$(guard_night sql-guard.sh "$sql_call")" deny
law_call="$(jq -cn --arg f "$NT/docs/constitution/probe.md" --arg d "$NT" '{tool_name:"Edit",tool_input:{file_path:$f,old_string:"a",new_string:"b"},cwd:$d}')"
night_moment; mkdir -p "$NT/docs/constitution"; printf 'a\n' >"$NT/docs/constitution/probe.md"; git -C "$NT" init -q 2>/dev/null
night_case 'проверка документов отказывает ночью' "$(guard_night docs-guard.sh "$law_call")" deny
# SC-AK-2074 — пока идёт ночь, общий хвост отказа перед вызовом заменён ночным и стоит один раз.
tail_case() { report "SC-AK-2074 — $1" "$2" "$3"; }
tail_reason() { printf '%s' "$1" | jq -r '.hookSpecificOutput.permissionDecisionReason // ""' 2>/dev/null; }
tail_count() { printf '%s' "$1" | grep -o "$2" | wc -l | tr -d ' '; }
tail_ask() { asked flow-step-guard.sh write_marks "{}" "${1:-"{}"}"; }
night_moment; r="$(tail_reason "$(tail_ask '{"verdict":"x"}')")"
tail_case 'ночью хвост ночной' "$(tail_count "$r" 'This is the night: nothing is asked of the owner')" 1
tail_case 'ночью нет слов о цене обхода и ожидании слова' "$(tail_count "$r" 'wait for their word\|bring the owner the price')" 0
tail_case 'ночью хвост называет список' "$(tail_count "$r" '2198-01-01-ночь.md')" 1
tail_case 'ночью без формы обхода сказано, что её нет' "$(tail_count "$r" 'There is no lawful form of bypass')" 1
r="$(tail_reason "$(tail_ask '{"verdict":"x","bypass":"the line Docs-skip in the commit body"}')")"
tail_case 'ночью форма обхода названа с оговоркой' "$(tail_count "$r" 'where it needs no word of the owner: the line Docs-skip in the commit body')" 1
tail_case 'ночью при названной форме нет слов об её отсутствии' "$(tail_count "$r" 'There is no lawful form of bypass')" 0
night_words; owner_said "$ORDER"; r="$(tail_reason "$(tail_ask '{"verdict":"x"}')")"
tail_case 'ночь по словам даёт ночной хвост' "$(tail_count "$r" 'This is the night: nothing is asked of the owner')" 1
night_tree; r="$(tail_reason "$(tail_ask '{"verdict":"x"}')")"
tail_case 'днём хвост прежний' "$(tail_count "$r" 'bring the owner the price of a bypass and wait for their word')" 1
tail_case 'днём нет ночных слов' "$(tail_count "$r" 'This is the night')" 0
night_moment; r="$(tail_reason "$(RT_FLOW_ENGINE="$TMP/engine-broken.mjs" tail_ask '{"verdict":"x"}')")"
tail_case 'сломанный движок оставляет дневной хвост' "$(tail_count "$r" 'wait for their word')" 1
night_moment; r="$(tail_reason "$(RT_DECIDE_NIGHT=null tail_ask '{"verdict":"x"}')")"
tail_case 'названная вызывающим ночь не спрашивается второй раз' "$(tail_count "$r" 'wait for their word')" 1

cd "$TMP" || exit 1

suite_result "решатель по таблице"
result=$?
echo "rows $rows, ok $ok"
exit "$result"
