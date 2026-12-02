#!/usr/bin/env bash
# Сценарии профиля дерева: блок `flow` в `.claude/rt-kit.json` и `variants.host`.
#
# Дерево называет базу, форму ветки задачи, работу без эпиков и хост полями конфига, а движок, одобрение
# плана, хуки и проверки читают их сами — без переопределений. Набор делится на группы: первый аргумент
# называет одну, без аргумента идут все. Группа, в которой не прошёл ни один случай, считается красной
# по строке итога: «0 ok».
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

GROUP="${1:-all}"
want() { [ "$GROUP" = all ] || [ "$GROUP" = "$1" ]; }

echo "профиль дерева${1:+: $1}"

WORK="$(mktemp -d)"
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT

# Значение выражения над модулем профиля: `profile_eval '<js>'`, где `p` — сам модуль.
profile_eval() {
    node --input-type=module -e "import * as p from '$CHECKS/flow-profile.mjs'; console.log(JSON.stringify(await (async () => $1)()));"
}

if want profile; then
    # SC-AK-2071 — без блока профиль по умолчанию
    report 'SC-AK-2071 — без блока: main, key-number-slug, history, эпики, github' \
        "$(profile_eval 'p.profileOf({}, {})')" \
        '{"base":"main","branch":"key-number-slug","taskFolder":"history","epics":true,"host":"github"}'

    # SC-AK-2072 — база из поля, SC-AK-2073 — переменная среды сильнее поля
    report 'SC-AK-2072 — база из flow.base' "$(profile_eval 'p.profileOf({ flow: { base: "develop" } }, {}).base')" '"develop"'
    report 'SC-AK-2073 — RT_MAIN_BRANCH сильнее flow.base' \
        "$(profile_eval 'p.profileOf({ flow: { base: "develop" } }, { RT_MAIN_BRANCH: "main-2" }).base')" '"main-2"'

    # SC-AK-2074 — номер и ключ задачи по форме ветки
    report 'SC-AK-2074 — RT-7-fix-menu по умолчанию даёт RT-7' "$(profile_eval 'p.taskKeyOfBranch("RT-7-fix-menu")')" '"RT-7"'
    report 'SC-AK-2074 — fix/RT-7 по умолчанию не задача' "$(profile_eval 'p.taskKeyOfBranch("fix/RT-7")')" 'null'
    report 'SC-AK-2074 — fix/RT-7 в форме type/key-number даёт 7' "$(profile_eval 'p.taskOfBranch("fix/RT-7", "type/key-number")')" '7'
    report 'SC-AK-2074 — hotfix/RT-12 в форме type/key-number' "$(profile_eval 'p.taskKeyOfBranch("hotfix/RT-12", "type/key-number")')" '"RT-12"'
    report 'SC-AK-2074 — тип вне списка не задача' "$(profile_eval 'p.taskKeyOfBranch("feature/RT-7", "type/key-number")')" 'null'
    report 'SC-AK-2074 — RT-7-x в форме type/key-number не задача' "$(profile_eval 'p.taskKeyOfBranch("RT-7-x", "type/key-number")')" 'null'
    report 'SC-AK-2074 — release/1.2 не задача' "$(profile_eval 'p.taskKeyOfBranch("release/1.2", "type/key-number")')" 'null'
    report 'SC-AK-2074 — папка задачи fix/RT-7 вложенная' \
        "$(profile_eval 'p.taskFolderOf("docs/tasks", "fix/RT-7", "type/key-number")')" '"docs/tasks/fix/RT-7"'

    # SC-AK-2080 — без эпиков, SC-AK-2076 — хост из variants.host
    report 'SC-AK-2080 — epics: false' "$(profile_eval 'p.profileOf({ flow: { epics: false } }, {}).epics')" 'false'
    report 'SC-AK-2076 — variants.host: azure' "$(profile_eval 'p.profileOf({ variants: { host: "azure" } }, {}).host')" '"azure"'

    # Профиль читается с диска дерева
    mkdir -p "$WORK/disk/.claude"
    printf '%s\n' '{"flow":{"base":"develop","branch":"type/key-number","epics":false},"variants":{"host":"azure"}}' > "$WORK/disk/.claude/rt-kit.json"
    report 'SC-AK-2079 — readProfile читает блок с диска' \
        "$(profile_eval "p.readProfile('$WORK/disk', {})")" \
        '{"base":"develop","branch":"type/key-number","taskFolder":"history","epics":false,"host":"azure"}'
    report 'SC-AK-2071 — readProfile без файла даёт умолчания' "$(profile_eval "p.readProfile('$WORK/none', {}).branch")" '"key-number-slug"'
fi

suite_result "профиль дерева${1:+: $1}"
