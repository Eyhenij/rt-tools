#!/usr/bin/env bash
# The measure of the plan gate on live records, run by hand on this machine. Scenario SC-AK-2143.
#
#   bash plan-ask-live.sh --count <session.jsonl>   the windows about a plan and the exits from plan mode
#                                                   that passed, and how many of them had no proof for
#                                                   their fingerprint: `unread: X of Y`
#   bash plan-ask-live.sh --pair <records dir>      exit 0 when a session of the directory holds the live
#                                                   pair: roles read a task plan by `plan-read`, and
#                                                   `qa-engineer` ran it by `plan-run`
#
# A window passed when its call got no error result. Its fingerprint is that of its preview, or of the
# plan of an exit. It counts read when a finished role turn of the session read that fingerprint whole and
# ended with an `ok` verdict for it; a window with no preview, when any such turn stands in the session.
# The order of the turn and the window is not compared: the measure counts a floor of unread windows.
# The proofs are judged by `plan-proof.mjs` on the role records `session.mjs` reads, the same as the hook.
set -u
mode="${1:-}"
target="${2:-}"
[ -n "$mode" ] && [ -e "$target" ] || { echo "usage: plan-ask-live.sh --count <session.jsonl> | --pair <records dir>" >&2; exit 2; }
ASSETS="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../assets" && pwd)"

MODE="$mode" TARGET="$target" ASSETS="$ASSETS" node --input-type=module -e '
const { readFileSync, readdirSync, existsSync, statSync } = await import("node:fs");
const { join } = await import("node:path");
const { ASSETS, MODE, TARGET } = process.env;
const { readProof, runProof, verdictOf, planWindow } = await import(join(ASSETS, "checks/plan-proof.mjs"));
const { roleRecords } = await import(join(ASSETS, "task-flow/source/session.mjs"));
const { effectivePlan, planHash } = await import(join(ASSETS, "task-flow/source/plan-text.mjs"));

const entries = (file) =>
    readFileSync(file, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => {
            try {
                return JSON.parse(line);
            } catch {
                return null;
            }
        })
        .filter(Boolean);
const parts = (entry) => (Array.isArray(entry?.message?.content) ? entry.message.content : []);
const hashOf = (text) => planHash(effectivePlan(text, "", []));
const sha = /^PLAN-SHA256 ([0-9a-f]{64}) /m;

if (MODE === "--count") {
    const lines = entries(TARGET);
    // A role turn counts once its hand-back stands in the record of the role.
    const turns = roleRecords(TARGET).filter((turn) => turn.finished);
    const readings = turns.flatMap((turn) => turn.calls.map((call) => call.output.match(sha)?.[1]).filter(Boolean).filter((hash) => readProof(turn, hash)?.whole));
    const results = new Map();
    for (const entry of lines) for (const part of parts(entry)) if (part?.type === "tool_result") results.set(part.tool_use_id, part.is_error === true);
    let passed = 0;
    let unread = 0;
    for (const entry of lines) {
        for (const part of parts(entry)) {
            if (part?.type !== "tool_use" || !results.has(part.id) || results.get(part.id)) continue;
            let hash = null;
            if (part.name === "ExitPlanMode") hash = hashOf(String(part.input?.plan ?? ""));
            else if (part.name === "AskUserQuestion" && planWindow(part.input, { key: "", hash: "" }).about) {
                const preview = (part.input?.questions ?? []).flatMap((q) => q.options ?? []).find((o) => o.preview)?.preview;
                hash = preview ? hashOf(preview) : "";
            } else continue;
            passed += 1;
            const read = hash ? readings.includes(hash) : readings.length > 0;
            const proven = read && turns.some((turn) => verdictOf(turn)?.ok && (!hash || verdictOf(turn).hash === hash));
            if (!proven) unread += 1;
        }
    }
    console.log(`unread: ${unread} of ${passed}`);
    process.exit(0);
}

if (MODE === "--pair") {
    const sessions = readdirSync(TARGET).filter((name) => name.endsWith(".jsonl")).map((name) => join(TARGET, name));
    for (const file of sessions.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)) {
        if (!existsSync(file.replace(/\.jsonl$/, "/subagents"))) continue;
        const turns = roleRecords(file).filter((turn) => turn.finished);
        const task = /docs\/tasks\/[^/\s]+\/plan\.md/;
        for (const qa of turns.filter((turn) => turn.agentType === "qa-engineer")) {
            const hash = qa.calls.find((call) => task.test(call.command) && /plan-read/.test(call.command))?.output.match(sha)?.[1];
            if (!hash || !readProof(qa, hash)?.whole || runProof(qa, hash) !== "ok") continue;
            const others = turns.filter((turn) => turn.agentType !== "qa-engineer" && turn.calls.some((call) => /plan-read/.test(call.command)) && turn.calls.some((call) => readProof({ ...turn, calls: [call] }, call.output.match(sha)?.[1] ?? "")));
            console.log(`pair: ${file} — qa-engineer read and ran ${hash.slice(0, 12)}; other roles reading: ${[...new Set(others.map((turn) => turn.agentType))].join(", ") || "none"}`);
            process.exit(0);
        }
    }
    console.log("pair: no session holds a task plan read by plan-read and run by plan-run");
    process.exit(1);
}
console.error(`plan-ask-live: unknown mode ${MODE}`);
process.exit(2);
'
