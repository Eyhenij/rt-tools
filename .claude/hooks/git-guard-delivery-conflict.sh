#!/usr/bin/env bash
# rt-kit v0.52.0 · hooks/git-guard-delivery-conflict.sh · 3dd98f193d3a · правится надстройкой, не здесь
# A conflicting PR of one's own, for the delivery guard: while at least one handed-over piece of
# work is marked conflicting, a new one is not taken.
#
# NOT a guard: it has no `rt-hook:` declaration and hooks into no agent event. The delivery guard
# sources it — one tier of its verdict, moved out when the guard reached its length limit.
#
# There is deliberately no `# rt-hook:` line here: the event and the call pattern are declared by
# the guard itself, while a helper next to it registers as no hook and decides nothing on its own.
# It is called from the guard, uses the guard's variables and the guard's refusal — the same way as
# the helpers of the folder and of the signature.
#
# Why exactly so. The delivery guard stands at three points and at each one demands what is fixable
# at that minute, while the state of what has already been handed over it asks about nowhere. A
# conflict arrives into a handed-over PR through someone else's merge, without a single action by
# its author: a person can no longer merge it, and the PR stands until the author notices. There is
# nothing to notice it by — the demand to reread one's own open PRs is written as text and rests on
# memory: two PRs stood conflicting for a whole session, and it was the owner who noticed.
#
# It is fixable exactly at the minute when the next piece of work is taken: after it there are more
# conflicts, not fewer — every new PR grows from the same main branch and arrives into the same
# queue that will have to be caught up with.
#
# Four commands count as taking work here: creating a task, creating a branch for a task, moving the
# column into work and opening a PR. Everything a conflict is fixed by — pulling, merging,
# committing, pushing, switching between branches — goes as before: a guard that refuses the repair
# would lock the tree shut.
#
# Only an outright "conflicts" is judged. While the hosting computes mergeability it answers with
# uncertainty — and it computes it again after every edit of the main branch — and reading
# uncertainty as a conflict would mean refusing work at every fresh tip.
#
# The list is split into one's own and a neighbour's. The machine account is one per tree, and
# several sessions work over the tree at once: by the account alone one's own work is
# indistinguishable from a neighbour's. A session credited with a neighbour's conflict cannot fix
# it — the branch is led by somebody else, they hold their own commits on it, and a merge from the
# side returns a red audit — so such a refusal has no lawful move at all. One's own branch is the
# one this working copy led: the copy's own record of switches answers that, while the branch refs
# are shared by every copy of the tree.
#
# FAIL-OPEN: no profile function, no network, no machine account — the tier is skipped.

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true
# The helper takes the start of a call from the same place as every guard does. It is sourced here
# too, although the calling guard has already done so: an empty pattern would turn the sign into a
# word search over the whole line.
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/hook-input.sh" 2>/dev/null || true

# Did this working copy lead the branch. The record of switches belongs to the copy, while the
# branch refs are shared by every copy of the tree: by a ref one's own branch is indistinguishable
# from a neighbour's. An unnamed branch counts as one's own — a list without a branch says nothing
# to split by, and the former behaviour is the safer of the two.
rt_delivery_led_branch() {
    named="$1"
    [ -z "$named" ] && return 0
    [ "$named" = "$(rt_fact_branch "$root")" ] && return 0
    git -C "$root" reflog HEAD -n 400 2>/dev/null \
        | awk -v branch="$named" '
            /checkout: moving from /  { if ($NF == branch) { found = 1 } }
            END                       { exit found ? 0 : 1 }
        '
}

# The note about a neighbour's conflict, printed from the exit of the guard by whichever path it
# leaves — but only where nothing was refused: two JSON documents in a row are read as plain text,
# that is, as no refusal at all. A refusal carries the note inside itself.
rt_delivery_note_out() {
    [ -n "${rt_delivery_said:-}" ] && return 0
    [ -z "${rt_delivery_neighbour_note:-}" ] && return 0
    jq -n --arg c "$rt_delivery_neighbour_note" \
        '{hookSpecificOutput:{hookEventName:"PreToolUse",additionalContext:$c}}' 2>/dev/null
}

rt_delivery_conflict() {
    # The sign of taking work is read from the text of the command and stands first: the query goes
    # to the network, and paying for it on every shell command is not allowed.
    #
    # A caller whose own refusal is about to name new work passes what that work is: the push into a
    # merged branch names a new task, and that move is refused here while a conflict stands.
    taking="${1:-}"
    [ -n "$taking" ] || case "$cmd" in
        *"${task_new}"*) taking='creating a task' ;;
    esac
    # Moving the column is judged together with the name of the work column: a move into review and
    # into closed is the end of the work, not its beginning.
    if [ -z "$taking" ] && [ -n "$task_move" ]; then
        case "$cmd" in
            *"${task_move}"*)
                case "$cmd" in
                    *"${RT_BOARD_INPROGRESS_KEY:-in-progress}"*) taking='moving the column into work' ;;
                esac
                ;;
        esac
    fi
    # A move by `az boards work-item update` or by the MCP tool names a state, not a word: the queue
    # helper says which column the state stands for. Only a move call asks it.
    if [ -z "$taking" ] && command -v rt_pr_call >/dev/null 2>&1 && rt_pr_call "$cmd" move && rt_pr_is move \
        && [ -n "${pr_number:-}" ] && [ -f "${RT_BOARD_HELPER:-tools/board.mjs}" ] \
        && [ "$(node "${RT_BOARD_HELPER:-tools/board.mjs}" column "$pr_number" "${pr_state:-}" 2>/dev/null | jq -r '.column // empty' 2>/dev/null)" = in-progress ]; then
        taking='moving the column into work'
    fi
    if [ -z "$taking" ] \
        && printf '%s' "$cmd" | grep -qE '(^|[;&|[:space:]])git[[:space:]]+(checkout([[:space:]]+-[A-Za-z-]+)*[[:space:]]+-b|switch([[:space:]]+-[A-Za-z-]+)*[[:space:]]+-c)[[:space:]]+([A-Za-z]+-[0-9]+|('"${RT_BRANCH_TYPES}"')/[A-Z]+-[0-9]+)'; then
        taking='creating a branch for a task'
    fi
    if [ -z "$taking" ] && command -v rt_pr_call >/dev/null 2>&1 && rt_pr_call "$cmd" open && rt_pr_is open; then
        taking='opening a request'
    fi
    [ -z "$taking" ] && return 0

    rt_needs rt_conflicting_pulls git-guard-delivery || return 0
    stuck="$(cd "$root" && rt_conflicting_pulls 2>/dev/null)" || return 0
    [ -z "$stuck" ] && return 0

    listed=''
    neighbour=''
    while IFS= read -r line; do
        [ -z "$line" ] && continue
        # The line is «#<number> <branch>»: the branch stands last, and by it the copy is asked.
        if rt_delivery_led_branch "${line##* }"; then
            listed="${listed}${listed:+
}— ${line}"
        else
            neighbour="${neighbour}${neighbour:+
}— ${line} — the branch is led by another session"
        fi
    done <<EOF
${stuck}
EOF

    # A neighbour's conflict is said aloud and refuses nothing: this session has nothing to fix it
    # with, and the one who leads the branch learns of it from nowhere else. The note is left for
    # the guard to print — it has one output point, and a second JSON document next to the first
    # would be read as plain text, that is, as no refusal at all.
    if [ -n "$neighbour" ]; then
        rt_delivery_neighbour_note="A conflicting request of a neighbouring session stands, and there is nothing here to fix it with:

${neighbour}

The branch is led by another session and holds its own commits: a merge of the main branch from the side takes that work away. Tell the owner about the request and take work as usual."
    fi
    [ -z "$listed" ] && return 0

    # The action of the table is the move being taken; the words are the table's.
    case "$taking" in
        'creating a task') _action=task_new ;;
        'moving the column into work') _action=task_move ;;
        'creating a branch for a task') _action=branch_create ;;
        'opening a request') _action=pr_create ;;
        *) _action=push ;;
    esac
    fact own_pr_conflicting yes
    refuse "$_action" "$(jq -cn --arg t "$taking" --arg l "$listed" '{taking:$t, listed:$l}')"
}
