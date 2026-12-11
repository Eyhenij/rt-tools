#!/usr/bin/env bash
# rt-kit v0.52.0 · hooks/turn-entry-load.sh · 078c728dd2e6 · правится надстройкой, не здесь
# rt-hook: SessionStart startup|resume|compact|clear
# rt-start: 30 5400
# Requires: hooks/handoff-write.sh, hooks/start-fit.sh
# SessionStart: the handover of the previous session and the turn map travel into the context on
# every start.
#
# The handover is written by a hook before the compaction — and there its path ended: nobody could
# read it, and it was a person who put it into the new session. Written and not read, it equals not
# written.
#
# The second thing a session after a compaction does not know is how work is conducted here. The
# list of states with their mandatory actions lies in the rule, and after a compaction the rule is
# not loaded: as its first move the session goes to read it whole, that is, spends on restoring the
# order the very part of the window the compaction happened for. The map answers that question
# before it is asked.
#
# This is served on all four starts, not only after a compaction: a session after a break and a
# session after a clear begin from the same empty place, and the difference between them is not
# visible to the executor.
#
# FAIL-OPEN: not a git repository, no branch, no handover directory, no map, an unreadable file —
# the hook exits with zero and says nothing about the part that is missing. It never refuses the
# start: the session matters more than the context.

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true

ROOT="${CLAUDE_PROJECT_DIR:-.}"
cd "$ROOT" 2>/dev/null || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/facts.sh" 2>/dev/null
branch="$(rt_fact_branch)"

# The tree profile: first the package default, and over it the project override, if there is one.
rt_hooks_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for profile in "$rt_hooks_dir/../rt-kit/defaults/project.sh" "$rt_hooks_dir/../defaults/project.sh" \
    "$ROOT/.claude/rt-kit/defaults/project.sh" "$ROOT/.claude/rt-kit/project.sh"; do
    # shellcheck disable=SC1090
    [ -f "$profile" ] && . "$profile" 2>/dev/null
done

handoff_dir="${RT_HANDOFF_DIR:-.claude/handoff}"
map="$rt_hooks_dir/../rt-kit/defaults/turn-map.md"
[ -f "$map" ] || map="$ROOT/.claude/rt-kit/defaults/turn-map.md"

# The handover is taken by the name of the current branch. Someone else's, served as one's own,
# describes work that is not in this tree — so both the section and the file are looked for by the
# branch, not picked out of the directory.
#
# There are two places, and one order between them. The handover of a branch with a task folder lies
# as a section of its progress: it is committed and travels with the branch, so it survives a move
# to another machine. A file outside the tree is the fallback: for work without a task folder the
# section has nowhere to lie. Once the section is found, any other file is not read: it is the same
# handover, and the second copy is older than the first. A `workcopy` tree (`flow.taskFolder`) commits
# no progress: the section lies on disk of this copy only.
tasks_dir="${RT_TASKS_DIR:-docs/tasks}"
progress=''
[ -n "$branch" ] && progress="$ROOT/$tasks_dir/$branch/progress.md"

section=''
if [ -n "$progress" ] && [ -r "$progress" ]; then
    # Comparison by bytes: under a locale with national settings this system's `awk` counts
    # different Cyrillic headings equal, and the entry would read the first heading it met as the
    # handover section.
    section="$(LC_ALL=C awk '
        $0 == "## Handover of the session" || $0 == "## Передача захода" { skip = 1; next }
        skip && /^## / { skip = 0 }
        skip { print }
    ' "$progress" 2>/dev/null)"
fi

handoff=''
[ -n "$branch" ] && handoff="$ROOT/$handoff_dir/$branch.md"

# A file the hook wrote in place of the section while a push set of this copy ran is the fresher
# handover: its first line says so, and the hook removes it when it writes the section again. A file
# without that line — of the session-closing command, or older than the line — loses to the section.
# It stays after the read: removed here, it would be lost to a session that ends with no compaction,
# and the stale section would come back.
fresher_handoff=''
[ -n "$handoff" ] && [ -n "$RT_HANDOFF_UNDER_SET" ] && [ "$(head -1 "$handoff" 2>/dev/null)" = "$RT_HANDOFF_UNDER_SET" ] \
    && fresher_handoff="$handoff"

# The handover comes right after «Where we stand» and keeps within its own ceiling, the map after it
# within its own; a part past its ceiling is given by its path. The ceilings: `RT_START_HANDOFF`
# characters for the handover (4500 by default), the rest of the ceiling of this hook for the map.
# The handover never takes more than the ceiling of this hook less 400 characters, the room of the
# map's path line and the separators: the layout sums the declared ceilings only.
# shellcheck disable=SC1091
. "$rt_hooks_dir/start-fit.sh" 2>/dev/null || exit 0
ceiling="$(rt_start_ceiling "${BASH_SOURCE[0]}")"
handoff_ceiling="${RT_START_HANDOFF:-4500}"
case "$handoff_ceiling" in '' | *[!0-9]*) handoff_ceiling=4500 ;; esac
[ "$handoff_ceiling" -gt "$((ceiling - 400))" ] && handoff_ceiling="$((ceiling - 400))"
said_note='Written by the previous session for the minute it was put together; a command of this turn outranks it.'
part=''
if [ -n "$section" ] && [ -z "$fresher_handoff" ]; then
    part="$(rt_start_fit "$handoff_ceiling" 'The handover of the previous session' \
        "$(printf 'HANDOVER OF THE PREVIOUS SESSION — the section of `%s/%s/progress.md`. %s\n\n%s' "$tasks_dir" "$branch" "$said_note" "$section")" \
        "$tasks_dir/$branch/progress.md, section «Handover of the session»")"
elif [ -n "$handoff" ] && [ -r "$handoff" ]; then
    part="$(rt_start_fit "$handoff_ceiling" 'The handover of the previous session' \
        "$(printf 'HANDOVER OF THE PREVIOUS SESSION — `%s/%s.md`. %s\n\n%s' "$handoff_dir" "$branch" "$said_note" "$(cat "$handoff" 2>/dev/null)")" \
        "$handoff_dir/$branch.md")"
fi
[ -n "$part" ] && printf '%s\n\n' "$part"

# The map keeps within the rest of the ceiling, or within `RT_START_MAP` characters when the tree sets
# a lower number: zero gives the map by its path. An empty or non-numeric value is no setting.
if [ -r "$map" ]; then
    used="$(rt_start_length "$part")"
    map_ceiling="$((ceiling - used - 4))"
    case "${RT_START_MAP:-}" in '' | *[!0-9]*) ;; *) [ "$RT_START_MAP" -lt "$map_ceiling" ] && map_ceiling="$RT_START_MAP" ;; esac
    rt_start_fit "$map_ceiling" 'The turn map — the work states and what a turn ends with —' \
        "$(printf 'TURN MAP — the work states and what a turn ends with, a digest of the rule of work conduct.\n\n%s' "$(cat "$map" 2>/dev/null)")" \
        "${map#"$ROOT"/}"
    printf '\n'
fi

exit 0
