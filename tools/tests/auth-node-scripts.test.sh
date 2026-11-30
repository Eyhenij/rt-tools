#!/usr/bin/env bash
# The scenarios of the scripts of the Keycloak node: the way back of the database, the scope of the
# admin API and the check of the realms. Docker is a stub that writes down its calls; Keycloak is a
# small server answering the requests the scripts make.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the scripts of the Keycloak node"

NODE_SCRIPTS="$TOOLS/../deploy/auth/prod"
WORK="$(mktemp -d)"
trap '[ -n "${SERVER:-}" ] && { kill "$SERVER" && wait "$SERVER"; } 2>/dev/null; rm -rf "$WORK"' EXIT

# --- the way back of the database ---------------------------------------------------------------

mkdir -p "$WORK/node/bin"
cp "$NODE_SCRIPTS/restore.sh" "$WORK/node/"
printf 'POSTGRES_USER=kc\nPOSTGRES_DB=kc\n' > "$WORK/node/.env.prod"
printf 'copy' > "$WORK/node/good.dump"
printf 'text' > "$WORK/node/broken.dump"
: > "$WORK/node/empty.dump"
cat > "$WORK/node/bin/docker" <<'SH'
#!/usr/bin/env bash
echo "$*" >> "$CALLS"
case "$*" in
    *'pg_restore --list'*) [ "$(cat)" = copy ] || exit 1 ;;
    *'pg_restore -U'*) cat > /dev/null; exit "${LOAD_CODE:-0}" ;;
esac
SH
chmod +x "$WORK/node/bin/docker"

restore() {
    CALLS="$WORK/node/calls"
    : > "$CALLS"
    CALLS="$CALLS" PATH="$WORK/node/bin:$PATH" bash "$WORK/node/restore.sh" "$@" > "$WORK/node/out" 2>&1
    echo $?
}
steps() {
    sed -E 's/.*(pg_restore --list|stop keycloak|drop database|pg_restore -U).*/\1/' "$WORK/node/calls" | tr '\n' ';'
}

report "SC-AUTH-130: without --yes nothing is called" "$(restore "$WORK/node/good.dump") $(steps)" '1 '
report "SC-AUTH-130: an empty file is refused" "$(restore "$WORK/node/empty.dump" --yes) $(steps)" '1 '
report "SC-AUTH-130: a file that is no copy stops before Keycloak" \
    "$(restore "$WORK/node/broken.dump" --yes) $(steps)" '1 pg_restore --list;'
report "SC-AUTH-130: the copy is read, Keycloak stopped, the base made anew and loaded" \
    "$(restore "$WORK/node/good.dump" --yes) $(steps)" '0 pg_restore --list;stop keycloak;drop database;pg_restore -U;'
report "SC-AUTH-130: a failed load is not called a success" \
    "$(LOAD_CODE=1 restore "$WORK/node/good.dump" --yes) $(grep -c 'база загружена' "$WORK/node/out")" '1 0'

# --- the small Keycloak ------------------------------------------------------------------------

cat > "$WORK/keycloak.py" <<'PY'
import json, os, sys, urllib.parse
from http.server import BaseHTTPRequestHandler, HTTPServer

work = sys.argv[1]
held = set()
CLIENTS = {
    'master': [{'id': 'ar', 'clientId': 'alpha-realm'}],
    'alpha': [
        {'id': 'rm', 'clientId': 'realm-management'},
        {'id': 'c1', 'clientId': 'caller', 'serviceAccountsEnabled': True},
        {'id': 'c2', 'clientId': 'plain', 'serviceAccountsEnabled': True},
        {'id': 'c3', 'clientId': 'screen'},
    ],
}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, status, body=None):
        self.send_response(status)
        self.end_headers()
        if body is not None:
            self.wfile.write(json.dumps(body).encode())

    def mode(self):
        path = os.path.join(work, 'mode')
        return open(path).read().split() if os.path.exists(path) else []

    def do_PUT(self):
        parts = self.path.split('/')
        held.add(parts[5])
        open(os.path.join(work, 'puts'), 'a').write(self.path + '\n')
        self.reply(204)

    def do_POST(self):
        form = dict(urllib.parse.parse_qsl(self.rfile.read(int(self.headers['Content-Length'])).decode()))
        admin = form['grant_type'] == 'password'
        self.reply(200, {'access_token': 'admin' if admin else form['client_id']})

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        parts = path.strip('/').split('/')
        token = self.headers.get('Authorization', '')[len('Bearer '):]
        if parts[0] == 'realms':
            broken = 'broken' in self.mode() and parts[1] == 'alpha'
            base = f'http://127.0.0.1:{self.server.server_port}/realms/{parts[1]}'
            issuer = 'https://other.test' if 'issuer' in self.mode() and parts[1] == 'alpha' else base
            return self.reply(503 if broken else 200, {'issuer': issuer})
        if path == '/admin/realms':
            return self.reply(200, [{'realm': 'master'}, {'realm': 'alpha'}])
        realm, tail = parts[2], parts[3:]
        if token != 'admin':
            allowed = ('c1' if token == 'caller' else 'c2') in held and 'refuse' not in self.mode()
            return self.reply(200 if allowed else 401, [])
        if tail == ['clients']:
            return self.reply(200, CLIENTS[realm])
        if tail == ['client-scopes']:
            return self.reply(200, [] if 'old' in self.mode() else [{'id': 's1', 'name': 'kc-admin-api'}])
        if tail[-1] == 'service-account-user':
            return self.reply(200, {'id': 'u-' + tail[1]})
        if tail[-1] == 'composite':
            return self.reply(200, [{'name': 'manage-users'}] if tail[1] == 'u-c1' and tail[-2] == 'rm' else [])
        if tail[-1] == 'default-client-scopes':
            return self.reply(200, [{'name': 'kc-admin-api'}] if tail[1] in held else [])
        if tail[-1] == 'client-secret':
            return self.reply(200, {'value': 'hidden-value-of-' + tail[1]})
        self.reply(404)


server = HTTPServer(('127.0.0.1', 0), Handler)
open(os.path.join(work, 'port'), 'w').write(str(server.server_port))
server.serve_forever()
PY

python3 "$WORK/keycloak.py" "$WORK" &
SERVER=$!
for _ in $(seq 1 50); do
    [ -s "$WORK/port" ] && break
    sleep 0.1
done
URL="http://127.0.0.1:$(cat "$WORK/port")"
printf 'KC_ADMIN_USER=admin\nKC_ADMIN_PASSWORD=admin\n' > "$WORK/env"

# --- the scope of the admin API ----------------------------------------------------------------

mode() { printf '%s' "$*" > "$WORK/mode"; }
scope() {
    python3 "$NODE_SCRIPTS/admin-scope.py" --env-file "$WORK/env" --url "$URL" "$@" > "$WORK/scope" 2>&1
    echo $?
}
said() { grep -c -- "$1" "$WORK/scope"; }
puts() { wc -l < "$WORK/puts" | tr -d ' '; }

: > "$WORK/puts"
report "SC-AUTH-131: the list changes nothing" "$(scope) $(puts)" '0 0'
report "SC-AUTH-131: a caller of the admin API is named without the scope" "$(said 'alpha/caller: зовёт API; область НЕ ВЫДАНА')" 1
report "SC-AUTH-131: a client without a role of that API is named as skipped" "$(said 'alpha/plain: роли административного API нет')" 1
mode old
report "SC-AUTH-131: a Keycloak without the scope ends the apply red" "$(scope --apply) $(said 'нет `kc-admin-api`')" '1 1'
mode refuse
report "SC-AUTH-131: a caller the API answers 401 ends the apply red" "$(scope --apply) $(said 'ОТКАЗ')" '1 1'
mode
: > "$WORK/puts"
report "SC-AUTH-131: the apply lets the caller in" "$(scope --apply) $(said '; пущен')" '0 1'
report "SC-AUTH-131: a scope already held is not given again" "$(said 'область уже была') $(puts)" '1 0'
report "SC-AUTH-131: no secret is printed" "$(said 'hidden-value')" 0
report "SC-AUTH-131: a client named by hand is served too" "$(scope --apply --also alpha/plain) $(said 'alpha/plain: область выдана')" '0 1'
report "SC-AUTH-131: a wrong name given by hand ends red" "$(scope --also alpha/none) $(said 'такого служебного клиента нет')" '1 1'

# --- the check of the realms -------------------------------------------------------------------

mkdir -p "$WORK/realm" "$WORK/no-realm"
printf '{"realm": "alpha"}' > "$WORK/realm/alpha.json"
realms() {
    python3 "$NODE_SCRIPTS/realm-check.py" --url "$URL" --realm-dir "$1" --attempts 2 --pause 0 > "$WORK/realms" 2>&1
    echo $?
}

report "SC-AUTH-132: every realm answering ends green" "$(realms "$WORK/realm")" 0
mode broken
report "SC-AUTH-132: one realm without 200 ends red" "$(realms "$WORK/realm") $(grep -c 'описание 503' "$WORK/realms")" '1 2'
report "SC-AUTH-132: the red answer carries no realm name" "$(grep -c 'alpha' "$WORK/realms")" 0
mode issuer
report "SC-AUTH-132: another issuer ends red" "$(realms "$WORK/realm")" 1
mode
report "SC-AUTH-132: no realm file ends red" "$(realms "$WORK/no-realm")" 1

suite_result "the scripts of the Keycloak node"
