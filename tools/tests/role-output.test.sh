#!/usr/bin/env bash
# The output of the roles per call: the command reads journals of subagents made here and its lines
# are compared. The real journals lie outside the tree and hold what people wrote, so a case reads
# only its own.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "role output"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
ROOT="$WORK/projects"

# agent <project> <id> <role> <model> <spec>: a journal of one subagent and its meta. A line of the
# spec is `kind|day|message id|output tokens|text|model`: u — a prompt, a — an answer without a report,
# h — an answer with a report by SubagentHandback, s — by StructuredOutput, e — the end of a turn with
# text; the model of the answer is optional, the day takes a time `THH:MM` too.
agent() {
    mkdir -p "$ROOT/$1/s1/subagents"
    printf '{"agentType":"%s","model":"%s"}\n' "$3" "$4" > "$ROOT/$1/s1/subagents/agent-$2.meta.json"
    SPEC="$5" node -e '
const lines = process.env.SPEC.trim().split("\n").map((line) => {
    const [kind, day, id, out, text, model] = line.trim().split("|");
    const timestamp = day.includes("T") ? `${day}:00Z` : `${day}T12:00:00Z`;
    if (kind === "u") return { type: "user", timestamp, message: { content: "go" } };
    const report = { h: "SubagentHandback", s: "StructuredOutput" }[kind];
    const content = report ? [{ type: "tool_use", name: report, input: { message: text } }] : kind === "e" ? [{ type: "text", text }] : [{ type: "text", text: "…" }];
    return { type: "assistant", timestamp, message: { id, ...(model ? { model } : {}), usage: { output_tokens: Number(out) }, stop_reason: kind === "e" ? "end_turn" : "tool_use", content } };
});
process.stdout.write(lines.map((line) => JSON.stringify(line)).join("\n") + "\n");
' > "$ROOT/$1/s1/subagents/agent-$2.jsonl"
}

run() { node "$TOOLS/role-output.mjs" --root "$ROOT" --match -home-tree "$@" 2>&1; }

agent -home-tree a1 qa-engineer opus $'u|2026-11-10\na|2026-11-10|m1|100\nh|2026-11-10|m2|20|abcde\nu|2026-11-11\nh|2026-11-11|m3|40|abc\nu|2026-11-12\nh|2026-11-12|m4|60|abcdefg'
agent -home-tree a2 goal-critic opus $'u|2026-11-10\ne|2026-11-10|m1|70|hello'
agent -home-tree a3 product-strategist opus $'u|2026-11-10\na|2026-11-10|m1|50\nh|2026-11-10|m1|50|xyz'
agent -home-tree a4 product-strategist sonnet $'u|2026-11-10\nh|2026-11-10|m1|10|ab'
agent -home-tree a5 goal-critic opus $'u|2026-12-08\nh|2026-12-08|m1|999|late'
agent -other-project b1 qa-engineer opus $'u|2026-11-10\nh|2026-11-10|m1|5000|foreign'
mkdir -p "$ROOT/-home-tree-2/s1/subagents"
printf '{not json' > "$ROOT/-home-tree-2/s1/subagents/agent-c1.meta.json"
printf '{"type":"assistant"}\n' > "$ROOT/-home-tree-2/s1/subagents/agent-c1.jsonl"

out="$(run --since 2026-11-10 --until 2026-12-08)"
qa="$(printf '%s\n' "$out" | grep '^qa-engineer')"
report "a report by SubagentHandback ends a call" "$(printf '%s\n' "$qa" | cut -f3)" "calls 3"
report "the end of a turn with text ends a call" "$(printf '%s\n' "$out" | grep '^goal-critic' | cut -f3,5)" $'calls 1\treply median 5 mean 5'
report "one message id counts its output tokens once" "$(printf '%s\n' "$out" | grep $'^product-strategist\topus' | cut -f4)" "out median 50 mean 50"
report "two models of one role give two lines" "$(printf '%s\n' "$out" | grep -c '^product-strategist')" 2
report "a moment of --until splits a day" "$(run --roles goal-critic --until 2026-12-08T12:00Z | cut -f3 | head -1) $(run --roles goal-critic --until 2026-12-08T12:01Z | cut -f3 | head -1)" "calls 1 calls 2"
report "a project outside --match is skipped" "$(printf '%s\n' "$qa" | cut -f4)" "out median 60 mean 73"
report "a broken meta is skipped, the command answers" "$(printf '%s\n' "$out" | tail -1 | cut -f1,2)" $'all\t6'
report "a wrong day is refused with code 2" "$(run --since 2026-13-45 > /dev/null; echo $?)" 2
report "an impossible day is refused with code 2" "$(run --until 2026-02-30 > /dev/null; echo $?)" 2
report "no project under --match is refused with code 2" "$(run --match -nowhere > /dev/null; echo $?)" 2

agent -elsewhere s1 spec-critic opus $'u|2026-11-10\ns|2026-11-10|m1|30|abcd'
agent -elsewhere s2 qa-engineer '' $'u|2026-11-10\nh|2026-11-10|m1|10|ab|claude-x\nu|2026-11-11\nh|2026-11-11|m2|10|ab|claude-y'
other="$(node "$TOOLS/role-output.mjs" --root "$ROOT" --match -elsewhere 2>&1)"
report "a report by StructuredOutput ends a call" "$(printf '%s\n' "$other" | grep '^spec-critic' | cut -f2,3)" $'opus\tcalls 1'
report "the model is the journal's, not the meta's" "$(printf '%s\n' "$other" | grep '^qa-engineer' | cut -f2 | tr '\n' ' ')" "claude-x claude-y "

COPY="$(cd "$WORK" && pwd -P)/x/rt-tools-2"
mkdir -p "$COPY/.claude/worktrees/w1/tools"
cp "$TOOLS/role-output.mjs" "$COPY/.claude/worktrees/w1/tools/"
agent "$(printf '%s' "$COPY" | tr -c 'A-Za-z0-9' '-')" w1 goal-critic opus $'u|2026-11-10\nh|2026-11-10|m1|10|ab'
report "a worktree reads the copies of its tree by default" "$(node "$COPY/.claude/worktrees/w1/tools/role-output.mjs" --root "$ROOT" | tail -1 | cut -f1,2)" $'all\t1'
report "the last line is all, the calls and two medians" "$(run --roles qa-engineer,goal-critic --until 2026-12-08 | tail -1)" $'all\t4\t65\t18'

suite_result "role output"
