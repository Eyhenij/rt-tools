#!/usr/bin/env bash
# Сценарии SC-AK-2453–SC-AK-2502: решатель и подкоманды `stop` и `guard` в бинарнике `rt-kit`.
# Сверка с живым `decide.mjs`: каждая строка и каждое состояние таблицы, классы вызова на входах проб
# и слова дерева в проверке прозы. `RT_DECIDE_AT=<коммит>` сверяет бинарник с решателем, классами и
# таблицей того коммита: строка сценария называет коммит, с которым сверялся бинарник.
# Набор снимает все переменные RT_ окружения: коммит сверки читается до него.
DECIDE_AT="${RT_DECIDE_AT:-}"
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "решатель в бинарнике"

TMP="$(mktemp -d)" || exit 1
TMP="$(cd "${TMP:?}" && pwd -P)" || exit 1
trap 'chmod -R u+w "${TMP:?}" 2>/dev/null; rm -rf "${TMP:?}"' EXIT
ROOT_GIT="$(cd "$ASSETS/../../.." && pwd -P)"

# Каталог проверок, с которым сверяется бинарник: живой пакет или коммит `RT_DECIDE_AT`.
CHECKS="$ASSETS/checks"
AT="$(git -C "$ROOT_GIT" rev-parse --short HEAD 2>/dev/null)"
if [ -n "$DECIDE_AT" ]; then
    AT="$DECIDE_AT"
    CHECKS="$TMP/at/checks"
    mkdir -p "$CHECKS"
    for f in decide.mjs action-of.mjs check-prose-style.mjs rt-kit-checks.config.mjs decision-table.json; do
        git -C "$ROOT_GIT" show "$AT:projects/agent-kit/assets/checks/$f" >"$CHECKS/$f" || { echo "  нет $f на коммите $AT"; exit 1; }
    done
fi
TABLE_JSON="$CHECKS/decision-table.json"

# Ответы `decide.mjs` в той же форме, что `rt-kit decide --each`: класс вызова и ответ на строку запроса.
cat >"$TMP/each.mjs" <<'EOF'
const { readFileSync } = await import('node:fs');
const { decide, loadTable } = await import(`${process.env.CHECKS}/decide.mjs`);
const { actionOf } = await import(`${process.env.CHECKS}/action-of.mjs`);
const table = loadTable(process.env.TABLE_JSON);
const out = [];
for (const line of readFileSync(0, 'utf8').split('\n').filter((l) => l.trim())) {
    try {
        const q = JSON.parse(line);
        const known = new Set(table.rows.filter((r) => r.hook === q.hook).map((r) => r.action));
        const action = q.input ? actionOf(q.input, known) : null;
        const a = decide(table, q, { flip: q.flip });
        out.push(JSON.stringify({ action, answer: a ? { decision: a.decision, move: a.move ?? null, text: a.text, tail: a.tail } : null }));
    } catch {
        out.push(JSON.stringify({ error: true }));
    }
}
process.stdout.write(out.length ? `${out.join('\n')}\n` : '');
EOF

# Запросы из файла $1 к обоим решателям над каталогом $2; печатает число расхождений и число запросов.
compare() {
    local queries="$1" checks="$2" bin node
    bin="$("$RT_KIT_BIN" decide --each --table "$checks/decision-table.json" --checks "$checks" <"$queries")"
    node="$(CHECKS="$checks" TABLE_JSON="$checks/decision-table.json" node --input-type=module -e "$(cat "$TMP/each.mjs")" <"$queries")"
    diff <(printf '%s\n' "$bin") <(printf '%s\n' "$node") >"$TMP/diff" || true
    [ -n "$VERBOSE" ] && head -6 "$TMP/diff" | sed 's/^/      /'
    printf '%s %s\n' "$(grep -c '^<' "$TMP/diff")" "$(grep -c . "$queries")"
}

# SC-AK-2466 — каждая строка и каждое состояние таблицы.
node -e '
const t = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8").replace(/^#[^\n]*\n/, ""));
for (const r of [...t.rows, ...(t.states ?? [])]) console.log(JSON.stringify({ hook: r.hook, action: r.action, facts: r.when ?? {} }));
' "$TABLE_JSON" >"$TMP/rows.jsonl"
read -r diverged total <<<"$(compare "$TMP/rows.jsonl" "$CHECKS")"
report "SC-AK-2466 every row and state as decide.mjs" "$diverged of $total diverge at $AT" "0 of $total diverge at $AT"

# SC-AK-2473 — входы проб таблицы: каждая проба поднимает своё дерево, как обход таблицы.
node -e '
const t = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8").replace(/^#[^\n]*\n/, ""));
const seen = new Set();
for (const r of [...t.rows, ...(t.states ?? [])]) {
    if (!r.probe?.input) continue;
    const key = `${r.hook}\u0001${r.probe.setup}\u0001${r.probe.input}`;
    if (seen.has(key)) continue;
    seen.add(key);
    console.log(JSON.stringify({ hook: r.hook, facts: r.when ?? {}, setup: r.probe.setup ?? "", input: r.probe.input }));
}' "$TABLE_JSON" >"$TMP/probes.jsonl"
# Пробы поднимают деревья в восемь частей сразу: по одной они шли две минуты.
probe_part() {
    local probe json
    while IFS= read -r probe; do
        json="$(cd "$TMP" && export TMPDIR="$TMP/" && eval "$(printf '%s' "$probe" | jq -r .setup)" >/dev/null 2>&1 && eval "$(printf '%s' "$probe" | jq -r .input)" 2>/dev/null | jq -c . 2>/dev/null)"
        [ -n "$json" ] || continue
        printf '%s' "$probe" | jq -c --argjson i "$json" '{hook, facts, input: $i}'
    done
}
for part in 0 1 2 3 4 5 6 7; do
    awk -v p="$part" 'NR % 8 == p' "$TMP/probes.jsonl" | probe_part >"$TMP/calls.$part.jsonl" &
done
wait
cat "$TMP"/calls.?.jsonl >"$TMP/calls.jsonl"
read -r diverged total <<<"$(compare "$TMP/calls.jsonl" "$CHECKS")"
report "SC-AK-2473 the class of a call as action-of.mjs" "$diverged of $total diverge at $AT" "0 of $total diverge at $AT"

# SC-AK-2486 — слова этого дерева и одно выражение, которое не собирается ни там, ни там.
R="$TMP/bans"
mkdir -p "$R/checks" "$R/.claude/rt-kit"
cp "$CHECKS"/*.mjs "$TABLE_JSON" "$R/checks/"
jq '{prose: {glossaryBans: ((.prose.glossaryBans // []) + [{pattern: "(?<=broken", fix: "none"}])}}' "$ROOT_GIT/.claude/rt-kit/checks.json" >"$R/.claude/rt-kit/checks.json"
: >"$TMP/bans.jsonl"
for word in спека заход прогоны проба гарды страж гейта раскладка надстройка замысел замысла заявка сверка замеры компаньон спутник отбивает чистое; do
    jq -cn --arg f "$R/doc.md" --arg t "Тут $word слово." '{hook: "prose-style-guard.sh", facts: {}, input: {tool_name: "Edit", tool_input: {file_path: $f, old_string: "", new_string: $t}}}' >>"$TMP/bans.jsonl"
done
read -r diverged total <<<"$(compare "$TMP/bans.jsonl" "$R/checks")"
dirty="$("$RT_KIT_BIN" decide --each --table "$R/checks/decision-table.json" --checks "$R/checks" <"$TMP/bans.jsonl" | grep -c '"action":"write_dirty_md"')"
report "SC-AK-2486 the bans of this tree give the same classes" "$diverged of $total diverge, $dirty dirty" "0 of $total diverge, 17 dirty"

# --- Вызов решателя из хука ------------------------------------------------------------------------
# NEW — хуки и проверки пакета сейчас, OLD — они же на коммите начала 8bb4c210c: прежний decide.sh
# зовёт decide.mjs на node. Записи наблюдений нет ни там, ни там: её сценарий — SC-AK-2481.
START=8bb4c210c
mkdir -p "$TMP/new" "$TMP/old" "$TMP/work"
cp -R "$ASSETS/hooks" "$ASSETS/checks" "$TMP/new/"
git -C "$ROOT_GIT" archive "$START" projects/agent-kit/assets/hooks projects/agent-kit/assets/checks | tar -x -C "$TMP/old"
mv "$TMP/old/projects/agent-kit/assets/hooks" "$TMP/old/projects/agent-kit/assets/checks" "$TMP/old/"
rm -f "$TMP/new/hooks/observe.sh" "$TMP/old/hooks/observe.sh"
NEW="$TMP/new/hooks" OLD="$TMP/old/hooks"
git init -q "$TMP/work"
git -C "$TMP/work" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m base

# Подставные программы: пишут своё имя в $STARTS и запускают настоящую.
STAND="$TMP/stand" STARTS="$TMP/starts"
mkdir -p "$STAND"
for p in node jq sed git; do
    printf '#!/bin/bash\nprintf "%%s\\n" %s >>"%s"\nexec "%s" "$@"\n' "$p" "$STARTS" "$(command -v "$p")" >"$STAND/$p"
    chmod +x "$STAND/$p"
done

# rt_decide из каталога хуков $1 с доводами дальше; $out, $err, $code, $starts — node, jq и sed, $gits.
dec() {
    local dir="$1"
    shift
    : >"$STARTS"
    out="$(cd "$TMP/work" && CLAUDE_PROJECT_DIR="${DEC_ROOT:-$TMP/work}" PATH="$STAND:$PATH" bash -c '. "$0/utf8.sh" 2>/dev/null; . "$0/decide.sh"; rt_decide "$@"' "$dir" "$@" 2>"$TMP/err")"
    code=$?
    err="$(cat "$TMP/err")"
    starts="$(grep -cE '^(node|jq|sed)$' "$STARTS")"
    gits="$(grep -c '^git$' "$STARTS")"
}
# Тот же вызов на NEW и на OLD: «same», когда вывод, поток ошибок и код совпали байт в байт.
both() {
    dec "$OLD" "$@"
    local o="$out" e="$err" c="$code"
    dec "$NEW" "$@"
    [ "$out" = "$o" ] && [ "$err" = "$e" ] && [ "$code" = "$c" ] && same=same || same="differs: $(printf '%s' "$out$err" | head -c 160) | $(printf '%s' "$o$e" | head -c 160)"
}
row() { node -e 'const t=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); const r=t.rows.find((r)=>eval(process.argv[2])); process.stdout.write(JSON.stringify(r?.[process.argv[3]] ?? null))' "$TMP/new/checks/decision-table.json" "$1" "$2"; }
MAIN_DENY="$(row 'r.hook==="git-guard-main.sh"&&r.action==="commit"&&r.decision==="deny"' when)"

dec "$NEW" git-guard-main.sh commit '{"rule_loaded":"yes","branch_is_main":"no"}'
report "SC-AK-2453 an allowed call starts no node, jq or sed" "$code|$out|$starts|$((gits <= 1))" "0||0|1"

both git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2454 a refusal before a call is today's answer" "$same|$code|$starts" "same|1|0"
BIN_DENY="$out"

both conscience-guard.sh end_turn "$(row 'r.hook==="conscience-guard.sh"&&r.decision==="deny"' when)" '{}' Stop
report "SC-AK-2455 a refusal at the end of a turn takes the block form" "$same|$code|${out:0:12}" 'same|1|{"decision":'

both epic-stop-guard.sh task_new '{"epic_over":"yes"}' '{}' PermissionRequest
ask_said="$same|$code|$out"
both git-guard-main.sh commit "$MAIN_DENY" '{}' PermissionRequest
report "SC-AK-2456 the permission window gets only a refusal" "$ask_said|$same|$code|$(printf '%s' "$out" | grep -c '"behavior":"deny"')" "same|1||same|1|1"

both pre-push.sh push '{"push_sends_tip":"no"}' '{}' git
report "SC-AK-2457 a hook of git gets the bare text and the code 2" "$same|$code|${#out}|$((${#err} > 0))" "same|2|0|1"

EDIT_XYZ="$(jq -cn '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Edit",tool_input:{file_path:"/w/a.xyz",old_string:"",new_string:"x"},cwd:"/w"}')"
both task-flow-guard.sh '?edit_code' '{"rule_loaded":"yes","branch":"other","window_over_stop":"no"}' '{}' PreToolUse "$EDIT_XYZ"
report "SC-AK-2458 a call no class fits is judged by the hook's own action" "$same|$code" "same|1"

# Класс и действие делегирующего хука: факты строки действия, которым не подходит ни одна строка класса.
read -r DH DC DA DF <<<"$(node -e '
const t=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));
const vals=(v)=>[v].flat(); const fits=(r,f)=>Object.entries(r.when??{}).every(([k,v])=>f[k]!==undefined&&vals(f[k]).every((x)=>vals(v).includes(x)));
for (const b of t.rows.filter((r)=>r.hook==="git-guard-delivery.sh"&&r.decision==="deny"))
  for (const a of new Set(t.rows.filter((r)=>r.hook===b.hook&&r.action!==b.action).map((r)=>r.action)))
    if (!t.rows.some((r)=>r.hook===b.hook&&r.action===a&&fits(r,b.when??{}))) { console.log(b.hook, a, b.action, JSON.stringify(b.when??{})); process.exit(0); }
' "$TMP/new/checks/decision-table.json")"
both "$DH" "$DC>$DA" "$DF"
report "SC-AK-2459 a class with no fitting row falls back to the base action" "$same|$code" "same|1"

cp "$TMP/new/checks/decision-table.json" "$TMP/edited.json"
RT_DECISION_TABLE="$TMP/edited.json" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
node -e 'const f=process.argv[1],t=JSON.parse(require("fs").readFileSync(f,"utf8")); for (const r of t.rows) if (r.hook==="git-guard-main.sh"&&r.action==="commit") r.text="EDITED "+r.text; require("fs").writeFileSync(f,JSON.stringify(t))' "$TMP/edited.json"
RT_DECISION_TABLE="$TMP/edited.json" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2460 an edit of the table acts on the next decision" "$(printf '%s' "$out" | grep -c 'EDITED Refused')" 1

printf 'not json' >"$TMP/broken.json"
RT_DECISION_TABLE="$TMP/broken.json" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2461 a table that does not parse lets the action through" "$code|$out" "0|"

RT_KIT_BIN="$TMP/missing" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2462 with no binary the decider of today answers" "$([ "$out" = "$BIN_DENY" ] && echo same)|$code|$((starts > 0))" "same|1|1"

FLIP="$(node -e 'const t=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); const r=t.rows.find((r)=>r.hook==="git-guard-main.sh"&&r.action==="commit"&&r.decision==="deny"); process.stdout.write(`${r.area}|${r.hook}|${r.action}|${JSON.stringify(Object.fromEntries(Object.entries(r.when??{}).sort()))}`)' "$TMP/new/checks/decision-table.json")"
RT_DECISION_FLIP="$FLIP" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
flipped="$code"
RT_KIT_TEST='' RT_DECISION_FLIP="$FLIP" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2463 the flip of a row acts only under the harness" "$flipped|$code" "0|1"

printf 'console.log(JSON.stringify({refuse:true,list:"L.md",end:"утро"}));\n' >"$TMP/night-engine.mjs"
RT_FLOW_ENGINE="$TMP/night-engine.mjs" both epic-stop-guard.sh task_new '{"epic_over":"yes"}' '{}' PreToolUse
report "SC-AK-2464 a question before a call is a refusal while the night runs" "$same|$(printf '%s' "$out" | grep -c '"permissionDecision":"deny"')" "same|1"

EXIT_F="$(row 'r.hook==="turn-exit-guard.sh"&&r.decision==="deny"&&r.tail' when)"
RT_DECIDE_NIGHT='{"list":"L.md","end":"утро"}' both turn-exit-guard.sh end_turn "$EXIT_F" '{"reason":"x"}' Stop
report "SC-AK-2465 a given night asks no engine" "$same|$starts|$(printf '%s' "$out" | grep -c 'L.md')" "same|0|1"

# SC-AK-2474 — запись разговора за порогом: числа окна те же, что называл decide.sh коммита начала.
jq -cn '{type:"assistant",message:{usage:{input_tokens:150000,cache_read_input_tokens:20000,cache_creation_input_tokens:0,output_tokens:10}}}' >"$TMP/full.jsonl"
FULL_IN="$(jq -cn --arg p "$TMP/full.jsonl" '{session_id:"s",tool_name:"Bash",tool_input:{command:"ls"},transcript_path:$p}')"
both window-fill-guard.sh work_call '{"window_over_stop":"yes","rule_loaded":"yes"}' '{}' PreToolUse "$FULL_IN"
report "SC-AK-2474 a refusal past the stop threshold names the window" "$same|$code" "same|1"

# SC-AK-2475 и SC-AK-2482 — разложенное дерево: таблица в tools/ с шапкой, бинарник рядом с хуками.
LT="$TMP/laid"
mkdir -p "$LT/.claude/rt-kit/bin" "$LT/tools"
cp -R "$NEW" "$LT/.claude/hooks"
cp "$TMP/new/checks/"*.mjs "$LT/tools/"
{ printf '# rt-kit v0.0.0 · checks/decision-table.json · 000000000000\n'; node -e 'const t=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); for (const r of t.rows) if (r.hook==="git-guard-main.sh"&&r.action==="commit") r.text="LAID "+r.text; process.stdout.write(JSON.stringify(t))' "$TMP/new/checks/decision-table.json"; } >"$LT/tools/decision-table.json"
DEC_ROOT="$LT" dec "$LT/.claude/hooks" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2475 the laid table is found in the tree's checks directory" "$(printf '%s' "$out" | grep -c 'LAID Refused')" 1
cp "$RT_KIT_BIN" "$LT/.claude/rt-kit/bin/rt-kit"
RT_KIT_BIN='' DEC_ROOT="$LT" dec "$LT/.claude/hooks" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2482 the binary is found in the laid tree" "$(printf '%s' "$out" | grep -c 'LAID Refused')|$starts|$(ls "$LT/.claude/rt-kit/cache" 2>/dev/null | grep -c 'probe-decide-.*rt-kit%bin%rt-kit$')" "1|0|1"

git -C "$TMP/work" checkout -q --detach
BRANCH_ROW="$(row '/\{branch\}/.test(r.text??"")&&r.hook==="task-flow-guard.sh"' when)"
both task-flow-guard.sh edit_code "$BRANCH_ROW" '{}' PreToolUse '{"cwd":"/nonexistent/dir"}'
report "SC-AK-2476 the shared params take their defaults" "$same|$(printf '%s' "$out" | grep -c '{branch}')" "same|0"
git -C "$TMP/work" checkout -q -

both git-guard-main.sh commit "$MAIN_DENY" '{}' stderr
report "SC-AK-2477 the event stderr takes the error stream and the code 2" "$same|$code|${#out}" "same|2|0"
both git-guard-main.sh commit "$MAIN_DENY" '{}' SubagentStop
report "SC-AK-2478 the end of a helper's turn takes the block form" "$same|$code|${out:0:12}" 'same|1|{"decision":'

RT_KIT_PANIC=1 dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2479 a panic of the decider lets the action through" "$code|$out" "0|"

# SC-AK-2481 — запись отказа и вопроса: наблюдения те же, что писал decide.sh коммита начала.
notes() {
    local dir="$1" root="$TMP/notes-$2"
    mkdir -p "$root"
    cp "$ASSETS/hooks/observe.sh" "$dir/" 2>/dev/null || git -C "$ROOT_GIT" show "$START:projects/agent-kit/assets/hooks/observe.sh" >"$dir/observe.sh"
    DEC_ROOT="$root" dec "$dir" git-guard-main.sh commit "$MAIN_DENY" '{}' PreToolUse '{"session_id":"s1","tool_name":"Bash","tool_input":{"command":"git commit"}}'
    DEC_ROOT="$root" dec "$dir" epic-stop-guard.sh task_new '{"epic_over":"yes"}' '{}' PreToolUse '{"session_id":"s1","tool_name":"Bash","tool_input":{"command":"x"}}'
    rm -f "$dir/observe.sh"
    find "$root" -type f -name '*.jsonl' -exec cat {} + 2>/dev/null | jq -c 'del(.t, .v)' 2>/dev/null | sort
}
old_notes="$(notes "$OLD" old)"
new_notes="$(notes "$NEW" new)"
report "SC-AK-2481 a refusal and a question are recorded as today" "$([ "$old_notes" = "$new_notes" ] && echo same)|$(printf '%s' "$new_notes" | grep -cE 'guard-(deny|ask)')" "same|2"

# SC-AK-2483 и SC-AK-2502 — бинарник задачи 2: на `decide` он отвечает строкой использования.
printf '#!/bin/sh\n[ "$1 $2" = "dispatch --probe" ] && { echo "rt-kit dispatch"; exit 0; }\necho "usage: rt-kit dispatch <event>" >&2\nexit 2\n' >"$TMP/old-bin"
chmod +x "$TMP/old-bin"
RT_KIT_BIN="$TMP/old-bin" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2483 a binary that does not answer the probe is not used" "$([ "$out" = "$BIN_DENY" ] && echo same)|$((starts > 0))" "same|1"

bad_input="$(RT_DECIDE_NIGHT='{not' dec "$NEW" git-guard-main.sh commit "$MAIN_DENY" '{}' PreToolUse '{oops'; printf '%s' "$out")"
dec "$NEW" git-guard-main.sh commit '{facts'
report "SC-AK-2488 an input that is not JSON does not drop the query" "$([ "$bad_input" = "$BIN_DENY" ] && echo same)|$code|$out" "same|0|"

both git-guard-main.sh commit "$MAIN_DENY" '{}' Notification
report "SC-AK-2489 an unlisted event takes the form before a call with its own name" "$same|$(printf '%s' "$out" | grep -c '"hookEventName":"Notification"')" "same|1"

dec "$NEW" git-guard-main.sh commit "$MAIN_DENY" '{params'
report "SC-AK-2496 params that are not JSON let the action through" "$code|$out" "0|"

with_arg="$(dec "$NEW" task-flow-guard.sh '?edit_code' '{"rule_loaded":"yes","branch":"other","window_over_stop":"no"}' '{}' PreToolUse "$EDIT_XYZ"; printf '%s' "$out")"
RT_HOOK_INPUT="$EDIT_XYZ" dec "$NEW" task-flow-guard.sh '?edit_code' '{"rule_loaded":"yes","branch":"other","window_over_stop":"no"}' '{}' PreToolUse
report "SC-AK-2500 the input of the decider falls back to RT_HOOK_INPUT" "$([ "$out" = "$with_arg" ] && [ -n "$out" ] && echo same)" same

# SC-AK-2501 — проба раз на бинарник: обёртка считает свои запуски с доводами.
COUNTED="$TMP/counted-bin" CALLS="$TMP/calls"
printf '#!/bin/sh\nprintf "%%s\\n" "$1 $2" >>"%s"\nexec "%s" "$@"\n' "$CALLS" "$RT_KIT_BIN" >"$COUNTED"
chmod +x "$COUNTED"
# Метка верит бинарнику, который старше её: время файла считается до секунды.
touch -t 202001010000 "$COUNTED"
: >"$CALLS"
for i in 1 2; do TMPDIR="$TMP/m1/" RT_KIT_BIN="$COUNTED" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"; done
first="$(grep -c -- '--probe' "$CALLS")|$(wc -l <"$CALLS" | tr -d ' ')"
sleep 1; touch "$COUNTED"; : >"$CALLS"
TMPDIR="$TMP/m1/" RT_KIT_BIN="$COUNTED" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2501 the probe is asked once per binary" "$first|$(grep -c -- '--probe' "$CALLS")" "1|3|1"

# SC-AK-2502 — метка новее бинарника, который заменён бинарником задачи 2 с прежним временем.
mkdir -p "$TMP/m2"
STALE="$TMP/stale-bin"
cp "$RT_KIT_BIN" "$STALE"
touch -t 202001010000 "$STALE"
TMPDIR="$TMP/m2/" RT_KIT_BIN="$STALE" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
had="$(ls "$TMP/m2" | grep -c probe-decide)"
touch -r "$STALE" "$TMP/old-bin"; cp -p "$TMP/old-bin" "$STALE"
TMPDIR="$TMP/m2/" RT_KIT_BIN="$STALE" dec "$NEW" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2502 a stale marker never makes a silent pass" "$had|$([ "$out" = "$BIN_DENY" ] && echo same)|$(ls "$TMP/m2" | grep -c probe-decide)" "1|same|0"

# --- `stop` в бинарнике ----------------------------------------------------------------------------
# Описание хода работы лежит рядом с движком копии NEW; записи разговора — строки JSON без jq.
cp -R "$ASSETS/task-flow" "$TMP/new/"
ENG="$TMP/new/checks/task-flow-script.mjs"
STOP_WORD='{"type":"user","message":{"content":"стоп"}}'
rec() { local p="$TMP/rec-$1.jsonl"; shift; printf '%s\n' "$@" >"$p"; printf '{"transcript_path":"%s"}' "$p"; }
# `rt-kit stop` или движок на node ($2 = node) с вводом $1 в рабочем дереве: $out, $err, $code, $starts.
stopq() {
    : >"$STARTS"
    if [ "${2:-}" = node ]; then out="$(cd "$TMP/work" && printf '%s' "$1" | node "$ENG" stop 2>"$TMP/err")"
    else out="$(cd "$TMP/work" && printf '%s' "$1" | PATH="$STAND:$PATH" "$RT_KIT_BIN" stop "$ENG" 2>"$TMP/err")"; fi
    code=$?
    err="$(cat "$TMP/err")"
    starts="$(grep -cE '^(node|jq|sed)$' "$STARTS")"
}

# SC-AK-2494 — строка записи, которая не JSON, пропускается.
stopq "$(rec bad '{not json' "$STOP_WORD")"
report "SC-AK-2494 a record line that is not JSON is skipped by stop" "$out|$code|$starts" '{"stands":true,"by":"word"}|0|0'

# SC-AK-2495 — записи нет: остановка не стоит.
stopq '{"transcript_path":"/nonexistent/record.jsonl"}'
report "SC-AK-2495 with no conversation record the stop does not stand" "$out|$code" '{"stands":false,"by":null}|1'

# SC-AK-2497 — надстройка, которая не собирается: ответ по описанию пакета и строка движка в потоке ошибок.
mkdir -p "$TMP/work/.claude/rt-kit/overrides/task-flow"
printf '({ bogus: {} });\n' >"$TMP/work/.claude/rt-kit/overrides/task-flow/flow.js"
STOPPED="$(rec over "$STOP_WORD")"
stopq "$STOPPED" node
node_said="$out|$err|$code"
stopq "$STOPPED"
report "SC-AK-2497 an override that does not build leaves stop on the package description" "$([ "$out|$err|$code" = "$node_said" ] && echo same)|$out|$(printf '%s' "$err" | grep -c 'the override does not build')" 'same|{"stands":true,"by":"word"}|1'
rm -rf "$TMP/work/.claude"

# SC-AK-2499 — запись сломанного прогона: `stop` целиком у движка на node.
broken() { printf '{"pid":999999,"root":"/nowhere","folder":"docs/tasks/X-1-x"}' >"$TMP/work/.git/rt-kit-restored.json"; }
broken
stopq "$STOPPED" node
node_said="$out|$code"
broken
stopq "$STOPPED"
report "SC-AK-2499 a broken step run is a hand-off under stop" "$([ "$out|$code" = "$node_said" ] && echo same)|$((starts > 0))" 'same|1'
rm -f "$TMP/work/.git/rt-kit-restored.json"

# SC-AK-2491 — гард совести спрашивает `stop` без node: находка стоит, остановка владельца тоже.
# Образец собран из частей: гард совести читает запись правки этого файла как ответ роли.
VERDICT="СОВЕСТЬ" REPEAT="повтор"
FOUND_LINE="$(printf '%s: %s\n%s' "$VERDICT" "$REPEAT" 'РАЗБОР: 2026-08-18-ready-work-left-in-drafts.md
ЧТО СЕЙЧАС: работа отдана и брошена черновиком' | jq -Rsc '{type:"user",message:{content:[{type:"tool_result",content:.}]}}')"
# Находка лежит в ходе после последнего слова владельца «стоп»: гард совести читает только ход. Та же
# находка без «стоп» держит ход — так видно, что отпустила остановка, а не пустой ход.
CONSCIENCE="$(rec conscience '{"type":"user","message":{"content":"продолжай"}}' "$STOP_WORD" "$FOUND_LINE")"
HELD="$(rec held '{"type":"user","message":{"content":"продолжай"}}' "$FOUND_LINE")"
: >"$STARTS"
released="$(cd "$TMP/work" && printf '%s' "$CONSCIENCE" | CLAUDE_PROJECT_DIR="$TMP/work" PATH="$STAND:$PATH" bash "$NEW/conscience-guard.sh" 2>/dev/null)"
code=$?
held="$(cd "$TMP/work" && printf '%s' "$HELD" | CLAUDE_PROJECT_DIR="$TMP/work" bash "$NEW/conscience-guard.sh" 2>/dev/null)"
report "SC-AK-2491 the conscience guard asks stop without node" \
    "$code|${released:-released}|$(grep -c '^node$' "$STARTS")|$(printf '%s' "$held" | grep -c '"decision":"block"')" "0|released|0|1"

# --- `guard` в бинарнике ---------------------------------------------------------------------------
# Дерево задачи со своим планом и ходом: шаг 1.1 с проверкой идёт, правка отмечает его сделанным.
G="$TMP/g"
git init -q "$G"
git -C "$G" checkout -q -b T-1-x
mkdir -p "$G/docs/tasks/T-1-x"
printf '%s\n' '## Stages' '' '### 1. A' '' '- **Steps:**' '    1. first' '       Check: `true` → exit 0' >"$G/docs/tasks/T-1-x/plan.md"
printf '%s\n' '# Progress' '' '## Steps' '' '- [>] 1.1 first' >"$G/docs/tasks/T-1-x/progress.md"
git -C "$G" add -A
git -C "$G" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q -m plan
mark_done() { jq -cn --arg f "$G/docs/tasks/T-1-x/progress.md" --arg c "$G" '{tool_name:"Edit",cwd:$c,tool_input:{file_path:$f,old_string:"- [>] 1.1",new_string:"- [x] 1.1"}}'; }
# `rt-kit guard` или движок на node ($2 = node) с вводом $1 в дереве задачи: $out, $code, $starts.
guardq() {
    : >"$STARTS"
    if [ "${2:-}" = node ]; then out="$(cd "$G" && printf '%s' "$1" | node "$ENG" guard 2>/dev/null)"
    else out="$(cd "$G" && printf '%s' "$1" | PATH="$STAND:$PATH" "$RT_KIT_BIN" guard "$ENG" 2>/dev/null)"; fi
    code=$?
    starts="$(grep -c '^node$' "$STARTS")"
    tools="$(grep -cE '^(node|jq|sed)$' "$STARTS")"
}

# SC-AK-2492 — гард хода работы отбивает отметку без зелёной метки сегодняшней причиной и без node.
guardq "$(mark_done)" node
reason="$out"
: >"$STARTS"
hooked="$(cd "$G" && mark_done | CLAUDE_PROJECT_DIR="$G" PATH="$STAND:$PATH" bash "$NEW/flow-step-guard.sh" 2>/dev/null)"
report "SC-AK-2492 the guard of the course of work judges a done mark without node" \
    "$(printf '%s' "$reason" | grep -c '^step 1.1 is marked done')|$(printf '%s' "$hooked" | grep -cF "$reason")|$(grep -c '^node$' "$STARTS")" "1|1|0"

# SC-AK-2498 — свой источник надстройки: `guard` целиком у движка на node, ответ слово в слово.
mkdir -p "$G/.claude/rt-kit/overrides/task-flow/source"
printf '({ source: { extra: { open: {} } } });\n' >"$G/.claude/rt-kit/overrides/task-flow/flow.js"
printf 'export function open() { return {}; }\n' >"$G/.claude/rt-kit/overrides/task-flow/source/extra.mjs"
guardq "$(mark_done)" node
node_said="$out|$code"
guardq "$(mark_done)"
report "SC-AK-2498 a source that is not the package's is a hand-off under guard" "$([ "$out|$code" = "$node_said" ] && echo same)|$((starts > 0))" 'same|1'
rm -rf "$G/.claude"

# SC-AK-2490 — передача идёт движку `RT_FLOW_ENGINE`; правку без передачи судит бинарник.
printf '%s\n' 'console.log("stub");' >"$TMP/stub-engine.mjs"
moved="$(jq -cn --arg f "$G/docs/tasks/T-1-x/progress.md" --arg c "$G" '{tool_name:"Edit",cwd:$c,tool_input:{file_path:$f,old_string:"# Progress",new_string:"# Progress\n\n- **State:** `этап-идёт`"}}')"
stubbed() { (cd "$G" && printf '%s' "$1" | RT_FLOW_ENGINE="$TMP/stub-engine.mjs" "$RT_KIT_BIN" guard "$ENG" 2>/dev/null); }
report "SC-AK-2490 the guard honours RT_FLOW_ENGINE on a hand-off" "$(stubbed "$moved")|$(stubbed "$(mark_done)" | grep -c '^step 1.1 is marked done')" 'stub|1'

# SC-AK-2469 — `guard` отбивает отметку без зелёной метки причиной движка и без node, `jq` и `sed`.
guardq "$(mark_done)"
report "SC-AK-2469 guard refuses a done mark without node" "$([ "$out" = "$reason" ] && echo same)|$tools" 'same|0'

# SC-AK-2470 — строка состояния впереди измеренной: `guard` целиком у движка, причина слово в слово.
guardq "$moved" node
node_said="$out"
guardq "$moved"
report "SC-AK-2470 the state-line edit is a hand-off" "$([ "$out" = "$node_said" ] && echo same)|$(printf '%s' "$out" | grep -c 'is ahead of the measured one')|$((starts > 0))" 'same|1|1'

# SC-AK-2471 — вне репозитория `guard` печатает одну пустую строку.
mkdir -p "$TMP/norepo"
bytes="$(cd "$TMP/norepo" && printf '{"tool_name":"Edit","tool_input":{"file_path":"progress.md","old_string":"a","new_string":"b"}}' | GIT_CEILING_DIRECTORIES="$TMP" "$RT_KIT_BIN" guard "$ENG" | od -An -c | tr -d ' ')"
report "SC-AK-2471 guard outside a repository prints one empty line" "$bytes|$?" '\n|0'

# SC-AK-2472 — надстройка, которая не собирается: `guard` судит по описанию пакета той же причиной.
mkdir -p "$G/.claude/rt-kit/overrides/task-flow"
printf '({ bogus: {} });\n' >"$G/.claude/rt-kit/overrides/task-flow/flow.js"
guardq "$(mark_done)"
report "SC-AK-2472 a broken override leaves guard on the package description" "$([ "$out" = "$reason" ] && echo same)|$starts" 'same|0'
rm -rf "$G/.claude"

# SC-AK-2487 — запись сломанного прогона: движок убирает папку и запись, без записи судит бинарник.
mkdir -p "$G/docs/tasks/Z-9-gone"
printf 'x\n' >"$G/docs/tasks/Z-9-gone/a.md"
printf '{"pid":999999,"root":"%s","folder":"docs/tasks/Z-9-gone","files":{"docs/tasks/Z-9-gone/a.md":["%s"]}}\n' "$G" "$(printf 'x\n' | shasum -a 256 | cut -d' ' -f1)" >"$G/.git/rt-kit-restored.json"
guardq "$(mark_done)"
handed="$((starts > 0))|$([ -e "$G/.git/rt-kit-restored.json" ] && echo record || echo gone)|$([ -e "$G/docs/tasks/Z-9-gone/a.md" ] && echo kept || echo cleaned)"
guardq "$(mark_done)"
report "SC-AK-2487 a broken step run is a hand-off, and the binary removes nothing" "$handed|$starts|$([ "$out" = "$reason" ] && echo same)" '1|gone|cleaned|0|same'

# --- `stop` и `guard`: остановка, предел, сбой, свои измерители, сборка описаний -------------------
# SC-AK-2467 — `stop` отвечает на слово, на Esc и на их отсутствие без node, `jq` и `sed`.
ESC='{"type":"user","message":{"content":"[Request interrupted by user]"}}'
said=''
for r in "$STOP_WORD" "$ESC" '{"type":"user","message":{"content":"продолжай"}}'; do
    stopq "$(rec three "$r")"
    said="$said$out:$code:$starts;"
done
report "SC-AK-2467 stop answers the owner's stop without node" "$said" '{"stands":true,"by":"word"}:0:0;{"stands":true,"by":"esc"}:0:0;{"stands":false,"by":null}:1:0;'

# SC-AK-2468 — `stop` за пределом: гард совести отказывает словами о RT_CONSCIENCE_LIMIT.
HANG="$TMP/hang-bin"
printf '#!/bin/sh\n[ "$2" = --probe ] && { echo "rt-kit $1"; exit 0; }\nsleep 30\n' >"$HANG"
chmod +x "$HANG"
limited="$(cd "$TMP/work" && printf '%s' "$CONSCIENCE" | TMPDIR="$TMP/" RT_KIT_BIN="$HANG" RT_CONSCIENCE_LIMIT=1 CLAUDE_PROJECT_DIR="$TMP/work" bash "$NEW/conscience-guard.sh" 2>/dev/null)"
report "SC-AK-2468 stop past its limit refuses the end of a turn" "$(printf '%s' "$limited" | grep -c 'RT_CONSCIENCE_LIMIT')" 1

# SC-AK-2480 — описание с ошибкой языка: `flow syntax: …` и код 1; ввод не JSON — код 1 и пусто.
mkdir -p "$TMP/broken"
cp -R "$TMP/new/checks" "$TMP/new/task-flow" "$TMP/broken/"
printf '({ source: { git: { open: {} } }\n' >"$TMP/broken/task-flow/flow.js"
failed=''
for sub in stop guard; do
    o="$(cd "$G" && printf '{}' | "$RT_KIT_BIN" "$sub" "$TMP/broken/checks/task-flow-script.mjs" 2>/dev/null)"
    c=$?
    failed="$failed$(printf '%s' "$o" | grep -c '^flow syntax: '):$c;"
    o="$(cd "$G" && printf 'not json' | "$RT_KIT_BIN" "$sub" "$ENG" 2>/dev/null)"
    c=$?
    failed="$failed${o:-empty}:$c;"
done
report "SC-AK-2480 stop and guard fail with today's output" "$failed" '1:1;empty:1;1:1;empty:1;'

# SC-AK-2484 — измеритель дерева в своём каталоге `measure/`: `stop` целиком у движка на node.
OVER="$TMP/work/.claude/rt-kit/overrides/task-flow"
mkdir -p "$OVER/measure"
printf '({ measure: { mine: { ok: {} } } });\n' >"$OVER/flow.js"
printf 'export function ok() { return true; }\n' >"$OVER/measure/mine.mjs"
stopq "$STOPPED" node
node_said="$out|$code"
stopq "$STOPPED"
report "SC-AK-2484 a measurer of the tree's own is a hand-off" "$([ "$out|$code" = "$node_said" ] && echo same)|$((starts > 0))" 'same|1'
rm -rf "$TMP/work/.claude"

# SC-AK-2485 — бинарник принимает и отвергает те же надстройки, что `buildModel`: ответ и строка ошибки.
mkdir -p "$OVER"
agree=0 total=0
for o in "({ words: { stop: ['хватит'] } });" "({ bogus: {} });" "({ words: { halt: ['x'] } });" \
    "({ state: { extra: { title: 'X', exit: measure.none.ok } } });" "({ words: { stop: [ } });" "({});"; do
    printf '%s\n' "$o" >"$OVER/flow.js"
    stopq "$STOPPED" node
    node_said="$out|$code|$(printf '%s' "$err" | grep -c 'does not build')"
    stopq "$STOPPED"
    total=$((total + 1))
    [ "$out|$code|$(printf '%s' "$err" | grep -c 'does not build')" = "$node_said" ] && agree=$((agree + 1))
done
rm -rf "$TMP/work/.claude"
report "SC-AK-2485 the binary accepts and rejects the descriptions buildModel does" "$agree of $total" '6 of 6'

# SC-AK-2493 — разложенное дерево: описание в tools/task-flow/ с шапками, `guard` и решатель без node.
cp -R "$TMP/new/task-flow" "$LT/tools/"
find "$LT/tools/task-flow" -name '*.js' -o -name '*.mjs' | while IFS= read -r f; do
    { printf '// rt-kit v0.0.0 · %s · 000000000000\n' "${f#"$LT/tools/"}"; cat "$f"; } >"$f.laid" && mv "$f.laid" "$f"
done
cp -R "$G/.git" "$G/docs" "$LT/"
laid_done="$(mark_done | sed "s|$G|$LT|g")"
: >"$STARTS"
hooked="$(cd "$LT" && printf '%s' "$laid_done" | RT_KIT_BIN='' CLAUDE_PROJECT_DIR="$LT" PATH="$STAND:$PATH" bash "$LT/.claude/hooks/flow-step-guard.sh" 2>/dev/null)"
guard_starts="$(grep -c '^node$' "$STARTS")"
RT_KIT_BIN='' DEC_ROOT="$LT" dec "$LT/.claude/hooks" git-guard-main.sh commit "$MAIN_DENY"
report "SC-AK-2493 a laid tree decides and guards without node" \
    "$(printf '%s' "$hooked" | grep -cF "$reason")|$guard_starts|$(printf '%s' "$out" | grep -c 'LAID Refused')|$starts" "1|0|1|0"

suite_result "decide-binary"
[ "$FAILED" -eq 0 ]
