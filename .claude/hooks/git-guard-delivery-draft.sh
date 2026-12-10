#!/usr/bin/env bash
# rt-kit v0.50.0 · hooks/git-guard-delivery-draft.sh · 0b2105234e60 · правится надстройкой, не здесь
# Leaving draft, for the delivery guard: does the PR have a review, does it conflict, and was it
# opened by the right account.
#
# NOT a guard: it has no `rt-hook:` declaration and hooks into no agent event. The delivery guard
# sources it — one tier of its verdict, moved out when the guard reached its length limit.
#
# There is deliberately no `# rt-hook:` line here: the event and the call pattern are declared by
# the guard itself, while a helper next to it registers as no hook and decides nothing on its own.
# It is called from the guard and uses the guard's own variables — the command, the tree root, the
# machine account — and the guard's refusal.
#
# It was moved out because the guard grew to the length limit: leaving draft is the most separate
# of its subjects — its own check point, its own network tier, its own three refusals.

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/hook-input.sh" 2>/dev/null || true

# The handover for the metrics: the call passed every condition here. The next guard in the row may
# still refuse it, so the branch is only announced: `handover-mark.sh` keeps the sign after the call.
# No mark file — nothing is kept.
rt_delivery_handover() {
    local pending
    # shellcheck disable=SC1091
    . "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/metric-marks.sh" 2>/dev/null || return 0
    pending="$(rt_handover_pending_file "$(printf '%s' "$RT_HOOK_INPUT" | jq -r '.session_id // empty' 2>/dev/null)" "$cmd")"
    [ -z "$pending" ] || printf '%s' "$1" > "$pending" 2>/dev/null
    return 0
}

# A request that opens ready and names a reviewer is handed over at once. A draft is handed over when
# it leaves draft, and that guard demands a reviewer itself.
rt_delivery_open_handover() {
    command -v rt_pr_call >/dev/null 2>&1 && rt_pr_call "$1" open || return 0
    [ "$pr_draft" = 1 ] && return 0
    [ -n "$pr_reviewers" ] || return 0
    rt_delivery_handover "$2"
    return 0
}

rt_delivery_draft_ready() {
    # --- leaving draft ----------------------------------------------------------------------
    #
    # Before this edit nobody asked for a reviewer. He stood as prose in the rule, while the
    # hosting accepts a review request on oneself silently and creates none: the review looks
    # requested all the same. There is nowhere to ask earlier than leaving draft — before the PR
    # is opened there is no reviewer at all — and leaving draft is itself the move that declares
    # the work ready.
    #
    # The tier is a network one, and it stays silent the same way as the task state tier: no
    # answer — no demand.
    #
    # Returning a PR to draft does not fall under the demand: it does exactly what the guard is
    # after — it takes the look of readiness off the work.
    #
    # The call is read by the PR call reader: `gh pr ready` without `--undo`, `glab mr update --ready`,
    # and on Azure the update that sets the draft off.
    if command -v rt_pr_call >/dev/null 2>&1 && rt_pr_call "$cmd" ready && rt_pr_is ready; then
        # A reference to the PR is optional: without it the client takes the PR of the current
        # branch, and that is the shortest form of the call. Demanding a number would mean lifting
        # the whole demand with a single space. So the first argument is taken, whatever it is —
        # a number, an address or a branch name — and its absence means "ask about the current
        # branch".
        pull_head=''
        pull_ref="$pr_number"
        if rt_needs rt_pull_state git-guard-delivery; then
            pull="$(cd "$root" && rt_pull_state "$pull_ref" 2>/dev/null)" || pull=''
            if [ -n "$pull" ] && printf '%s' "$pull" | jq -e '.exists' >/dev/null 2>&1; then
                # The number is taken from the answer, and if it is not there — from the command
                # itself: a PR named by an address or a branch name must stay recognisable in the
                # refusal.
                pull_name="$(printf '%s' "$pull" | jq -r '.number // empty' 2>/dev/null)"
                # A number is written with a hash, and a branch name or an address in quotes: a
                # hash before an address reads as a typo, not as a reference to a PR.
                [ -z "$pull_name" ] && pull_name="$pull_ref"
                case "$pull_name" in
                    '') ;;
                    *[!0-9]*) pull_name=" «${pull_name}»" ;;
                    *) pull_name=" #${pull_name}" ;;
                esac
                # The head branch of the PR goes to the folder condition below.
                pull_head="$(printf '%s' "$pull" | jq -r '.branch // empty' 2>/dev/null)"
                # On Azure no reviewer is asked: the owner of such a tree reviews and completes PRs himself.
                [ "$(command -v rt_tree_host >/dev/null 2>&1 && rt_tree_host)" = azure ] \
                    || printf '%s' "$pull" | jq -e '.reviewed' >/dev/null 2>&1 \
                    || unmet pr_reviewed no "the request${pull_name} has no review: no reviewer was requested and nobody left a review. A lifted draft reads as «ready to merge», and there is nobody to merge — set a reviewer and repeat."

                # A conflict arrives into a handed-over PR through someone else's merge, without
                # a single action by its author: the base checked at opening is yesterday's by the
                # time draft is left. A PR out of draft reads as "ready to merge", and there is
                # nothing to merge — the owner opens the PR and finds a conflict there. Silence on
                # unknown mergeability stays: the hosting recomputes it after every edit of the
                # main branch, and "not computed yet" is not "conflicts".
                printf '%s' "$pull" | jq -e '.conflicting' >/dev/null 2>&1 \
                    && unmet pr_conflicting yes "the request${pull_name} conflicts with the main branch. Merge it into your branch, resolve the conflict and repeat: a lifted draft reads as «ready to merge», and this request cannot be merged."

                # The author of the PR. The clash that breaks the review — the author named as the
                # reviewer — is already caught by the condition above: the hosting silently does not
                # create such a review request, so the PR comes here with no review at all. What is
                # left here is to name a foreign account aloud: a PR opened by other than the machine
                # one is lawful, and silence about it is indistinguishable from a check that did not
                # fire. A tree that named no machine account says nothing.
                if [ -n "$task_bot" ]; then
                    pull_author="$(printf '%s' "$pull" | jq -r '.author // empty' 2>/dev/null)"
                    [ -n "$pull_author" ] && [ "$pull_author" != "$task_bot" ] \
                        && printf 'the delivery guard: the request%s was opened by the account «%s», not the machine one «%s». It has a review, so the draft is lifted.\n' "$pull_name" "$pull_author" "$task_bot" >&2
                fi
            fi
        fi

        # The task folder: the same subject as at opening and at the merge, as a third line. The
        # condition is local — it reads the branch, not the hosting — and therefore stands outside
        # the network tier above.
        command -v rt_delivery_ready_folder >/dev/null 2>&1 && rt_delivery_ready_folder "$pull_head"

        # A call that also merges is refused once, by the merge tier, with the conditions of both.
        rt_pr_is merge || refuse_unmet pr_ready
        # The head comes from the hosting: without its answer the number may name another branch.
        [ -z "$pull_head" ] || rt_delivery_handover "$pull_head"
    fi
}
