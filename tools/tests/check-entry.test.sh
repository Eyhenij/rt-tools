#!/usr/bin/env bash
# The scenarios of the check of the entry: what it lets pass, what stops a push and what it names.
#
# Covers SC-AK-2735…SC-AK-2739 of the spec `docs/specs/agent-kit/context-cost`. The tree and the built
# package are made here: the real entry is one number, and it is under its limit.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the entry of a session"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/tools" "$WORK/dist/agent-kit/bin"
BIN="$WORK/dist/agent-kit/bin/agent-kit.js"
PARTS='"parts":{"claudeMd":10,"rules":20,"agents":30,"start":40}'

limit() { printf '%s\n' "$1" > "$WORK/tools/entry-threshold.json"; }
# package <answer>: a package that prints the answer to `cost --json` alone.
package() { printf "if (process.argv.slice(2).join(' ') === 'cost --json') console.log('%s');\n" "$1" > "$BIN"; }
entry() { package "{\"entry\":{\"chars\":$1,\"parts\":{\"claudeMd\":$2,\"rules\":$3,\"agents\":$4,\"start\":$5}}}"; }
# check: the code and the output on one line.
check() {
    local out code
    out="$(cd "$WORK" && node "$TOOLS/check-entry.mjs" 2>&1)"
    code=$?
    printf '%s:%s' "$code" "$(printf '%s' "$out" | tr '\n' '|')"
}

# SC-AK-2735. Under the limit and at it.
limit "{\"limit\":101,$PARTS}"
entry 100 10 20 30 40
report 'SC-AK-2735 — an entry under its limit passes' "$(check)" '0:check-entry: the entry of a session is 100 characters, the limit 101'
limit "{\"limit\":100,$PARTS}"
report 'SC-AK-2735 — and an entry equal to it' "$(check)" '0:check-entry: the entry of a session is 100 characters, the limit 100'

# SC-AK-2736. One over: a part grew, then none did, then a part the file does not know.
entry 101 10 20 30 41
report 'SC-AK-2736 — an entry over its limit names the part that grew and no other' "$(check)" \
    '1:check-entry: the entry of a session is 101 characters, the limit 100 — cut what grew:|  start: 40 accepted, 41 now'
limit "{\"limit\":99,$PARTS}"
entry 100 10 20 30 40
report 'SC-AK-2736 — where none grew it names all four' "$(check)" \
    '1:check-entry: the entry of a session is 100 characters, the limit 99 — cut what grew:|  claudeMd: 10 accepted, 10 now|  rules: 20 accepted, 20 now|  agents: 30 accepted, 30 now|  start: 40 accepted, 40 now'
package '{"entry":{"chars":107,"parts":{"claudeMd":10,"commands":7}}}'
report 'SC-AK-2736 — a part the file does not know has grown' "$(check)" \
    '1:check-entry: the entry of a session is 107 characters, the limit 99 — cut what grew:|  commands: 0 accepted, 7 now'

# SC-AK-2737. No number.
limit "{\"limit\":8000,$PARTS}"
uncounted() { report "SC-AK-2737 — $1" "$(check | cut -c1-41)" '1:check-entry: the entry is not counted: '; }
package 'старый текст'
uncounted 'a package that answers no JSON'
package '{"entry":{"parts":{"start":1}}}'
uncounted 'an answer without the number'
package '{"entry":{"chars":0,"parts":{"start":0}}}'
uncounted 'a zero'
package '{"entry":{"chars":"100","parts":{"start":1}}}'
uncounted 'a text for the number'
package '{"entry":{"chars":100}}'
uncounted 'an answer without the parts'
package '{"entry":{"chars":100,"parts":null}}'
uncounted 'an answer with null for the parts'
printf 'console.error("цену посчитать не на чем"); process.exit(1);\n' > "$BIN"
report 'SC-AK-2737 — a refusal is told in its own words' "$(check)" '1:check-entry: the entry is not counted: цену посчитать не на чем'
entry 100 10 20 30 40
printf 'process.exit(2);\n' >> "$BIN"
uncounted 'a refusal with another code after an answer'
rm "$BIN"
report 'SC-AK-2737 — a package that is not built names the command' "$(check)" \
    '1:check-entry: the entry is not counted: the package is not built — pnpm run build:agent-kit'

# SC-AK-2738. The file of the limit.
entry 100 10 20 30 40
unread() { report "SC-AK-2738 — $1" "$(check | cut -c1-47)" '1:check-entry: tools/entry-threshold.json must '; }
limit "{\"limit\":8000,$PARTS}"
report 'SC-AK-2738 — the limit of the owner itself is taken' "$(check | cut -c1-2)" '0:'
limit "{\"limit\":8001,$PARTS}"
unread 'a limit above 8000'
limit "{\"limit\":0,$PARTS}"
unread 'a zero'
limit "{\"limit\":7999.5,$PARTS}"
unread 'a fraction'
limit "{\"limit\":\"8000\",$PARTS}"
unread 'a text'
limit "{$PARTS}"
unread 'no limit'
limit '{"limit":8000}'
unread 'no parts'
limit '{"limit":8000,"parts":{}}'
unread 'empty parts'
limit '{"limit":8000,"parts":{"claudeMd":10,"rules":20,"start":"many"}}'
unread 'one part that is no number'
limit '{"limit":8000,"parts":{"start":1.5}}'
unread 'a part that is a fraction'
limit '{"limit":8000,"parts":null}'
unread 'null for the parts'
limit 'не JSON'
unread 'a file that is not JSON'
limit 'null'
unread 'a file that holds null'
rm "$WORK/tools/entry-threshold.json"
unread 'no file'

# SC-AK-2739. The step of the push set, as the profile of the tree prints it.
SET="$(cd "$TOOLS/.." && bash -c '. .claude/rt-kit/defaults/project.sh; . .claude/rt-kit/project.sh; rt_push_checks origin/main' 2>/dev/null)"
report 'SC-AK-2739 — the push set builds the package and then runs the check' \
    "$(printf '%s\n' "$SET" | grep -xE 'pnpm run agent-kit:check|node tools/check-entry\.mjs' | paste -sd, -)" \
    'pnpm run agent-kit:check,node tools/check-entry.mjs'

suite_result 'check-entry'
