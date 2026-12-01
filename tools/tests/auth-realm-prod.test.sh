#!/usr/bin/env bash
# The scenarios of the production realm `rt`: it is built from the stand realm file, keeps no stand
# client, no local address and no secret, and refuses an origin it cannot use.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the production realm"

BUILD="$TOOLS/auth-realm-prod.mjs"
REALM="$(node "$BUILD" --bus-origin https://bus.example 2>&1)"

field() {
    printf '%s' "$REALM" | node -e "
let text = ''; process.stdin.on('data', (part) => (text += part)).on('end', () => {
    const realm = JSON.parse(text);
    console.log(String($1));
});"
}

# The bus admin is found first: the absence checks below mean something only when it is there.
report "the bus admin is in the realm" \
    "$(field "realm.clients.some((c) => c.clientId === 'rt-message-bus-admin')")" true
report "the example admin stays on the stand" \
    "$(field "realm.clients.some((c) => c.clientId === 'rt-example-admin')")" false
report "the bus admin answers on the production origin only" \
    "$(field "JSON.stringify(realm.clients.find((c) => c.clientId === 'rt-message-bus-admin').redirectUris)")" '["https://bus.example/*"]'
report "the roles of the bus admin are kept" \
    "$(field "(realm.roles.client['rt-message-bus-admin'] ?? []).length > 0")" true
report "no role of the example admin is left" \
    "$(field "'rt-example-admin' in realm.roles.client")" false
report "no local address is left in the realm" \
    "$(field "JSON.stringify(realm).includes('localhost')")" false
report "every service client takes its secret from the node" \
    "$(field "realm.clients.filter((c) => c.publicClient === false).every((c) => /^\\\$\\(env:RT_[A-Z_]+_SECRET\\)\$/.test(c.secret))")" true
report "the mail of the realm comes from the node" \
    "$(field "realm.smtpServer.host + ' ' + realm.verifyEmail")" '$(env:RT_SMTP_HOST) $(env:RT_VERIFY_EMAIL)'
report "the service accounts and their roles are kept" \
    "$(field "realm.users.map((u) => u.serviceAccountClientId).sort().join(',')")" 'rt-cargo-tools,rt-catalog-sync,rt-user-import'
report "SC-AUTH-135: a day for the letter, half an hour on the page, six months to verify" \
    "$(field "[realm.actionTokenGeneratedByUserLifespan, realm.accessCodeLifespanUserAction, realm.attributes?.['actionTokenGeneratedByUserLifespan.verify-email']].join(' ')")" '86400 1800 15552000'
report "SC-AUTH-135: the bus admin names the production origin as its address" \
    "$(field "realm.clients.find((c) => c.clientId === 'rt-message-bus-admin').baseUrl")" 'https://bus.example/'
report "SC-AUTH-135: neither the whole sign-in nor the letter of an administrator is named" \
    "$(field "'accessCodeLifespanLogin' in realm || 'actionTokenGeneratedByAdminLifespan' in realm")" false
# Since Keycloak 26.8.2 the admin API answers 401 to a token without the scope `kc-admin-api`. The
# compositions are made here, so the way back, which returns a former one to the tree, stays green.
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
printf '        image: quay.io/keycloak/keycloak:26.8.2-3@sha256:0\n' > "$WORK/with.yml"
printf '        image: quay.io/keycloak/keycloak:27.0.0\n' > "$WORK/later.yml"
printf '        image: quay.io/keycloak/keycloak:26.5.5\n' > "$WORK/former.yml"
printf '        image: example\n' > "$WORK/unnamed.yml"
without_scope="realm.users.filter((u) => u.clientRoles?.['realm-management']).filter((u) => !realm.clients.find((c) => c.clientId === u.serviceAccountClientId)?.defaultClientScopes?.includes('kc-admin-api')).length"

for composition in with later; do
    REALM="$(node "$BUILD" --bus-origin https://bus.example --compose "$WORK/$composition.yml" 2>&1)"
    report "SC-AUTH-129: every client with a role of the admin API gets its scope ($composition)" "$(field "$without_scope")" 0
done
report "the clients of the admin API are there to be judged" \
    "$(field "realm.users.filter((u) => u.clientRoles?.['realm-management']).length")" 2
REALM="$(node "$BUILD" --bus-origin https://bus.example --compose "$WORK/former.yml" 2>&1)"
report "SC-AUTH-133: a former Keycloak gets a realm file without the scope" \
    "$(field "JSON.stringify(realm).includes('kc-admin-api') + ' ' + $without_scope")" 'false 2'
report "SC-AUTH-133: a former Keycloak gets no list of scopes at all" \
    "$(field "realm.clients.filter((c) => c.defaultClientScopes).length")" 0
report "SC-AUTH-133: a composition without a version is refused" \
    "$(node "$BUILD" --bus-origin https://bus.example --compose "$WORK/unnamed.yml" >/dev/null 2>&1; echo $?)" 1

report "an origin without https is refused" \
    "$(node "$BUILD" --bus-origin http://bus.example >/dev/null 2>&1; echo $?)" 1
report "a missing origin is refused" \
    "$(node "$BUILD" >/dev/null 2>&1; echo $?)" 1

suite_result "the production realm"
