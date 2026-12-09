#!/usr/bin/env bash
# Сценарий SC-AK-2545: карта правил приводит вызов клиента к самому вызову один раз на входе. Клиент через
# переменную с GH в имени, после `command` и после префикса, присвоенного `$(…)`, требует правило хостинга;
# упоминание переменной и присваивание без вызова не требуют ничего; `command` и префикс перед git и prisma
# судятся как сам вызов.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "карта правил: вызов клиента"

# shellcheck source=/dev/null
. "$ASSETS/defaults/gate-map.sh"
# The rules of the delivery branch: it prints them first, the rules of the text of the command follow.
rules() { skill_for_default bash "$1" '' | grep -E '^git-workflow' | paste -sd' ' -; }

HOSTING='git-workflow-hosting git-workflow'
report "SC-AK-2545 — \$GH pr create" "$(rules '$GH pr create --title t')" "$HOSTING"
report "SC-AK-2545 — \"\$GH\" pr edit" "$(rules '"$GH" pr edit 1 --body-file b')" "$HOSTING"
report "SC-AK-2545 — \${GH:-gh} pr merge" "$(rules '${GH:-gh} pr merge 1 --merge')" "$HOSTING"
report "SC-AK-2545 — префикс GH_TOKEN=\$(cat …) gh pr create" "$(rules 'GH_TOKEN=$(cat ~/t) gh pr create --title t')" "$HOSTING"
report "SC-AK-2545 — префикс в кавычках и путь клиента" "$(rules 'GH_TOKEN="$(cat ~/t)" /opt/homebrew/bin/gh pr create')" "$HOSTING"
report "SC-AK-2545 — command gh pr create" "$(rules 'command gh pr create')" "$HOSTING"
report "SC-AK-2545 — echo \$GH: правила нет" "$(rules 'echo $GH')" ''
report "SC-AK-2545 — GH=1 make: правила нет" "$(rules 'GH=1 make')" ''
report "SC-AK-2545 — command git push: правило отправки" "$(rules 'command git push')" 'git-workflow git-workflow-push'
report "SC-AK-2545 — X=\$(y) git push: правило отправки" "$(rules 'X=$(y) git push')" 'git-workflow git-workflow-push'
report "SC-AK-2545 — command prisma migrate: правило веток" "$(rules 'command prisma migrate dev')" 'git-workflow'
report "SC-AK-2545 — X=\$(y) az repos: правило хостинга" "$(rules 'X=$(y) az repos pr create')" "$HOSTING"
report "SC-AK-2545 — \$GH_BIN pr create" "$(rules '$GH_BIN pr create')" "$HOSTING"
report "SC-AK-2545 — \$LIGHT pr create: правила нет" "$(rules '$LIGHT pr create')" ''
report "SC-AK-2545 — \$HIGH pr merge 1: правила нет" "$(rules '$HIGH pr merge 1')" ''
report "SC-AK-2545 — \$GH_TOKEN pr create: правила нет" "$(rules '$GH_TOKEN pr create')" ''
report "SC-AK-2545 — вложенный \$(…) в префиксе перед git push" "$(rules 'X=$(a $(b)) git push')" 'git-workflow git-workflow-push'
report "SC-AK-2545 — вызов внутри URL=\$(gh pr create …)" "$(rules 'URL=$(gh pr create --title t --body-file b)')" "$HOSTING"
report "SC-AK-2545 — вызов внутри PR=\$(/opt/homebrew/bin/gh pr create …)" "$(rules 'PR=$(/opt/homebrew/bin/gh pr create -t x)')" "$HOSTING"
report "SC-AK-2545 — вызов внутри OUT=\"\$(git push …)\"" "$(rules 'OUT="$(git push 2>&1)"')" 'git-workflow git-workflow-push'
report "SC-AK-2545 — вызов внутри X=\$(git commit …)" "$(rules 'X=$(git commit -m m)')" 'git-workflow git-workflow-push'
report "SC-AK-2545 — вызов в обратных кавычках x=\`gh pr create\`" "$(rules 'x=`gh pr create`')" "$HOSTING"
report "SC-AK-2545 — вызов без аргументов внутри X=\$(gh pr create)" "$(rules 'X=$(gh pr create)')" "$HOSTING"
report "SC-AK-2545 — подстановка без вызова: правила нет" "$(rules 'V=$(git rev-parse HEAD)')" ''
report "SC-AK-2545 — gh pr create как раньше" "$(rules 'gh pr create --title t')" "$HOSTING"

suite_result "карта правил: вызов клиента"
