#!/usr/bin/env bash
# Сценарии SC-AK-2742…SC-AK-2745: днём после одобрения плана текст отказа проверки не зовёт владельца и
# называет решатель. До плана, ночью и при сломанном движке текст прежний. Признак «план одобрен днём»
# один — `after-plan-call.sh`; его отвечает движок командой `ask-call`, здесь — заглушка движка. Сам движок
# на настоящей ветке проверяет набор `after-plan-ask-guard.test.sh`.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "текст отказа после плана"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
unset RT_FLOW_ENGINE RT_HANDOFF_DIR RT_FLOW_TRANSCRIPT RT_AFTER_PLAN_LIMIT
TABLE="$ASSETS/checks/decision-table.json"

# Заглушки движка: план одобрен днём, план не одобрен (до плана и ночью движок отвечает одно и то же) и
# сломанный движок. Каждая отмечает запуск в $TMP/runs. Стенд — ветка RT-1-x с меткой одобрения, как её
# пишет plan-red: без метки движок не спрашивается.
for e in 'approved:process.stdout.write(JSON.stringify({refuse:true}))' 'before:process.stdout.write(JSON.stringify({refuse:false})); process.exit(1)' 'broken:process.exit(3)'; do
    printf 'import { appendFileSync } from "fs"; appendFileSync(%s, "r\\n"); %s' "'$TMP/runs'" "${e#*:}" >"$TMP/${e%%:*}.mjs"
done
git -C "$TMP" init -q -b RT-1-x
mark() { mkdir -p "$TMP/.git/rt-kit/approval" && printf '{"answer":"Одобряю план RT-1"}' >"$TMP/.git/rt-kit/approval/RT-1-x.json"; }
mark

# Фразы зова владельца — список статьи спеки решателя.
PHRASES=(
    "bring the owner the price of a bypass and wait for their word"
    "show the analysis to the owner and correct the check"
    "ask the owner, do not bypass it yourself"
    "tell the owner instead of launching a second one"
    "name the repeat to the owner in words"
    "then say so to the owner:"
    "where the work stands on the owner's word, wait for the word"
    "the way out is to name the change to the owner:"
)
calls_owner() {
    local p
    for p in "${PHRASES[@]}"; do case "$1" in *"$p"*) return 0 ;; esac; done
    return 1
}

# Отказ строки таблицы с общим хвостом, через `rt_decide`: путь бинарника, если `RT_KIT_BIN` его называет,
# иначе путь node. Печатает причину отказа.
ROW="$(node -e '
const fs = require("fs");
const t = JSON.parse(fs.readFileSync(process.argv[1], "utf8").replace(/^#[^\n]*\n/, ""));
const r = t.rows.find((r) => r.decision === "deny" && r.tail && r.hook === "browser-guard-device-id.sh" && r.action === "select_other");
console.log(JSON.stringify({ hook: r.hook, action: r.action, facts: r.when ?? {} }));' "$TABLE")"
refusal() {
    local engine="$1" bin="$2"
    (
        export CLAUDE_PROJECT_DIR="$TMP" RT_FLOW_ENGINE="$TMP/$engine.mjs" RT_KIT_BIN="$bin"
        # shellcheck disable=SC1091
        . "$HOOKS/decide.sh"
        rt_decide "$(printf '%s' "$ROW" | jq -r .hook)" "$(printf '%s' "$ROW" | jq -r .action)" \
            "$(printf '%s' "$ROW" | jq -c .facts)" '{}' PreToolUse "$(jq -cn --arg d "$TMP" '{session_id:"s",cwd:$d}')"
    ) 2>/dev/null | jq -r '.hookSpecificOutput.permissionDecisionReason // empty'
}
verdict() {
    if calls_owner "$1"; then echo 'зовёт владельца'
    elif printf '%s' "$1" | grep -qF 'close the choice by the fork decider'; then echo 'решатель'
    else echo 'нет ни того ни другого'; fi
}

for path in node binary; do
    [ "$path" = binary ] && bin="$RT_KIT_BIN" || bin="$TMP/no-binary"
    [ "$path" = binary ] && [ ! -x "$bin" ] && { report "SC-AK-2742 — путь бинарника: бинарник собран" нет да; continue; }
    report "SC-AK-2742 — $path: днём после плана отказ называет решатель" "$(verdict "$(refusal approved "$bin")")" решатель
    report "SC-AK-2743 — $path: до плана и ночью текст прежний" "$(verdict "$(refusal before "$bin")")" 'зовёт владельца'
    report "SC-AK-2743 — $path: сломанный движок оставляет текст" "$(verdict "$(refusal broken "$bin")")" 'зовёт владельца'
done
said="$(refusal approved "$TMP/no-binary")"
report "SC-AK-2742 — ход решателя не отмечает шаг рукой" "$(printf '%s' "$said" | grep -cF 'it marks no step by hand')" 1
report "SC-AK-2742 — шаг откладывает только вариант решателя за двумя красными коммитами" "$(printf '%s' "$said" | grep -cF 'a step is put off only by the option «отложить шаг N.M» after the engine measured its check red at two commits')" 1
report "SC-AK-2742 — прежней фразы «не откладывает шаг» нет" "$(printf '%s' "$said" | grep -cF 'neither postpones nor marks a step of the plan')" 0
report "SC-AK-2742 — обход проверки не вариант решателя" "$(printf '%s' "$said" | grep -cF 'a bypass of the check is never one of them')" 1
report "SC-AK-2742 — форма вызова решателя полная" "$(printf '%s' "$said" | grep -cF "with a ground also --by owner|law|mission|direction <quotation> --pick <a>,")" 1
# До метки одобрения и при данной ночи движок не запускается: отказ не платит за node.
: >"$TMP/runs"
rm -rf "$TMP/.git/rt-kit"
report "SC-AK-2743 — до метки одобрения движок не спрашивается" "$(verdict "$(refusal approved "$TMP/no-binary")")|$(wc -l <"$TMP/runs" | tr -d ' ')" 'зовёт владельца|0'
mark
night="$(RT_DECIDE_NIGHT='{"list":"L.md"}' refusal approved "$TMP/no-binary")"
report "SC-AK-2743 — при данной ночи движок не спрашивается" "$(printf '%s' "$night" | grep -c 'L.md')|$(verdict "$night")|$(wc -l <"$TMP/runs" | tr -d ' ')" '1|нет ни того ни другого|0'
report "SC-AK-2743 — днём после метки движок спрошен раз" "$(refusal approved "$TMP/no-binary" >/dev/null; wc -l <"$TMP/runs" | tr -d ' ')" 1

# SC-AK-2744: каждая строка таблицы с решением `deny` — её текст, подставленный проверкой текст и общий
# хвост — после плана не несёт ни одной фразы зова. Окна `ask` и пропуски `allow` не трогаются.
# shellcheck disable=SC1091
. "$HOOKS/deny-tail.sh"
node -e '
const fs = require("fs");
const t = JSON.parse(fs.readFileSync(process.argv[1], "utf8").replace(/^#[^\n]*\n/, ""));
for (const r of t.rows.filter((r) => r.decision === "deny")) {
    const text = (r.text ?? "").replace(/\{said\}/g, "found a write. Two moves from here: fix what is named and repeat the call, or bring the owner the price of a bypass and wait for their word.");
    console.log(Buffer.from(JSON.stringify({ hook: r.hook, text, tail: Boolean(r.tail) })).toString("base64"));
}' "$TABLE" >"$TMP/rows"
# Независимый поиск зова — не список подстановки: глагол, обращённый к владельцу, его одобрение, его
# слово или меню как условие хода. Известные проверки вне поиска, каждая со своей причиной:
#   night-permission-guard.sh, night-ask-guard.sh — работают только ночью, а ночью подстановки нет;
#   owner-stop-call-guard.sh — останову владельца нужно его новое слово: это факт, а не вопрос;
#   end-conversation-guard.sh — сессию закрывает владелец: отказ велит продолжать работу, а не спрашивать;
#   after-plan-ask-guard.sh — сам отказ вопроса после плана; его меню застрявшего шага — задача RT-4188.
KNOWN=(night-permission-guard.sh night-ask-guard.sh owner-stop-call-guard.sh end-conversation-guard.sh after-plan-ask-guard.sh)
CALLS="\b(ask|tell|bring|show|give|say so to|name)\b[^.;:]{0,40}\bthe owner\b|question to the owner|approval of the owner|owner.s (word|menu|approval)|wait for (the|their) word"
rows=0 dirty=0 before=0 calls=0
while IFS= read -r line; do
    rows=$((rows + 1))
    row="$(printf '%s' "$line" | base64 -d 2>/dev/null || printf '%s' "$line" | base64 -D)"
    text="$(printf '%s' "$row" | jq -r .text)"
    [ "$(printf '%s' "$row" | jq -r .tail)" = true ] && text="$text $(rt_deny_tail '')"
    calls_owner "$text" && before=$((before + 1))
    after="$(rt_after_plan_text "$text")"
    calls_owner "$after" && dirty=$((dirty + 1))
    hook="$(printf '%s' "$row" | jq -r .hook)"
    case " ${KNOWN[*]} " in *" $hook "*) continue ;; esac
    printf '%s' "$after" | grep -qiE "$CALLS" && { calls=$((calls + 1)); printf '%s: %s\n' "$hook" "$(printf '%s' "$after" | grep -oiE "$CALLS" | head -1)" >&2; }
done <"$TMP/rows"
# Пара к проверке отсутствия: без подстановки те же строки зовут владельца.
[ "$before" -ge 686 ] && before=686+
report "SC-AK-2744 — без подстановки строки зовут владельца" "$before" 686+
report "SC-AK-2744 — пройдены все строки с отказом" "$rows" "$(node -e 'const t = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8").replace(/^#[^\n]*\n/, "")); console.log(t.rows.filter((r) => r.decision === "deny").length)' "$TABLE")"
report "SC-AK-2744 — после плана ни одна строка не зовёт владельца" "$dirty" 0
report "SC-AK-2744 — независимый поиск зова вне известных проверок пуст" "$calls" 0
# Пара к поиску: на тексте без подстановки он находит зов, а каждая известная проверка есть в таблице.
report "SC-AK-2744 — поиск находит зов без подстановки" "$(rt_deny_tail '' | grep -ciE "$CALLS")" 1
for hook in "${KNOWN[@]}"; do
    report "SC-AK-2744 — известная проверка $hook стоит в таблице" "$(grep -c "\"hook\": *\"$hook\"" "$TABLE" | awk '{print ($1 > 0)}')" 1
done
report "SC-AK-2744 — основание --by owner не тронуто" "$(rt_after_plan_text "a ground — the owner's word, a law or the mission — goes with --by")" "a ground — the owner's word, a law or the mission — goes with --by"

# SC-AK-2745: признак один — его берут проверка вопросов и текст отказа, и движок спрашивает только он.
report "SC-AK-2745 — проверка вопросов берёт общий признак" "$(grep -c '^\. "$here/after-plan-call.sh"' "$HOOKS/after-plan-ask-guard.sh")" 1
report "SC-AK-2745 — текст отказа берёт общий признак" "$(grep -c '\. "$here/after-plan-call.sh"' "$HOOKS/decide.sh")" 1
report "SC-AK-2745 — движок о плане спрашивает один файл" "$(grep -l '"$engine" ask-call' "$HOOKS"/*.sh | xargs -n1 basename | tr '\n' ' ')" 'after-plan-call.sh '

suite_result after-plan-refusal
