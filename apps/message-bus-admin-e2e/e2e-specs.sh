#!/usr/bin/env bash
# Which specs of the admin end-to-end suite a change pays for: prints `all`, or the specs of the
# sections its code reaches, separated by spaces and relative to this suite. The suite holds 168
# tests, and an edit of one section ran all of them: the step went over its time limit on a branch
# that needed 19 (RT-3287).
#
# The change is read from `RT_AFFECTED_BASE` to `RT_AFFECTED_HEAD` (HEAD by default). No base, or a
# diff that cannot be read, is `all`. A section is named here only when it is known which specs walk
# it; every other path of the receiver and of the admin is `all`: an unknown path reads as "it could
# have touched any screen". A unit spec calls for no end-to-end spec; a changed end-to-end spec calls
# for itself. The usage code serves two sections: «Использование» also reads and draws «Качество».
set -u

usage='src/usage-section.spec.ts src/quality-section.spec.ts src/quality.narrow.spec.ts'
quality='src/quality-section.spec.ts src/quality.narrow.spec.ts'

changed=''
if [ -n "${RT_AFFECTED_BASE:-}" ]; then
    changed="$(git diff --no-renames --name-only "$RT_AFFECTED_BASE...${RT_AFFECTED_HEAD:-HEAD}" 2>/dev/null)" || changed=''
fi
[ -n "$changed" ] || { echo all; exit 0; }

specs=''
for f in $changed; do
    case "$f" in
        # The browser of the step itself runs every spec.
        tools/shot/*) echo all; exit 0 ;;
        docs/*|*.md|.claude/*|projects/agent-kit/*|tools/*|graphify-out/*|*/graphify-out/*|.prettierignore) add='' ;;
        apps/message-bus-admin-e2e/src/*.spec.ts) add="${f#apps/message-bus-admin-e2e/}" ;;
        libs/message-bus-*.spec.ts) add='' ;;
        libs/message-bus-admin/usage/*|libs/message-bus-api/observations/*/usage*) add="$usage" ;;
        libs/message-bus-api/observations/*/quality*) add="$quality" ;;
        *) echo all; exit 0 ;;
    esac
    for spec in $add; do
        case " $specs " in *" $spec "*) ;; *) specs="${specs}${specs:+ }$spec" ;; esac
    done
done

echo "${specs:-all}"
