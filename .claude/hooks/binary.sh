#!/usr/bin/env bash
# rt-kit v0.46.0 · hooks/binary.sh · 223235ea842d · правится надстройкой, не здесь
# The binary of the kit for the dispatcher. NOT a guard: it has no `rt-hook:` declaration and hooks
# into no agent event. The dispatcher sources it and calls `rt_binary_probe`, then `rt_binary_unmet`.
#
# Why it exists. The checks of the kit move into one binary, `rt-kit`, built from the Rust sources of
# the package: the start of node alone takes the whole budget of an event. `agent-kit sync` lays the
# binary of the machine's platform into `.claude/rt-kit/bin/rt-kit`; a tree without it has hooks that
# would judge nothing, so the dispatcher refuses its events the way it refuses them without node.
#
# WHAT IT ASKS. One start of `rt-kit --version` per event: the binary answers `rt-kit <version>` and
# exits 0. Neither node, nor `jq`, nor perl is started here: the refusal stands where they are gone.
#
# WHAT IT REFUSES. With no runnable binary, a tool call, the permission window and the end of a turn
# are refused with one message: the platform that has no binary and the install command — the value
# of `binaryInstall` in `.claude/rt-kit.json`, else `npx agent-kit sync`. That command passes, alone in
# the call. On a platform outside the four the refusal names the four supported ones.
#
# `RT_KIT_BIN` names the binary instead of the laid one: the suites of the package give their
# fixtures a stub by it, so no fixture needs cargo.

RT_BINARY_PLATFORMS="darwin-arm64, darwin-x64, linux-x64, linux-arm64"

# The platform of the machine in the words of the package; empty when it is none of the four.
rt_binary_platform() {
    local system arch
    case "$(uname -s 2>/dev/null)" in Darwin) system=darwin ;; Linux) system=linux ;; *) return 0 ;; esac
    case "$(uname -m 2>/dev/null)" in arm64 | aarch64) arch=arm64 ;; x86_64 | amd64) arch=x64 ;; *) return 0 ;; esac
    printf '%s-%s' "$system" "$arch"
}

# The install command of the tree: `binaryInstall` of `.claude/rt-kit.json`, read without `jq`.
rt_binary_install() {
    local config="$1/.claude/rt-kit.json" found=""
    [ -f "$config" ] &&
        found="$(LC_ALL=C sed -n 's/.*"binaryInstall"[[:space:]]*:[[:space:]]*"\([^"\\]*\)".*/\1/p' "$config" 2>/dev/null | head -n 1)"
    printf '%s' "${found:-npx agent-kit sync}"
}

# Sets `rt_dispatch_nobin` to the path of a binary that is missing or does not run; empty — it runs.
# $1 — the root of the tree.
rt_binary_probe() {
    local path="${RT_KIT_BIN:-$1/.claude/rt-kit/bin/rt-kit}" said=""
    rt_dispatch_nobin=""
    [ -x "$path" ] && said="$("$path" --version 2>/dev/null)"
    case "$said" in "rt-kit "*) ;; *) rt_dispatch_nobin="$path" ;; esac
}

# The refusal of an event with no runnable binary; the install command alone in the call passes.
# $1 — the root of the tree, $2 — the command of the call, trimmed. Calls `rt_dispatch_refuse`.
rt_binary_unmet() {
    local platform install
    platform="$(rt_binary_platform)"
    [ -n "$platform" ] ||
        rt_dispatch_refuse "the hooks judged nothing: the platform $(uname -s 2>/dev/null)-$(uname -m 2>/dev/null) has no binary of the kit; it exists for $RT_BINARY_PLATFORMS. The owner runs the tree on one of them."
    install="$(rt_binary_install "$1")"
    case "$event" in PreToolUse | PermissionRequest) [ "$2" = "$install" ] && exit 0 ;; esac
    rt_dispatch_refuse "the hooks judged nothing: no runnable binary of the kit for $platform at $rt_dispatch_nobin. Run this command alone in one call, then repeat the action: \`$install\`."
}
