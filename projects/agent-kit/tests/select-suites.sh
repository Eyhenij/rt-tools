#!/usr/bin/env bash
# Which scenario files a package change reaches. Reads the changed paths, one per line, from the
# repository root; prints the scenario files to run, or nothing when every file must run.
#
# A change of scenario files, of their shared files and of the assets is narrowed. A file reaches a
# hook by naming it, or by naming a hook that sources it, to any depth; it reaches the defaults by
# naming them, or by running a hook that loads them. The edited guard keeps all its scenarios, so a
# moved boundary is still caught. Any other path of the package — the harness `run.sh` and `lib.sh`,
# the sources — runs all; a file of the assets nobody names prints `none`.
# On 13.11.2026 a change of three hooks ran all 130 files for 261 s, while 45 reached the change.
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 0

rt_select_suites() {
local changed names defaults prev n h b
changed="$(grep '^projects/agent-kit/')"
[ -n "$changed" ] || return 0
printf '%s\n' "$changed" |
    grep -qvE '^projects/agent-kit/(tests/[^/]*\.sh|assets/.+)$' && return 0
# The harness every scenario runs under reaches them all.
printf '%s\n' "$changed" | grep -qE '^projects/agent-kit/tests/(run|lib|select-suites)\.sh$' && return 0
# The task flow loads its measurers by a key of the state table, not by a file name the search could
# follow: a file of it reaches every scenario that runs the flow.
local flow=''
printf '%s\n' "$changed" | grep -q '^projects/agent-kit/assets/task-flow/' && flow=1

names="$(printf '%s\n' "$changed" | sed -n 's#^projects/agent-kit/assets/hooks/\(.*\)\.sh$#\1#p')"

# Any other file of the assets reaches the scenarios that name it, and those that name a hook or a
# check naming it, to any depth. A text of the package also reaches the scenarios that read its
# directory. A file nobody names reaches none: the answer is `none`.
local files prevf f g dirs
# A shared file of the scenarios reaches the scenarios that source it by name.
files="$(printf '%s\n' "$changed" | grep -E '^projects/agent-kit/(assets/|tests/[^/]*\.sh$)' | grep -vE '^projects/agent-kit/(assets/(hooks|defaults)/[^/]*|tests/[^/]*\.test)\.sh$' | sed 's#.*/##')"
dirs="$(printf '%s\n' "$changed" | grep -E '^projects/agent-kit/assets/.+\.(md|json)$' | sed -n 's#^projects/agent-kit/\(assets/[^/]*\)/.*#\1#p' | sort -u)"
prevf=""
while [ "$files" != "$prevf" ]; do
    prevf="$files"
    for f in $files; do
        for g in $(grep -rlF -- "$f" ../assets/hooks ../assets/checks 2>/dev/null); do
            g="$(basename "$g")"
            case " $(printf '%s ' $files) " in *" $g "*) ;; *) files="$files $g" ;; esac
        done
    done
done
for f in $files; do
    case "$f" in *.sh) [ -f "../assets/hooks/$f" ] && names="$names ${f%.sh}" ;; esac
done
defaults=""
printf '%s\n' "$changed" | grep -q '^projects/agent-kit/assets/defaults/' && defaults=1
[ -n "$defaults" ] && names="$names $(grep -l 'defaults/' ../assets/hooks/*.sh | sed 's#.*/##; s#\.sh$##')"

prev=""
while [ "$names" != "$prev" ]; do
    prev="$names"
    for n in $names; do
        for h in $(grep -l -- "$n\.sh" ../assets/hooks/*.sh 2>/dev/null); do
            b="$(basename "$h" .sh)"
            case " $names " in *" $b "*) ;; *) names="$names $b" ;; esac
        done
    done
done

{
    printf '%s\n' "$changed" | sed -n 's#^projects/agent-kit/tests/##p' | while read -r f; do [ -f "$f" ] && printf '%s\n' "$f"; done
    for n in $names; do grep -l -- "$n" ./*.test.sh | sed 's#^\./##'; done
    for f in $files; do grep -lF -- "$f" ./*.test.sh | sed 's#^\./##'; done
    for d in $dirs; do grep -lF -- "$d" ./*.test.sh | sed 's#^\./##'; done
    [ -n "$flow" ] && grep -lE 'task-flow-script|task-flow/' ./*.test.sh | sed 's#^\./##'
    [ -n "$defaults" ] && grep -l 'DEFAULTS\|defaults/' ./*.test.sh | sed 's#^\./##'
    # The decision table describes every hook: an edit of any of them may break its row.
    [ -n "$names" ] && [ -f decision-table.test.sh ] && printf '%s\n' decision-table.test.sh
    # The kind of the hooks judges every hook file, a new one first of all: whether it declares its
    # event, has a suite, and runs on saved data if it reads the record.
    [ -n "$names" ] && [ -f hooks-kind.test.sh ] && printf '%s\n' hooks-kind.test.sh
} 2>/dev/null | sort -u | awk '{ print } END { if (NR == 0) print "none" }'
}

rt_select_suites
