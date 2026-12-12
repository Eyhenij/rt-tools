#!/usr/bin/env bash
# The runs of the push set: the model is driven on short journals made here, the command on a projects
# directory made here. The real journals lie outside the tree and hold what people wrote, so a case reads
# only its own.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "push set runs"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# The helpers: a moment `HH:MM:SS` of 05.12, a launch, its result, its notice, a head move and the table.
cat > "$WORK/cases.mjs" <<EOF
import { inspect } from 'node:util';
import { runsOf, tableOf } from '$TOOLS/push-set-runs.mjs';
const at = (time) => \`2026-12-05T\${time}Z\`;
const SET = 'bash .claude/hooks/git-guard-push-ahead.sh > "\${TMPDIR:-/tmp}/push-ahead-x.log" 2>&1';
const call = (id, time, command, background = true, branch = 'RT-1-x') => ({ type: 'assistant', timestamp: at(time), gitBranch: branch, message: { content: [{ type: 'tool_use', id, name: 'Bash', input: { command, run_in_background: background } }] } });
const result = (id, time, text = 'Command running in background with ID: b1.', error = false) => ({ type: 'user', timestamp: at(time), message: { content: [{ type: 'tool_result', tool_use_id: id, content: text, is_error: error }] } });
const notice = (id, time, summary, status = 'completed') => ({ type: 'queue-operation', operation: 'enqueue', timestamp: at(time), content: \`<task-notification>\n<task-id>b1</task-id>\n<tool-use-id>\${id}</tool-use-id>\n<output-file>/tmp/b1.output</output-file>\n<status>\${status}</status>\n<summary>\${summary}</summary>\n</task-notification>\` });
const launch = (id, time) => [call(id, time, SET), result(id, time)];
const kinds = (records) => { const { all } = tableOf([runsOf(records)]); return Object.entries(all).filter(([key, value]) => value && key !== 'minutes').map(([key, value]) => key + ':' + value).join(' '); };
const CASES = [
    ["a green background run", () => kinds([...launch('a', '10:00:00'), notice('a', '10:10:00', 'Background command "x" completed (exit code 0)')]), "runs:1 green:1"],
    ["code 143 is stopped", () => kinds([...launch('a', '10:00:00'), notice('a', '10:05:00', 'Background command "x" failed with exit code 143', 'failed')]), "runs:1 stopped:1"],
    ["a killed run is stopped", () => kinds([...launch('a', '10:00:00'), notice('a', '10:05:00', 'Background command "x" was stopped', 'killed')]), "runs:1 stopped:1"],
    ["code 3 within a minute is not started", () => kinds([...launch('a', '10:00:00'), notice('a', '10:00:20', 'Background command "x" failed with exit code 3', 'failed')]), "runs:1 unstarted:1"],
    ["code 3 after a minute is other", () => kinds([...launch('a', '10:00:00'), notice('a', '10:03:00', 'Background command "x" failed with exit code 3', 'failed')]), "runs:1 other:1"],
    ["a notice with no launch is no run", () => kinds([notice('a', '10:10:00', 'Background command "x" completed (exit code 0)')]), ""],
    ["code 101 is a copy changed under the run", () => kinds([...launch('a', '10:00:00'), notice('a', '10:04:00', 'Background command "x" failed with exit code 101', 'failed')]), "runs:1 changed:1"],
    ["git merge-base moves no head", () => kinds([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), call('c', '10:15:00', 'git merge-base HEAD origin/main'), result('c', '10:15:01', 'abc'), ...launch('b', '10:20:00'), notice('b', '10:30:00', 'completed (exit code 0)')]), "runs:2 green:2 repeats:1"],
    ["a commit and the set in one call is a run after a commit", () => kinds([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), call('b', '10:20:00', 'git commit -qm x && bash .claude/hooks/git-guard-push-ahead.sh'), result('b', '10:20:01'), notice('b', '10:30:00', 'completed (exit code 0)')]), "runs:2 green:2 after:1"],
    ["a commit before a red foreground set still moves the head", () => kinds([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), call('b', '10:20:00', 'git commit -qm x && bash .claude/hooks/git-guard-push-ahead.sh', false), result('b', '10:30:00', 'Exit code 1\npush ahead: red', true)]), "runs:2 green:1 other:1 after:1"],
    ["a launch with no notice has no end", () => kinds(launch('a', '10:00:00')), "runs:1 noend:1"],
    ["the copy of a launch in api-request-blob is no run", () => kinds([{ type: 'api-request-blob', message: call('a', '10:00:00', SET).message }, ...launch('b', '10:00:00'), notice('b', '10:10:00', 'completed (exit code 0)')]), "runs:1 green:1"],
    ["the first notice ends the run", () => inspect(runsOf([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), notice('a', '10:30:00', 'failed with exit code 1')]).runs.map((run) => (run.end - run.at) / 60000 + ':' + run.code)), "[ '10:0' ]"],
    ["a foreground run with no code line is green", () => kinds([call('a', '10:00:00', SET, false), result('a', '10:12:00', 'push ahead: green')]), "runs:1 green:1"],
    ["a foreground run with a code line has that code", () => kinds([call('a', '10:00:00', SET, false), result('a', '10:12:00', 'Exit code 1\npush ahead: red', true)]), "runs:1 other:1"],
    ["a hook refusal in the foreground is no run", () => kinds([call('a', '10:00:00', SET, false), result('a', '10:00:01', 'git-guard: the copy is dirty', true)]), ""],
    ["a search that names the file is no run", () => kinds([call('a', '10:00:00', 'grep -n x .claude/hooks/git-guard-push-ahead.sh'), result('a', '10:00:01', '1: x')]), ""],
    ["a run of a subagent is no run", () => kinds([{ ...call('a', '10:00:00', SET), isSidechain: true }, result('a', '10:00:01')]), ""],
    ["a repeat with no commit, then a run after a commit", () => kinds([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), ...launch('b', '10:20:00'), notice('b', '10:30:00', 'completed (exit code 0)'), call('c', '10:40:00', 'git commit -qm x'), result('c', '10:40:01', ''), ...launch('d', '10:50:00'), notice('d', '11:00:00', 'completed (exit code 0)')]), "runs:3 green:3 repeats:1 after:1"],
    ["a refused commit moves no head", () => kinds([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), call('c', '10:15:00', 'git commit -qm x'), result('c', '10:15:01', 'hook refused', true), ...launch('b', '10:20:00'), notice('b', '10:30:00', 'completed (exit code 0)')]), "runs:2 green:2 repeats:1"],
    ["task:archive moves the head", () => kinds([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), call('c', '10:15:00', 'npm run task:archive -- body.md --title x'), result('c', '10:15:01', 'ok'), ...launch('b', '10:20:00'), notice('b', '10:30:00', 'completed (exit code 0)')]), "runs:2 green:2 after:1"],
    ["a commit on another branch moves no head of this one", () => kinds([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), call('c', '10:15:00', 'git commit -qm x', false, 'RT-2-y'), result('c', '10:15:01', ''), ...launch('b', '10:20:00'), notice('b', '10:30:00', 'completed (exit code 0)')]), "runs:2 green:2 repeats:1"],
    ["the minutes run from the launch to the notice", () => String(tableOf([runsOf([...launch('a', '10:00:00'), notice('a', '10:12:30', 'completed (exit code 0)')])]).all.minutes), "12.5"],
    ["a run before the window still numbers the repeat", () => inspect(tableOf([runsOf([...launch('a', '10:00:00'), notice('a', '10:10:00', 'completed (exit code 0)'), ...launch('b', '11:00:00'), notice('b', '11:10:00', 'completed (exit code 0)')])], { since: Date.parse(at('10:30:00')) }).all.repeats), "1"],
];
for (const [name, value, expected] of CASES) {
    let got;
    try {
        const one = value();
        got = typeof one === 'string' ? one : inspect(one);
    } catch (error) {
        got = \`throws \${error.message}\`;
    }
    process.stdout.write(\`\${name}\x1f\${got.replace(/\n/g, ' ')}\x1f\${expected}\n\`);
}
EOF
while IFS=$'\x1f' read -r name got expected; do report "$name" "$got" "$expected"; done < <(cd "$WORK" && node cases.mjs 2>&1)

# The command on a projects directory made here: a copy, its sibling and a worktree count, a probe does not.
journal() {
    mkdir -p "$WORK/projects/$1"
    printf '%s\n' \
        "{\"type\":\"assistant\",\"timestamp\":\"$2\",\"gitBranch\":\"RT-1-x\",\"message\":{\"content\":[{\"type\":\"tool_use\",\"id\":\"$3\",\"name\":\"Bash\",\"input\":{\"command\":\"bash .claude/hooks/git-guard-push-ahead.sh\",\"run_in_background\":true}}]}}" \
        "{\"type\":\"user\",\"timestamp\":\"$2\",\"message\":{\"content\":[{\"type\":\"tool_result\",\"tool_use_id\":\"$3\",\"content\":\"Command running in background\"}]}}" \
        "{\"type\":\"queue-operation\",\"timestamp\":\"$2\",\"content\":\"<task-notification><tool-use-id>$3</tool-use-id><status>completed</status><summary>completed (exit code 0)</summary></task-notification>\"}" \
        > "$WORK/projects/$1/s.jsonl"
}
journal -home-tree 2026-12-05T10:00:00Z a
journal -home-tree-2 2026-12-06T10:00:00Z b
journal -home-tree--claude-worktrees-w 2026-12-07T10:00:00Z c
journal -private-tmp--home-tree-scratchpad-probe 2026-12-07T10:00:00Z d
run() { node "$TOOLS/push-set-runs.mjs" --root "$WORK/projects" --match -home-tree "$@" 2>&1; }
report "the copies and a worktree count, a probe does not" "$(run | awk '$1 == "all" { print $2 }')" 3
report "the window takes --since and leaves --until out" "$(run --since 2026-12-06 --until 2026-12-07 | awk '$1 == "all" { print $2 }')" 1
report "a wrong day is refused with code 2" "$(run --since 2026-02-30 > /dev/null; echo $?)" 2
report "no project is refused with code 2" "$(node "$TOOLS/push-set-runs.mjs" --root "$WORK/none" > /dev/null 2>&1; echo $?)" 2

suite_result "push set runs"
