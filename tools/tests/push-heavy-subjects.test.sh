#!/usr/bin/env bash
# The scenarios of the heavy-step choice before a push: which subjects a branch's paths fall into
# and which heavy steps each subject pays for.
#
# Why they exist. The sign lives in `.claude/rt-kit/project.sh` and is run on this tree — that is,
# on the paths that lie here today. A subject it maps wrongly stays silent until a branch touches
# exactly those paths, and then the miss arrives as somebody else's red run a day later: the kit
# carried a font, the showcase frames were re-taken, the admin screens were never compared, and
# 23 of them diverged (task RT-2257).
#
# The admin draws with the second kit's styles — one line of `@use` in its root styling file — so
# an edit of that kit pays for the admin's end-to-end suite. This is exactly what the sign forgot.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the heavy steps a branch pays for"

ROOT="$(cd "$TOOLS/.." && pwd)"

# The set before a push with a base, as the profile prints it.
set_of() {
    (
        cd "$ROOT" || exit 1
        # shellcheck disable=SC1091
        . .claude/rt-kit/project.sh
        rt_push_checks "$1" 2>/dev/null
    )
}

# Covers SC-UKV-1911 of the spec `docs/specs/ui-kit-v2/snapshots`. The heavy steps are the targets
# of the one command: it shoots the stories the branch touched, runs the end-to-end suites, the
# images and the migrations of the projects the change reaches, the same the pipeline calls.
report "the set names one command of the affected checks with its base" \
    "$(set_of origin/base | grep -cxF 'pnpm run test:affected -- --base=origin/base')" '1'
report "the set names no heavy step of its own" \
    "$(set_of origin/base | grep -cE 'visual-gate|nx run|nx affected|docker build|tools/tests/run\.sh|lint:styles')" '0'
report "a set without a base names the command without one" \
    "$(set_of '' | grep -cxF 'pnpm run test:affected')" '1'
report "the command is a heavy step of the set" \
    "$(cd "$ROOT" && . .claude/rt-kit/defaults/push.sh && . .claude/rt-kit/project-heavy.sh && rt_push_check_heavy 'pnpm run test:affected -- --base=x' && echo yes)" 'yes'

# The subjects of a commit that touched the named paths, read from a real diff in a scratch repository.
touched_by() {
    (
        scratch="$(mktemp -d)"
        trap 'rm -rf "$scratch"' EXIT
        cd "$scratch" || exit 1
        git init -q && git -c user.name=t -c user.email=t@t commit -q --allow-empty -m base
        for path in "$@"; do mkdir -p "$(dirname "$path")" && printf '{}\n' > "$path"; done
        git add -A && git -c user.name=t -c user.email=t@t commit -q -m touched
        # shellcheck disable=SC1091
        . "$ROOT/.claude/rt-kit/project.sh"
        rt_push_touched HEAD~1 HEAD
    )
}

# A code graph is data the session reads. Before it had a case of its own, a rebuilt root graph fell
# into the general case and raised the whole heavy set, and a project graph raised its project's.
report "a rebuilt code graph raises no heavy step" \
    "$(touched_by graphify-out/graph.json projects/utils/graphify-out/graph.json \
        projects/ui-kit-v2/graphify-out/graph.json apps/message-bus/graphify-out/graph.json)" ''
# A package no application imports and the pipeline files have no heavy step of their own: the
# checks of the touched projects cover them. Before, they fell into the general case and a branch
# of one such file ran the end-to-end suite, both images, the frames and the entry stand.
report "a package nothing imports raises no heavy step" \
    "$(touched_by projects/ai-chat-protocol/src/lib/x.ts projects/cms-server/src/x.ts)" ''
report "a pipeline file raises no heavy step" \
    "$(touched_by .github/workflows/ci.yml)" ''
report "a script and a probe of the snapshot step raise the frames" \
    "$(touched_by tools/visual/affected-stories.mjs):$(touched_by tools/visual/story-graph.mjs):$(touched_by tools/visual/snapshot-icon-probe.mjs)" 'show2:show2:show2'
report "the root settings still raise the whole set" \
    "$(touched_by package.json)" 'everything'
report "a package the applications take as sources still raises the whole set" \
    "$(touched_by projects/utils/src/x.ts)" 'everything'
report "the code next to a graph still raises its subject" \
    "$(touched_by projects/ui-kit-v2/graphify-out/graph.json projects/ui-kit-v2/src/x.ts)" 'kit2'

# The specs of the admin end-to-end suite a commit that touched the named paths pays for, read from
# a real diff in a scratch repository by the suite's own choice, the one its target reads.
e2e_step_for() {
    (
        scratch="$(mktemp -d)"
        trap 'rm -rf "$scratch"' EXIT
        cd "$scratch" || exit 1
        git init -q && git -c user.name=t -c user.email=t@t commit -q --allow-empty -m base
        for path in "$@"; do mkdir -p "$(dirname "$path")" && printf '{}\n' > "$path"; done
        git add -A && git -c user.name=t -c user.email=t@t commit -q -m touched
        RT_AFFECTED_BASE=HEAD~1 RT_AFFECTED_HEAD=HEAD bash "$ROOT/apps/message-bus-admin-e2e/e2e-specs.sh"
    )
}

E2E_FULL='all'
E2E_USAGE='src/usage-section.spec.ts src/quality-section.spec.ts src/quality.narrow.spec.ts'

# RT-3287: an edit of the usage section ran all 168 tests and went over the step's time limit.
report "the usage code pays for the specs of usage and quality, not the whole suite" \
    "$(e2e_step_for libs/message-bus-api/observations/feature/src/lib/usage-read.controller.ts \
        libs/message-bus-admin/usage/feature/list/src/lib/admin-usage-list.component.html)" "$E2E_USAGE"
report "a changed end-to-end spec calls for itself" \
    "$(e2e_step_for apps/message-bus-admin-e2e/src/invites-list.spec.ts)" 'src/invites-list.spec.ts'
report "a unit spec and a text add no spec of their own" \
    "$(e2e_step_for libs/message-bus-api/observations/feature/src/lib/usage-read.controller.spec.ts \
        docs/specs/message-bus/usage/spec.md libs/message-bus-admin/usage/data-access/src/lib/usage-digest.store.ts)" "$E2E_USAGE"
report "a section with no named specs runs the whole suite" \
    "$(e2e_step_for libs/message-bus-admin/usage/data-access/src/lib/usage-digest.store.ts \
        libs/message-bus-admin/invites/feature/src/lib/x.ts)" "$E2E_FULL"
report "the shared code of the receiver runs the whole suite" \
    "$(e2e_step_for libs/message-bus-api/persistence/src/lib/x.ts)" "$E2E_FULL"
report "the stand of the suite runs the whole suite" \
    "$(e2e_step_for apps/message-bus-admin-e2e/stand/seed-observations.mjs)" "$E2E_FULL"
report "the browser script of the step runs the whole suite" \
    "$(e2e_step_for tools/shot/shot-browser.mjs libs/message-bus-admin/usage/x.ts)" "$E2E_FULL"
report "no base runs the whole suite" \
    "$(cd "$ROOT" && RT_AFFECTED_BASE='' bash apps/message-bus-admin-e2e/e2e-specs.sh)" "$E2E_FULL"

# RT-3630: the mark of the scenarios of the tree's checks. The key of the step before and after a
# commit of one path, taken by the profile of this tree in a scratch repository.
key_after() {
    (
        scratch="$(mktemp -d)"
        trap 'rm -rf "$scratch"' EXIT
        cd "$scratch" || exit 1
        git init -q && printf 'a\n' > a.txt && git add -A && git -c user.name=t -c user.email=t@t commit -q -m base
        # shellcheck disable=SC1091
        . "$ROOT/.claude/rt-kit/project.sh"
        # shellcheck disable=SC1091
        . "$ROOT/.claude/hooks/git-guard-push-marks.sh"
        step='pnpm run test:affected -- --base=origin/base'
        before="$(rt_push_mark_key "$step" '')"
        mkdir -p "$(dirname "$1")" && printf 'b\n' > "$1" && git add -A
        git -c user.name=t -c user.email=t@t commit -q -m touched
        after="$(rt_push_mark_key "$step" '')"
        if [ -z "$before" ]; then printf 'no key'; elif [ "$before" = "$after" ]; then printf 'kept'; else printf 'lost'; fi
    )
}
for path in docs/plans/x.md docs/archive/RT-1-x.md docs/tasks/RT-1-x/progress.md docs/tasks/_draft-x/grill.md \
    .claude/rt-kit/assignments.md; do
    report "a commit of $path keeps the mark of the scenarios" "$(key_after "$path")" kept
done
for path in docs/specs/ui-kit-v2/spec.md tools/check-x.mjs tools/tests/x.test.sh docs/tasks/_template/plan.md README.md; do
    report "a commit of $path takes it away" "$(key_after "$path")" lost
done

# RT-4023: the admin panel image and the imports of the packages go only by the touch of their paths.
# A scratch repository: the base commit is the ref `base`, then a commit of the paths named.
branch_with() {
    scratch="$(mktemp -d)"
    cd "$scratch" || exit 1
    git init -q && mkdir -p tools && cp "$ROOT/tools/web-image-needed.sh" "$ROOT/tools/check-package-imports.mjs" tools/
    printf 'a\n' > a.txt && git add -A && git -c user.name=t -c user.email=t@t commit -q -m base && git branch -q base
    for path in "$@"; do mkdir -p "$(dirname "$path")" && printf 'b\n' >> "$path"; done
    git add -A && git -c user.name=t -c user.email=t@t commit -q -m touched
}
web_needed() { (branch_with "${@:2}" && bash tools/web-image-needed.sh "$1" > /dev/null 2>&1; echo $?; rm -rf "$scratch"); }
report "a receiver edit needs no admin panel image" "$(web_needed base apps/message-bus/main.ts)" 1
report "a receiver edit with a task text needs no admin panel image" "$(web_needed base apps/message-bus/main.ts docs/tasks/x/plan.md)" 1
report "an admin panel edit needs the image" "$(web_needed base apps/message-bus-admin/x.ts)" 0
report "a schema edit needs the image: the install generates the storage client" "$(web_needed base prisma/schema.prisma)" 0
report "a base that does not exist needs the image" "$(web_needed nope apps/message-bus/main.ts)" 0
# A move is read as a removal and an addition: the path the file left counts too.
moved() {
    (branch_with "$2" && git branch -qf base && mkdir -p "$(dirname "$3")" && git mv "$2" "$3" && git -c user.name=t -c user.email=t@t commit -qm moved
        if [ "$1" = web ]; then bash tools/web-image-needed.sh base > /dev/null 2>&1; echo $?
        else RT_PROJECTS_DIR="$scratch/none" node tools/check-package-imports.mjs --base=base 2>&1 | grep -c 'skipped — no package touched'; fi
        rm -rf "$scratch")
}
report "an admin panel file moved into the receiver needs the image" "$(moved web apps/message-bus-admin/x.ts apps/message-bus/x.ts)" 0
report "a package file moved into the texts judges the imports" "$(moved imports projects/x/a.ts docs/a.ts)" 0
# The images are built by the target `deploy:image`, which the push set and the pipeline both reach
# through `test:affected`; the command gets the base in `RT_AFFECTED_BASE`. The case runs the image
# command of the target with `docker` replaced, so it says whether the admin panel image is built.
web_step() {
    (branch_with "${@:2}" && mkdir -p stub && printf '#!/bin/sh\necho "docker $*"\n' > stub/docker && chmod +x stub/docker \
        && command="$(node -e 'console.log(require(process.argv[1]).targets.image.options.commands[1])' "$ROOT/deploy/project.json")" \
        && RT_AFFECTED_BASE="$1" PATH="$scratch/stub:$PATH" sh -c "$command" | grep -cF 'message-bus-web.Dockerfile'; rm -rf "$scratch")
}
report "the set builds no admin panel image on a receiver branch" "$(web_step base apps/message-bus/main.ts)" 0
report "the set builds the admin panel image on an admin panel branch" "$(web_step base apps/message-bus-admin/x.ts)" 1
report "the set builds the admin panel image with no base" "$(web_step '' apps/message-bus/main.ts)" 1
report "the receiver image is built on a receiver branch" \
    "$(node -e 'console.log(require(process.argv[1]).targets.image.options.commands[0])' "$ROOT/deploy/project.json" | grep -c 'message-bus.Dockerfile')" 1
imports_skip() {
    (branch_with "${@:2}" && RT_PROJECTS_DIR="$scratch/none" node tools/check-package-imports.mjs --base="$1" 2>&1 | grep -c 'skipped — no package touched'; rm -rf "$scratch")
}
report "a text branch skips the imports of the packages" "$(imports_skip base docs/a.md)" 1
report "a tools branch skips the imports of the packages" "$(imports_skip base tools/x.mjs apps/message-bus/main.ts)" 1
report "a package edit judges the imports" "$(imports_skip base projects/x/src/a.ts)" 0
report "an edit of the check itself judges the imports" "$(imports_skip base tools/check-package-imports.mjs)" 0
report "a base that does not exist is refused with code 2" \
    "$(branch_with docs/a.md && node tools/check-package-imports.mjs --base=nope > /dev/null 2>&1; echo $?; rm -rf "$scratch")" 2
report "the set and the pipeline call the imports with a base" \
    "$(cd "$ROOT" && . .claude/rt-kit/project.sh && rt_push_checks origin/base 2>/dev/null | grep -cxF 'node tools/check-package-imports.mjs --base=origin/base')$(grep -c 'check-package-imports.mjs --base=origin/main' "$ROOT/.github/workflows/ci.yml")" 11

suite_result "the heavy steps a branch pays for"
