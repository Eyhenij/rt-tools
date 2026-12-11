#!/usr/bin/env bash
# rt-kit v0.52.0 · defaults/branch.sh · dd63e5946de6 · правится надстройкой, не здесь
# The form of a task branch: whether a name is fit, and the task number in it.
#
# The package default, part of the tree profile — loaded from `project.sh`, next to which it lies. A
# separate file because together they outgrow the length limit, and these two functions are asked
# together: the guards of the branch name and of the PR title.

# The kinds of edit a branch of the form `type/key-number` opens with; `checks/flow-profile.mjs` carries
# the same list.
RT_BRANCH_TYPES='feat|feature|fix|bugfix|refactor|docs|chore|style|perf|test|build|ci|hotfix|release'

# The name of a branch from which a PR may be opened: the task number stands in the name. The prefix
# is either the kind of edit or the work queue label: both forms carry the number, and that is what
# is needed.
#
# The tail after the number is lowercase and hyphenated. A branch name is read by eye in a list and
# typed by hand, and case in it distinguishes two branches that differ only by it — and the one
# needed is not found at the first switch.
#
# A tree whose profile names the form `type/key-number` takes `fix/RT-7` and nothing else: the kind of
# edit, a slash, the task key and the number, with no tail.
rt_task_branch_ok_default() {
    if [ "$(rt_flow_field branch key-number-slug)" = type/key-number ]; then
        printf '%s' "$1" | grep -qE "^(${RT_BRANCH_TYPES})/[A-Z]+-[0-9]+\$"
        return
    fi
    printf '%s' "$1" \
        | grep -qE '^([A-Z]+-)?[0-9]+-[a-z0-9][a-z0-9-]*$|^(feat|fix|refactor|docs|chore|style|perf|test|build|ci)/[0-9]+-[a-z0-9][a-z0-9-]*$'
}

# The task number from the branch name. A second question to the same name: the form answers "is it
# fit", this one — "what is it", and they cannot be folded into one: one returns a code, the other a
# string.
#
# The forms are the same the form check above knows: the prefix is either the task key with a
# hyphen, or the kind of edit with a slash, or there is none at all. Having drifted from it, the
# parse would leave the form lawful and the number empty — and the check of the branch number
# against the PR title number would be skipped silently while looking matched.
#
# The tail after the number is deliberately not judged here. `RT-9_guest` is a miss in the
# separator, not a deliberately taskless branch, and the number has to be taken out of it so that
# the name form has something to be checked against. Requiring the hyphen left such a name without a
# number, and the guard let it through as a trial branch.
rt_task_branch_number_default() {
    if [ "$(rt_flow_field branch key-number-slug)" = type/key-number ]; then
        printf '%s' "$1" | sed -nE "s#^(${RT_BRANCH_TYPES})/[A-Z]+-([0-9]+)\$#\\2#p"
        return
    fi
    printf '%s' "$1" | sed -nE 's#^([A-Za-z]+[-/])?([0-9]+).*#\2#p'
}
