#!/usr/bin/env bash
# Сценарии четырёх последних родов пакета: роль, навык без закона, заготовка и объявление дерева.
#
# Набор судит сами файлы пакета, а не фикстуру: предмет здесь — тексты и данные, которые пакет
# везёт.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "проверки: роли, навыки, заготовки и объявления"

AGENTS="$ASSETS/agents"
SKILLS="$ASSETS/skills"
COMMANDS="$ASSETS/commands"
TEMPLATES="$ASSETS/templates"
SAMPLES="$ASSETS/samples"

field_of() {
    sed -nE "s/^$2:[[:space:]]*(.*)/\1/p" "$1" 2>/dev/null | head -1
}

# --- SC-AK-1160 — роль объявляет имя и инструменты ---------------------------------------------
without_name=0
without_tools=0
for role in "$AGENTS"/*.md; do
    [ -n "$(field_of "$role" name)" ] || without_name=$((without_name + 1))
    [ -n "$(field_of "$role" tools)" ] || without_tools=$((without_tools + 1))
done
report "SC-AK-1160 — имя объявлено каждой ролью" "$without_name" 0
report "SC-AK-1160 — инструменты объявлены каждой ролью" "$without_tools" 0

# --- SC-AK-1161 — описание роли говорит, когда её зовут ----------------------------------------
without_when=0
for role in "$AGENTS"/*.md; do
    field_of "$role" description | grep -qiE 'use |use$|зов|when ' || without_when=$((without_when + 1))
done
report "SC-AK-1161 — описание называет случай вызова" "$without_when" 0

# --- SC-AK-1138 — роль, не пишущая файлов, не объявляет пишущих инструментов --------------------
writes_anyway=0
for role in "$AGENTS"/*.md; do
    field_of "$role" description | grep -qiE 'writes no files|changes no files|edits no files|files и не' || continue
    field_of "$role" tools | grep -qE '(^|[ ,])(Write|Edit|NotebookEdit)([ ,]|$)' && writes_anyway=$((writes_anyway + 1))
done
report "SC-AK-1138 — не пишущая роль пишущих инструментов не держит" "$writes_anyway" 0

# --- SC-AK-1162 — навык без закона закона не объявляет ------------------------------------------
declares_law=0
for skill in "$SKILLS"/*.md; do
    [ -n "$(field_of "$skill" law)" ] && declares_law=$((declares_law + 1))
done
report "SC-AK-1162 — навыки без закона его не объявляют" "$declares_law" 0

# --- SC-AK-1163 — навык без закона не носит рода лестницы ---------------------------------------
wears_kind=0
for skill in "$SKILLS"/*.md; do
    case "$(field_of "$skill" kind)" in
        rule | pattern) wears_kind=$((wears_kind + 1)) ;;
    esac
done
report "SC-AK-1163 — рода лестницы навыки не носят" "$wears_kind" 0

# --- SC-AK-1141 — команда объявляет, что делает и что берёт -------------------------------------
half_declared=0
for command in "$COMMANDS"/*.md; do
    [ -n "$(field_of "$command" description)" ] || half_declared=$((half_declared + 1))
done
report "SC-AK-1141 — описание есть у каждой команды" "$half_declared" 0

# --- SC-AK-1142 — заготовка держит места для заполнения -----------------------------------------
without_places=0
for blank in "$TEMPLATES"/*.md "$SAMPLES"/*/_template/*.md; do
    [ -f "$blank" ] || continue
    grep -qE '<[^>]+>' "$blank" || without_places=$((without_places + 1))
done
report "SC-AK-1142 — места для заполнения есть у каждой заготовки" "$without_places" 0

# --- SC-AK-1143 — заготовка папки задачи заголовка раскладки не держит ---------------------------
stamped=0
for blank in "$SAMPLES"/tasks/_template/*.md; do
    [ -f "$blank" ] || continue
    head -1 "$blank" | grep -q '^<!-- rt-kit v' && stamped=$((stamped + 1))
done
report "SC-AK-1143 — заголовка раскладки в заготовке нет" "$stamped" 0

# --- SC-AK-1144 — объявление дерева читается как данные -----------------------------------------
not_data=0
jq -e . "$ASSETS/variants.json" >/dev/null 2>&1 || not_data=$((not_data + 1))
jq -e . "$ASSETS/traits.json" >/dev/null 2>&1 || not_data=$((not_data + 1))
report "SC-AK-1144 — объявления дерева читаются как данные" "$not_data" 0

# --- SC-AK-1145 — вход в спеки отвечает нулём по имени всех четырёх родов ------------------------
ROOT_TREE="$(cd "$ASSETS/../../.." && pwd)"
uncovered=0
if [ -f "$ROOT_TREE/tools/specs-for.mjs" ]; then
    for role in "$AGENTS"/*.md; do
        (cd "$ROOT_TREE" && node tools/specs-for.mjs "projects/agent-kit/assets/agents/$(basename "$role")" >/dev/null 2>&1) \
            || uncovered=$((uncovered + 1))
    done
    for skill in "$SKILLS"/*.md; do
        (cd "$ROOT_TREE" && node tools/specs-for.mjs "projects/agent-kit/assets/skills/$(basename "$skill")" >/dev/null 2>&1) \
            || uncovered=$((uncovered + 1))
    done
fi
report "SC-AK-1145 — ролей и навыков без спеки не осталось" "$uncovered" 0

# --- SC-AK-1146 — мера непокрытых показывает ноль ------------------------------------------------
left=0
if [ -f "$ROOT_TREE/tools/specs-for.mjs" ]; then
    left="$(cd "$ROOT_TREE" && node tools/specs-for.mjs 2>/dev/null | grep -c . || true)"
fi
report "SC-AK-1146 — непокрытых ресурсов не осталось" "$left" 0

# --- SC-AK-1970 — ревью получает структуру кода, план и зацепление против базы -------------------
# Конвейер идёт с заглушками ролей; печатается запрос грани structure или отказ.
lens_of() {
    node -e '
const body = require("fs").readFileSync(process.argv[1], "utf8").replace(/^export const meta/m, "const meta");
const prompts = {};
const empty = { steps: [], risks: [], acceptance: [], findings: [], checked: [] };
const agent = async (prompt, opts) => ((prompts[opts.label] = prompt), opts.schema ? empty : "done");
const parallel = (jobs) => Promise.all(jobs.map((job) => job()));
const run = new (Object.getPrototypeOf(async function () {}).constructor)("args", "phase", "agent", "parallel", "log", body);
run(JSON.parse(process.argv[2]), () => {}, agent, parallel, () => {})
    .then(() => process.stdout.write(prompts["qa: structure"] ?? "no lens"))
    .catch((error) => process.stdout.write(`refused: ${error.message}`));
' "$ASSETS/workflows/feature.js" "$1"
}
section="$(sed -n '/^## Structure of the code$/,/^## Reply/p' "$AGENTS/qa-engineer.md")"
report "SC-AK-1970 — раздел о структуре стоит в тексте роли" "$(printf '%s\n' "$section" | grep -c '^## Structure of the code$')" 1
report "SC-AK-1970 — раздел называет «Dependencies» и «Bounds»" "$(printf '%s\n' "$section" | grep -cE '«Dependencies»|«Bounds»')" 2
full='{"task":"t","grill":"docs/tasks/RT-0-x/grill.md","base":"origin/RT-1-epic","plan":"docs/tasks/RT-0-x/other.md"}'
report "SC-AK-1970 — грань structure стоит в конвейере" "$(lens_of "$full" | grep -c 'Structure of the code')" 1
report "SC-AK-1970 — запрос грани несёт путь плана" "$(lens_of "$full" | grep -c 'docs/tasks/RT-0-x/other\.md')" 1
report "SC-AK-1970 — запрос грани несёт команду зацепления с базой" \
    "$(lens_of "$full" | grep -cF 'node tools/check-coupling.mjs --base=origin/RT-1-epic')" 1
report "SC-AK-1970 — без пути плана или с путём не строкой берётся plan.md рядом с разбором" \
    "$(lens_of '{"task":"t","grill":"docs/tasks/RT-0-x/grill.md","base":"origin/main","plan":true}' | grep -c 'docs/tasks/RT-0-x/plan\.md')" 1
report "SC-AK-1970 — вызов без базы-строки отказан" "$(lens_of '{"task":"t","grill":"docs/tasks/RT-0-x/grill.md","base":true}' | grep -c '^refused: .*base')" 1
report "SC-AK-1970 — разбор не строкой отказан" "$(lens_of '{"task":"t","grill":true,"base":"origin/main"}' | grep -c '^refused: ')" 1
launches="$(grep -c 'Workflow(name: "feature".*base: ' "$ASSETS/pitfalls/task-flow-resume.md") $(grep -c '{ task, grill, base }' "$ASSETS/../README.md")"
report "SC-AK-1970 — строки запуска в ловушке и README передают базу" "$launches" "1 1"

# --- SC-AK-2460 — роль, отдающая находки, несёт одну и ту же рамку ------------------------------
# Пишущие роли отдают готовый текст, а не находки; по инструментам их не отличить, поэтому список.
WRITERS=" prose-editor cargo-writer spec-writer "
frame_of() {
    awk '/^## Findings frame$/ { on = 1; next } /^## / { on = 0 } on' "$1"
}
canon="$(frame_of "$AGENTS/qa-engineer.md")"
without_frame=0
other_text=0
writer_framed=0
for role in "$AGENTS"/*.md; do
    body="$(frame_of "$role")"
    case "$WRITERS" in
        *" $(basename "$role" .md) "*) [ -n "$body" ] && writer_framed=$((writer_framed + 1)) ;;
        *) if [ -z "$body" ]; then without_frame=$((without_frame + 1)); elif [ "$body" != "$canon" ]; then other_text=$((other_text + 1)); fi ;;
    esac
done
report "SC-AK-2460 — рамка стоит в каждой роли, отдающей находки" "$without_frame" 0
report "SC-AK-2460 — текст рамки один во всех ролях" "$other_text" 0
report "SC-AK-2460 — пишущие роли рамки не несут" "$writer_framed" 0
report "SC-AK-2460 — рамка держит на месте первую или последнюю строку, Cause: и другую форму ответа" \
    "$(printf '%s\n' "$canon" | grep -c 'first or last') $(printf '%s\n' "$canon" | grep -c '`Cause:`') $(printf '%s\n' "$canon" | grep -c 'asks for another form')" "1 1 1"

suite_result "проверки: роли, навыки, заготовки и объявления"
