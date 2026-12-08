#!/usr/bin/env bash
# The part of this tree's profile about its heavy steps: which steps count as heavy, and which specs
# of the admin panel's end-to-end suite a branch pays for. It is read by `project.sh` next to it,
# where the set before a push is assembled; it stands apart because that file is at the length
# limit.

# The heavy steps of this tree past the package default: the showcase snapshots raise a showcase
# and shoot it, minutes each, and the package does not know their name. The auth stand raises
# three containers and waits for Keycloak. The one command of the affected checks runs them all.
# Which specs of the admin end-to-end suite a branch pays for is chosen by the suite itself:
# `apps/message-bus-admin-e2e/e2e-specs.sh`, read by its target.
rt_push_check_heavy() {
    case "$1" in *visual-gate* | *serve:auth* | *test:affected*) return 0 ;; esac

    rt_push_check_heavy_default "$1"
}

# The paths a step of the set reads, for the steps the table of reads does not record: a line per
# path. The metrics report counts a run idle when the change touched none of them.
#
# The package hook scenarios read the hooks, the checks and the scenarios of the package, not the
# whole package: a branch that edits only the library code, a README or a spec runs them for
# nothing, eleven to nineteen minutes a run. The lint, types, tests and build of `nx affected` read
# the project roots and the root settings every project depends on: a branch of texts and rules
# alone runs them idle. The heavy steps of `rt_push_checks` are printed only for a branch that
# touched their subject, so their subject is the whole tree. A step named here by nothing has no
# subject of paths, and the report says so.
rt_push_subject() {
    case "$1" in
        # The one command reads every project of the tree, and drops the texts itself.
        *test:affected*) printf '.\n' ;;
        *'nx affected -t test-hooks'*) printf '%s\n' projects/agent-kit/assets projects/agent-kit/tests ;;
        *'nx affected -t lint typecheck test build'*)
            printf '%s\n' projects apps libs tools prisma eslint package.json pnpm-lock.yaml nx.json \
                tsconfig.base.json eslint.config.mjs jest.config.ts jest.preset.cjs vitest.workspace.ts project.json
            ;;
        *e2e* | *visual-gate* | *'docker build'* | *serve:auth*) printf '.\n' ;;
    esac
    return 0
}
