# The binding — the kit carries a fast binary, and the hooks refuse an event without it

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **The Rust version is pinned in `rust-toolchain.toml`, and every build takes it from there.** — `tools/agent-kit-platforms.mjs:build` — cargo reads the pin of the root `rust-toolchain.toml` on every build, the release matrix included
- **The release builds the binary for the four platforms and publishes four platform packages with the version of the main package.** — `tools/agent-kit-platforms.mjs:assemble` — a platform package with the version of the main one; `tools/agent-kit-platforms.mjs:manifest` names the four as optional dependencies; the matrix is held by `tools/agent-kit-platforms.mjs:checkWorkflow`
- **A refused publication of a platform package stops the release before the main package is published.** — `tools/agent-kit-platforms.mjs:publish` — a refusal of npm stops the step before `pnpm run packagr:agent-kit`; the order is held by `tools/agent-kit-platforms.mjs:checkWorkflow`
- **`agent-kit sync` lays the binary of the machine's platform into `.claude/rt-kit/bin/rt-kit`.** — `projects/agent-kit/src/lib/binary.ts:layBinary`, found by `projects/agent-kit/src/lib/binary.ts:packageBinary`, called by `projects/agent-kit/src/lib/sync.ts:runSync` before the hooks; scenario SC-AK-2410
- **The layout writes the line `.claude/rt-kit/bin/` into the tree's `.gitignore` once.** — `projects/agent-kit/src/lib/binary.ts:ignoreBinary` — scenario SC-AK-2410
- **`sync --check` names a binary that is missing or answers another version than the package.** — `projects/agent-kit/src/lib/binary.ts:binaryFault`, printed by `projects/agent-kit/src/lib/commands.ts:binaryLines`; scenario SC-AK-2410
- **With no runnable binary, a tool call, the permission window and the end of a turn are refused with one message: the platform that has no binary and the install command.** — `projects/agent-kit/assets/hooks/binary.sh:rt_binary_unmet`, called by the entry `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_nobin` when the binary does not answer `rt-kit dispatch --probe`; scenario SC-AK-2411
- **The install command named by the refusal passes, alone in the call.** — `projects/agent-kit/assets/hooks/binary.sh:rt_binary_install` — the value of `binaryInstall`, read without `jq`; scenario SC-AK-2412
- **On a platform outside the four the refusal names the four supported platforms.** — `projects/agent-kit/assets/hooks/binary.sh:rt_binary_platform`, `projects/agent-kit/src/lib/binary.ts:platformOf`; scenario SC-AK-2413
- **The shell copy of a check is removed in the task that moves the check into the binary.** — Not carried out yet: no check is in the binary so far; the tasks of the epic RT-3988 that move a check remove its shell copy.
