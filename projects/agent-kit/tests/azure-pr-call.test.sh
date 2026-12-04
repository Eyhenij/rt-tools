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

    report 'SC-AK-2177 — create это открытие' "$(rd $MCP '{"action":"create","sourceRefName":"fix/RT-7","targetRefName":"develop"}' 'r.actions')" 'open'
    report 'SC-AK-2177 — update только с заголовком это иная правка' "$(rd $MCP '{"action":"update","pullRequestId":12,"title":"[Fix] y"}' 'r.actions')" 'edit'
    report 'SC-AK-2177 — update_reviewers с add назначает рецензента' "$(rd $MCP '{"action":"update_reviewers","pullRequestId":12,"reviewerAction":"add","reviewerIds":["owner-id"]}' 'r.actions')" 'reviewer'
    report 'SC-AK-2177 — vote без действия сдачи' "$(rd $MCP '{"action":"vote","pullRequestId":12,"vote":10}' 'r.actions.length')" '0'

    report 'SC-AK-2178 — sourceRefName даёт голову' "$(rd $MCP '{"action":"create","sourceRefName":"refs/heads/fix/RT-7"}' 'r.head')" 'fix/RT-7'
    report 'SC-AK-2179 — targetRefName даёт базу при create' "$(rd $MCP '{"action":"create","targetRefName":"refs/heads/develop"}' 'r.base')" 'develop'
    report 'SC-AK-2179 — targetRefName даёт базу при update' "$(rd $MCP '{"action":"update","pullRequestId":12,"targetRefName":"refs/heads/develop"}' 'r.base')" 'develop'
    report 'SC-AK-2180 — workItems «7»' "$(rd $MCP '{"action":"create","workItems":"7"}' 'r.workItems')" '7'
    report 'SC-AK-2180 — workItems «7 8»' "$(rd $MCP '{"action":"create","workItems":"7 8"}' 'r.workItems')" '7,8'
    report 'SC-AK-2180 — пустые workItems названы и пусты' "$(rd $MCP '{"action":"create","workItems":""}' 'r.workItems !== null, r.workItems.length')" 'true|0'
    report 'SC-AK-2181 — title и description' \
        "$(rd $MCP '{"action":"create","title":"[Fix] x","description":"one\ntwo"}' 'r.title, r.body')" '[Fix] x|one
two'
    report 'SC-AK-2182 — create с isDraft true это черновик' "$(rd $MCP '{"action":"create","isDraft":true}' 'r.draft')" 'true'
    report 'SC-AK-2182 — create без isDraft не черновик' "$(rd $MCP '{"action":"create"}' 'r.draft')" 'false'
    report 'SC-AK-2182 — update с isDraft false снимает черновик' "$(rd $MCP '{"action":"update","pullRequestId":12,"isDraft":false}' 'r.actions')" 'ready'
    report 'SC-AK-2182 — update без isDraft это иная правка' "$(rd $MCP '{"action":"update","pullRequestId":12}' 'r.actions')" 'edit'
    report 'SC-AK-2182 — update с isDraft true возвращает черновик' "$(rd $MCP '{"action":"update","pullRequestId":12,"isDraft":true}' 'r.actions')" 'unready'
    ALL='r.actions, r.base, r.head, r.title, r.body, r.workItems, r.draft, r.bypass, r.reviewers'
    report 'SC-AK-2183 — аргументы вне сдачи при create не меняют частей' \
        "$(rd $MCP '{"action":"create","sourceRefName":"fix/RT-7","repositoryId":"r","project":"p","labels":["a"]}' "$ALL")" \
        "$(rd $MCP '{"action":"create","sourceRefName":"fix/RT-7"}' "$ALL")"
    report 'SC-AK-2183 — аргументы вне сдачи при update не меняют частей' \
        "$(rd $MCP '{"action":"update","pullRequestId":12,"mergeStrategy":"squash","deleteSourceBranch":true,"transitionWorkItems":true,"bypassReason":"x"}' "$ALL")" \
        "$(rd $MCP '{"action":"update","pullRequestId":12}' "$ALL")"
    report 'SC-AK-2187 — status Abandoned не слияние и не снятие черновика' \
        "$(rd $MCP '{"action":"update","pullRequestId":12,"status":"Abandoned"}' 'r.actions')" 'edit'
    report 'SC-AK-2187 — --status abandoned на az тоже иная правка' \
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

    report 'SC-AK-2176 — смена состояния карточки на az это движение карточки' \
        "$(sh_cls 'az boards work-item update --id 7 --state Active')" 'task_move'
    report 'SC-AK-2176 — правка карточки без состояния не движение' \
        "$(sh_cls "az boards work-item update --id 7 --title 'x'")" ''
    report 'SC-AK-2188 — update_reviewers с add даёт set_reviewer' \
        "$(cls $MCP '{"action":"update_reviewers","pullRequestId":12,"reviewerAction":"add","reviewerIds":["owner-id"]}')" 'set_reviewer'
    report 'SC-AK-2188 — az repos pr reviewer add даёт set_reviewer с рецензентом' \
        "$(sh_cls 'az repos pr reviewer add --id 12 --reviewers owner')|$(sh_rd 'az repos pr reviewer add --id 12 --reviewers owner' 'r.reviewers')" 'set_reviewer|owner'
    report 'SC-AK-2188 — рецензент MCP в записи разбора' \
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
    cp "$READER" "$LAID/task-flow/measure/"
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

suite_result "вызов PR на Azure DevOps${1:+: $1}"
