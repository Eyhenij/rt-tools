#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/owner-words.sh · c1d06e568640 · правится надстройкой, не здесь
# rt-hook: UserPromptSubmit
# rt-hook: PostToolUse AskUserQuestion
# Requires: hooks/hook-input.sh
#
# The knowledge base of the decider. Every word of the owner — a typed message and an answer in a
# window — is written verbatim under its date into `docs/product/owner-words/<branch>.md`; off a task
# branch into `<date>-<session>.md`. The question of a window is written by the executor, so it
# stands on a line of its own, «Вопрос окна: …», which the decider never takes as a quotation. What
# looks like a key or a token is cut. On a task branch the base is committed at once, by its path
# alone, under the machine account and past the commit hooks: a formatter must not change a verbatim
# word, and the copy stays clean. During a merge, a rebase, a cherry-pick,
# a revert or a locked index the word is only written; a file of a date is never committed.
#
# Why. On 2 December 2026 the owner asked for a knowledge base of the decider holding everything he
# says, in the repository.
#
# Only a tree whose profile sets `RT_OWNER_WORDS=1` keeps the base: the words of another tree may be
# closed. FAIL-OPEN: no input, no git, a failed write or commit — the hook exits with zero and no
# output. It never refuses and never adds to the context.

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
input="$RT_HOOK_INPUT"
[ -n "$input" ] && command -v jq >/dev/null 2>&1 && command -v git >/dev/null 2>&1 || exit 0
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
for profile in "$here/../rt-kit/defaults/project.sh" "$here/../defaults/project.sh" "$root/.claude/rt-kit/defaults/project.sh" "$root/.claude/rt-kit/project.sh"; do
    [ -f "$profile" ] && . "$profile" >/dev/null 2>&1
done
[ "${RT_OWNER_WORDS:-}" = 1 ] || exit 0

# The word: the typed message, or the answers of a window with their questions.
entry() {
    case "$(printf '%s' "$input" | jq -r '.hook_event_name // ""')" in
        UserPromptSubmit)
            local text
            text="$(printf '%s' "$input" | jq -r '.prompt // ""')"
            # A message of the application opens with its own tag; a pasted block of markup is the owner's.
            [ -n "$text" ] && ! printf '%s' "$text" | head -1 | grep -qE '^<(task-notification|system-reminder|command-|local-command|bash-|user-prompt|ide_)' || return 1
            printf '%s\n' "$text" | sed 's/^/> /'
            ;;
        PostToolUse)
            printf '%s' "$input" | jq -r '(.tool_response.answers // {}) | to_entries[]
                | "Вопрос окна: " + (.key | gsub("\n"; " ")) + "\n\n" + (.value | split("\n") | map("> " + .) | join("\n")) + "\n"' 2>/dev/null
            ;;
        *) return 1 ;;
    esac
}
word="$(entry)" && [ -n "$word" ] || exit 0
word="$(printf '%s\n' "$word" | sed -E 's/(ghp_|gho_|ghs_|github_pat_|glpat-|npm_|sk-|xox[bpas]-|AKIA)[A-Za-z0-9_-]{10,}/[ключ вырезан]/g
    s/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_.-]+/[ключ вырезан]/g; s#://[^/:@ ]+:[^@ ]+@#://[ключ вырезан]@#g
    s/([Pp]assword|[Pp]asswd|[Ss]ecret|[Tt]oken|пароль|Пароль)([[:space:]]*[:=][[:space:]]*)[^[:space:]]+/\1\2[ключ вырезан]/g')"

# The copy the session stands in: a second working tree of the same repository writes into its own branch.
cwd="$(printf '%s' "$input" | jq -r '.cwd // ""')"
common() { git -C "$1" rev-parse --path-format=absolute --git-common-dir 2>/dev/null; }
[ -n "$cwd" ] && [ -n "$(common "$cwd")" ] && [ "$(common "$cwd")" = "$(common "$root")" ] && root="$(git -C "$cwd" rev-parse --show-toplevel)"
cd "$root" 2>/dev/null || exit 0
# On a rebase HEAD is detached: the branch is the one being rebased.
branch="$(git symbolic-ref --quiet --short HEAD 2>/dev/null)" ||
    branch="$(cat "$(git rev-parse --git-path rebase-merge/head-name)" "$(git rev-parse --git-path rebase-apply/head-name)" 2>/dev/null | sed 's#^refs/heads/##' | head -1)"
[ -n "$branch" ] || exit 0
task=no
# A branch whose task folder is taken apart is done: a word said there belongs to the next work.
command -v rt_task_branch_ok >/dev/null 2>&1 && rt_task_branch_ok "$branch" >/dev/null 2>&1 && [ -d "docs/tasks/$branch" ] && task=yes
dir=docs/product/owner-words
name="$branch"
[ "$task" = yes ] || name="$(date +%Y-%m-%d)-$(printf '%s' "$input" | jq -r '.session_id // "s"' | cut -c1-8)"
mkdir -p "$dir" && printf '### %s\n\n%s\n\n' "$(date '+%Y-%m-%d %H:%M')" "$word" >>"$dir/$name.md" || exit 0

[ "$task" = yes ] || exit 0
for busy in MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD rebase-merge rebase-apply index.lock; do
    [ -e "$(git rev-parse --git-path "$busy" 2>/dev/null)" ] && exit 0
done
key="$(printf '%s' "$branch" | grep -oE '^[A-Z]+-[0-9]+')"
mail="${RT_COMMIT_EMAIL:-}"
[ -n "$mail" ] || mail="$(git config user.email)"
# Only the file of this branch: a file of a date stays on this machine, or it breaks a checkout and a merge.
git add -- "$dir/$name.md" 2>/dev/null &&
    git -c core.hooksPath=/dev/null -c commit.gpgsign=false -c user.name="${RT_TASK_BOT:-$(git config user.name)}" -c user.email="$mail" \
        commit -q -m "docs: слова владельца (${key:-$branch})" -- "$dir/$name.md" >/dev/null 2>&1
exit 0
