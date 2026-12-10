#!/usr/bin/env bash
# rt-kit v0.50.0 · hooks/glossary-load.sh · 2f796d30e5ae · правится надстройкой, не здесь
# rt-hook: SessionStart startup|resume|compact|clear
# rt-start: 60 1000
# Requires: hooks/start-fit.sh
# SessionStart: the project glossary is named by its path on every session start, with its section of
# words never written as text within the ceiling of the part.
#
# Memory does not hold this: the glossary is read before a text is written, while the conversation
# with the owner goes on without reading — and a word from the left column of "Not written here"
# surfaces in a reply, though the files no longer have it. Here the glossary arrives before the
# first message and applies to texts and replies alike.
#
# FAIL-OPEN: no file — leave silently. The session matters more than the glossary.
# A missing command: the dispatcher says so and calls no hook.

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true

GLOSSARY="${CLAUDE_PROJECT_DIR:-.}/docs/GLOSSARY.md"
[ -f "$GLOSSARY" ] || exit 0
command -v jq >/dev/null 2>&1 || exit 0

# Where a word is introduced. The glossary may be laid out by the package — then an edit in its
# place is lost on the next layout, and until then the layout refuses the whole file. The preamble
# that every session reads must point to the override: it is the only text about the glossary that
# is guaranteed to reach the reader, and by pointing to the assembled file it would cancel
# everything said on the other layers. The correction stands one line lower, in the layout header,
# but reads as a service line of the build: it begins with a version and a digest, not with a word.
#
# The address is derived from the resource id in the header itself, not hard-coded: each tree has
# its own override directory, and a hard-coded path would lie in the first tree that keeps them
# differently. No header — the glossary belongs to the tree as a whole, and "introduced right here"
# is true as it is.
header="$(head -1 "$GLOSSARY" 2>/dev/null)"
resource="$(printf '%s' "$header" | sed -n 's/.*rt-kit v[^ ]* · \([^ ]*\) · .*/\1/p')"

if [ -n "$resource" ]; then
    where="$(printf 'The glossary is laid out by the package and is not edited in place: a new word goes to the override\n.claude/rt-kit/overrides/%s — it merges by `## ` section and survives the layout.\n' "$resource")"
else
    where='The glossary belongs to the tree as a whole: a new word is added right here, by the same edit.
'
fi

# The whole glossary is far past the start limit of the host: it is given by its path, and only the
# section of words that are never written comes as text — within the ceiling of the part, else by
# path too.
# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/start-fit.sh" 2>/dev/null || exit 0
ceiling="$(rt_start_ceiling "${BASH_SOURCE[0]}")"
banned="$(LC_ALL=C awk '/^## (Not written here|Так не пишем)$/{f=1} f&&/^## /&&!/^## (Not written here|Так не пишем)$/{exit} f' "$GLOSSARY")"
{
    printf 'PROJECT GLOSSARY — `docs/GLOSSARY.md`: read it before a word it may hold. A word from there is used in\n'
    printf 'its meaning, in files and in replies alike; a word not there is introduced by the change that first uses it.\n'
    printf '%s' "$where"
    if [ -n "$banned" ]; then
        head_len="$(rt_start_length "$(printf 'PROJECT GLOSSARY — x\n%s' "$where")")"
        printf '\n%s' "$(rt_start_fit "$((ceiling - head_len - 250))" 'Its section of words never written' "$banned" 'docs/GLOSSARY.md')"
    fi
} | jq -Rs '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:.}}'
