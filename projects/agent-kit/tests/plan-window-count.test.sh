#!/usr/bin/env bash
# Сценарии SC-AK-2426…SC-AK-2432: команда счёта окон одобрения плана по записям сессий дерева.
#
# Дом записей — временная папка (`RT_FLOW_RECORDS_HOME`), дерево — свой репозиторий с планом эпика.
# Записи пишет генератор ниже: вызов окна точной формы, ответ владельца, отказы проверок конца хода.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "счёт окон одобрения плана"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_FLOW_PLANS_DIR FORCE_COLOR
export NO_COLOR=1 RT_FLOW_RECORDS_HOME="$TMP/home"
R="$TMP/tree"
mkdir -p "$R/docs/plans" "$RT_FLOW_RECORDS_HOME"
git -C "$R" init -q -b main
printf '# Эпик\n\n**Эпик:** RT-10 · **Ветка эпика:** `RT-10-epic`\n' >"$R/docs/plans/epic.md"
OWN="$(node --input-type=module -e "const { encodeCopy } = await import('$ASSETS/task-flow/source/records.mjs'); console.log(encodeCopy('$R'));")"

# Запись сессии в каталог $1 дома записей; строки — события «window KEY TEXT DAY», «refused KEY DAY»,
# «stop CHECK DAY», «other DAY».
record() {
    local dir="$RT_FLOW_RECORDS_HOME/$1" name="$2"
    shift 2
    mkdir -p "$dir"
    printf '%s\n' "$@" | node --input-type=module -e '
import { readFileSync } from "node:fs";
let n = 0;
const out = [];
const at = (day) => `${day}T10:${String(n).padStart(2, "0")}:00.000Z`;
for (const line of readFileSync(0, "utf8").split("\n").filter(Boolean)) {
    const [kind, a, b, c] = line.split(" ");
    n += 1;
    if (kind === "window" || kind === "rejected" || kind === "refused") {
        const day = kind === "refused" ? b : c;
        const id = `t${n}`;
        const q = `Одобряете план ${a}?`;
        const input = { questions: [{ question: q, header: "План", multiSelect: false, options: [{ label: `Одобряю план ${a}`, description: `Одобряю план ${a}`, preview: `# План ${a}\n\n${b}` }, { label: `Не одобряю план ${a}`, description: `Не одобряю план ${a}` }] }] };
        out.push({ type: "assistant", uuid: `a${n}`, timestamp: at(day), message: { content: [{ type: "tool_use", id, name: "AskUserQuestion", input }] } });
        const answer = kind === "window" ? `Одобряю план ${a}` : `Не одобряю план ${a}`;
        if (kind !== "refused") out.push({ type: "user", uuid: `u${n}`, timestamp: at(day), toolUseResult: { questions: input.questions, answers: { [q]: answer } }, message: { content: [{ type: "tool_result", tool_use_id: id }] } });
        else out.push({ type: "user", uuid: `u${n}`, timestamp: at(day), message: { content: [{ type: "tool_result", tool_use_id: id, is_error: true, content: "PreToolUse:AskUserQuestion hook error: BLOCKED by ask-judge: no" }] } });
    } else if (kind === "stop") {
        out.push({ type: "user", uuid: `s${n}`, timestamp: at(b), message: { content: `Stop hook feedback:\nBLOCKED by ${a}: why ${n}` } });
    }
}
console.log(out.map((one) => JSON.stringify(one)).join("\n"));
' >"$dir/$name.jsonl"
}

count() { (cd "$R" && node "$CHECKS/plan-window-count.mjs" --json "$@" 2>&1); }
field() { count "${@:2}" | jq -c "$1"; }

# --- SC-AK-2426 — окна считаются по ключу задачи, повтор того же текста — второе окно ---------
record "$OWN" s1 'window RT-7 a 2026-12-02' 'window RT-8 a 2026-12-02' 'window RT-8 a 2026-12-03'
report "SC-AK-2426 — по ключу: RT-7 одно окно, RT-8 два" "$(field '[.tasks[] | "\(.key)=\(.windows)"] | join(" ")')" '"RT-7=1 RT-8=2"'
report "SC-AK-2426 — задача с двумя окнами названа" "$(field '.over | index("RT-8") != null')" 'true'

# --- SC-AK-2427 — окна плана эпика идут отдельной строкой ------------------------------------
record "$OWN" s2 'window RT-10 e 2026-12-02'
report "SC-AK-2427 — ключ эпика не среди задач" "$(field '[.tasks[].key] | index("RT-10")')" 'null'
report "SC-AK-2427 — ключ эпика в строке эпиков" "$(field '[.epics[] | "\(.key)=\(.windows)"]')" '["RT-10=1"]'

# --- SC-AK-2428 — окно о новом тексте плана считается отдельно --------------------------------
record "$OWN" s3 'rejected RT-9 a 2026-12-02' 'window RT-9 b 2026-12-03' 'window RT-14 a 2026-12-02' 'window RT-14 b 2026-12-03'
report "SC-AK-2428 — новый текст после отказа: окно одно, о новом тексте одно" "$(field '[.tasks[] | select(.key == "RT-9") | "\(.windows)/\(.newText)"]')" '["1/1"]'

# --- SC-AK-2436 — окно о новом тексте после одобренного окна считается против задачи --------------
report "SC-AK-2436 — новый текст после одобрения — второе окно" "$(field '[.tasks[] | select(.key == "RT-14") | "\(.windows)/\(.newText)"]')" '["2/0"]'
report "SC-AK-2436 — задача названа среди задач больше чем с одним окном" "$(field '.over | index("RT-14") != null')" 'true'

# --- SC-AK-2429 — отказанный вызов окна окном не считается ------------------------------------
record "$OWN" s4 'refused RT-11 2026-12-02' 'refused RT-11 2026-12-02' 'window RT-11 a 2026-12-02'
report "SC-AK-2429 — два отказанных вызова и ответ — одно окно" "$(field '[.tasks[] | select(.key == "RT-11") | .windows]')" '[1]'

# --- SC-AK-2430 — самая длинная серия отказов plan-drift-stop ---------------------------------
record "$OWN" s5 'stop plan-drift-stop 2026-12-02' 'stop plan-drift-stop 2026-12-02' 'stop turn-exit-guard 2026-12-02' \
    'stop plan-drift-stop 2026-12-02' 'stop plan-drift-stop 2026-12-02' 'stop plan-drift-stop 2026-12-02' 'stop plan-drift-stop 2026-12-02'
report "SC-AK-2430 — отказ другой проверки рвёт серию, длиннейшая — 4" "$(field '.series.length')" '4'

# --- SC-AK-2431 — считаются только записи периода ---------------------------------------------
report "SC-AK-2431 — день вне периода не считается" "$(field '[.tasks[] | select(.key == "RT-8") | .windows]' --since 2026-12-03 --until 2026-12-03)" '[1]'
report "SC-AK-2431 — до начала периода ничего" "$(field '[.tasks[].key]' --since 2026-12-04)" '[]'
report "SC-AK-2431 — серия вне периода не считается" "$(field '.series.length' --until 2026-12-01)" '0'

# --- SC-AK-2432 — записи удалённой копии считаются, соседний клон — нет ------------------------
record "$OWN--claude-worktrees-gone" s6 'window RT-12 a 2026-12-02'
record "$OWN-2" s7 'window RT-13 a 2026-12-02'
report "SC-AK-2432 — удалённая копия дерева считается" "$(field '[.tasks[].key] | index("RT-12") != null')" 'true'
report "SC-AK-2432 — клон с тем же началом имени не считается" "$(field '[.tasks[].key] | index("RT-13")')" 'null'
report "SC-AK-2432 — записей дерева шесть" "$(field '.records')" '6'

suite_result "счёт окон одобрения плана"
