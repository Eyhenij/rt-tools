#!/usr/bin/env bash
# rt-kit v0.46.0 · hooks/start-fit.sh · 2495d4ca673a · правится надстройкой, не здесь
# NOT a guard: it has no `rt-hook:` declaration and hooks into no agent event.
# A part of the start output within its ceiling, or its path.
#
# The host takes the answer of the start whole only up to its limit; past it the answer goes into a
# file and the session sees its first two kilobytes. So every start hook holds its part to the
# ceiling it declares by `# rt-start: <place> <ceiling>`, and a part past it is given by the path of
# the file it lives in: the session reads that file, nothing is cut in the middle of a line.
# Characters are counted, as the host counts them. It attaches nothing.

# The ceiling the start hook $1 declares, 0 when it declares none.
rt_start_ceiling() {
    local ceiling
    ceiling="$(sed -nE 's/^# rt-start: [0-9]+ ([0-9]+)$/\1/p' "$1" 2>/dev/null | head -n 1)"
    printf '%s' "${ceiling:-0}"
}

# A UTF-8 locale the machine has, `C.UTF-8` first: under a locale it lacks `wc -m` counts bytes, and
# a Russian part would read as twice its length.
_rt_start_locale() {
    local found
    found="$(locale -a 2>/dev/null | grep -iE '^C\.utf-?8$' | head -n 1)"
    [ -n "$found" ] || found="$(locale -a 2>/dev/null | grep -iE '\.utf-?8$' | head -n 1)"
    printf '%s' "${found:-en_US.UTF-8}"
}

# The length of the text $1 in characters.
rt_start_length() {
    printf '%s' "$1" | LC_ALL="$(_rt_start_locale)" wc -m | tr -d ' '
}

# Prints the text $3 when it holds within the ceiling $1, else one line that names the part $2 and the
# path $4 to read it from. An empty text prints nothing.
#   rt_start_fit <ceiling> <name of the part> <text> <path>
rt_start_fit() {
    [ -n "$3" ] || return 0
    if [ "$(rt_start_length "$3")" -le "$1" ] 2>/dev/null; then
        printf '%s' "$3"
    else
        printf '%s does not fit its start ceiling of %s characters: read it whole — %s' "$2" "$1" "$4"
    fi
}
