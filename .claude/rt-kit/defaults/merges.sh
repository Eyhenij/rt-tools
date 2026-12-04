#!/usr/bin/env bash
# rt-kit v0.44.0 · defaults/merges.sh · 797e832ce1e0 · правится надстройкой, не здесь
# Reading the merges, the packages and the outcomes of requests of the tree: what the epic windows,
# the release and the package metrics are judged by.
#
# The package default, part of the tree profile — loaded from `project.sh`, next to which it lies. A
# separate file because together they outgrow the length limit. The three functions of the merges have
# one reader, `hooks/pull-merges.sh`; the outcomes of requests have theirs, `hooks/pull-outcomes.sh`.

# The requests for the epic windows and the release, one JSON object per line: the requests merged
# since a day and the open ones — an open request tells a task branch from an epic branch before the
# epic merges. A request into the main branch carries its files: the packages of an epic are told by
# them. The files come from the local history of the merge commit: the hosting refuses the file list
# of a large request. The shape is named in `hooks/pull-merges.sh`; a failing exit code is a broken
# read.
rt_merge_facts_default() {
    # The default asks GitHub only: a tree on Azure DevOps is «nobody to ask» until it declares its own.
    [ "$(rt_tree_host)" = azure ] && return 3
    command -v gh >/dev/null 2>&1 || return 3
    command -v jq >/dev/null 2>&1 || return 3
    fields='number,state,headRefName,baseRefName,title,mergedAt,mergeCommit'
    merged="$(gh pr list --state merged --limit 1000 --search "merged:>=$1" --json "$fields" 2>/dev/null)" || return 4
    open="$(gh pr list --state open --limit 200 --json "$fields" 2>/dev/null)" || return 4
    git fetch -q origin main 2>/dev/null
    printf '%s\n%s' "$merged" "$open" | jq -c '.[]' | while IFS= read -r pull; do
        commit="$(printf '%s' "$pull" | jq -r 'if .baseRefName == "main" then .mergeCommit.oid // empty else empty end')"
        if [ -n "$commit" ]; then
            files="$(git diff --name-only "$commit^1" "$commit" 2>/dev/null | jq -Rcs 'split("\n") | map(select(. != ""))')" || return 4
            printf '%s' "$pull" | jq -c --argjson files "$files" 'del(.mergeCommit) + {files: $files}'
        else
            printf '%s' "$pull" | jq -c 'del(.mergeCommit)'
        fi
    done
}

# The directories of the packages the tree may publish: a package manifest not marked private.
# Whether it is published is asked of the registry, not here.
rt_package_dirs_default() {
    for manifest in projects/*/package.json packages/*/package.json; do
        [ -f "$manifest" ] || continue
        [ "$(jq -r '.private // false' "$manifest" 2>/dev/null)" = true ] && continue
        dirname "$manifest"
    done
}

# The files under a package directory that are no part of the package: a code graph lies in every
# package directory, and an epic that only rebuilt the graphs changed no package.
rt_package_ignored_default() { printf '%s' '(^|/)graphify-out/'; }

rt_merge_facts() { rt_merge_facts_default "$@"; }
rt_package_dirs() { rt_package_dirs_default "$@"; }
rt_package_ignored() { rt_package_ignored_default "$@"; }

# The requests merged or closed since a day, for the package metrics: one JSON object per line. The
# default asks GitHub, and another hosting declares the function by the same shape, which is named in
# `hooks/pull-outcomes.sh`. A failing exit code means «nobody to ask», and such a tree is counted
# apart. The task comes from the title: the head of a revert request names the request, not the task.
# An epic is told by the label of its card, as the delivery guard tells it: a request carries none.
# A request never handed over counts apart, so the hosting is asked no more about it: one call per
# request made a first read of a busy tree outlive the report.
rt_pull_outcomes_default() {
    # The default asks GitHub only: a tree on Azure DevOps is «nobody to ask» until it declares its own.
    [ "$(rt_tree_host)" = azure ] && return 3
    command -v gh >/dev/null 2>&1 || return 3
    command -v jq >/dev/null 2>&1 || return 3
    list="$(gh pr list --state all --limit 1000 --search "closed:>=$1" \
        --json number,state,headRefName,title,closedAt 2>/dev/null)" || return 4
    printf '%s' "$list" | jq -c '.[] | select(.state != "OPEN")' | while IFS= read -r pull; do
        number="$(printf '%s' "$pull" | jq -r '.number')"
        head="$(printf '%s' "$pull" | jq -r '.headRefName')"
        task="$(printf '%s' "$pull" | jq -r '(.title | capture("\\[[A-Za-z]+-(?<n>[0-9]+)\\]").n)? // empty')"
        commits='[]'
        labels='[]'
        if ! command -v rt_handover_known >/dev/null 2>&1 || rt_handover_known "$head"; then
            commits="$(gh api "repos/{owner}/{repo}/pulls/$number/commits?per_page=100" \
                --jq '[.[] | {sha, tree: .commit.tree.sha, parents: (.parents | length)}]' 2>/dev/null)"
            [ -n "$commits" ] || return 4
            [ -z "$task" ] || labels="$(gh api "repos/{owner}/{repo}/issues/$task" --jq '[.labels[].name]' 2>/dev/null)"
        fi
        printf '%s' "$pull" | jq -c --argjson commits "$commits" --argjson labels "${labels:-[]}" \
            --arg task "$task" --arg epic "${RT_BOARD_EPIC_LABEL:-}" '{
            number,
            commits: $commits,
            head: .headRefName,
            merged: (.state == "MERGED"),
            closed: (.closedAt // "" | .[0:10]),
            task: (if $task == "" then null else ($task | tonumber) end),
            revert: (.title | startswith("Revert")),
            epic: ($epic != "" and ($labels | index($epic) != null))
        }'
    done
}
