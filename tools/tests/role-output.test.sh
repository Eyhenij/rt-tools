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
# spec is `kind|day|message id|output tokens|text`: u — a prompt, a — an answer without a report,
# h — an answer with a report by SubagentHandback, e — the end of a turn with text.
agent() {
    mkdir -p "$ROOT/$1/s1/subagents"
    printf '{"agentType":"%s","model":"%s"}\n' "$3" "$4" > "$ROOT/$1/s1/subagents/agent-$2.meta.json"
    SPEC="$5" node -e '
const lines = process.env.SPEC.trim().split("\n").map((line) => {
    const [kind, day, id, out, text] = line.trim().split("|");
    const timestamp = `${day}T12:00:00Z`;
    if (kind === "u") return { type: "user", timestamp, message: { content: "go" } };
    const content = kind === "h" ? [{ type: "tool_use", name: "SubagentHandback", input: { message: text } }] : kind === "e" ? [{ type: "text", text }] : [{ type: "text", text: "…" }];
    return { type: "assistant", timestamp, message: { id, usage: { output_tokens: Number(out) }, stop_reason: kind === "e" ? "end_turn" : "tool_use", content } };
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
report "a call on the day of --until is outside the period" "$(printf '%s\n' "$out" | grep -c '999\|late')" 0
report "a project outside --match is skipped" "$(printf '%s\n' "$qa" | cut -f4)" "out median 60 mean 73"
report "a broken meta is skipped, the command answers" "$(printf '%s\n' "$out" | tail -1 | cut -f1,2)" $'all\t6'
report "a wrong day is refused with code 2" "$(run --since 2026-13-45 > /dev/null; echo $?)" 2
report "the last line is all, the calls and two medians" "$(run --roles qa-engineer,goal-critic --until 2026-12-08 | tail -1)" $'all\t4\t65\t18'

suite_result "role output"
