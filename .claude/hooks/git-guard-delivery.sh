#!/usr/bin/env bash
# rt-kit v0.51.0 · hooks/git-guard-delivery.sh · abdad35810aa · правится надстройкой, не здесь
# rt-hook: PreToolUse Bash|mcp__webstorm__execute_terminal_command|mcp__webstorm__execute_tool|mcp__.*__repo_pull_request_write|mcp__.*__wit_work_item_write
# rt-hook-timeout: 3600
# Requires: hooks/pr-call.sh, hooks/git-guard-delivery-open.sh, hooks/git-guard-delivery-merged.sh, hooks/git-guard-delivery-task.sh, hooks/git-guard-delivery-folder.sh,hooks/git-guard-delivery-epic.sh, hooks/git-guard-delivery-pipeline.sh, hooks/git-guard-delivery-identity.sh, hooks/script-files.sh, hooks/git-guard-tree-assignment.sh, hooks/git-guard-delivery-conflict.sh, hooks/git-guard-delivery-rerun.sh, hooks/profile-check.sh, hooks/deny-tail.sh, hooks/guard-note.sh
# Delivery guard. PreToolUse on creating a branch, on the push and on opening a PR.
#
# The delivery law demands three things nothing usually checks: an edit starts from a task visible
# in the work queue; the task, the branch and the PR carry one number; the task has an assignee.
# They are held by memory — and they do not hold: tasks stand outside the queue, the assignee is
# not set, and most merged PRs come from branches that had no task behind them at all.
#
# The guard stands at three points, and at each of them it demands what is fixable at that moment:
#
#   creating a branch — a name with a number is parsed on the spot; a name without a number is let
#       through: a local branch for a trial is lawful, it will not travel into the main branch,
#       because no PR opens from it;
#   the push — the signature of a machine commit is still rewritten on the spot; after the push
#       only a force push fixes it;
#   opening a PR — the branch must carry a number, the title must start with the same number, and
#       the task must be open, stand in the work queue and have an assignee.
#
# Two tiers. The format — the number in the branch name, the number in the title, their match — is
# read from the command text and always works. The state of the task needs the network: no network,
# no client or no token — the tier is skipped, because there is nothing to check with.
#
# What is called what here is known by the tree profile:
#   rt_task_branch_ok    — the form of a branch name for a task;
#   rt_task_branch_number — the task number out of that name: the prefix can be the kind of edit too;
#   RT_TASK_TITLE_RE     — the form of the number in the PR title;
#   rt_task_state        — the state of the task as one object (existsize, open, onBoard, assigned,
#                          numbered); silence means "there is nobody to ask";
#   RT_TASK_NEW_CMD      — what a task is created with;
#   RT_BOARD_CHECK_CMD   — what the work queue is audited with;
#   RT_TASK_BOT          — the account put as the assignee; the PR is opened by it as well;
#   RT_PULL_TOKEN_VAR    — the variable through which its token is substituted into the call;
#   RT_PULL_TOKEN_HINT   — the ready-made substitution of that token, whole;
#   RT_COMMIT_EMAIL      — the address of a machine commit; its left part recognises the commit too.
# A refusal names what is wrong and what fixes it: one without an action is bypassed, not obeyed.
#
# FAIL-OPEN: not a repository, broken input, no profile — let through.
# A missing command: the dispatcher refuses first; called past it, this hook passes.

# Its own name in the observations: the refusal is written by the shared deny tail, not here.
RT_GUARD_NAME=git-guard-delivery
RT_GUARD_RULE=git-workflow

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/hook-input.sh" 2>/dev/null || true
# The PR call reader for the shell: every tier and helper reads the call through `rt_pr_call`.
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/pr-call.sh" 2>/dev/null || true

rt_hook_read
input="$RT_HOOK_INPUT"
[ -z "$input" ] && exit 0
command -v jq >/dev/null 2>&1 || exit 0

tool="$(rt_hook_tool)"
sid="$(printf '%s' "$input" | jq -r '.session_id // "nosession"' 2>/dev/null)"
mcp_call=''
case "$tool" in
    # The environment terminal and the universal executor put the command in the same field.
    Bash | mcp__webstorm__execute_terminal_command | mcp__webstorm__execute_tool) ;;
    # The MCP tools of Azure DevOps carry no command: the PR call reader reads their arguments, and
    # every tier asks it with an empty command.
    mcp__*__repo_pull_request_write | mcp__*__wit_work_item_write) mcp_call=1 ;;
    *) exit 0 ;;
esac

cmd="$(rt_hook_cmd)"
[ -z "$cmd" ] && [ -z "$mcp_call" ] && exit 0

# The universal executor passes the real command as a nested string. It is that string that has to
# be parsed, not the wrapper.
if [ "$tool" = "mcp__webstorm__execute_tool" ] && command -v perl >/dev/null 2>&1; then
    inner="$(printf '%s' "$cmd" | perl -0ne '
        if (/--command(?:=|\s+)(?:"((?:[^"\\]|\\.)*)"|\x27([^\x27]*)\x27|(.+))/s) {
            print defined $1 ? $1 : (defined $2 ? $2 : $3);
        }
    ' 2>/dev/null)"
    [ -n "$inner" ] && cmd="$inner"
fi

# A script file the command runs is read with it: a request opened from a file is the same opening, and
# the text of the command holds only the path of the file.
# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/script-files.sh" 2>/dev/null || true
script_call='' script_text=''
command -v rt_script_requests >/dev/null 2>&1 && rt_script_requests

workdir="$(rt_hook_cwd)"
[ -z "$workdir" ] && workdir="${CLAUDE_PROJECT_DIR:-.}"
cd "$workdir" 2>/dev/null || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"

# The tree profile: first the package default, and the project override on top of it, if there is
# one. A function declared in the override replaces the default whole and may call it back through
# the `_default` suffix. Neither one nor the other — the hook lets through: an empty guard is
# better than a guard that refuses at random.
rt_hooks_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
[ -f "$rt_hooks_dir/facts.sh" ] && . "$rt_hooks_dir/facts.sh"
for profile in "$rt_hooks_dir/../rt-kit/defaults/project.sh" "$rt_hooks_dir/../defaults/project.sh" "$root/.claude/rt-kit/defaults/project.sh" "$root/.claude/rt-kit/project.sh"; do
    # shellcheck disable=SC1090
    [ -f "$profile" ] && . "$profile" 2>/dev/null
done

# A word about a missing profile function: a hook that left silently is indistinguishable from a
# working one. The file may be not laid out — then the previous behaviour stays, the silent one.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/profile-check.sh" ] && . "$rt_hooks_dir/profile-check.sh"
command -v rt_needs >/dev/null 2>&1 || rt_needs() { command -v "$1" >/dev/null 2>&1; }
rt_needs rt_task_branch_ok git-guard-delivery || exit 0
rt_needs rt_task_branch_number git-guard-delivery || exit 0

title_re="${RT_TASK_TITLE_RE:-^\[[A-Za-z]+-[0-9]+\][[:space:]]+[^[:space:]]}"
task_new="${RT_TASK_NEW_CMD:-npm run task:new}"
board_check="${RT_BOARD_CHECK_CMD:-npm run check:board}"
task_move="${RT_TASK_MOVE_CMD:-npm run task:move}"
# A refusal whose fix ends with a push names the run ahead before it: the push guard refuses a push
# while the heavy steps of the tree have no green mark, and a refusal naming a bare push would lead
# into that second refusal.
ahead_cmd="bash ${rt_hooks_dir#"$PWD"/}/git-guard-push-ahead.sh"
# The first column of the work queue is the one a task leaves when it is taken. It has no default:
# a tree names its columns in its own words, and an invented name would match nothing and would
# silently switch the check off.
backlog_column="${RT_BOARD_BACKLOG:-}"
epic_label="${RT_BOARD_EPIC_LABEL:-}"
task_bot="${RT_TASK_BOT:-}"
# The identity of the call arrives through the environment, not as a word in the line: from the
# command text only one thing is visible — whether the token is substituted explicitly. A tree that
# named no variable does not judge the PR author at all — it may have no separate machine account.
pull_token_var="${RT_PULL_TOKEN_VAR:-}"
pull_token_hint="${RT_PULL_TOKEN_HINT:-}"
# The section the PR body must carry from the minute it opens. The merge button is pressed by a
# person on the hosting, where the guard does not reach: everything the requirement holds by there
# is what the owner saw on the page. The section heading is written in the language of the PR, so
# the pattern is named by the tree, not by the package: the package does not know someone else's
# words, and an invented default would match nothing.
pull_body_section="${RT_PULL_BODY_SECTION:-}"
pull_points_section="${RT_PULL_POINTS_SECTION:-}"
# The line that closes the task on the merge, with `{number}` in place of the task number. Its keyword
# belongs to the hosting, so the sample is named by the tree, as the section above.
pull_closes_line="${RT_PULL_CLOSES_LINE:-}"
commit_email="${RT_COMMIT_EMAIL:-}"
tasks_dir="${RT_TASKS_DIR:-}"
archive_dir="${RT_ARCHIVE_DIR:-}"
main_branch="${RT_MAIN_BRANCH:-main}"

# The bypass of the requirement: a line with a reason. The reason is seen by whoever merges, so the
# bypass is allowed; without a reason it is a silent skip. The threshold of three characters is the
# same as in the document guard.
#
# The bypass line stands at the start of a line — its own in the PR body, or of a comment at the end
# of the command — and takes no substitutions. Otherwise the text explaining what the bypass is
# called is indistinguishable from the bypass itself: a PR body with a sample line lifted the
# requirement by itself.
folder_skip_re='(^|#)[[:space:]]*Task-folder-skip:[[:space:]]*[^[:space:]<"'"'"'][^[:space:]"'"'"']{2,}'

# The facts of the state, as the decision table names them. What the hook did not find wrong keeps its
# lawful value from `delivery_lawful`; a check that finds a miss records the fact with the value of
# the miss. The facts the table reads apart from the miss — whether the task belongs to an epic,
# whether the folder lies in the branch — are recorded by the check that learns them.
delivery_lawful='{"own_pr_conflicting":"no","branch_is_main":"no","branch_is_task_branch":"yes","branch_has_main_tip":"yes","task_exists":"yes","task_open":"yes","task_on_board":"yes","task_assigned":"yes","task_title_numbered":"yes","task_column_taken":"yes","copy_assignment":"ok","assigned_epic_open":"yes","origin_main_fresh":"yes","worktree_email_declared":"yes","commits_signed_declared":"yes","archive_gained":"yes","draft_spec_merged":"yes","epic_folders_left":"no","pr_tip_run":"green","merge_author_declared":"yes","merge_bypass":"no","merge_into_main":"no","pr_base_known":"yes","pr_conflicting":"no","pr_reviewed":"yes","task_in_epic":"no","task_folder_in_branch":"no","task_folder_on_disk":"no","task_folder_added":"no","branch_pr_merged":"no","epic_branch":"one","epic_has_main_tip":"yes","branch_has_epic_tip":"yes","steps_remeasured":"yes"}'
delivery_facts='{}'
# The class of the call when a check finds the miss in the call itself — the title, the base, the
# body: the table keeps such a miss as the action, not as a fact. The first class found stands.
delivery_class=''

fact() {
    delivery_facts="$(printf '%s' "$delivery_facts" | jq -c --arg k "$1" --arg v "$2" '. + {($k): $v}' 2>/dev/null || printf '%s' "$delivery_facts")"
}

# Misses pile up and are named at once: readiness for delivery is one state, named whole.
faults=''

#   unmet <fact> <value> <words>   — a miss of the state; `unmet_class <action> <words>` — of the call
unmet() {
    fact "$1" "$2"
    faults="${faults}${faults:+
}— $3"
}
unmet_class() {
    [ -n "$delivery_class" ] || delivery_class="$1"
    faults="${faults}${faults:+
}— $2"
}

#   refuse <action> [params] [bypass] — the decision and its text come from the table.
refuse() {
    _sid="$(printf '%s' "$input" | jq -r '.session_id // "nosession"' 2>/dev/null)"
    _record="$(rt_fact_transcript "$input")"
    problems=''
    # shellcheck disable=SC1091
    [ -f "$rt_hooks_dir/facts-docs.sh" ] && . "$rt_hooks_dir/facts-docs.sh" 2>/dev/null
    _pair=yes
    command -v rt_fact_doc_problems >/dev/null 2>&1 && rt_fact_doc_problems 'git commit -m wip' && [ -n "$problems" ] && _pair=no
    _facts="$(jq -cn --argjson lawful "$delivery_lawful" --argjson found "$delivery_facts" \
        --arg r "$(rt_fact_rule_loaded "${RT_GUARD_RULE:-git-workflow}" "$_sid")" --arg d "$_pair" \
        --arg e "$(rt_fact_exam_holds "$_record")" --arg w "$(rt_fact_window_over_stop "$_sid" "$_record")" \
        '$lawful + {rule_loaded:$r, doc_pair:$d, exam:$e, window_over_stop:$w} + $found')"
    _params="$(jq -cn --argjson own "${2:-"{}"}" --arg f "$faults" --arg p "$problems" --arg b "${3:-}" \
        --arg a "${rt_delivery_neighbour_note:-}" --arg h "${ahead_cmd:-bash git-guard-push-ahead.sh}" \
        '{faults:$f, problems:$p, bypass:$b, after:$a, ahead_cmd:$h} + $own')"
    rt_delivery_said=1
    # shellcheck disable=SC1091
    . "$rt_hooks_dir/decide.sh" 2>/dev/null
    command -v rt_decide >/dev/null 2>&1 || exit 0
    # A class with no row for these misses is decided by the plain action named after «>».
    rt_decide git-guard-delivery.sh "$1${delivery_base:+>$delivery_base}" "$_facts" "$_params"
    exit 0
}

# The conditions about the task folder live in a neighbouring file, sourced after `refuse`.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/git-guard-delivery-folder.sh" ] && . "$rt_hooks_dir/git-guard-delivery-folder.sh" 2>/dev/null

# The epic of a task: a new branch's base is judged against the epic branch, without it — main; a tree without epics (`flow.epics: false`) gets none.
# shellcheck disable=SC1090
[ "$(rt_flow_field epics true 2>/dev/null)" = false ] || { [ -f "$rt_hooks_dir/git-guard-delivery-epic.sh" ] && . "$rt_hooks_dir/git-guard-delivery-epic.sh" 2>/dev/null; }

# Another repository the command runs in answers for the name form, the task and the branch.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/git-guard-delivery-tree.sh" ] && . "$rt_hooks_dir/git-guard-delivery-tree.sh" 2>/dev/null
command -v rt_delivery_branch_form_ok >/dev/null 2>&1 || rt_delivery_branch_form_ok() { rt_task_branch_ok "$1"; }
command -v rt_delivery_task_state >/dev/null 2>&1 || rt_delivery_task_state() { (cd "$root" && rt_task_state "$1"); }
command -v rt_delivery_current_branch >/dev/null 2>&1 || rt_delivery_current_branch() { rt_fact_branch; }

# A conflicting PR of one's own: the same technique as with the folder and the signature. The helper
# is called before all the tiers below and judges not the readiness of this work but the right to
# take the next one: while what was handed over conflicts, it is fixed by the first action of the
# turn. No helper — the tier is not judged, and the work goes on.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/git-guard-delivery-conflict.sh" ] && . "$rt_hooks_dir/git-guard-delivery-conflict.sh" 2>/dev/null
command -v rt_delivery_note_out >/dev/null 2>&1 && trap rt_delivery_note_out EXIT
command -v rt_delivery_conflict >/dev/null 2>&1 && rt_delivery_conflict

# The refusal on what has piled up, for the action of the call: the class a check found in the call
# itself stands first. Empty — the calling side goes on.
refuse_unmet() {
    [ -z "$faults" ] && return 0
    delivery_base="$1"
    refuse "${delivery_class:-$1}"
}

# The task checks live in a helper next door — `git-guard-delivery-task.sh`. No helper — the task is
# not judged, and the work goes on.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/git-guard-delivery-task.sh" ] && . "$rt_hooks_dir/git-guard-delivery-task.sh" 2>/dev/null
command -v check_task >/dev/null 2>&1 || check_task() { :; }

# The signature of a new branch and of a push live in one helper, so it is sourced before both.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/git-guard-delivery-signature.sh" ] && . "$rt_hooks_dir/git-guard-delivery-signature.sh" 2>/dev/null

# --- creating a branch -------------------------------------------------------------------
branch_arg=''
if printf '%s' "$cmd" | grep -qE '(^|[;&|[:space:]])git[[:space:]]+(checkout([[:space:]]+-[A-Za-z-]+)*[[:space:]]+-b|switch([[:space:]]+-[A-Za-z-]+)*[[:space:]]+-c)[[:space:]]'; then
    branch_arg="$(printf '%s' "$cmd" | sed -nE 's/.*git[[:space:]]+(checkout([[:space:]]+-[A-Za-z-]+)*[[:space:]]+-b|switch([[:space:]]+-[A-Za-z-]+)*[[:space:]]+-c)[[:space:]]+([^[:space:];&|]+).*/\4/p' | head -1)"
    branch_arg="${branch_arg%\'}"; branch_arg="${branch_arg#\'}"
    branch_arg="${branch_arg%\"}"; branch_arg="${branch_arg#\"}"
fi

if [ -n "$branch_arg" ]; then
    # A name pretending to be a branch for a task but not matching the form is a miss in the name,
    # not a deliberate task-less branch. Caught before the first commit.
    # The number is extracted by the profile: with its own regex the branch `feat/88-slug` gave no
    # number at all.
    #
    # The name is one fault among the others, not a refusal of its own: refused alone, a fixed name
    # met the task checks only on the second call, and the first refusal named a branch the second
    # one refused again.
    number_arg="$(rt_task_branch_number "$branch_arg")"
    if [ -n "$number_arg" ]; then
        rt_delivery_branch_form_ok "$branch_arg" \
            || unmet_class branch_create_bad_name "the branch name «${branch_arg}» is not of the form accepted here. The branch number is the same as the number of the task and of the title of the merge request."
        state=''
        check_task "$number_arg" "the branch «${branch_arg}»"
        # The epic of the task: with one, the base is judged against the branch of the epic, and the
        # freshness of the main branch moves there too — see `git-guard-delivery-epic.sh`.
        epic_arg="$(printf '%s' "$state" | jq -r '.epic // empty' 2>/dev/null)"
        [ -n "$epic_arg" ] && fact task_in_epic yes

        # The delivery conditions already known here are checked here: after the work the base costs a
        # merge and the signature a rewriting of the branch, at the start one command each. The base:
        # the tip of the main branch must lie in what the new branch grows from. The named base is
        # checked, not the tip of the working copy: otherwise the command that takes the base fresh —
        # `git checkout -b <branch> origin/<main>` — would be forbidden.
        # A redirect is no base and hides none: it is cut out before the base is read. Nor is a comment, and
        # a continued line is one line.
        base_arg="$(printf '%s' "$cmd" | sed -e ':a' -e '/\\$/{' -e '$!N' -e 's/\\\n/ /' -e 'ta' -e '}' | sed -E 's/[[:space:]]#.*$//; s/([[:space:]][0-9]+)?[<>]+[|]?(\&[0-9-]+|[[:space:]]*("[^"]*"|[^[:space:];\&|<>]+))/ /g' | sed -nE 's/.*git[[:space:]]+(checkout([[:space:]]+-[A-Za-z-]+)*[[:space:]]+-b|switch([[:space:]]+-[A-Za-z-]+)*[[:space:]]+-c)[[:space:]]+[^[:space:];&|]+([[:space:]]+(--conflict[[:space:]]+[a-z0-9]+|-[^[:space:];&|]+))*[[:space:]]+([^[:space:];&|()-][^[:space:];&|()]*).*/\6/p' | head -1)"
        base_arg="${base_arg%[\'\"]}"; base_arg="${base_arg#[\'\"]}"
        case " $cmd " in *" ${branch_arg} - "*) base_arg='@{-1}' ;; esac
        base_ref="${base_arg:-HEAD}"
        command -v rt_assignment_unmet >/dev/null 2>&1 && rt_assignment_unmet "$epic_arg" "the branch «${branch_arg}»"
        if [ -n "$epic_arg" ] && command -v rt_epic_base >/dev/null 2>&1; then
            rt_epic_base "$epic_arg" "$base_ref" "$branch_arg"
        elif git rev-parse --verify --quiet "refs/remotes/origin/${main_branch}" >/dev/null 2>&1 \
            && git rev-parse --verify --quiet "$base_ref" >/dev/null 2>&1 \
            && ! git merge-base --is-ancestor "origin/${main_branch}" "$base_ref" 2>/dev/null; then
            behind="$(git rev-list --count "${base_ref}..origin/${main_branch}" 2>/dev/null)"
            unmet_class branch_create_stale_base "the branch will grow from a base that does not carry the tip of «${main_branch}» — it has moved ahead by ${behind:-several} commits. Take a fresh base: git fetch origin && git checkout -b ${branch_arg} origin/${main_branch}."
        fi
        [ -n "$epic_arg" ] || ! command -v rt_single_base >/dev/null 2>&1 \
            || rt_single_base "$state" "$number_arg" "$base_ref" "$branch_arg"

        # The second tier: the local reference to the main branch could itself have gone stale, and
        # then the silence of the first tier means "the base is not older than my reference", not
        # "the base is fresh". No answer — the tier stays silent, as everywhere the guard goes to
        # the network.
        remote_head="$(rt_fact_remote_head "$main_branch")"
        local_head="$(git rev-parse --verify --quiet "refs/remotes/origin/${main_branch}" 2>/dev/null)"
        if [ -n "$remote_head" ] && [ -n "$local_head" ] && [ "$remote_head" != "$local_head" ]; then
            unmet origin_main_fresh no "your ref origin/${main_branch} lags behind the remote one — ${local_head:0:8} against ${remote_head:0:8}. The branch will grow from yesterday tree, and the owner sees that at the opening of the request. Pull and repeat: git fetch origin."
        fi

        command -v rt_delivery_branch_signature >/dev/null 2>&1 && rt_delivery_branch_signature

        refuse_unmet branch_create
    fi
    # A branch without a number is lawful and lives locally: no PR opens from it.
    exit 0
fi

# --- the machine commit signature ----------------------------------------------------------
# The subject lives in a helper next door — `git-guard-delivery-signature.sh`: the guard grew up to
# the length limit, and the signature is the most separate of its subjects. No helper — the
# signature is not judged, and the work goes on: the same fail-open as with the other conditions.
command -v rt_delivery_signature >/dev/null 2>&1 && rt_delivery_signature

# --- the push into a merged branch -----------------------------------------------------------
# The helper next door — `git-guard-delivery-merged.sh`. No helper — the push is not judged by it.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/git-guard-delivery-merged.sh" ] && . "$rt_hooks_dir/git-guard-delivery-merged.sh" 2>/dev/null
command -v rt_delivery_merged >/dev/null 2>&1 && rt_delivery_merged

# --- leaving draft ---------------------------------------------------------------------------
# The subject lives in a helper next door — `git-guard-delivery-draft.sh`, by the same technique as
# the signature. No helper — leaving draft is not judged, and the work goes on.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/git-guard-delivery-draft.sh" ] && . "$rt_hooks_dir/git-guard-delivery-draft.sh" 2>/dev/null
command -v rt_delivery_draft_ready >/dev/null 2>&1 && rt_delivery_draft_ready

# --- the client of another hosting ------------------------------------------------------
# A `gh` or `glab` PR call in an Azure tree reaches another hosting or none.
if command -v rt_pr_call >/dev/null 2>&1 && command -v rt_tree_host >/dev/null 2>&1 && [ "$(rt_tree_host)" = azure ] \
    && rt_pr_call "$cmd" && case "$pr_client" in gh | glab) true ;; *) false ;; esac; then
    unmet_class pr_create_wrong_host "this tree's hosting is Azure DevOps — open by az repos pr or the MCP tool. «${pr_client} ${pr_verb}» reaches another hosting or none: az repos pr create --target-branch <base> --work-items <task number>."
    refuse pr_create_wrong_host
fi

# --- merging a PR --------------------------------------------------------------------------
# The second line of the same condition that stands at the opening of a PR. The call is read by the PR
# call reader: a mention in quotes or in a body is no call, and on `az` an `update` merges only by
# `--status completed` or `--auto-complete`. The merge helper adds `pr merge` in any form outside
# quotes: a wrapper or a subshell merges too.
[ -f "$rt_hooks_dir/git-guard-delivery-merge.sh" ] && . "$rt_hooks_dir/git-guard-delivery-merge.sh" 2>/dev/null
# A bypass of the merge conditions — `--bypass-policy true`, `bypassPolicy: true` — is judged here with
# or without a merge: it has no lawful form.
if { command -v rt_pr_call >/dev/null 2>&1 && rt_pr_call "$cmd" merge && { rt_pr_is merge || [ "$pr_bypass" = 1 ]; }; } \
    || { command -v rt_delivery_merge_said >/dev/null 2>&1 && rt_delivery_merge_said; }; then
    command -v rt_delivery_merge_bypass >/dev/null 2>&1 && rt_delivery_merge_bypass
    # The run on the tip goes first: the folder tier below leaves the guard early on many paths.
    command -v rt_delivery_merge_run >/dev/null 2>&1 && rt_delivery_merge_run
    command -v rt_delivery_merge_who >/dev/null 2>&1 && rt_delivery_merge_who
    refuse_unmet pr_merge
    rt_delivery_merge_folder
fi

# --- opening a PR --------------------------------------------------------------------------
# The tier lives in a helper next door — `git-guard-delivery-open.sh`: the guard grew up to the length
# limit, and the opening is its largest subject. No helper — the opening is not judged.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/git-guard-delivery-open.sh" ] && . "$rt_hooks_dir/git-guard-delivery-open.sh" 2>/dev/null
command -v rt_delivery_link >/dev/null 2>&1 && rt_delivery_link
command -v rt_delivery_open >/dev/null 2>&1 && rt_delivery_open

exit 0
