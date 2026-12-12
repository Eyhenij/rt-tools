#!/usr/bin/env bash
# The part of this tree's profile about texts: which paths a step of the set does not read. It is
# read by `project.sh` next to it, where the set before a push is assembled; it stands apart because
# that file is at the length limit. A branch of texts alone runs no step of the builder: the one
# command of the affected checks drops the texts itself (`tools/test-affected.mjs:codePaths`).

# Whether the branch touched only texts. A zero code — only texts, otherwise — code.
#
# An empty list of what was touched does not count as a textual edit: there is nothing to compare
# against, and silence here would read as "there is nothing to change".
rt_push_docs_only() {
    changed="$(git diff --no-renames --name-only "$1"...HEAD 2>/dev/null)"
    [ -z "$changed" ] && return 1
    printf '%s\n' "$changed" | grep -qvE '(^docs/|\.md$)' && return 1

    return 0
}

# The paths a check of the set does not read, as path specs — one per line. The mark of such a check
# stays in force over a commit of these paths alone: the task folder taken apart by the last commit
# of a branch and a line in the plan of an epic no longer run a step over code it just judged.
#
# Named for the steps of the builder, the styles linter and the heavy steps — frames, end-to-end
# suites, stands and image builds — and by the same narrow sign as a branch of texts. The checks of
# texts and of the tree are not named: they are what reads such a commit.
#
# The scenarios of the tree's checks work in fixtures of their own and open no record of this tree:
# with those paths taken away, and with garbage in their place, they gave the same count of green ones.
# The markdown files of the root stay in their key. A commit of the progress ran them again, 83 s.
rt_push_check_unread() {
    case "$1" in
        *'tools/tests/run.sh'* | *test:affected*)
            printf '%s\n' ':(top,exclude)docs/plans' ':(top,exclude)docs/archive' \
                ':(top,exclude,glob)docs/tasks/RT-*/**' ':(top,exclude,glob)docs/tasks/_draft-*/**' \
                ':(top,exclude).claude/rt-kit/assignments.md'
            ;;
        *'nx affected'* | *'lint:styles'* | *visual-gate* | *':e2e'* | *'serve:auth'* | *'docker build'*)
            printf '%s\n' ':(top,exclude)docs/plans' ':(top,exclude)docs/archive' \
                ':(top,exclude,glob)docs/tasks/RT-*/**' ':(top,exclude,glob)docs/tasks/_draft-*/**' \
                ':(top,exclude,glob)*.md' ':(top,exclude).claude/rt-kit/assignments.md'
            ;;
    esac
}

# The time limit of each step lies next to this file: the profile is at its length limit.
# shellcheck disable=SC1091
. "$(dirname "${BASH_SOURCE[0]}")/project-budget.sh" 2>/dev/null || true
