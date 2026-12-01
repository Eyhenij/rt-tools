#!/usr/bin/env bash
# Commit message check. A hook of git itself, not of the agent.
#
# Requires: hooks/facts.sh, hooks/decide.sh
#
# NOT a guard: it has no `rt-hook:` declaration and hooks into no agent event. The version control
# calls it as its own hook, not the agent: it judges the message of a commit already written.
#
# A versioned template: the git hooks directory of the working copy is not versioned, so the tree
# wires the file to git itself — by its hooks manager, or by hand, through a line that names it:
#   printf '#!/bin/sh\nexec bash .claude/hooks/commit-msg.sh "$@"\n' > .git/hooks/commit-msg
#   chmod +x .git/hooks/commit-msg
# A copy put into the git hooks directory judges too: it finds its helpers in `.claude/hooks`.
#
# Deliberately NOT through a wrapper that replaces the hooks path: the replacement takes git into
# its own directory and breaks the other hooks already lying in the working copy. The native path
# leaves them untouched.
#
# A title parsed by type and scope reads as a list, while free text reads only as a whole; that is
# why the format is checked here, on the spot, and not by eye at review.
#
# It judges with the node `.nvmrc` pins, put first in PATH, and with `jq`. Without either of them
# running or without `facts.sh` the commit is refused with the way out, and so it is outside of `CI`
# with a pin older than 18 or one no node serves. A refusal holds with no decider.
#
# FAIL-OPEN: no checker (a fresh clone without installed dependencies) — pass. The format is not
# checked then, and that is better than a jammed commit.

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true

# Git names the message file; called by hand, the hook reads the message git keeps for the last commit.
msg_file="${1:-$(git rev-parse --absolute-git-dir 2>/dev/null)/COMMIT_EDITMSG}"
[ -f "$msg_file" ] || exit 0

repo_root="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
cd "$repo_root" 2>/dev/null || exit 0

# The helpers lie next to the hook where the layout put it; a copy elsewhere finds them there too.
hooks_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -f "$hooks_dir/facts.sh" ] || hooks_dir="$repo_root/.claude/hooks"

# shellcheck disable=SC1091
. "$hooks_dir/facts.sh" 2>/dev/null
if ! command -v rt_hook_needs >/dev/null 2>&1; then
    printf '%s\n' "commit-msg: refused — no file facts.sh of this version next to the hook or in .claude/hooks: put the files of the package back by agent-kit sync. The message was not judged." >&2
    exit 1
fi
if ! rt_hook_needs "$repo_root"; then
    printf 'commit-msg: refused — %s. The message was not judged.\n' "$rt_hook_missing" >&2
    exit 1
fi
# A node that does not serve the pin judges nothing, as before a push; under `CI` the pin is not asked.
node_line=""
[ -n "${CI:-}" ] || node_line="$(rt_node_pin_mismatch "$repo_root")"
if [ -n "$node_line" ]; then
    printf 'commit-msg: refused — %s. The message was not judged.\n' "$node_line" >&2
    exit 1
fi

[ -x node_modules/.bin/commitlint ] || exit 0

said="$(node_modules/.bin/commitlint --edit "$msg_file" 2>&1)" && { [ -n "$said" ] && printf '%s\n' "$said" >&2; exit 0; }
# The linter refused: the decision and the words come from the decision table, the linter's own
# lines go inside them, and the exit code is the table's answer.
# shellcheck disable=SC1091
. "$hooks_dir/decide.sh" 2>/dev/null
if command -v rt_decide >/dev/null 2>&1; then
    # The facts are those of the state git runs this hook in: the commit has passed the guards of the
    # agent — not on the main branch, signed as declared, its document pair whole, the rule loaded.
    rt_decide commit-msg.sh commit_bad_message '{"rule_loaded":"yes","branch_is_main":"no","commits_signed_declared":"yes","doc_pair":"yes"}' "$(jq -cn --arg s "$said" '{said:$s}')" git
    code=$?
    [ "$code" -ne 0 ] && exit "$code"
fi
# With no decider the lines of the linter are printed here, and the commit is refused all the same.
printf 'commit-msg: refused — the message breaks the commit format of this tree:\n%s\n' "$said" >&2
exit 1
