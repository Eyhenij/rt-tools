#!/usr/bin/env bash
# The scenarios of the auth stand freshness: the end-to-end suite raises the auth stand a second time
# unless the stand is current. Keycloak reads its theme only at start, so a stand that started before
# the theme archive was written is raised again; so is a stand of another tree, one with an edited
# composition or realm file, and one with other counter numbers, other settings of the support chat,
# another admin port or other Google keys of the realm.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the freshness of the auth stand for the end-to-end suite"

ROOT="$(cd "$TOOLS/.." && pwd)"

# Prints the decision for the current stand with one fact replaced: a path inside the facts object
# and the JSON value to put there.
reason_with() {
    node --input-type=module -e "
        import { staleReason } from '$ROOT/apps/auth-example-e2e/stand/auth-fresh.mjs';
        const facts = {
            root: '/tree',
            archiveWrittenAt: 1000,
            theme: { digest: 'aa', raised: 'aa' },
            standFilesWrittenAt: 900,
            env: { COUNTERS_BY_REALM: '', SUPPORT_API_BY_REALM: '', SUPPORT_CAPTCHA_BY_REALM: '', E2E_ADMIN_PORT: '4310', RT_GOOGLE_ENABLED: 'false', RT_GOOGLE_CLIENT_ID: 'not-set', RT_GOOGLE_CLIENT_SECRET: 'not-set' },
            running: { COUNTERS_BY_REALM: '', SUPPORT_API_BY_REALM: '', SUPPORT_CAPTCHA_BY_REALM: '', E2E_ADMIN_PORT: '4310', RT_GOOGLE_ENABLED: 'false', RT_GOOGLE_CLIENT_ID: 'not-set', RT_GOOGLE_CLIENT_SECRET: 'not-set' },
            keycloak: { health: 'healthy', startedAt: 20000, themeSource: '/tree/dist/auth-keycloak-theme/rt-auth-keycloak-theme.jar' },
            config: { exitCode: 0, finishedAt: 21000 },
        };
        const path = process.argv[1];
        if (path) {
            const keys = path.split('.');
            const last = keys.pop();
            keys.reduce((node, key) => node[key], facts)[last] = JSON.parse(process.argv[2]);
        }
        process.stdout.write(String(staleReason(facts)));
    " "$1" "$2"
}

report "a current stand is used as it stands" "$(reason_with)" "null"
report "no stand is raised" "$(reason_with keycloak null)" "the stand is not raised"
report "the realm import never ran" "$(reason_with config null)" "the stand is not raised"
report "Keycloak still starting is raised" "$(reason_with keycloak.health '"starting"')" "Keycloak is starting"
report "the theme of another tree is raised" "$(reason_with keycloak.themeSource '"/other/dist/auth-keycloak-theme/rt-auth-keycloak-theme.jar"')" "Keycloak mounts the theme of another tree"
report "an archive written after the start is raised" "$(reason_with archiveWrittenAt 25000)" "Keycloak was raised with another theme archive"
report "an archive written within the clock margin before the start is raised" "$(reason_with archiveWrittenAt 17000)" "Keycloak was raised with another theme archive"
report "a missing archive is raised" "$(reason_with archiveWrittenAt null)" "Keycloak was raised with another theme archive"
report "an archive of an older time and another content is raised" "$(reason_with theme.raised '"bb"')" "Keycloak was raised with another theme archive"
report "a stand raised with no digest written down is raised" "$(reason_with theme.raised null)" "Keycloak was raised with another theme archive"
report "a composition edited after the start is raised" "$(reason_with standFilesWrittenAt 20500)" "the stand composition was edited after Keycloak started"
report "a failed realm import is raised" "$(reason_with config.exitCode 1)" "the realm file was not applied after its last edit"
report "a realm file edited after the import is raised" "$(reason_with config.finishedAt 800)" "the realm file was not applied after its last edit"
report "other counter numbers are raised" "$(reason_with env.COUNTERS_BY_REALM '"rt=G-OTHER1:"')" "COUNTERS_BY_REALM differs from the running stand"
report "another support service is raised" "$(reason_with env.SUPPORT_API_BY_REALM '"rt=https://support.example.com"')" "SUPPORT_API_BY_REALM differs from the running stand"
report "another key of the robot check is raised" "$(reason_with env.SUPPORT_CAPTCHA_BY_REALM '"rt=key"')" "SUPPORT_CAPTCHA_BY_REALM differs from the running stand"
report "another admin port is raised" "$(reason_with env.E2E_ADMIN_PORT '"4377"')" "E2E_ADMIN_PORT differs from the running stand"
report "other Google keys of the realm are raised" "$(reason_with env.RT_GOOGLE_CLIENT_ID '"client-2"')" "RT_GOOGLE_CLIENT_ID differs from the running stand"

# --- drop-stale: the container of a former theme is removed before the stand is raised -------------
stale_with() {
    node --input-type=module -e "
        import { themeStale } from '$ROOT/apps/auth-example-e2e/stand/auth-fresh.mjs';
        process.stdout.write(String(themeStale({ keycloak: $1, archiveWrittenAt: $2, theme: { digest: 'aa', raised: '$3' } })));
    "
}
report "drop-stale: a container started before the archive is removed" "$(stale_with '{ startedAt: 20000 }' 25000 aa)" "true"
report "drop-stale: an archive from the build cache with an older time and another content is removed" "$(stale_with '{ startedAt: 20000 }' 1000 bb)" "true"
report "drop-stale: a container of the current theme stays" "$(stale_with '{ startedAt: 20000 }' 1000 aa)" "false"
report "drop-stale: no container — nothing is removed" "$(stale_with null 25000 bb)" "false"
report "drop-stale: serve:auth removes it between the build of the theme and the raising" \
    "$(node -p "const s=require('$ROOT/package.json').scripts['serve:auth']; const at=['build:auth-keycloak-theme','stand/drop-stale.mjs',' up -d'].map((p)=>s.indexOf(p)); at.every((v,i)=>v>=0&&(i===0||v>at[i-1]))")" "true"

# The container is removed by its name, and only when it is stale: docker is a double that writes its calls.
STALE_BIN="$(mktemp -d)"
trap 'rm -rf "$STALE_BIN"' EXIT
docker_double() {
    cat > "$STALE_BIN/docker" <<SH
#!/usr/bin/env bash
printf '%s\n' "\$*" >> "$STALE_BIN/calls"
[ "\$1" = inspect ] && [ "$1" = none ] && exit 1
[ "\$1" = inspect ] && printf '[{"StartedAt":"$1","Status":"running","Health":{"Status":"healthy"}},["A=b"],[]]'
[ "\$1" = ps ] && [ "${2:-}" = down ] && exit 1
[ "\$1" = ps ] && printf '%s' "${2:-}"
exit 0
SH
    chmod +x "$STALE_BIN/docker"
    rm -f "$STALE_BIN/calls"
}
drop_stale() { RT_AUTH_THEME_RECORD="$STALE_BIN/record" PATH="$STALE_BIN:$PATH" node "$ROOT/apps/auth-example-e2e/stand/drop-stale.mjs" >/dev/null 2>&1; }
removed() { grep -c '^rm -f rt-auth-keycloak-1$' "$STALE_BIN/calls"; }
ARCHIVE="$ROOT/dist/auth-keycloak-theme/rt-auth-keycloak-theme.jar"
DIGEST="$([ -f "$ARCHIVE" ] && shasum -a 256 "$ARCHIVE" | cut -d' ' -f1)"
docker_double 2001-01-01T00:00:00Z
drop_stale
report "drop-stale: the stale container is removed by its name" "$(removed)" "1"
report "drop-stale: the digest is written down for the next call" "$(cat "$STALE_BIN/record")" "$DIGEST"
# The archive is absent on a fresh checkout, and a container without one is always raised anew.
docker_double 2099-01-01T00:00:00Z
drop_stale
report "drop-stale: a container of the current theme is not removed" "$(removed)" "$([ -n "$DIGEST" ] && echo 0 || echo 1)"
docker_double none c0ffee
echo former > "$STALE_BIN/record"
drop_stale
report "drop-stale: a container that could not be read keeps the former digest" "$(cat "$STALE_BIN/record")" "former"
docker_double none down
drop_stale
report "drop-stale: a Docker that does not answer keeps the former digest" "$(cat "$STALE_BIN/record")" "former"
docker_double none
drop_stale
report "drop-stale: without a container the digest of the next one is written down" "$(cat "$STALE_BIN/record")" "$DIGEST"

# The second subject of the set: who holds the identity server against this copy. The decision is put
# to rows of processes that carry the command lines of the real callers; this call is pid 100 of the
# copy /tree, started by the push set 90 of some other place. Rows of /other hang under a living
# shell 50, the runner step under its Runner.Worker 300.
ROWS="$(node -e '
    const row = (pid, ppid, copy, command) => ({ pid, ppid, copy, command });
    process.stdout.write(JSON.stringify([
        row(50, 1, "/other", "-zsh"),
        row(201, 50, "/other", "bash .claude/hooks/git-guard-push-ahead.sh"),
        row(202, 50, "/other", "bash .claude/hooks/pre-push.sh origin"),
        row(203, 50, "/other", "node ./node_modules/.bin/../nx/dist/bin/nx.js run auth-example-e2e:e2e"),
        row(204, 203, "/other", "node apps/auth-example-e2e/stand/up.mjs"),
        row(205, 50, "/other", "node apps/auth-example-e2e/stand/drop-stale.mjs"),
        row(206, 50, "/other", "node apps/auth-example-e2e/stand/auth-stand-check.mjs"),
        row(207, 50, "/other", "docker compose -f deploy/auth/compose.yml up -d --wait"),
        row(300, 1, "/x/actions-runner", "/x/actions-runner/bin/Runner.Worker spawnclient"),
        row(208, 300, "/x/actions-runner/_work/rt-tools/rt-tools", "sh -c pnpm run build:auth-keycloak-theme && node apps/auth-example-e2e/stand/drop-stale.mjs && docker compose -f deploy/auth/compose.yml up -d --wait"),
        row(210, 50, "/other", "nvim docs/notes.md"),
        row(211, 50, "/other", "/bin/zsh -c source /x/.claude/shell-snapshots/snapshot-zsh-1.sh; sleep 30; pnpm exec nx run auth-example-e2e:e2e"),
        row(90, 1, "/x", "bash .claude/hooks/git-guard-push-ahead.sh"),
        row(100, 90, "/tree", "node apps/auth-example-e2e/stand/auth-stand-busy.mjs"),
        row(213, 50, "/tree", "node apps/auth-example-e2e/stand/up.mjs"),
        row(214, 50, "/tree/.claude/worktrees/a", "node apps/auth-example-e2e/stand/up.mjs"),
        row(215, 1, "/other", "node apps/auth-example-e2e/stand/up.mjs"),
        row(216, 50, "/other", "node /opt/homebrew/bin/pnpm run serve:auth"),
        row(217, 50, "/other", "vim apps/auth-example-e2e/stand/up.mjs"),
        row(218, 50, "/other", "node ./node_modules/.bin/../nx/dist/bin/nx.js e2e auth-example-e2e"),
        row(219, 50, null, "node apps/auth-example-e2e/stand/up.mjs"),
        row(220, 50, "/other", "grep -rn run serve:auth docs"),
    ]));
')"
# Prints the pids that hold the stand, a bar, and the pids of the orphans.
users_of() {
    node --input-type=module -e "
        import { standUsers } from '$ROOT/apps/auth-example-e2e/stand/auth-stand-busy.mjs';
        const { users, orphans } = standUsers(JSON.parse(process.argv[1]), { pid: 100, copy: '/tree' });
        process.stdout.write(users.map((r) => r.pid).join(' ') + '|' + orphans.map((r) => r.pid).join(' '));
    " "$1"
}
USERS="$(users_of "$ROWS")"
holds() { grep -qw "$1" <<<"${USERS%%|*}" && echo 1 || echo 0; }
report "busy: the push set of another copy holds only by its step of the stand" "$(holds 201)" "0"
report "busy: a push from a terminal holds only by its step of the stand" "$(holds 202)" "0"
report "busy: a direct call of serve:auth holds" "$(holds 216)" "1"
report "busy: a file of the stand opened in an editor does not hold" "$(holds 217)" "0"
report "busy: a suite by nx e2e holds" "$(holds 218)" "1"
report "busy: a process whose directory was not read does not hold" "$(holds 219)" "0"
report "busy: a search for the command by its text does not hold" "$(holds 220)" "0"
report "busy: an end-to-end suite by its target holds" "$(holds 203)" "1"
report "busy: a stand script of a living suite holds" "$(holds 204)" "1"
report "busy: the removal of a stale server holds" "$(holds 205)" "1"
report "busy: the realm check holds" "$(holds 206)" "1"
report "busy: the composition holds" "$(holds 207)" "1"
report "busy: a pipeline step raising the server holds" "$(holds 208)" "1"
report "busy: a runner without a step of the stand does not hold" "$(holds 300)" "0"
report "busy: a stranger does not hold" "$(holds 210)" "0"
report "busy: the waiting shell of an agent's call does not hold" "$(holds 211)" "0"
report "busy: an ancestor of the call does not hold" "$(holds 90)" "0"
report "busy: a process of this copy does not hold" "$(holds 213)" "0"
report "busy: a copy nested inside this one is another copy" "$(holds 214)" "1"
report "busy: a stand script whose suite died does not hold" "$(holds 215)" "0"
report "busy: a stand script whose suite died is named an orphan" "${USERS#*|}" "215"
report "busy: no processes — the stand is free" "$(users_of '[]')" "|"

# The reading of the machine: a double of a stand script lives in another copy of this tree, and a
# second one in a copy of another product, which has no composition of the stand. The command started
# from this copy refuses with code 1 and names the first only. Without lsof it refuses too.
WHO="$(mktemp -d)"
WHO_REAL="$(cd "$WHO" && pwd -P)"
mkdir -p "$WHO/tree/.git" "$WHO/tree/deploy/auth" "$WHO/product/.git" "$WHO/bin"
touch "$WHO/tree/deploy/auth/compose.yml"
ln -s "$(command -v node)" "$WHO/bin/node"
ln -s "$(command -v ps)" "$WHO/bin/ps"
trap 'kill "$CALLER" "$STRANGER" 2>/dev/null; rm -rf "$STALE_BIN" "$WHO"' EXIT
(cd "$WHO/tree" && exec -a "node apps/auth-example-e2e/stand/up.mjs" sleep 10) &
CALLER="$!"
(cd "$WHO/product" && exec -a "node apps/admin-e2e/stand/up.mjs" sleep 10) &
STRANGER="$!"
# A double is named only after its exec.
sleep 1
REFUSAL="$(cd "$ROOT" && node apps/auth-example-e2e/stand/auth-stand-busy.mjs 2>&1)"
CODE="$?"
BLIND="$(cd "$ROOT" && PATH="$WHO/bin" node apps/auth-example-e2e/stand/auth-stand-busy.mjs 2>&1)"
BLIND_CODE="$?"
kill "$CALLER" "$STRANGER" 2>/dev/null
wait "$CALLER" "$STRANGER" 2>/dev/null
report "busy: the command refuses and names the copy of a living double" \
    "$CODE $(grep -cF "$CALLER $WHO_REAL/tree" <<<"$REFUSAL")" "1 1"
report "busy: a suite of another product does not hold" "$(grep -c "^  $STRANGER " <<<"$REFUSAL")" "0"
report "busy: without lsof the command refuses and names the way out" \
    "$BLIND_CODE $(grep -c 'put ps and lsof on the PATH' <<<"$BLIND")" "1 1"

suite_result "auth-stand-fresh"
