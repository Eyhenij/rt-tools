#!/usr/bin/env bash
# Сценарий SC-AK-2538: копию плана для владельца, файл plan-<12 знаков отпечатка>.md, кладёт само окно
# плана на первом отказе. Запись её рукой — shell, Write или Edit — отказана, и отказ велит открыть окно;
# передача ветки и файл с другим именем судятся как прежде. Каждый случай идёт через хук дважды: с
# бинарником кита и на node, без бинарника.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "копия плана для владельца"

GUARD=flow-step-guard.sh
TMPS=()
cleanup() { rm -rf "${TMPS[@]}"; }
trap cleanup EXIT

. "$(dirname "${BASH_SOURCE[0]}")/flow-step-guard-lib.sh"

B=RT-7-probe
R="$(task_repo "$B")"
COPY="$R/.claude/handoff/plan-abcdc0997a08.md"
WINDOW='plan window'

# $1 — подпись исполнения, дальше — окружение вызова хука.
cases() {
    local how="$1"
    d "SC-AK-2538 — ${how}: копия плана через перенаправление git show отказана" \
        "$(shell_input "git show HEAD:docs/tasks/$B/plan.md > .claude/handoff/plan-abcdc0997a08.md" "$R")" deny
    expect_reason "SC-AK-2538 — ${how}: отказ велит открыть окно плана" "$GUARD" \
        "$(shell_input "cp /tmp/a.md .claude/handoff/plan-abcdc0997a08.md" "$R")" "$WINDOW"
    expect_reason "SC-AK-2538 — ${how}: Write копии плана отказан с окном" "$GUARD" "$(edit_input Write "$COPY" '' x "$R")" "$WINDOW"
    expect_reason "SC-AK-2538 — ${how}: Edit копии плана в другом каталоге отказан с окном" "$GUARD" \
        "$(edit_input Edit "$R/tmp/plan-0123456789ab.md" a b "$R")" "$WINDOW"
    expect_reason "SC-AK-2538 — ${how}: путь внутри каталога с именем копии отказан" "$GUARD" \
        "$(edit_input Write "$R/x/plan-abcdc0997a08.md/y" '' x "$R")" "$WINDOW"
    d "SC-AK-2538 — ${how}: имя с хвостом после .md пишется" "$(edit_input Write "$R/x/plan-abcdc0997a08.md5" '' x "$R")" PASS
    expect_reason "SC-AK-2538 — ${how}: shell-запись копии вне каталога передачи отказана" "$GUARD" \
        "$(shell_input "printf x > docs/plan-abcdc0997a08.md" "$R")" "$WINDOW"
    d "SC-AK-2538 — ${how}: передача ветки пишется" "$(edit_input Write "$R/.claude/handoff/$B.md" '' x "$R")" PASS
    d "SC-AK-2538 — ${how}: файл plan-x.md пишется" "$(shell_input "echo x > .claude/handoff/plan-x.md" "$R")" PASS
    d "SC-AK-2538 — ${how}: чтение копии проходит" "$(shell_input "cat .claude/handoff/plan-abcdc0997a08.md" "$R")" PASS
}

cases 'бинарник'
RT_KIT_BIN=/nonexistent/rt-kit cases 'node'

suite_result "копия плана для владельца"
