#!/usr/bin/env bash
# Стенд сценариев сдачи на Azure DevOps: подставной `az`, дерево Azure и чтения помощника очереди.
#
# Подключается набором `azure-delivery.test.sh` после `lib.sh` и после `WORK`: без стенда набор
# вырос за предел длины кода. Своих случаев у стенда нет: его читают группы набора.

TREE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
DIST_CONFIG="$TREE_ROOT/dist/agent-kit/lib/config.js"
SOURCE="$ASSETS/task-flow/source"

# Отказ раскладки на текст `.claude/rt-kit.json`: текст отказа, или `ok`, когда раскладка начинается.
cfg() {
    node --input-type=module -e "
        import { flowFault, parseConfig } from '$DIST_CONFIG';
        let out;
        try { out = flowFault(parseConfig(process.argv[1])) ?? 'ok'; } catch (error) { out = 'отказ: ' + error.message; }
        console.log(out);
    " "$1"
}
# Есть ли в ответе все слова через `|`: `yes` или `no`.
names() { local text="$1" w; shift; for w in "$@"; do printf '%s' "$text" | grep -qF -- "$w" || { echo no; return; }; done; echo yes; }

# Подставной `az`: ответы по образцам аргументов из файла `$WORK/az.rules`, строка «образец<TAB>ответ»;
# ответ `FAIL` или `FAIL:<текст>` — отказ клиента с этим текстом, `\n` в тексте — перенос строки.
# Вызов пишется в `$WORK/az.calls`. Без совпадения — отказ клиента с кодом 2.
fake_az() {
    mkdir -p "$WORK/sbin"
    : > "$WORK/az.rules"
    : > "$WORK/az.calls"
    cat > "$WORK/sbin/az" <<SH
#!/usr/bin/env bash
printf '%s\n' "\$*" >> "$WORK/az.calls"
while IFS=\$'\t' read -r pattern answer; do
    [ -n "\$pattern" ] || continue
    case "\$*" in *\$pattern*)
        case "\$answer" in FAIL*) m="\${answer#FAIL}"; m="\${m#:}"; printf '%b\n' "\${m:-az: failed}" >&2; exit 1 ;; esac
        printf '%s\n' "\$answer"; exit 0 ;;
    esac
done < "$WORK/az.rules"
echo "az: no stand-in answer for: \$*" >&2
exit 2
SH
    chmod +x "$WORK/sbin/az"
}
az_rule() { printf '%s\t%s\n' "$1" "$2" >> "$WORK/az.rules"; }

# Дерево Azure с `origin` проекта Shop и формой ветки `<type>/<KEY>-<n>`. Довод: блок `flow` сверх основы.
az_tree() {
    local dir="$WORK/tree"
    rm -rf "$dir" && mkdir -p "$dir/.claude"
    git -C "$dir" init -q 2>/dev/null
    git -C "$dir" remote add origin https://dev.azure.com/acme/Shop/_git/shop
    printf '{"variants":{"host":"azure"},"flow":{"epics":false,"key":"RT","branch":"type/key-number"%s}}\n' "${1:+,$1}" > "$dir/.claude/rt-kit.json"
    printf '%s' "$dir"
}
# Ответ помощника очереди Azure в дереве `$TREE` с подставным `az`: строка вывода и код.
board() { (cd "$TREE" && PATH="$WORK/sbin:$PATH" node "$CHECKS/board.azure.mjs" "$@" 2>&1; echo "code $?"); }
# Поле ответа помощника по выражению jq; первая строка ответа — JSON.
field() { board "${@:2}" | head -1 | jq -c "$1" 2>/dev/null; }
updates() { grep -c 'work-item update' "$WORK/az.calls"; }
# Процесс типа Task: состояния по порядку процесса, строка «имя:категория» через пробел.
process() {
    local json
    json="$(printf '%s\n' "$@" | jq -Rnc '[inputs | split(":") | {name: .[0], category: .[1]}] | {value: .}')"
    az_rule 'type=Task' "$json"
}
item() {
    local who=''
    [ -n "${4:-}" ] && who=",\"System.AssignedTo\":{\"uniqueName\":\"$4\"}"
    az_rule "work-item show --id $1" "{\"id\":$1,\"fields\":{\"System.State\":\"$2\",\"System.WorkItemType\":\"Task\",\"System.Title\":\"${3:-Карточка без номера}\"$who}}"
}

# Решение хука сдачи дерева `$1` на вызов инструмента `$2` с входом `$3` и то, называет ли причина
# конфликт: `deny+conflict`; пустой ответ хука — пропуск, `PASS`.
hook_decision() {
    local out
    out="$(jq -n --arg t "$2" --argjson i "$3" --arg d "$1" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:$t,tool_input:$i,cwd:$d}' \
        | (cd "$1" && CLAUDE_PROJECT_DIR="$1" PATH="$WORK/sbin:$PATH" bash .claude/hooks/git-guard-delivery.sh) 2>/dev/null)"
    [ -n "$out" ] || { echo PASS; return; }
    printf '%s' "$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "PASS"')"
    printf '%s' "$out" | grep -qi 'conflict' && printf '+conflict'
    echo
}
