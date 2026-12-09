#!/usr/bin/env bash
# Does a branch need the build of the admin panel image (`deploy/message-bus-web.Dockerfile`) against
# its base. One answer for the push set and the pipeline: both build the images by the target `image`
# of `deploy/project.json` through `test:affected`, which passes the base in `RT_AFFECTED_BASE`.
#
#   bash tools/web-image-needed.sh <base>
#
# Code 1 — not needed: every changed path is the receiver alone (`apps/message-bus/`,
# `libs/message-bus-api/`, `deploy/message-bus.Dockerfile`, `apps/message-bus-admin-e2e/`) or a text
# the build does not read (`docs/`, `*.md`, `.claude/`). Code 0 — needed: any other path, `prisma/`
# included, since the install of the image ends with the generation of the storage client. No base, a
# base that does not exist or a failed diff: code 0, the image is built.

web_image_needed() {
    local base="$1" files
    [ -n "$base" ] || return 0
    files="$(git diff --no-renames --name-only "$base...HEAD" 2>/dev/null)" || return 0
    printf '%s\n' "$files" | grep -v '^$' \
        | grep -qvE '^(apps/message-bus/|libs/message-bus-api/|deploy/message-bus\.Dockerfile$|apps/message-bus-admin-e2e/|docs/|\.claude/)|\.md$' \
        && return 0
    return 1
}

web_image_needed "$1"
