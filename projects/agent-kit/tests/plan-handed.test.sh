#!/usr/bin/env bash
# Сценарии SC-AK-2273…SC-AK-2276: окно о плане задачи и о плане эпика стоит только после удачной отдачи
# владельцу файла действующего текста плана в боковую панель; файл назван отпечатком, и правка плана любым
# путём требует новой отдачи. Профиль дерева даёт инструмент отдачи и снимает проверку пустой строкой.
#
# Вызовы сессии подаются движку в форме событий записи: { name, input, blocked, failed }; форма входа
# отдачи — как в настоящей записи хоста: { files, status, display, caption }.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "план файлом до окна"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_FLOW_TASKS_DIR RT_PLAN_FILE_TOOL RT_HANDOFF_DIR
ENGINE="$CHECKS/task-flow-script.mjs"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
BR=RT-1-probe F="docs/tasks/RT-1-probe" R="$TMP/tree" EP=docs/plans/epic.md
CAUSE='**Cause:** the probe broke — #1'
printf -v PLAN '# Plan\n\n%s\n\n## Stages\n\n### 1. Probe\n\n- **Steps:**\n    1. A probe\n       Check: `true` → exit 0\n' "$CAUSE"

# Дерево: на ветке задачи план и разбор, на ветке эпика его план.
mkdir -p "$R" && cd "$R" || exit 1
git init -q -b main && "${G[@]}" commit -q --allow-empty -m base && git update-ref refs/remotes/origin/main HEAD
git checkout -qb "$BR" && mkdir -p "$F" && printf '%s' "$PLAN" >"$F/plan.md" && printf '# Grill\n\n%s\n' "$CAUSE" >"$F/grill.md"
git add -A && "${G[@]}" commit -qm plan
git checkout -qb RT-2-epic origin/main && mkdir -p docs/plans
printf '# Эпик\n\n**Эпик:** RT-2 · **Ветка эпика:** `RT-2-epic`\n**Причина:** проба окна — #2\n\n| # | Задача | Состояние |\n| --- | --- | --- |\n| 1 | RT-3 · первая | ждёт |\n' >"$EP"
git add -A && "${G[@]}" commit -qm epic && git checkout -q "$BR" && cd - >/dev/null || exit 1

eng() { (cd "$R" && node "$ENGINE" "$@" 2>&1); }
hash_of() { eng plan-read "$1" | head -1 | cut -d' ' -f2; }
rec() {
    local calls='[]' a
    for a in "plan-read $F/plan.md" "plan-run $F/plan.md"; do calls="$(jq -c --arg c "node tools/task-flow-script.mjs $a" --arg o "$(eng $a)" '. + [{command:$c,output:$o}]' <<<"$calls")"; done
    jq -cn --arg a "Cause: the probe broke
PLAN-REVIEW $(hash_of "$F/plan.md") ok" --argjson c "$calls" '{agentType:"qa-engineer",finished:true,calls:$c,answer:$a}'
}
# Вызов отдачи: $1 — путь, $2 — вид, $3 — признаки исхода.
hand() { local o="${3:-}"; [ -n "$o" ] || o='{}'; jq -cn --arg f "$1" --arg d "${2-render}" --argjson o "$o" '{name:"SendUserFile",input:({files:[$f],status:"normal",caption:"план"} + (if $d == "" then {} else {display:$d} end)),blocked:false,failed:false} + $o'; }
# Ответ окна: $1 — ветка, $2 — вызовы сессии, $3 — окно (plan — точной формы), $4 — инструмент отдачи.
ask() {
    (cd "$R" && git checkout -q "$1")
    local win records roles
    if [ "${3:-plan}" = plan ]; then win="$(eng plan-window)"; else win="$3"; fi
    if [ "$1" = "$BR" ]; then records="$(rec)" roles="'qa-engineer'"; else records='' roles=''; fi
    (cd "$R" && node --input-type=module -e "
const { planAsk } = await import('$CHECKS/plan-commands.mjs');
const git = (await import('$ASSETS/task-flow/source/git.mjs')).open(), { planTextAt } = await import('$ASSETS/task-flow/source/plan-text.mjs');
const ctx = { input: { tool_name: 'AskUserQuestion', tool_input: $win }, git, root: '$R', marksDir: '$TMP/marks', tasksDir: 'docs/tasks', holds: () => ${HOLDS:-false}, ready: (b) => ({ planSha256: planTextAt(git, 'docs/tasks/' + b)?.hash }), records: () => [$records], roles: () => [$roles],
    handed: { tool: '${4-SendUserFile}', dir: '.claude/handoff', calls: () => [${2:-}] } };
console.log(planAsk(ctx).text || 'PASS');" 2>&1)
}
has() { case "$1" in *"$2"*) echo названо ;; *) echo "${1:-молчит}" ;; esac; }
HP="$(hash_of "$F/plan.md")"
FILE="$R/.claude/handoff/plan-${HP:0:12}.md"

# --- SC-AK-2273 — окно о плане задачи ждёт удачной отдачи файла действующего текста --------------------
report "SC-AK-2273 — отдачи нет — окно отказано и называет вызов" "$(has "$(ask "$BR")" "call SendUserFile with files [\"$FILE\"] and display \"render\"")" названо
report "SC-AK-2273 — отказ кладёт файл действующего текста" "$(cmp -s "$FILE" <(eng plan-read "$F/plan.md" | sed '1d;$d') && echo лежит || echo "$(wc -c <"$FILE" 2>/dev/null) знаков")" лежит
report "SC-AK-2273 — файл отдан в боковую панель — окно стоит" "$(ask "$BR" "$(hand "$FILE")")" PASS
report "SC-AK-2273 — путь от корня дерева — окно стоит" "$(ask "$BR" "$(hand ".claude/handoff/plan-${HP:0:12}.md")")" PASS
report "SC-AK-2273 — несколько файлов, среди них файл отдачи — окно стоит" "$(ask "$BR" "$(hand "$FILE" render | jq -c '.input.files = ["a.md", .input.files[0]]')")" PASS
report "SC-AK-2273 — отдан plan.md, а не файл отпечатка — отказ" "$(has "$(ask "$BR" "$(hand "$R/$F/plan.md")")" 'not handed')" названо
report "SC-AK-2273 — вид attach — отказ" "$(has "$(ask "$BR" "$(hand "$FILE" attach)")" 'not handed')" названо
report "SC-AK-2273 — без поля display — отказ" "$(has "$(ask "$BR" "$(hand "$FILE" '')")" 'not handed')" названо
report "SC-AK-2273 — вызов отказан хуком — отказ" "$(has "$(ask "$BR" "$(hand "$FILE" render '{"blocked":true}')")" 'not handed')" названо
report "SC-AK-2273 — вызов упал — отказ" "$(has "$(ask "$BR" "$(hand "$FILE" render '{"failed":true}')")" 'not handed')" названо
report "SC-AK-2273 — вызов без результата, в одном ответе с окном — отказ" "$(has "$(ask "$BR" "$(hand "$FILE" | jq -c 'del(.failed)')")" 'not handed')" названо

# --- SC-AK-2274 — правка plan.md требует новой отдачи; строка пересмотра — нет ----------------------------
OLD="$FILE"
(cd "$R" && printf '\n## Decisions along the way\n\n- **Файл добавлен:** `x.md` — тест пересмотра.\n' >"$F/progress.md")
report "SC-AK-2274 — строка пересмотра не меняет отпечаток — прежняя отдача засчитана" "$(ask "$BR" "$(hand "$OLD")")" PASS
rm -f "$R/$F/progress.md"
(cd "$R" && printf '\n<!-- правка плана -->\n' >>"$F/plan.md" && git add -A && "${G[@]}" commit -qm 'plan edit')
H2="$(hash_of "$F/plan.md")"
NEW="$R/.claude/handoff/plan-${H2:0:12}.md"
report "SC-AK-2274 — коммит правки plan.md — прежняя отдача не засчитана" "$(has "$(ask "$BR" "$(hand "$OLD")")" "plan-${H2:0:12}.md")" названо
report "SC-AK-2274 — отдан файл нового отпечатка — окно стоит" "$(ask "$BR" "$(hand "$NEW")")" PASS
printf 'другой текст\n' >"$NEW"
report "SC-AK-2274 — файл отдачи переписан после отдачи — отказ" "$(has "$(ask "$BR" "$(hand "$NEW")")" 'not handed')" названо
PLAIN='{"questions":[{"question":"Начинаем?","header":"Ход","multiSelect":false,"options":[{"label":"Да","description":"Да"},{"label":"Нет","description":"Нет"}]}]}'
report "SC-AK-2274 — окно не о плане — не судится" "$(ask "$BR" '' "$PLAIN")" PASS
report "SC-AK-2274 — отметка держит план — окно о нём отказано" "$(has "$(HOLDS=true ask "$BR")" 'already holds this plan text')" названо

# --- SC-AK-2275 — окно о плане эпика ждёт отдачи его файла -------------------------------------------
HE="$(cd "$R" && git checkout -q RT-2-epic && node "$ENGINE" plan-read "$EP" | head -1 | cut -d' ' -f2)"
report "SC-AK-2275 — отдачи нет — окно эпика отказано" "$(has "$(ask RT-2-epic)" "plan-${HE:0:12}.md")" названо
report "SC-AK-2275 — файл плана эпика отдан — окно стоит" "$(ask RT-2-epic "$(hand "$R/.claude/handoff/plan-${HE:0:12}.md")")" PASS

# --- SC-AK-2276 — профиль дерева: пустая строка снимает проверку, без строки — умолчание -------------
report "SC-AK-2276 — пустой инструмент отдачи — проверка снята" "$(ask "$BR" '' plan '')" PASS
# Хук передаёт движку значение профиля: поддельный движок пишет его в файл.
printf 'import { writeFileSync } from "node:fs"; writeFileSync(process.env.SEEN, `[${process.env.RT_PLAN_FILE_TOOL}]`); console.log(JSON.stringify({ refuse: false }));\n' >"$TMP/seen.mjs"
seen() { printf '%s' "$(jq -cn '{tool_name:"AskUserQuestion",tool_input:{questions:[]}}')" | (cd "$R" && SEEN="$TMP/seen" RT_FLOW_ENGINE="$TMP/seen.mjs" CLAUDE_PROJECT_DIR="$R" bash "$HOOKS/plan-ask-guard.sh" >/dev/null 2>&1); cat "$TMP/seen" 2>/dev/null; }
report "SC-AK-2276 — профиля дерева нет — хук передаёт умолчание" "$(seen)" '[SendUserFile]'
mkdir -p "$R/.claude/rt-kit" && printf 'RT_PLAN_FILE_TOOL=\n' >"$R/.claude/rt-kit/project.sh"
report "SC-AK-2276 — профиль дерева с пустой строкой — хук передаёт пустое" "$(seen)" '[]'

suite_result "план файлом до окна"
