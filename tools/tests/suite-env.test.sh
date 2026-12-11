#!/usr/bin/env bash
# The environment of the sets: a variable the runner of the touched sets gives its commands does not reach
# a scenario. Covers SC-UKV-2261 of the spec `docs/specs/ui-kit-v2/snapshots`.
#
# The runner `tools/test-affected.mjs` passes the base of the branch to every command it starts; a set run
# by it inherits that base, and a scenario of a command that reads it judges the live branch instead of
# its one-off tree. The harness `lib.sh` takes the names away; this set holds the list and the harness
# in step with the runner.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the environment of the sets"

HERE="$(dirname "${BASH_SOURCE[0]}")"

seen() {
    RT_AFFECTED_BASE=bogus RT_AFFECTED_HEAD=bogus RT_SUITES_BASE=bogus bash -c '. "$1/lib.sh"; printf "%s" "${!2-}"' _ "$HERE" "$1"
}

for name in RT_AFFECTED_BASE RT_AFFECTED_HEAD RT_SUITES_BASE; do
    report "SC-UKV-2261: a set does not see $name of the runner" "$(seen "$name")" ''
done

# The object from `const env = ` to the line that ends it: a formatter may wrap it over several lines.
runner_names="$(awk '/const env = /{on=1} on{print} on && /;$/{exit}' "$TOOLS/test-affected.mjs" | grep -oE 'RT_[A-Z_]+' | sort -u)"
unset_line="$(grep -E '^unset RT_AFFECTED' "$HERE/lib.sh")"
missing=''
for name in $runner_names; do
    case " $unset_line " in *" $name "*) ;; *) missing="$missing $name" ;; esac
done
report "SC-UKV-2261: every name the runner gives is taken away by the harness" "${runner_names:+named}${missing}" 'named'

without=''
for suite in "$HERE"/*.test.sh; do
    case "$(basename "$suite")" in rename-icon-names.test.sh) continue ;; esac
    grep -q '/lib.sh"' "$suite" || without="$without $(basename "$suite")"
done
report "SC-UKV-2261: every set of the directory reads the harness" "$without" ''

suite_result "suite-env"
