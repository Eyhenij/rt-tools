#!/usr/bin/env bash
# rt-kit v0.44.0 · hooks/git-guard-delivery-open.sh · ca5f693e543f · правится надстройкой, не здесь
# Requires: hooks/pr-call.sh, hooks/git-guard-delivery-pipeline.sh, hooks/git-guard-delivery-identity.sh, hooks/git-guard-delivery-body.sh, hooks/git-guard-delivery-rerun.sh
# The opening of a PR — the tier of the delivery guard sourced by `git-guard-delivery.sh`. NOT a guard:
# it has no `rt-hook:` declaration. It lives apart because the guard grew up to the length limit, and
# the opening is its largest subject.
#
# The call is read by the PR call reader through `rt_pr_call`: a mention in quotes or in a body is no
# call, and the flags of `gh`, `glab` and `az` are read in one place. The helpers it calls read the
# same record. It uses what the guard declared: `cmd`, `root`, `faults`, `unmet`, `unmet_class`,
# `refuse`, `refuse_unmet`, `check_task`, the profile and the facts.

# The hosting of the tree, `github` where the profile does not say.
rt_open_host() {
    if command -v rt_tree_host >/dev/null 2>&1; then rt_tree_host; else printf github; fi
}

# The work items a PR on Azure carries: exactly one, the number of the branch of the call. The task, the
# branch and the PR carry one number, and the PR carries it by its link.
#   rt_open_work_items <number of the branch> <named: 1 or empty> <the linked items> <items it had>
rt_open_work_items() {
    local number="$1" named="$2" items="$3 $4" item bad='' others=''
    [ -n "$number" ] || return 0
    if [ "$named" != 1 ] && [ -z "${4// /}" ]; then
        unmet_class pr_create_wrong_number "the PR carries no linked work item. The task, the branch and the PR carry one number, and on Azure the PR carries it by its work item: --work-items ${number} (workItems: \"${number}\" of the MCP tool)."
        return 0
    fi
    for item in $items; do
        case "$item" in
            '' ) ;;
            *[!0-9]*) bad="${bad} ${item}" ;;
            "$number") ;;
            *) others="${others} ${item}" ;;
        esac
    done
    items="$(printf '%s' "$items" | tr -s ' ' | sed 's/^ //; s/ $//')"
    [ -n "$items" ] && [ -z "$bad" ] && [ -z "$others" ] && return 0
    unmet_class pr_create_wrong_number "the PR would carry the work items «${items}». It carries exactly one, the number of its branch — ${number}: --work-items ${number}."
}


# A work item added to an open PR: `az repos pr work-item add`. The PR keeps exactly one, the number of
# its branch, counted with the items it already has.
rt_delivery_link() {
    command -v rt_pr_call >/dev/null 2>&1 && rt_pr_call "$cmd" link && rt_pr_is link || return 0
    local pull='' head had=''
    command -v rt_pull_state >/dev/null 2>&1 && pull="$(cd "$root" && rt_pull_state "$pr_number" 2>/dev/null)"
    head="$(printf '%s' "$pull" | jq -r '.branch // empty' 2>/dev/null)"
    had="$(printf '%s' "$pull" | jq -r '(.workItems // []) | map(tostring) | join(" ")' 2>/dev/null)"
    rt_open_work_items "$(rt_task_branch_number "${head:-$(rt_delivery_current_branch)}")" 1 "$pr_work_items" "${had:+ $had}"
    [ -z "$faults" ] && return 0
    refuse_unmet pr_create
}

rt_delivery_open() {
    command -v rt_pr_call >/dev/null 2>&1 || return 0
    rt_pr_call "$cmd" open && rt_pr_is open || return 0

    branch="$(rt_delivery_current_branch)"
    [ -z "$branch" ] && return 0   # a detached HEAD is not about this case

    # A local branch without a number is lawful, and a PR from it is not: an edit that travels to the
    # main branch starts from a task. This is the only place where a task-less branch runs into a wall.
    #
    # The move named here takes work, and the assignment of the copy judges every such move: with no
    # assignment the creation of the task is refused in its turn. So the assignment is asked here too,
    # and what it lacks is named before the creation.
    if ! rt_delivery_branch_form_ok "$branch"; then
        command -v rt_assignment_unmet >/dev/null 2>&1 && rt_assignment_unmet '' 'a new task'
        fact branch_is_task_branch no
        refuse pr_create "$(jq -cn --arg b "$branch" --arg t "$task_new" --arg f "${faults:+ Before the creation:
${faults}}" '{branch_name:$b, task_new:$t, before:$f}')"
    fi

    number="$(rt_task_branch_number "$branch")"

    # The work queue is asked here and not at the end of the block: the epic of the task decides what
    # the base of the request is judged against, and that judging stands above. The call is one — the
    # state stays in `state` and the tail of the block reads the same answer.
    state=''
    check_task "$number" "the request from the branch «${branch}»" yes
    epic_pull="$(printf '%s' "$state" | jq -r '.epic // empty' 2>/dev/null)"
    [ -n "$epic_pull" ] && fact task_in_epic yes
    # A fault that names the creation of a task or the move of its column names a move that takes work,
    # and the assignment of the copy judges every such move. Its lack is named in the same list.
    case "$faults" in
        *"$task_new"* | *"$task_move"*)
            command -v rt_assignment_unmet >/dev/null 2>&1 && rt_assignment_unmet '' 'the work the fixes above take'
            ;;
    esac
    # The branch of an epic itself: its request goes into the main branch, and it opens only when the
    # folders of all its tasks are taken apart.
    command -v rt_epic_own_pull >/dev/null 2>&1 && rt_epic_own_pull "$state"

    # A request in another repository is judged by the title form of that repository.
    command -v rt_delivery_title_re >/dev/null 2>&1 && title_re="$(rt_delivery_title_re "$title_re")"

    title="$pr_title"

    case "$script_call" in
        *create*)
            # A title the script computes cannot be read.
            case "$title" in
                *'$'*)
                    unmet_class pr_create_bad_title "the request is opened from a script file, and its title is computed there: «${title}» cannot be read. Type the opening call itself, with its title."
                    refuse_unmet pr_create
                    ;;
            esac
            ;;
    esac

    if [ "$(rt_open_host)" = azure ]; then
        # On Azure the title is `[<Category>] <text>`, and the task is the one linked work item.
        [ -z "$title" ] || printf '%s' "$title" | grep -qE "$title_re" \
            || unmet_class pr_create_bad_title "the title «${title}» is not of the form [<Category>] <text>: one group of words in square brackets and a text after it. The PR list of the hosting shows the category, and the task is linked by its work item, not by the title."
        rt_open_work_items "$(rt_task_branch_number "${pr_head:-$branch}")" "$pr_work_items_named" "$pr_work_items" ''
    elif [ -n "$title" ]; then
        printf '%s' "$title" | grep -qE "$title_re" \
            || unmet_class pr_create_bad_title "the title of the request does not start with the number of the task. In the list of requests the body is invisible, and the line of the link lives exactly there — without the number in the title the PR cannot be matched to the task."
        # The number is extracted from the part of the title the form itself recognised, not by a second
        # regex next to it: a tree that paved the form over with its own would get an empty number, and
        # the check of the title number against the branch number would silently not run at all.
        title_matched="$(printf '%s' "$title" | grep -oE "$title_re" | head -1)"
        title_number="$(printf '%s' "$title_matched" | grep -oE '[A-Za-z]+-[0-9]+' | head -1 | sed -E 's/^[A-Za-z]+-//')"
        if [ -n "$number" ] && [ -n "$title_number" ]; then
            [ "$title_number" = "$number" ] \
                || unmet_class pr_create_wrong_number "the title of the request carries the number ${title_number}, the branch — ${number}. The task, the branch and the PR carry one and the same number."
        fi
    fi

    # A draft into a base the pipeline does not wake for waits for nothing. No helper — not judged.
    # shellcheck disable=SC1090
    [ -f "$rt_hooks_dir/git-guard-delivery-pipeline.sh" ] && . "$rt_hooks_dir/git-guard-delivery-pipeline.sh" 2>/dev/null
    command -v rt_delivery_pull_draft >/dev/null 2>&1 && rt_delivery_pull_draft "$cmd"

    # The main branch is merged in before the PR opens: otherwise the reviewer sees someone else's edit
    # mixed in with his own, and the checks run from an outdated base. The first tier reads the local
    # tip and works without the network; the second asks the remote reference. No answer from the
    # network — a silent skip.
    if [ -n "$epic_pull" ] && command -v rt_epic_pull_base >/dev/null 2>&1; then
        rt_epic_pull_base "$epic_pull" "$cmd"
    elif git rev-parse --verify --quiet "refs/remotes/origin/${main_branch}" >/dev/null 2>&1 \
        && ! git merge-base --is-ancestor "origin/${main_branch}" HEAD 2>/dev/null; then
        behind="$(git rev-list --count "HEAD..origin/${main_branch}" 2>/dev/null)"
        unmet branch_has_main_tip no "«${main_branch}» has moved ahead by ${behind:-several} commits and is not merged into the branch. A PR from a diverged branch shows the reviewer the edit mixed with someone else, and the checks on it run from a stale base. Merge it in and repeat: git fetch origin && git merge origin/${main_branch} — by the block of the pattern git-workflow-merge, which keeps conflict markers out of the guards; the resolving of the conflict is there too."
    fi

    remote_main="$(rt_fact_remote_head "$main_branch")"
    local_main="$(git rev-parse --verify --quiet "refs/remotes/origin/${main_branch}" 2>/dev/null)"
    if [ -n "$remote_main" ] && [ -n "$local_main" ] && [ "$remote_main" != "$local_main" ]; then
        # The age of the reference tells "the branch is behind" from "I do not know whether it is
        # behind". The `stat` format differs on BSD and on GNU, so both are asked.
        fetch_head="$(git rev-parse --git-dir 2>/dev/null)/FETCH_HEAD"
        fetched_at="$(stat -f %m "$fetch_head" 2>/dev/null || stat -c %Y "$fetch_head" 2>/dev/null)"
        age=''
        if [ -n "$fetched_at" ]; then
            age=" The last git fetch was $(( ( $(date +%s) - fetched_at ) / 60 )) min ago."
        fi
        unmet origin_main_fresh no "your ref origin/${main_branch} lags behind the remote one — ${local_main:0:8} against ${remote_main:0:8}.${age} The guard compares the branch with what lies in the tree, so silence of the first tier means «the ref is not older than the branch», not «the main branch is merged in». Merge it in and repeat: git fetch origin && git merge origin/${main_branch} — by the block of the pattern git-workflow-merge."
    fi

    # The identity of the call — who opens the PR and whether that account is its own reviewer.
    # shellcheck disable=SC1090
    [ -f "$rt_hooks_dir/git-guard-delivery-identity.sh" ] && . "$rt_hooks_dir/git-guard-delivery-identity.sh" 2>/dev/null
    command -v rt_delivery_identity >/dev/null 2>&1 && rt_delivery_identity

    # The body of the request: the section about the remaining step and the line that closes the task.
    # shellcheck disable=SC1090
    [ -f "$rt_hooks_dir/git-guard-delivery-body.sh" ] && . "$rt_hooks_dir/git-guard-delivery-body.sh" 2>/dev/null
    command -v rt_delivery_pull_body >/dev/null 2>&1 && rt_delivery_pull_body

    # The task folder is taken apart before the PR opens: the owner merges on green, with no room left
    # for a closing commit. After the cleanup the progress guard takes the plan from the branch history.
    rt_delivery_open_folder
    # Every done step is measured once more: a mark written past the engine stops here.
    # shellcheck disable=SC1090
    [ -f "$rt_hooks_dir/git-guard-delivery-rerun.sh" ] && . "$rt_hooks_dir/git-guard-delivery-rerun.sh" 2>/dev/null
    command -v rt_delivery_rerun >/dev/null 2>&1 && rt_delivery_rerun

    # Everything that did not come together is named here at once, not one condition per call.
    refuse_unmet pr_create
    command -v rt_delivery_open_handover >/dev/null 2>&1 && rt_delivery_open_handover "$cmd" "$branch"
    return 0
}
