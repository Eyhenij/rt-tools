#!/usr/bin/env bash
# Сценарии вызова PR на Azure DevOps: один разбор вызова для `gh`, `glab`, `az` и инструмента MCP,
# классы действия по его записи и проверки сдачи на нём.
#
# Набор делится на группы: первый аргумент называет одну, без аргумента идут все. Группа, в которой
# не прошёл ни один случай, красная по строке итога: «0 ok».
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

GROUP="${1:-all}"
want() { [ "$GROUP" = all ] || [ "$GROUP" = "$1" ]; }

echo "вызов PR на Azure DevOps${1:+: $1}"

unset FORCE_COLOR
export NO_COLOR=1
WORK="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$WORK"' EXIT

READER="$ASSETS/task-flow/measure/pr-call.mjs"
ENTRY="$CHECKS/pr-call.mjs"

# Части записи разбора через `|`: инструмент, его аргументы JSON и выражение над записью `r`.
rd() {
    node --input-type=module -e "
        import { readPrCall } from '$READER';
        const r = readPrCall(process.argv[1], JSON.parse(process.argv[2]));
        console.log(r === null ? 'null' : [$3].map((v) => Array.isArray(v) ? v.join(',') : String(v)).join('|'));
    " "$1" "$2"
}
# То же для строки оболочки.
sh_rd() { rd Bash "$(node -e 'console.log(JSON.stringify({ command: process.argv[1] }))' "$1")" "$2"; }
MCP=mcp__ado__repo_pull_request_write
WIT=mcp__ado__wit_work_item_write

if want reader; then
    PARTS='r.actions, r.head, r.base, r.title, r.body, r.reviewers, r.workItems, r.draft'
    report 'SC-AK-2151 — открытие az разобрано на части' \
        "$(sh_rd "az repos pr create --source-branch fix/RT-7 --target-branch develop --title '[Fix] x' --description 'line one' 'line two' --reviewers owner --work-items 7 --draft" "$PARTS")" \
        "open|fix/RT-7|develop|[Fix] x|line one
line two|owner|7|true"
    printf 'тело из файла\n' > "$WORK/body.md"
    report 'SC-AK-2151 — тело из @<файла> читает вход для хуков' \
        "$(cd "$WORK" && node "$ENTRY" --command "az repos pr create -t develop --description @body.md --work-items 7" | node -e 'let s="";process.stdin.on("data",(d)=>s+=d).on("end",()=>{const r=JSON.parse(s);console.log(r.bodyFile+"|"+r.body.trim())})')" \
        'body.md|тело из файла'
    report 'SC-AK-2151 — @<файл> в переменных оболочки помощника хука' \
        "$(cd "$WORK" && bash -c ". '$ASSETS/hooks/pr-call.sh'; rt_pr_call 'az repos pr create -t develop -d @body.md --work-items 7' && printf '%s|%s|%s' \"\$pr_client\" \"\$pr_body\" \"\$pr_work_items\"")" \
        'az|тело из файла
|7'

    report 'SC-AK-2152 — -d на az это описание, не черновик' \
        "$(sh_rd "az repos pr create -t develop -d 'text' --work-items 7" 'r.body, r.draft')" 'text|false'
    report 'SC-AK-2152 — --draft false не открывает черновик' \
        "$(sh_rd "az repos pr create -t develop -d 'text' --work-items 7 --draft false" 'r.body, r.draft')" 'text|false'

    # Все вызовы одной строки: обёртка, подстановка и `bash -c` — тот же вызов.
    sh_all() { node --input-type=module -e "import { prCallsOf } from '$READER'; console.log(prCallsOf(process.argv[1]).map((r) => r.client + ':' + r.actions.join('+')).join(',') || 'none')" "$1"; }
    report 'SC-AK-2231 — обёртки gh остаются вызовом' \
        "$(sh_all 'timeout 60 gh pr create -B main -t x')/$(sh_all 'env GH_TOKEN=x gh pr create -t x')/$(sh_all 'url=$(gh pr create -t x)')/$(sh_all '(gh pr create -t x)')/$(sh_all 'x=`gh pr merge 7`')" \
        'gh:open/gh:open/gh:open/gh:open/gh:merge'
    report 'SC-AK-2231 — обёртки az остаются вызовом' \
        "$(sh_all 'timeout 60 az repos pr update --id 12 --status completed')/$(sh_all "bash -c 'az repos pr update --id 12 --status completed'")" \
        'az:merge/az:merge'
    report 'SC-AK-2231 — eval, xargs и вызов после then остаются вызовом' \
        "$(sh_all 'eval "az repos pr update --id 12 --status completed"')/$(sh_all 'xargs az repos pr update --status completed --id <<< 12')/$(sh_all 'if true; then az repos pr update --id 12 --status completed; fi')" \
        'az:merge/az:merge/az:merge'
    report 'SC-AK-2231 — скобка подоболочки не прилипает к базе' "$(sh_rd '(gh pr create -B develop)' 'r.base')" 'develop'
    report 'SC-AK-2231 — echo, сообщение коммита и here-document не вызов' \
        "$(sh_all 'echo gh pr merge 5')/$(sh_all "git commit -m 'gh pr merge 5'")/$(sh_all "$(printf 'cat <<EOF\ngh pr merge 5\nEOF')")" \
        'none/none/none'
    report 'SC-AK-2232 — глобальные флаги az не прячут глагол' \
        "$(sh_rd 'az --only-show-errors repos pr update --id 12 --status completed' 'r.actions, r.number')/$(sh_rd 'az --output none repos pr update --id 12 --bypass-policy true' 'r.bypass, r.number')" \
        'merge|12/true|12'
    report 'SC-AK-2233 — --fields System.State это движение карточки' \
        "$(sh_rd "az boards work-item update --id 98 --fields 'System.State=In Progress' X=y" 'r.actions, r.number, r.state')" 'move|98|In Progress'
    report 'SC-AK-2233 — короткий -f читается как --fields' \
        "$(sh_rd 'az boards work-item update --id 98 -f System.State=Done' 'r.actions, r.state')" 'move|Done'
    report 'SC-AK-2234 — открытие MCP с автозавершением это и слияние' \
        "$(rd $MCP '{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop","autoComplete":true}' 'r.actions')" 'open,merge'

    report 'SC-AK-2677 — create это открытие' "$(rd $MCP '{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop"}' 'r.actions')" 'open'
    report 'SC-AK-2677 — update только с заголовком это иная правка' "$(rd $MCP '{"action":"update","pullRequestId":12,"title":"[Fix] y"}' 'r.actions')" 'edit'
    report 'SC-AK-2677 — update_reviewers с add назначает рецензента' "$(rd $MCP '{"action":"update_reviewers","pullRequestId":12,"reviewerAction":"add","reviewerIds":["owner-id"]}' 'r.actions')" 'reviewer'
    report 'SC-AK-2677 — vote без действия сдачи' "$(rd $MCP '{"action":"vote","pullRequestId":12,"vote":10}' 'r.actions.length')" '0'

    report 'SC-AK-2678 — sourceRefName даёт голову' "$(rd $MCP '{"action":"create","sourceRefName":"refs/heads/fix/RT-7"}' 'r.head')" 'fix/RT-7'
    report 'SC-AK-2679 — targetRefName даёт базу при create' "$(rd $MCP '{"action":"create","targetRefName":"refs/heads/develop"}' 'r.base')" 'develop'
    report 'SC-AK-2679 — targetRefName даёт базу при update' "$(rd $MCP '{"action":"update","pullRequestId":12,"targetRefName":"refs/heads/develop"}' 'r.base')" 'develop'
    report 'SC-AK-2680 — workItems «7»' "$(rd $MCP '{"action":"create","workItems":"7"}' 'r.workItems')" '7'
    report 'SC-AK-2680 — workItems «7 8»' "$(rd $MCP '{"action":"create","workItems":"7 8"}' 'r.workItems')" '7,8'
    report 'SC-AK-2680 — пустые workItems названы и пусты' "$(rd $MCP '{"action":"create","workItems":""}' 'r.workItems !== null, r.workItems.length')" 'true|0'
    report 'SC-AK-2681 — title и description' \
        "$(rd $MCP '{"action":"create","title":"[Fix] x","description":"one\ntwo"}' 'r.title, r.body')" '[Fix] x|one
two'
    report 'SC-AK-2682 — create с isDraft true это черновик' "$(rd $MCP '{"action":"create","isDraft":true}' 'r.draft')" 'true'
    report 'SC-AK-2682 — create без isDraft не черновик' "$(rd $MCP '{"action":"create"}' 'r.draft')" 'false'
    report 'SC-AK-2682 — update с isDraft false снимает черновик' "$(rd $MCP '{"action":"update","pullRequestId":12,"isDraft":false}' 'r.actions')" 'ready'
    report 'SC-AK-2682 — update без isDraft это иная правка' "$(rd $MCP '{"action":"update","pullRequestId":12}' 'r.actions')" 'edit'
    report 'SC-AK-2682 — update с isDraft true возвращает черновик' "$(rd $MCP '{"action":"update","pullRequestId":12,"isDraft":true}' 'r.actions')" 'unready'
    ALL='r.actions, r.base, r.head, r.title, r.body, r.workItems, r.draft, r.bypass, r.reviewers'
    report 'SC-AK-2683 — аргументы вне сдачи при create не меняют частей' \
        "$(rd $MCP '{"action":"create","sourceRefName":"fix/RT-7","repositoryId":"r","project":"p","labels":["a"]}' "$ALL")" \
        "$(rd $MCP '{"action":"create","sourceRefName":"fix/RT-7"}' "$ALL")"
    report 'SC-AK-2683 — аргументы вне сдачи при update не меняют частей' \
        "$(rd $MCP '{"action":"update","pullRequestId":12,"mergeStrategy":"squash","deleteSourceBranch":true,"transitionWorkItems":true,"bypassReason":"x"}' "$ALL")" \
        "$(rd $MCP '{"action":"update","pullRequestId":12}' "$ALL")"
    report 'SC-AK-2687 — status Abandoned не слияние и не снятие черновика' \
        "$(rd $MCP '{"action":"update","pullRequestId":12,"status":"Abandoned"}' 'r.actions')" 'edit'
    report 'SC-AK-2687 — --status abandoned на az тоже иная правка' \
        "$(sh_rd 'az repos pr update --id 12 --status abandoned' 'r.actions')" 'edit'
    report 'SC-AK-2190 — pullRequestId даёт номер PR' \
        "$(rd $MCP '{"action":"update","pullRequestId":12}' 'r.number')|$(rd $MCP '{"action":"update_reviewers","pullRequestId":12,"reviewerAction":"add"}' 'r.number')|$(rd $MCP '{"action":"vote","pullRequestId":12}' 'r.number')" \
        '12|12|12'
    report 'SC-AK-2214 — имя ветки без приставки' \
        "$(rd $MCP '{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop"}' 'r.head, r.base')" 'fix/RT-7|develop'

    GHP='r.base, r.head, r.title, r.body, r.reviewers, r.draft'
    report 'SC-AK-2217 — короткие флаги gh' \
        "$(sh_rd 'gh pr create -B develop -H fix/RT-7 -t x -b y -r owner -d' "$GHP")" 'develop|fix/RT-7|x|y|owner|true'
    report 'SC-AK-2217 — длинные флаги gh' \
        "$(sh_rd 'gh pr create --base develop --head fix/RT-7 --title x --body y --reviewer owner --draft' "$GHP")" 'develop|fix/RT-7|x|y|owner|true'
    report 'SC-AK-2217 — --body-file и --draft=true' \
        "$(cd "$WORK" && node "$ENTRY" --command 'gh pr create --base develop --body-file body.md --draft=true' | node -e 'let s="";process.stdin.on("data",(d)=>s+=d).on("end",()=>{const r=JSON.parse(s);console.log([r.base,r.body.trim(),r.draft].join("|"))})')" \
        'develop|тело из файла|true'
    report 'SC-AK-2217 — -F <файл>' \
        "$(cd "$WORK" && node "$ENTRY" --command 'gh pr create -B develop -F body.md' | node -e 'let s="";process.stdin.on("data",(d)=>s+=d).on("end",()=>{const r=JSON.parse(s);console.log([r.base,r.body.trim(),r.draft].join("|"))})')" \
        'develop|тело из файла|false'
    report 'SC-AK-2217 — тело из here-документа при --body-file -' \
        "$(node "$ENTRY" --command "$(printf "gh pr create -B develop --body-file - <<'EOF'\nтекст\ngh pr merge 3\nEOF")" | node -e 'let s="";process.stdin.on("data",(d)=>s+=d).on("end",()=>{const r=JSON.parse(s);console.log(r.actions+"|"+r.body.replace(/\n/g," "))})')" \
        'open|текст gh pr merge 3'
    report 'SC-AK-2217 — вызов в цепочке и с переменной окружения' \
        "$(sh_rd "cd x && GH_TOKEN=\$(cat t) gh pr merge 12 --merge" 'r.client, r.actions, r.number')" 'gh|merge|12'
    report 'SC-AK-2217 — слово gh pr merge в кавычках тела не вызов' \
        "$(node -e "import('$READER').then(({ prCallsOf }) => console.log(prCallsOf(process.argv[1]).map((r) => r.actions.join('+')).join(',')))" "gh pr create -t x -b 'then gh pr merge 3; ok'")" 'open'
    report 'SC-AK-2217 — gh pr ready и --undo' \
        "$(sh_rd 'gh pr ready 12' 'r.actions')|$(sh_rd 'gh pr ready 12 --undo' 'r.actions')" 'ready|unready'
    report 'SC-AK-2217 — не вызов PR' "$(sh_rd 'git push origin HEAD' 'r')" 'null'
fi

if want classes; then
    # Классы действия вызова через `|`: инструмент и его аргументы JSON; доводом три — путь к разбору действий.
    cls() {
        node --input-type=module -e "
            import { actionsOf } from '${3:-$CHECKS/action-of.mjs}';
            console.log(actionsOf({ tool_name: process.argv[1], tool_input: JSON.parse(process.argv[2]) }).filter((a) => a !== 'work_call').join('|'));
        " "$1" "$2"
    }
    sh_cls() { cls Bash "$(node -e 'console.log(JSON.stringify({ command: process.argv[1] }))' "$1")" "$2"; }

    report 'SC-AK-2676 — смена состояния карточки на az это движение карточки' \
        "$(sh_cls 'az boards work-item update --id 7 --state Active')" 'task_move'
    report 'SC-AK-2676 — правка карточки без состояния не движение' \
        "$(sh_cls "az boards work-item update --id 7 --title 'x'")" ''
    report 'SC-AK-2688 — update_reviewers с add даёт set_reviewer' \
        "$(cls $MCP '{"action":"update_reviewers","pullRequestId":12,"reviewerAction":"add","reviewerIds":["owner-id"]}')" 'set_reviewer'
    report 'SC-AK-2688 — az repos pr reviewer add даёт set_reviewer с рецензентом' \
        "$(sh_cls 'az repos pr reviewer add --id 12 --reviewers owner')|$(sh_rd 'az repos pr reviewer add --id 12 --reviewers owner' 'r.reviewers')" 'set_reviewer|owner'
    report 'SC-AK-2688 — рецензент MCP в записи разбора' \
        "$(rd $MCP '{"action":"update_reviewers","pullRequestId":12,"reviewerAction":"add","reviewerIds":["owner-id"]}' 'r.reviewers')" 'owner-id'
    report 'SC-AK-2220 — MCP смена System.State это движение карточки' \
        "$(cls $WIT '{"action":"update","id":7,"updates":[{"op":"add","path":"/fields/System.State","value":"Active"}]}')" 'task_move'
    report 'SC-AK-2220 — MCP правка только System.Title без класса' \
        "$(cls $WIT '{"action":"update","id":7,"updates":[{"op":"add","path":"/fields/System.Title","value":"x"}]}')" ''

    report 'классы открытия, снятия черновика и слияния на az' \
        "$(sh_cls 'az repos pr create -t develop --work-items 7')/$(sh_cls 'az repos pr update --id 12 --draft false')/$(sh_cls 'az repos pr update --id 12 --status completed')/$(sh_cls 'az repos pr update --id 12 --title x')" \
        'pr_create/pr_ready/pr_merge/'
    report 'слияние и снятие черновика одним вызовом дают оба класса' \
        "$(cls $MCP '{"action":"update","pullRequestId":12,"autoComplete":true,"isDraft":false}')" 'pr_merge|pr_ready'
    report 'классы gh не изменились' \
        "$(sh_cls 'gh pr create -B develop -t x')/$(sh_cls 'gh pr ready 12')/$(sh_cls 'gh pr merge 12 --merge')/$(sh_cls 'gh pr edit 12 --add-reviewer owner')/$(sh_cls 'npm run task:move -- 7 review')" \
        'pr_create/pr_ready/pr_merge/set_reviewer/task_move'

    # Разбор действий и вход для хуков находят разбор вызова в обеих раскладках: в пакете проверка лежит
    # в `checks/`, движок рядом, а в дереве обе под `tools/`.
    LAID="$WORK/tree/tools"
    mkdir -p "$LAID/task-flow/measure"
    cp -R "$CHECKS"/. "$LAID/"
    # The reader comes with its neighbour that splits the shell line, as the layout lays the directory.
    cp "$READER" "$(dirname "$READER")/shell-line.mjs" "$LAID/task-flow/measure/"
    report 'разбор действий находит разбор вызова в разложенном дереве' \
        "$(sh_cls 'az repos pr update --id 12 --status completed' "$LAID/action-of.mjs")" 'pr_merge'
    report 'вход для хуков находит разбор вызова в разложенном дереве' \
        "$(node "$LAID/pr-call.mjs" --command 'az repos pr update --id 12 --draft false' | node -e 'let s="";process.stdin.on("data",(d)=>s+=d).on("end",()=>console.log(JSON.parse(s).actions.join(",")))')" 'ready'
fi

if want github; then
    # Прежние наборы хуков сдачи гоняет проверка шага 2.1; здесь — что помощники больше не разбирают
    # флаги вызова PR сами и читают его через `rt_pr_call`.
    HELPERS='git-guard-delivery.sh git-guard-delivery-open.sh git-guard-delivery-body.sh git-guard-delivery-draft.sh git-guard-delivery-conflict.sh git-guard-delivery-epic.sh git-guard-delivery-folder.sh git-guard-delivery-identity.sh git-guard-delivery-merge.sh git-guard-delivery-pipeline.sh exam-guard.sh'
    own=0
    for f in $HELPERS; do
        # Свой разбор: флаг базы, тела, заголовка, рецензента или черновика в выражении, или поиск
        # самого вызова открытия и снятия черновика по словам.
        n="$(grep -cE "\(\?:--(base|body|body-file|title)\||--reviewer\[|\((--draft|--reviewer)\|-[dr]\)|(gh|glab)\[\[:space:\]\]\+(pr|mr)\[\[:space:\]\]\+(create|ready|update)" "$HOOKS/$f")"
        [ "$n" -eq 0 ] || { own=$((own + n)); echo "  свой разбор в $f: $n" >&2; }
    done
    report 'SC-AK-2153 — помощники хука сдачи не разбирают флаги вызова PR сами' "$own" 0
    used=0
    for f in $HELPERS; do grep -q 'rt_pr_call' "$HOOKS/$f" && used=$((used + 1)); done
    report 'SC-AK-2153 — каждый помощник читает вызов через rt_pr_call' "$used" "$(printf '%s\n' $HELPERS | grep -c .)"
    report 'SC-AK-2153 — хук сдачи не длиннее 400 строк' "$([ "$(wc -l < "$HOOKS/git-guard-delivery.sh")" -le 400 ] && echo yes)" yes

    # Упоминание вызова в теле или в кавычках — не вызов: ни слияние, ни открытие.
    report 'SC-AK-2153 — вызов внутри тела не читается вызовом' \
        "$(bash -c ". '$HOOKS/pr-call.sh'; rt_pr_call \"git commit -m 'gh pr create -t x'\" && echo call || echo none")" none
    report 'SC-AK-2153 — команда без клиента хостинга не запускает разбор' \
        "$(bash -c "node() { echo started; }; . '$HOOKS/pr-call.sh'; rt_pr_call 'git status'; echo \"\${pr_client:-none}\"")" none
fi

# Дерево Azure на ветке задачи: `variants.host: azure`, состояние PR и задачи подставлены профилем.
# Доводы: тело `rt_pull_state`, имя ветки, хостинг.
az_tree() {
    local dir
    dir="$(fixture_repo "${2:-RT-98-ready}")"
    mkdir -p "$dir/.claude/rt-kit"
    printf '{"variants":{"host":"%s"}}\n' "${3:-azure}" > "$dir/.claude/rt-kit.json"
    cat > "$dir/.claude/rt-kit/project.sh" <<EOF
rt_pull_state() { $1 }
rt_task_state() { printf '%s' '{"exists":true,"open":true,"onBoard":true,"assigned":true,"numbered":true}'; }
EOF
    printf '%s' "$dir"
}
# Ответ хука сдачи через `|`: решение и причина. Доводы: дерево, инструмент, аргументы JSON.
guard() {
    local out
    out="$(jq -n --arg t "$2" --argjson i "$3" --arg d "$1" '{session_id:"tests",tool_name:$t,tool_input:$i,cwd:$d}' \
        | CLAUDE_PROJECT_DIR="$1" "$HOOKS/git-guard-delivery.sh" 2>/dev/null)"
    printf '%s|%s' "$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "PASS"' 2>/dev/null)" \
        "$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecisionReason // ""' 2>/dev/null)"
}
sh_guard() { guard "$1" Bash "$(jq -cn --arg c "$2" '{command:$c}')"; }
# Решение и признак слов отказа: `deny:yes`, когда причина содержит образец.
said() { local v="${1%%|*}" r="${1#*|}"; printf '%s:%s' "${v:-PASS}" "$(printf '%s' "$r" | grep -qiE "$2" && echo yes || echo no)"; }

if want guards; then
    no_night
    RED="$(az_tree "printf '%s' '{\"exists\":true,\"number\":12,\"run\":\"failure\",\"draft\":false,\"reviewed\":true}';")"
    red() { said "$(sh_guard "$RED" "az repos pr update --id 12 $1")" 'is red'; }
    report 'SC-AK-2655 — --status completed по красному запуску отказан' "$(red '--status completed')" 'deny:yes'
    report 'SC-AK-2195 — --status Completed, --status=completed и голый --auto-complete отказаны' \
        "$(red '--status Completed')|$(red '--status=completed')|$(red '--auto-complete')" 'deny:yes|deny:yes|deny:yes'
    report 'SC-AK-2675 — --auto-complete true по красному запуску отказан' "$(red '--auto-complete true')" 'deny:yes'
    report 'SC-AK-2675 — автозавершение при открытии это слияние' \
        "$(said "$(sh_guard "$RED" 'az repos pr create -t main --title x --work-items 98 --auto-complete true')" 'is red')" 'deny:yes'
    report 'SC-AK-2675 — MCP autoComplete это слияние' \
        "$(said "$(guard "$RED" $MCP '{"action":"update","pullRequestId":12,"autoComplete":true}')" 'is red')" 'deny:yes'
    report 'SC-AK-2654 — инструмент MCP судится как az' \
        "$(said "$(guard "$RED" $MCP '{"action":"update","pullRequestId":12,"autoComplete":true}')" 'is red')|$(said "$(sh_guard "$RED" 'az repos pr update --id 12 --auto-complete true')" 'is red')" 'deny:yes|deny:yes'
    report 'SC-AK-2656 — смена заголовка и брошенный PR не слияние' \
        "$(said "$(sh_guard "$RED" "az repos pr update --id 12 --title '[Fix] y'")" .)|$(said "$(sh_guard "$RED" 'az repos pr update --id 12 --status abandoned')" .)" 'PASS:no|PASS:no'
    report 'SC-AK-2687 — MCP status Abandoned не судится ни слиянием, ни снятием черновика' \
        "$(said "$(guard "$RED" $MCP '{"action":"update","pullRequestId":12,"status":"Abandoned"}')" .)" 'PASS:no'
    report 'SC-AK-2198 — возврат в черновик не судится ничем' \
        "$(said "$(guard "$RED" $MCP '{"action":"update","pullRequestId":12,"isDraft":true}')" .)" 'PASS:no'
    rm -rf "$RED"

    MAIL="$(az_tree "printf '%s' '{\"exists\":true,\"number\":12,\"run\":\"success\",\"draft\":false,\"reviewed\":true}';")"
    printf 'RT_COMMIT_EMAIL=bot@example.com\n' >> "$MAIL/.claude/rt-kit/project.sh"
    report 'SC-AK-2674 — на Azure автор слияния не спрашивается' \
        "$(said "$(sh_guard "$MAIL" 'az repos pr update --id 12 --status completed')" 'author')" 'PASS:no'
    GH_MAIL="$(az_tree "printf '%s' '{\"exists\":true,\"number\":12,\"run\":\"success\"}';" RT-98-ready github)"
    printf 'RT_COMMIT_EMAIL=bot@example.com\n' >> "$GH_MAIL/.claude/rt-kit/project.sh"
    report 'SC-AK-2674 — на GitHub автор слияния спрашивается как прежде' \
        "$(said "$(sh_guard "$GH_MAIL" 'gh pr merge 12 --merge')" 'author')" 'deny:yes'
    report 'SC-AK-2196 — --bypass-policy отказан как обход' \
        "$(said "$(sh_guard "$MAIL" 'az repos pr update --id 12 --status completed --bypass-policy true')" 'bypass')" 'deny:yes'
    report 'SC-AK-2689 — bypassPolicy с автозавершением отказан' \
        "$(said "$(guard "$MAIL" $MCP '{"action":"update","pullRequestId":12,"autoComplete":true,"bypassPolicy":true}')" 'bypass')" 'deny:yes'
    report 'SC-AK-2689 — bypassPolicy без автозавершения отказан' \
        "$(said "$(guard "$MAIL" $MCP '{"action":"update","pullRequestId":12,"bypassPolicy":true}')" 'bypass')" 'deny:yes'
    rm -rf "$MAIL" "$GH_MAIL"

    BOTH="$(az_tree "printf '%s' '{\"exists\":true,\"number\":12,\"draft\":true,\"reviewed\":false,\"conflicting\":true,\"run\":\"failure\"}';")"
    r="$(sh_guard "$BOTH" 'az repos pr update --id 12 --draft false')"
    report 'SC-AK-2656 — снятие черновика на az отказано по конфликту и не по слиянию' \
        "$(said "$r" 'conflicts')|$(said "$r" 'is red')" 'deny:yes|deny:no'
    report 'SC-AK-2191 — на Azure снятие черновика не спрашивает рецензента' "$(said "$r" 'no review')" 'deny:no'
    r="$(sh_guard "$BOTH" 'az repos pr update --id 12 --draft false --status completed')"
    report 'SC-AK-2197 — слияние со снятием черновика называет конфликт и красный запуск' \
        "$(said "$r" 'conflicts')|$(said "$r" 'is red')" 'deny:yes|deny:yes'
    rm -rf "$BOTH"

    # Хук сдачи выбирается диспетчером для инструмента MCP под любым ключом сервера.
    line="$(sed -n 's/^# rt-hook:[[:space:]]*PreToolUse[[:space:]]*//p' "$HOOKS/git-guard-delivery.sh")"
    picks=''
    for t in mcp__ado__repo_pull_request_write mcp__azure-devops__repo_pull_request_write mcp__ado__wit_work_item_write mcp__ado__repo_list_pull_requests; do
        [[ "$t" =~ ^(${line})$ ]] && picks="${picks}1" || picks="${picks}0"
    done
    report 'SC-AK-2209 — хук сдачи стоит на инструменте MCP под любым ключом сервера' "$picks" 1110
    report 'SC-AK-2199 — exam-guard стоит на инструменте MCP' \
        "$(grep -c 'mcp__\.\*__repo_pull_request_write' "$HOOKS/exam-guard.sh")" 1

    # Помощники хука читают базу и черновик одинаково у `gh`, у `az` и у инструмента MCP.
    helper() {
        local input="${3:-}"
        bash -c ". '$HOOKS/pr-call.sh'; . '$HOOKS/$1' 2>/dev/null; cmd=\"\$CMD\"; RT_HOOK_INPUT=\"\$IN\"; $2" \
            _ 2>/dev/null </dev/null
    }
    base_of() { CMD="$1" IN="${2:-}" helper git-guard-delivery-folder.sh 'rt_delivery_open_base'; }
    draft_of() { CMD="$1" IN="${2:-}" helper git-guard-delivery-pipeline.sh 'rt_pull_asks_draft "$cmd" && echo draft || echo ready'; }
    IN_MCP="$(jq -cn '{tool_name:"mcp__ado__repo_pull_request_write",tool_input:{action:"create",targetRefName:"refs/heads/develop",isDraft:true}}')"
    report 'SC-AK-2199 — база PR у gh, az и MCP читается одинаково' \
        "$(base_of 'gh pr create -B develop -t x')|$(base_of 'az repos pr create -t develop --work-items 7')|$(base_of '' "$IN_MCP")" 'develop|develop|develop'
    report 'SC-AK-2199 — черновик у gh, az и MCP читается одинаково, -d на az не черновик' \
        "$(draft_of 'gh pr create -d -t x')|$(draft_of 'az repos pr create --draft -t develop')|$(draft_of '' "$IN_MCP")|$(draft_of "az repos pr create -t develop -d 'text'")" 'draft|draft|draft|ready'
fi

if want open; then
    no_night
    # Дерево Azure с формой ветки `type/key-number` и базой `develop` на ветке `fix/RT-7`.
    open_tree() {
        local dir
        dir="$(az_tree "${1:-return 1;}" "${2:-fix/RT-7}")"
        printf '{"variants":{"host":"azure"},"flow":{"branch":"type/key-number","base":"develop","epics":false}}\n' > "$dir/.claude/rt-kit.json"
        printf '%s' "$dir"
    }
    T="$(open_tree)"
    op() { said "$(sh_guard "$T" "az repos pr create --target-branch develop $1")" "$2"; }
    report 'SC-AK-2657 — заголовок без номера с карточкой ветки не отказан' "$(op "--title '[Fix] text' --work-items 7" .)" 'PASS:no'
    report 'SC-AK-2658 — PR без карточки отказан и называет --work-items 7' "$(op "--title '[Fix] text'" 'work-items 7')" 'deny:yes'
    report 'SC-AK-2658 — MCP create без workItems отказан' \
        "$(said "$(guard "$T" $MCP '{"action":"create","sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop","title":"[Fix] text"}')" 'work-items 7')" 'deny:yes'
    report 'SC-AK-2659 — карточка другого номера отказана и названы 7 и 8' "$(op "--title '[Fix] t' --work-items 8" '«8».*— 7')" 'deny:yes'
    report 'SC-AK-2659 — две карточки отказаны и названы обе' "$(op "--title '[Fix] t' --work-items 7 8" '«7 8».*— 7')" 'deny:yes'
    report 'SC-AK-2215 — пустые и нечисловые workItems отказаны с найденным и 7' \
        "$(said "$(guard "$T" $MCP '{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop","title":"[Fix] t","workItems":""}')" '«».*— 7')|$(said "$(guard "$T" $MCP '{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop","title":"[Fix] t","workItems":"seven"}')" '«seven».*— 7')" \
        'deny:yes|deny:yes'
    for t in 'Fix the menu' '[Fix]' '[Fix]  '; do
        report "SC-AK-2221 — заголовок «$t» отказан и называет форму" "$(op "--title '$t' --work-items 7" '\[<Category>\] <text>')" 'deny:yes'
    done
    report 'SC-AK-2221 — заголовок «[Bug fix] the menu» не отказан' "$(op "--title '[Bug fix] the menu' --work-items 7" .)" 'PASS:no'
    report 'SC-AK-2201 — gh pr create в дереве Azure отказан' "$(said "$(sh_guard "$T" 'gh pr create --base develop')" "hosting is Azure DevOps")" 'deny:yes'
    report 'SC-AK-2201 — glab mr create в дереве Azure отказан' "$(said "$(sh_guard "$T" 'glab mr create')" "hosting is Azure DevOps")" 'deny:yes'
    rm -rf "$T"

    T="$(open_tree 'return 1;' fix/AB-1)"
    report 'SC-AK-2216 — номер сравнивается с веткой вызова, а не с выгруженной' \
        "$(said "$(guard "$T" $MCP '{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop","title":"[Fix] t","workItems":"7"}')" 'work item')|$(op "--source-branch fix/RT-7 --title '[Fix] t' --work-items 7" 'work item')|$(op "--title '[Fix] t' --work-items 7" '«7».*— 1')" \
        'PASS:no|PASS:no|deny:yes'
    rm -rf "$T"

    T="$(open_tree "printf '%s' '{\"exists\":true,\"number\":12,\"branch\":\"fix/RT-7\",\"draft\":true,\"reviewed\":false,\"workItems\":[7]}';")"
    report 'SC-AK-2191 — на Azure ни открытие, ни снятие черновика не спрашивают рецензента' \
        "$(said "$(guard "$T" $MCP '{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop","title":"[Fix] t","workItems":"7","isDraft":true}')" review)|$(said "$(guard "$T" $MCP '{"action":"update","pullRequestId":12,"isDraft":false}')" review)|$(op "--title '[Fix] t' --work-items 7" review)" \
        'PASS:no|PASS:no|PASS:no'
    report 'SC-AK-2211 — вторая карточка к PR отказана и названы 7 и 8' \
        "$(said "$(sh_guard "$T" 'az repos pr work-item add --id 12 --work-items 8')" '«8 7».*— 7')" 'deny:yes'
    rm -rf "$T"
    T="$(open_tree "printf '%s' '{\"exists\":true,\"number\":13,\"branch\":\"fix/RT-7\",\"workItems\":[]}';")"
    report 'SC-AK-2211 — карточка ветки к PR без карточек не отказана' \
        "$(said "$(sh_guard "$T" 'az repos pr work-item add --id 13 --work-items 7')" .)" 'PASS:no'

    # Проверка готовности перед отправкой спрашивает хуки вызовом `az`.
    cat > "$WORK/record.sh" <<EOF
#!/usr/bin/env bash
jq -r '.tool_input.command' > "$WORK/asked"
EOF
    chmod +x "$WORK/record.sh"
    asked="$(cd "$T" && CLAUDE_PROJECT_DIR="$T" bash -c ". '$DEFAULTS/branch.sh'; . '$DEFAULTS/project.sh'; . '$HOOKS/git-guard-push-ready.sh'; rt_push_ready_ask '$WORK/record.sh' '$T' develop" >/dev/null 2>&1; cat "$WORK/asked" 2>/dev/null)"
    report 'SC-AK-2200 — хуки спрошены вызовом az с карточкой ветки' "$asked" 'az repos pr create --target-branch develop --work-items 7'
    rm -rf "$T"

    # Экзамен считает открытие через MCP открытием PR.
    EX="$(mktemp -d "$WORK/ex-XXXX")"; mkdir -p "$EX/.claude"; printf '{"variants":{"host":"azure"}}\n' > "$EX/.claude/rt-kit.json"
    tr_of() { local p="$WORK/turn-$RANDOM.jsonl"; printf '%s\n' "$@" > "$p"; printf '%s' "$p"; }
    passed="$(jq -cn '{type:"user",message:{content:[{type:"tool_result",content:"EXAM: passed 5 of 5"}]}}')"
    mcp_open="$(jq -cn '{type:"assistant",message:{content:[{type:"tool_use",name:"mcp__ado__repo_pull_request_write",input:{action:"create",title:"[Fix] t",workItems:"7"}}]}}')"
    exam_ready() {
        jq -n --arg p "$1" '{session_id:"tests",tool_name:"mcp__ado__repo_pull_request_write",tool_input:{action:"update",pullRequestId:12,isDraft:false},transcript_path:$p}' \
            | CLAUDE_PROJECT_DIR="$EX" "$HOOKS/exam-guard.sh" 2>/dev/null | jq -r '.hookSpecificOutput.permissionDecision // "PASS"' | grep . || echo PASS
    }
    report 'SC-AK-2210 — открытие через MCP требует экзамена до снятия черновика' \
        "$(exam_ready "$(tr_of "$passed" "$mcp_open")")|$(exam_ready "$(tr_of "$passed" "$mcp_open" "$passed")")|$(exam_ready "$(tr_of "$passed")")" 'deny|PASS|PASS'
    rm -rf "$EX"

    # Мера «работа сдана»: на Azure без рецензента, на GitHub с ним, как прежде.
    hand() {
        node --input-type=module -e "
            import { handed } from '$ASSETS/task-flow/measure/pr.mjs';
            const pulls = [{ state: 'OPEN', draft: process.argv[2] === 'draft', reviewers: [], headRefOid: 'a' }];
            const host = { kind: () => process.argv[1], remoteBranch: () => true, remoteContains: () => true, pulls: () => pulls, issue: () => ({ open: true, status: 'review' }) };
            const git = { branch: () => 'fix/RT-7', taskOf: () => 7 };
            const folder = { archived: () => ({ sha: 'a' }) };
            console.log(handed({ git, host, folder })());
        " "$1" "${2:-}"
    }
    report 'SC-AK-2225 — на Azure активный не черновик PR без рецензента — работа сдана' "$(hand azure)|$(hand azure draft)" 'true|false'
    report 'SC-AK-2225 — на GitHub без рецензента работа не сдана' "$(hand github)" false
fi

if want folder; then
    no_night
    # Дерево Azure с папкой задачи в рабочей копии и базой `develop` на ветке `fix/RT-7`; папка на диске.
    G=(git -c user.name=probe -c user.email=probe@example.com -c commit.gpgsign=false)
    wc_tree() {
        local dir
        dir="$(az_tree "${1:-return 1;}" fix/RT-7)"
        printf '{"variants":{"host":"azure"},"flow":{"taskFolder":"workcopy","base":"develop","branch":"type/key-number","epics":false}}\n' > "$dir/.claude/rt-kit.json"
        printf '.claude/\n' > "$dir/.gitignore"
        (cd "$dir" && git checkout -q -b develop && "${G[@]}" add -A && "${G[@]}" commit -qm 'chore: старт' \
            && git update-ref refs/remotes/origin/develop HEAD && git checkout -q -B fix/RT-7)
        mkdir -p "$dir/docs/tasks/fix/RT-7"
        printf '# Plan\n' > "$dir/docs/tasks/fix/RT-7/plan.md"
        printf '%s' "$dir"
    }
    PULL="printf '%s' '{\"exists\":true,\"number\":12,\"branch\":\"fix/RT-7\",\"draft\":true,\"reviewed\":true,\"run\":\"success\",\"base\":\"develop\"}';"
    T="$(wc_tree "$PULL")"
    AZ_OPEN="az repos pr create --target-branch develop --title '[Fix] t' --work-items 7"
    MCP_OPEN='{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop","title":"[Fix] t","workItems":"7"}'
    report 'SC-AK-2668 — открытие az отказано за папку на диске' "$(said "$(sh_guard "$T" "$AZ_OPEN")" 'rm -rf docs/tasks/fix/RT-7')" 'deny:yes'
    report 'SC-AK-2668 — открытие MCP отказано за папку на диске' "$(said "$(guard "$T" $MCP "$MCP_OPEN")" 'rm -rf docs/tasks/fix/RT-7')" 'deny:yes'
    report 'SC-AK-2202 — снятие черновика на az отказано за папку' "$(said "$(sh_guard "$T" 'az repos pr update --id 12 --draft false')" 'docs/tasks/fix/RT-7')" 'deny:yes'
    report 'SC-AK-2202 — слияние автозавершением MCP отказано за папку' \
        "$(said "$(guard "$T" $MCP '{"action":"update","pullRequestId":12,"autoComplete":true}')" 'docs/tasks/fix/RT-7')" 'deny:yes'

    # Несведённое соглашение, названное замороженной копией плана.
    mkdir -p "$T/.git/rt-kit/approval/fix/RT-7" "$T/docs/specs/x/proposed/y"
    printf '# Plan\n\n**Draft:** `docs/specs/x/proposed/y/`\n' > "$T/.git/rt-kit/approval/fix/RT-7/plan.md"
    printf '# y\n' > "$T/docs/specs/x/proposed/y/spec.md"
    (cd "$T" && "${G[@]}" add docs/specs && "${G[@]}" commit -qm 'docs: черновик')
    rm -rf "${T:?}/docs/tasks"
    report 'SC-AK-2668 — открытие az отказано за несведённое соглашение' "$(said "$(sh_guard "$T" "$AZ_OPEN")" 'unmerged agreement')" 'deny:yes'
    report 'SC-AK-2668 — открытие MCP отказано за несведённое соглашение' "$(said "$(guard "$T" $MCP "$MCP_OPEN")" 'unmerged agreement')" 'deny:yes'
    rm -rf "$T"

    # Коммит ветки добавил файл под папку: открытие MCP называет коммит, который выбросить.
    T="$(wc_tree "$PULL")"
    (cd "$T" && "${G[@]}" add -f docs && "${G[@]}" commit -qm 'docs: папка' && "${G[@]}" rm -rq docs/tasks && "${G[@]}" commit -qm 'docs: снята')
    ADDED="$(git -C "$T" log --format=%h -1 HEAD~1)"
    report 'SC-AK-2202 — открытие MCP после коммита с папкой называет выброс коммита' \
        "$(said "$(guard "$T" $MCP "$MCP_OPEN")" "git rebase --onto $ADDED\\^ $ADDED")" 'deny:yes'
    rm -rf "$T"
fi

if want mcp; then
    no_night
    # Работа на ветке fix/RT-7 с разобранной папкой сдаётся только инструментом MCP: черновик с
    # карточкой, затем снятие черновика, без рецензента.
    M="$(az_tree "printf '%s' '{\"exists\":true,\"number\":12,\"run\":\"success\",\"draft\":true,\"reviewed\":false,\"reviewers\":[]}';" fix/RT-7)"
    printf '{"variants":{"host":"azure"},"flow":{"branch":"type/key-number","base":"develop","epics":false}}\n' > "$M/.claude/rt-kit.json"
    create="$(guard "$M" $MCP '{"action":"create","sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop","title":"[Fix] Письмо уходит","workItems":"7","isDraft":true}')"
    ready="$(guard "$M" $MCP '{"action":"update","pullRequestId":12,"isDraft":false}')"
    report 'SC-AK-2212 — черновик MCP с workItems и снятие черновика без рецензента не отказаны' "$(said "$create" .) $(said "$ready" .)" 'PASS:no PASS:no'
    # Пара пропуску: тот же черновик без workItems отказан тем же хуком.
    report 'SC-AK-2212 — без workItems тот же вызов отказан' \
        "$(said "$(guard "$M" $MCP '{"action":"create","sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop","title":"[Fix] Письмо уходит","isDraft":true}')" 'work-items 7')" 'deny:yes'
    # Работа отдана, запуск головы прочитан, карточка в review — меры движка над чтениями Azure.
    measured="$(node --input-type=module -e "
        import { handed } from '$ASSETS/task-flow/measure/pr.mjs';
        import { hold } from '$ASSETS/task-flow/measure/ci.mjs';
        const PR = { number: 12, state: 'OPEN', draft: false, head: 'fix/RT-7', base: 'develop', headRefOid: 'abc1234', createdAt: 0 };
        let runsRead = 0;
        const host = { kind: () => 'azure', pulls: () => [PR], openPulls: () => [PR], remoteContains: () => true, issue: () => ({ open: true, status: 'review' }),
            runs: () => (runsRead++, [{ id: 51, status: 'completed', conclusion: 'success', endedAt: 1 }]), pipeline: () => ({ file: '', bases: null, fresh: false }) };
        const git = { branch: () => 'fix/RT-7', taskOf: () => 7, profile: () => ({ base: 'develop', epics: false }) };
        const tree = { copyEpic: () => null, list: () => [], read: () => null };
        const held = hold({ git, host, tree, session: { events: () => [], now: () => 10_000_000 } })({});
        console.log(handed({ git, host, folder: {} })(), held, runsRead, host.issue(7).status);
    " 2>&1)"
    report 'SC-AK-2212 — работа отдана, запуск головы прочитан и не держит, карточка в review' "$measured" 'true false 1 review'
fi

suite_result "вызов PR на Azure DevOps${1:+: $1}"
