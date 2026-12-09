#!/usr/bin/env bash
# rt-kit v0.48.0 · hooks/binary.sh · 4d61c2d9be68 · правится надстройкой, не здесь
# The binary of the kit for the dispatcher. NOT a guard: it has no `rt-hook:` declaration and hooks
# into no agent event. The entry sources it and, with no binary that answers `rt-kit dispatch --probe`,
# calls `rt_binary_unmet`.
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
#
# Requires: hooks/time-limit.sh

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

# The binary a hook asks a subcommand of: `rt_kit_bin <subcommand>` sets `rt_kit_found` to it and
# `rt_kit_marker` to its probe marker, and returns 0; with none that answers it returns 1, and the
# caller runs its node program as before. The first runnable of `RT_KIT_BIN`, the binary laid beside
# the hooks and the one under `CLAUDE_PROJECT_DIR` is the binary. It serves only when it answers
# `rt-kit <subcommand> --probe` with `rt-kit <subcommand>`; the answer is kept in a marker per binary
# path and subcommand under the cache of the hooks' root, trusted while newer than the binary. A
# caller whose binary answers by its usage line removes the marker and runs node. Neither node, jq nor
# sed is started here: the path of the hooks comes from the name of this file, only a probe with no
# marker starts the perl of the limiter, and it writes its marker by `mkdir` and `rm`.
rt_kit_bin() {
    local sub="$1" here="${BASH_SOURCE[0]%/*}" bin cache
    [ "$here" != "${BASH_SOURCE[0]}" ] || here=.
    rt_kit_found='' rt_kit_marker=''
    for bin in "${RT_KIT_BIN:-}" "$here/../rt-kit/bin/rt-kit" "${CLAUDE_PROJECT_DIR:+$CLAUDE_PROJECT_DIR/.claude/rt-kit/bin/rt-kit}"; do
        [ -n "$bin" ] && [ -f "$bin" ] && [ -x "$bin" ] && break
        bin=''
    done
    [ -n "$bin" ] || return 1
    case "$here" in */.claude/hooks) cache="$here/../rt-kit/cache" ;; *) cache="${TMPDIR:-/tmp}" ;; esac
    rt_kit_marker="${cache%/}/rt-kit-probe-$sub-${bin//\//%}"
    if ! [ "$rt_kit_marker" -nt "$bin" ]; then
        # The probe runs under `RT_KIT_PROBE_LIMIT` seconds, a whole number, 10 by default: macOS may
        # hold a fresh binary before its first line for minutes. A binary that does not answer, or
        # answers and does not exit 0 within the limit, is not used.
        # shellcheck disable=SC1091
        command -v rt_limit_of >/dev/null 2>&1 || . "$here/time-limit.sh" 2>/dev/null
        command -v rt_limit_of >/dev/null 2>&1 || return 1
        local said
        said="$(rt_limited "$(rt_limit_of PreToolUse RT_KIT_PROBE_LIMIT 10)" "$bin" "$sub" --probe 2>/dev/null)" && [ "$said" = "rt-kit $sub" ] || { rm -f "$rt_kit_marker" 2>/dev/null; return 1; }
        { [ -d "$cache" ] || mkdir -p "$cache"; } 2>/dev/null && : >"$rt_kit_marker" 2>/dev/null
    fi
    rt_kit_found="$bin"
}
