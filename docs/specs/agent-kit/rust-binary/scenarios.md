# Scenarios — the kit carries a fast binary, and the hooks refuse an event without it

The identifier stands at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason. The prefix is shared by the domain.

### SC-AK-2410 — `sync` lays the binary of the platform and the `.gitignore` line once

Given the package finds the binary of the machine's platform from its own place
When `agent-kit sync` runs twice
Then `.claude/rt-kit/bin/rt-kit` answers the version of the package, `.gitignore` holds the line
`.claude/rt-kit/bin/` once, and `sync --check` names the binary when it is gone

Covered: `projects/agent-kit/src/lib/binary.spec.ts`, `projects/agent-kit/src/lib/commands.spec.ts`.

### SC-AK-2411 — with no binary, a tool call, the window and the end of a turn are refused

Given the tree has no runnable `.claude/rt-kit/bin/rt-kit`
When a tool call, the permission window or the end of a turn comes to the dispatcher
Then it is refused with the platform and the install command, and no branch is called; any other
event is told what went unjudged

Covered: `projects/agent-kit/tests/binary.test.sh`.

### SC-AK-2412 — the install command alone and the way out of a merge pass

Given the tree has no runnable binary
When the call is the install command alone, or the way out of an unfinished merge
Then it passes; the install command in a chain, and the way out with no merge, are refused

Covered: `projects/agent-kit/tests/binary.test.sh`.

### SC-AK-2413 — on a platform outside the four the refusal names the four

Given the machine is none of darwin-arm64, darwin-x64, linux-x64 and linux-arm64
When an event comes to the dispatcher, or `sync` looks for the binary
Then the refusal names the four supported platforms

Covered: `projects/agent-kit/tests/binary.test.sh`, `projects/agent-kit/src/lib/binary.spec.ts`.

### SC-AK-2414 — a clean install of the built package gives a binary with its version

Given the built main package and the platform package of the machine
When both are installed into an empty directory
Then the installed package finds the binary of its platform package, the main package holds no
binary of its own, and `rt-kit --version` answers the version of the package

Not covered: a test with an identifier cannot close this — the check is the run `node tools/agent-kit-platforms.mjs --host --verify`,
a step of the release on linux-x64; it packs and installs the package, which a suite of the push set
does not do.
