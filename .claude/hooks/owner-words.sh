#!/usr/bin/env bash
# rt-kit v0.52.0 · hooks/owner-words.sh · c1c5c292e881 · правится надстройкой, не здесь
# rt-hook: UserPromptSubmit
# rt-hook: PostToolUse AskUserQuestion
# Requires: hooks/hook-input.sh
#
# The knowledge base of the decider. Every word of the owner — a typed message and an answer in a
# window — is written verbatim under its date into `docs/product/owner-words/<branch>.md` of a task
# branch. Off it, and while git is busy, the word waits in the git directory, and the next word on a
# task branch takes it into the base. The question of a window is written by the executor, so it
# stands on a line of its own, «Вопрос окна: …», which the decider never takes as a quotation. What
# looks like a key or a token is cut. On a task branch the base is committed at once, by its path
# alone, under the machine account and past the commit hooks: a formatter must not change a verbatim
# word, and the copy stays clean.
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
            # A block the application appends to the message, a report of a role or of a session, is not the owner's:
            # cut wherever it stands, a block on one line first, then the blank lines it leaves ahead of the word.
            local tags='(system-reminder|agent-message|side-sessions-event)'
            text="$(printf '%s' "$input" | jq -r '.prompt // ""' | sed -E "/^[[:space:]]*<$tags[ >].*<\/$tags>\$/d; /^[[:space:]]*<$tags[ >]/,/<\/$tags>\$/d" | sed '/[^[:space:]]/,$!d')"
            # A message of the application opens with its own tag; a pasted block of markup is the owner's.
            [ -n "$text" ] && ! printf '%s' "$text" | head -1 | grep -qE '^<(task-notification|agent-message|side-sessions-event|system-reminder|command-|local-command|bash-|user-prompt|ide_)' || return 1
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
word="$(printf '%s\n' "$word" | sed -E 's/(^|[^A-Za-z0-9_-])(ghp_|gho_|ghs_|github_pat_|glpat-|npm_|sk-|sk_live_|sk_test_|rk_live_|xox[bpas]-|AKIA|AIza)[A-Za-z0-9_-]{10,}/\1[ключ вырезан]/g
    s/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_.-]+/[ключ вырезан]/g; s#://[^/:@ ]+:[^@ /]+@#://[ключ вырезан]@#g; s/[0-9]{8,10}:[A-Za-z0-9_-]{35}/[ключ вырезан]/g
    s/([A-Za-z_]*([Pp]ass(word|wd)|PASSWORD|[Ss]ecret|SECRET|[Tt]oken|TOKEN)[A-Za-z_]*|[Пп]ароль)([[:space:]]*[:=][[:space:]]*|[[:space:]]+)[A-Za-z!@#$%^&*_+=.\/-]*[0-9][A-Za-z0-9!@#$%^&*_+=.\/-]*/\1\4[ключ вырезан]/g')"

# The copy the session stands in: a second working tree of the same repository writes into its own branch.
cwd="$(printf '%s' "$input" | jq -r '.cwd // ""')"
common() { git -C "$1" rev-parse --path-format=absolute --git-common-dir 2>/dev/null; }
[ -n "$cwd" ] && [ -n "$(common "$cwd")" ] && [ "$(common "$cwd")" = "$(common "$root")" ] && root="$(git -C "$cwd" rev-parse --show-toplevel)"
cd "$root" 2>/dev/null && held="$(common .)/rt-owner-words" && [ "$held" != /rt-owner-words ] || exit 0
# On a rebase HEAD is detached: the branch is the one being rebased. A detached HEAD else has no branch.
branch="$(git symbolic-ref --quiet --short HEAD 2>/dev/null)" ||
    branch="$(cat "$(git rev-parse --git-path rebase-merge/head-name)" "$(git rev-parse --git-path rebase-apply/head-name)" 2>/dev/null | sed 's#^refs/heads/##' | head -1)"
task=no
# A branch whose task folder is taken apart is done: a word said there belongs to the next work.
[ -n "$branch" ] && command -v rt_task_branch_ok >/dev/null 2>&1 && rt_task_branch_ok "$branch" >/dev/null 2>&1 && [ -d "docs/tasks/$branch" ] && task=yes
for state in MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD rebase-merge rebase-apply index.lock; do
    [ -e "$(git rev-parse --git-path "$state" 2>/dev/null)" ] && [ "$task" = yes ] && task=busy
done
stamp() { printf '### %s\n\n%s\n\n' "$(date '+%Y-%m-%d %H:%M')" "$word"; }
# Off a task branch, or while git is busy, the word waits outside the working tree: a file there stops a push, a
# rebase and a checkout. The next word on a task branch takes every waiting file into the base of that branch.
if [ "$task" != yes ]; then
    name="$branch"
    [ "$task" = busy ] || name="$(date +%Y-%m-%d)-$(printf '%s' "$input" | jq -r '.session_id // "s"' | cut -c1-8)"
    mkdir -p "$held" && stamp >>"$held/$name.md"
    exit 0
fi
dir=docs/product/owner-words
mkdir -p "$dir" || exit 0
for waiting in "$held"/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-*.md "$held/$branch.md"; do
    [ -f "$waiting" ] && cat "$waiting" >>"$dir/$branch.md" && rm -f "$waiting"
done
stamp >>"$dir/$branch.md" || exit 0
key="$(printf '%s' "$branch" | grep -oE '^[A-Z]+-[0-9]+')"
mail="${RT_COMMIT_EMAIL:-}"
[ -n "$mail" ] || mail="$(git config user.email)"
git add -- "$dir/$branch.md" 2>/dev/null &&
    git -c core.hooksPath=/dev/null -c commit.gpgsign=false -c user.name="${RT_TASK_BOT:-$(git config user.name)}" -c user.email="$mail" \
        commit -q -m "docs: слова владельца (${key:-$branch})" -- "$dir/$branch.md" >/dev/null 2>&1
exit 0
