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

suite_result "decide-binary"
[ "$FAILED" -eq 0 ]
