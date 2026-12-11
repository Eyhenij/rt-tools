#!/usr/bin/env bash
# rt-suite-part-of: decide-binary.test.sh
# Сценарии подкоманд движка `stop` и `guard` в бинарнике `rt-kit` и хуков, которые их спрашивают: гарда
# совести и гарда хода работы. Ответы сверяются с движком на node того же пакета; подставные программы
# считают запуски node, `jq` и `sed`. Решатель и разложенное дерево — набор `decide-binary`.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "stop и guard в бинарнике"

TMP="$(mktemp -d)" || exit 1
TMP="$(cd "${TMP:?}" && pwd -P)" || exit 1
trap 'chmod -R u+w "${TMP:?}" 2>/dev/null; rm -rf "${TMP:?}"' EXIT

# Хуки, проверки и описание хода работы пакета; рабочее дерево с одним коммитом.
mkdir -p "$TMP/new" "$TMP/work"
cp -R "$ASSETS/hooks" "$ASSETS/checks" "$ASSETS/task-flow" "$TMP/new/"
rm -f "$TMP/new/hooks/observe.sh"
NEW="$TMP/new/hooks"
git init -q "$TMP/work"
git -C "$TMP/work" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m base

# Подставные программы: пишут своё имя в $STARTS и запускают настоящую.
STAND="$TMP/stand" STARTS="$TMP/starts"
mkdir -p "$STAND"
for p in node jq sed git; do
    printf '#!/bin/bash\nprintf "%%s\\n" %s >>"%s"\nexec "%s" "$@"\n' "$p" "$STARTS" "$(command -v "$p")" >"$STAND/$p"
    chmod +x "$STAND/$p"
done

# --- `stop` в бинарнике ----------------------------------------------------------------------------
# Описание хода работы лежит рядом с движком копии NEW; записи разговора — строки JSON без jq.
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

# SC-AK-2502 под `stop` — проба отвечает, а сам `stop` даёт строку использования: метка снята, судит node.
printf '#!/bin/sh\n[ "$1 $2" = "stop --probe" ] && { echo "rt-kit stop"; exit 0; }\necho "usage: rt-kit" >&2\nexit 2\n' >"$TMP/usage-stop"
chmod +x "$TMP/usage-stop"
mkdir -p "$TMP/m3"
: >"$STARTS"
stale_out="$(cd "$TMP/work" && printf '%s' "$HELD" | TMPDIR="$TMP/m3/" RT_KIT_BIN="$TMP/usage-stop" CLAUDE_PROJECT_DIR="$TMP/work" PATH="$STAND:$PATH" bash "$NEW/conscience-guard.sh" 2>/dev/null)"
report "SC-AK-2502 a binary that answers stop by its usage line hands the stop to node" \
    "$(printf '%s' "$stale_out" | grep -c '"decision":"block"')|$(($(grep -c '^node$' "$STARTS") > 0))|$(ls "$TMP/m3" | grep -c probe-stop)" "1|1|0"

# SC-AK-2504 под `stop` — проба отвечает, а вызов не запускается (заменён сборкой, 127): судит node.
printf '#!/bin/sh\n[ "$2" = --probe ] && { echo "rt-kit $1"; exit 0; }\nexit 127\n' >"$TMP/gone-bin"
chmod +x "$TMP/gone-bin"
mkdir -p "$TMP/m6"
: >"$STARTS"
gone_out="$(cd "$TMP/work" && printf '%s' "$HELD" | TMPDIR="$TMP/m6/" RT_KIT_BIN="$TMP/gone-bin" CLAUDE_PROJECT_DIR="$TMP/work" PATH="$STAND:$PATH" bash "$NEW/conscience-guard.sh" 2>/dev/null)"
report "SC-AK-2504 a binary that does not start on stop hands it to node" \
    "$(printf '%s' "$gone_out" | grep -c '"decision":"block"')|$(($(grep -c '^node$' "$STARTS") > 0))|$(ls "$TMP/m6" | grep -c probe-stop)" "1|1|0"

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

# SC-AK-2504 под `guard` — бинарник, что не запустился на вызов, отдаёт отметку движку на node.
: >"$STARTS"
gone_guard="$(cd "$G" && mark_done | TMPDIR="$TMP/m6/" RT_KIT_BIN="$TMP/gone-bin" CLAUDE_PROJECT_DIR="$G" PATH="$STAND:$PATH" bash "$NEW/flow-step-guard.sh" 2>/dev/null)"
report "SC-AK-2504 a binary that does not start on guard hands it to node" \
    "$(printf '%s' "$gone_guard" | grep -cF "$reason")|$(($(grep -c '^node$' "$STARTS") > 0))|$(ls "$TMP/m6" | grep -c probe-guard)" "1|1|0"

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

suite_result "decide-binary-flow"
[ "$FAILED" -eq 0 ]
