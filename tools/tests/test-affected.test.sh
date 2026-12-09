#!/usr/bin/env bash
# The one command of the push set and the pipeline: which paths count as texts, how the two answers
# of nx are crossed, which calls the targets give, and the refusal on a base the copy cannot read.
# The functions are called with their inputs; nx starts only to list the projects of the whole tree,
# never to run a target.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the one command of the affected checks"

ROOT="$(cd "$TOOLS/.." && pwd)"

# js <expression>: the value of an expression over the module's exports, printed by node.
js() {
    node --input-type=module -e "import * as m from '$ROOT/tools/test-affected.mjs'; console.log($1);"
}

report "docs and kit texts are dropped" \
    "$(js "m.codePaths(['docs/README.md','projects/ui-kit-v2/README.md','projects/ui-kit-v2/docs/Colors.mdx','projects/ui-kit-v2/src/lib/components/CONTEXT.md']).length")" '0'
report "specs, rules and the rules package stay" \
    "$(js "m.codePaths(['docs/specs/a/spec.md','.claude/skills/x/SKILL.md','projects/agent-kit/assets/rules/testing.md']).length")" '3'
report "code stays" "$(js "m.codePaths(['tools/x.mjs','package.json','']).join(',')")" 'tools/x.mjs,package.json'

report "the projects are the intersection of both answers" \
    "$(js "m.affectedProjects(['b','a','c'], ['c','a']).join(',')")" 'a,c'
report "with no base the answer by files stands alone" \
    "$(js "m.affectedProjects(['b','a']).join(',')")" 'a,b'

TARGETS="{ kit: ['lint','test','visual'], bus: ['build','schema-drift','e2e'], dep: ['image'] }"
report "light targets go in one parallel call" \
    "$(js "m.affectedCommands(['kit','bus'], (n) => ($TARGETS)[n]).commands[0]")" \
    'pnpm exec nx run-many -t lint test build --projects=kit,bus --parallel'
report "heavy targets go one call each in a fixed order" \
    "$(js "m.affectedCommands(['kit','bus','dep'], (n) => ($TARGETS)[n]).commands.slice(1).map((c) => c.match(/ -t (\S+)/)[1]).join(' ')")" \
    'schema-drift e2e image visual'
report "every heavy call runs one task at a time" \
    "$(js "m.affectedCommands(['kit','bus','dep'], (n) => ($TARGETS)[n]).commands.slice(1).every((c) => c.endsWith('--parallel=1'))")" 'true'
report "only the end-to-end call installs the browser first" \
    "$(js "m.affectedCommands(['kit','bus','dep'], (n) => ($TARGETS)[n]).commands.map((c) => c.includes('install chromium') ? c.match(/ -t (\S+)/)[1] : '-').join(' ')")" \
    '- - e2e - -'
report "a project without targets gives no call" \
    "$(js "m.affectedCommands(['none'], () => []).commands.length")" '0'

report "only texts give no targets" \
    "$(cd "$ROOT" && node tools/test-affected.mjs --files=docs/README.md --print-tasks)" 'только тексты: целей нет'
out="$(cd "$ROOT" && node tools/test-affected.mjs --base=no-such-ref --print-tasks 2>&1)"
report "a base the copy cannot read is refused" "$? $(printf '%s' "$out" | grep -c 'no-such-ref is not readable')" '1 1'

# The whole tree without the cache: every call carries the flag, and no base reaches the suites.
report "the whole tree goes with no base" \
    "$(cd "$ROOT" && node tools/test-affected.mjs --all --base=origin/main --print-base)" 'none'
report "an affected run keeps its base" \
    "$(cd "$ROOT" && node tools/test-affected.mjs --base=some-ref --print-base)" 'some-ref'
calls="$(cd "$ROOT" && node tools/test-affected.mjs --all --skip-nx-cache --print-commands)"
report "every call of the whole tree skips the nx cache" \
    "$([ -n "$calls" ] && printf '%s\n' "$calls" | grep -vc -- '--skip-nx-cache$')" '0'
report "the whole tree ignores the files and takes every project" \
    "$(cd "$ROOT" && node tools/test-affected.mjs --all --files=docs/README.md --print-commands | head -1 | grep -c 'run-many .*@rt-tools/utils')" '1'

# The snapshot target shoots what the base names: with a base it passes `--affected <base>`, without one
# it shoots every story. The pull request step of the pipeline gives the base, and the command puts it into
# the environment of every call.
snapshot="$(node -e "console.log(require('$ROOT/tools/visual/project.json').targets.visual.options.command)")"
report "the snapshot target takes the base of an affected run and none of the whole tree" \
    "$(RT_AFFECTED_BASE=origin/main sh -c "printf '%s' \"$snapshot\"" | grep -o -- 'ui-kit-v2 --affected [^ ]*') / $(env -u RT_AFFECTED_BASE sh -c "printf '%s' \"$snapshot\"" | grep -c -- '--affected')" \
    'ui-kit-v2 --affected origin/main / 0'

# The command is run whole with a stand-in for pnpm: it names one project with the target `visual` and,
# on the call of the target, prints the base it found in its environment. The pipeline step on a pull
# request passes `--base`, the daily run `--all`.
stub="$(mktemp -d)"
cat > "$stub/pnpm" <<'STUB'
#!/bin/sh
for arg in "$@"; do
    case "$arg" in --file=*) file="${arg#--file=}" ;; esac
done
case "$*" in
    *"nx graph"*) printf '%s' '{"graph":{"nodes":{"visual-tests":{"data":{"targets":{"visual":{}}}}}}}' > "$file" ;;
    *"show projects"*) printf '%s' '["visual-tests"]' ;;
    *"run-many -t visual"*) echo "base=${RT_AFFECTED_BASE:-none}" ;;
esac
STUB
chmod +x "$stub/pnpm"
# The suite itself runs under the push set and the pipeline, which already carry a base: it is cleared,
# so the stand-in sees only what this command puts.
base_seen() {
    (cd "$ROOT" && env -u RT_AFFECTED_BASE -u RT_AFFECTED_HEAD -u RT_SUITES_BASE PATH="$stub:$PATH" \
        node tools/test-affected.mjs "$@" | grep -o 'base=.*')
}
report "the pull request run hands its base to the snapshot target" \
    "$(grep -cF "github.event_name == 'pull_request' && '--base=origin/main --head=HEAD'" "$ROOT/.github/workflows/ci.yml") $(base_seen --base=HEAD --head=HEAD --files=tools/x.mjs) $(base_seen --all)" \
    '1 base=HEAD base=none'
rm -rf "$stub"

# A copy in a directory whose path has a space and a link to it: the command still runs, never ends
# green with nothing printed.
spaced="$(mktemp -d)/dir with space"
mkdir -p "$spaced" && cp "$ROOT/tools/test-affected.mjs" "$spaced/" && ln -s "$spaced" "$spaced.link"
report "a path with a space still runs the command" \
    "$(cd "$ROOT" && node "$spaced/test-affected.mjs" --files=docs/README.md --print-tasks)" 'только тексты: целей нет'
report "a path through a link still runs the command" \
    "$(cd "$ROOT" && node "$spaced.link/test-affected.mjs" --files=docs/README.md --print-tasks)" 'только тексты: целей нет'
rm -rf "$(dirname "$spaced")"

suite_result test-affected
