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
cp "$NODE_SCRIPTS/restore.sh" "$NODE_SCRIPTS/people.sh" "$NODE_SCRIPTS/../../dump.sh" "$WORK/node/"
printf 'POSTGRES_USER=kc\nPOSTGRES_DB=kc\nPOSTGRES_PASSWORD=hidden-password\n' > "$WORK/node/.env.prod"
printf 'copy' > "$WORK/node/good.dump"
printf 'text' > "$WORK/node/broken.dump"
: > "$WORK/node/empty.dump"
cat > "$WORK/node/bin/docker" <<'SH'
#!/usr/bin/env bash
echo "$*" >> "$CALLS"
case "$*" in
    # Службы идут с паузой после первой, как у живого `docker compose`: ранний выход читающего
    # убил бы этот вывод SIGPIPE.
    *'config --services'*) printf '%s\ncloud-sql-proxy\n' "${DB_SERVICE:-}" | grep .; sleep 0.2; printf 'keycloak\ncaddy\n' ;;
    *'ps -q cloud-sql-proxy'*) [ -n "${NO_PROXY:-}" ] || echo proxy-id ;;
    *'config --images keycloak'*) printf 'postgres:18.3-alpine\nquay.io/keycloak/keycloak:%s\n' "${IMAGE:-26.5.5}" ;;
    *'pg_isready'*) exit "${DB_CODE:-0}" ;;
    *'pg_restore -f /dev/null'*) [ "$(cat)" = copy ] || exit 1 ;;
    *'pg_restore -U'*) cat > /dev/null; exit "${LOAD_CODE:-0}" ;;
    *'up -d --wait keycloak'*) exit "${UP_CODE:-0}" ;;
    *'pg_restore --clean --if-exists --no-owner --no-privileges -f -'*)
        cat > /dev/null
        printf 'CREATE TABLE t (id int);\nALTER TABLE ONLY public.t ALTER COLUMN id SET (pg_attver=55);\nALTER TABLE ONLY public.t ADD CONSTRAINT k PRIMARY KEY (id);\n' ;;
    *'ON_ERROR_STOP=1 -U'*) cat > "$LOADED"; exit "${LOAD_CODE:-0}" ;;
    # Две стороны отпечатка отдают те же строки в разном порядке, как Cloud SQL и база пробы.
    *'select tablename'*) printf 'a\nb\n' ;;
    *'union all'*) case "$*" in *'run --rm'*) printf 'b|1|x\na|1|y\n' ;; *) printf 'a|1|y\nb|1|x\n' ;; esac ;;
esac
SH
chmod +x "$WORK/node/bin/docker"

restore() {
    CALLS="$WORK/node/calls"
    : > "$CALLS"
    CALLS="$CALLS" PATH="$WORK/node/bin:$PATH" bash "$WORK/node/restore.sh" "$@" > "$WORK/node/out" 2>&1
    echo $?
}
copy() { restore "$WORK/node/$1.dump" --to 26.5.5 --yes; }
steps() {
    grep -vE 'config --services|ps -q' "$WORK/node/calls" | sed -E 's/.*(config --images|pg_isready|pg_restore -f|stop keycloak|drop database if exists|pg_restore -U|up -d --wait keycloak).*/\1/' | tr '\n' ';'
}
whole='config --images;pg_isready;pg_restore -f;'

report "SC-AUTH-130: without --yes nothing is called" "$(restore "$WORK/node/good.dump" --to 26.5.5) $(steps)" '1 '
report "SC-AUTH-130: without a version nothing is called" "$(restore "$WORK/node/good.dump" --yes) $(steps)" '1 '
report "SC-AUTH-130: an empty file is refused" "$(copy empty) $(steps)" '1 '
report "SC-AUTH-130: a composition of another version changes nothing" \
    "$(IMAGE=26.8.2-3@sha256:0 copy good) $(steps)" '1 config --images;'
report "SC-AUTH-130: a version is not taken for its beginning" \
    "$(IMAGE=26.5.50 copy good) $(steps)" '1 config --images;'
report "SC-AUTH-130: a silent database is named, not the copy" \
    "$(DB_CODE=1 copy good) $(steps) $(grep -c 'база не отвечает' "$WORK/node/out")" '1 config --images;pg_isready; 1'
report "SC-AUTH-130: a copy that does not read to its end stops before Keycloak" "$(copy broken) $(steps)" "1 $whole"
report "SC-AUTH-130: the copy is read, Keycloak stopped, the base made anew, loaded and raised" \
    "$(copy good) $(steps)" "0 ${whole}stop keycloak;drop database if exists;pg_restore -U;up -d --wait keycloak;"
report "SC-AUTH-130: a failed load raises no Keycloak and is not called a success" \
    "$(LOAD_CODE=1 copy good) $(grep -c 'up -d' "$WORK/node/calls") $(grep -c 'база загружена' "$WORK/node/out")" '1 0 0'
report "SC-AUTH-130: a Keycloak that did not start is not called started" \
    "$(UP_CODE=1 copy good) $(grep -c 'запущен' "$WORK/node/out")" '1 0'

# --- the client of the node database ------------------------------------------------------------

copy good > /dev/null
report "SC-AUTH-142: without a database service the way back goes through the proxy" \
    "$(grep -c 'run --rm -i --network container:proxy-id' "$WORK/node/calls") $(grep -c 'exec -T db' "$WORK/node/calls")" '4 0'
report "SC-AUTH-142: the password of the database is in no argument" "$(grep -c 'hidden-password' "$WORK/node/calls")" 0
client() {
    CALLS="$WORK/node/calls"
    : > "$CALLS"
    CALLS="$CALLS" PATH="$WORK/node/bin:$PATH" bash "$WORK/node/dump.sh" client "$@" < /dev/null > "$WORK/node/out" 2>&1
    echo $?
}
report "SC-AUTH-142: a composition with a database service goes into it" \
    "$(DB_SERVICE=db client pg_isready) $(grep -c 'exec -T db pg_isready' "$WORK/node/calls") $(grep -c 'run --rm' "$WORK/node/calls")" '0 1 0'
report "SC-AUTH-142: a proxy that is not running is named and nothing is called" \
    "$(NO_PROXY=1 client pg_isready) $(grep -c 'прокси Cloud SQL не запущен' "$WORK/node/out") $(grep -c 'run --rm' "$WORK/node/calls")" '1 1 0'
rm -rf "$WORK/node/dumps"
CALLS="$WORK/node/calls" PATH="$WORK/node/bin:$PATH" DUMP_NAME=auth bash "$WORK/node/dump.sh" save > /dev/null 2>&1
report "SC-AUTH-142: the nightly copy is taken through the proxy" \
    "$(ls "$WORK/node/dumps" | grep -c '^auth-.*\.dump$') $(grep -c 'network container:proxy-id .*pg_dump' "$WORK/node/calls")" '1 1'
probe() {
    CALLS="$WORK/node/calls"
    : > "$CALLS"
    : > "$WORK/node/loaded"
    CALLS="$CALLS" LOADED="$WORK/node/loaded" PATH="$WORK/node/bin:$PATH" DUMP_NAME=auth \
        bash "$WORK/node/dump.sh" probe < /dev/null > "$WORK/node/out" 2>&1
    echo $?
}
report "SC-AUTH-142: a copy of Cloud SQL loads into the probe without pg_attver and the rest kept" \
    "$(probe) $(grep -c pg_attver "$WORK/node/loaded") $(grep -c 'PRIMARY KEY' "$WORK/node/loaded") $(grep -c 'сошлось' "$WORK/node/out")" '0 0 1 1'
report "SC-AUTH-142: a load error of the probe is red" "$(LOAD_CODE=3 probe) $(grep -c 'сошлось' "$WORK/node/out")" '3 0'
report "SC-AUTH-142: the probe of a composition with a database service loads as load does" \
    "$(DB_SERVICE=db probe) $(grep -c 'exec -i mb-dump-probe pg_restore -U' "$WORK/node/calls") $(grep -c 'ON_ERROR_STOP' "$WORK/node/calls")" '0 1 0'
report "SC-AUTH-142: the password of the probe base is in no argument" "$(probe > /dev/null; grep -c 'hidden-password' "$WORK/node/calls")" 0

# --- the count of people ------------------------------------------------------------------------

mkdir -p "$WORK/people/bin"
cp "$WORK/node/people.sh" "$WORK/node/dump.sh" "$WORK/node/.env.prod" "$WORK/people/"
# A client call of this docker reads its input whole, as `docker run -i` does: a count that leaves
# the input open eats the rest of a step given to the node through `bash -s`.
cat > "$WORK/people/bin/docker" <<'SH'
#!/usr/bin/env bash
case "$*" in *'run --rm -i'*) cat > /dev/null ;; esac
case "$*" in
    *'config --services'*) printf 'cloud-sql-proxy\nkeycloak\ncaddy\n' ;;
    *'ps -q cloud-sql-proxy'*) echo proxy-id ;;
    *'config keycloak'*) printf '      KC_DB_URL: jdbc:postgresql://%s:5432/kc\n' "${KC_HOST:-cloud-sql-proxy}" ;;
    *'pg_isready'*) exit "${DB_CODE:-0}" ;;
    *'psql'*) cat "$PEOPLE" ;;
esac
SH
chmod +x "$WORK/people/bin/docker"
printf 'r-alpha|2\nr-beta|3\n' > "$WORK/people/before-db"
people() {
    PEOPLE="$WORK/people/$1" PEOPLE_WAIT=2 PATH="$WORK/people/bin:$PATH" bash "$WORK/people/people.sh" "${@:2}" 2> "$WORK/people/err"
    echo "exit=$?"
}
said() { grep -c -- "$1" "$WORK/people/err"; }

report "SC-AUTH-141: the count writes a line per realm and names only the numbers" \
    "$(people before-db count | tr '\n' ';') $(said 'люди до: областей 2, людей 5')" 'r-alpha|2;r-beta|3;exit=0; 1'
printf 'r-alpha|0\nr-beta|0\n' > "$WORK/people/zero"
report "SC-AUTH-141: no people before the restart is a refusal" "$(people zero count | tail -1) $(said 'людей до перезапуска ноль')" 'exit=1 1'
people before-db count | grep '|' > "$WORK/people/before"
report "SC-AUTH-141: the same people after the restart is green" "$(people before-db check "$WORK/people/before")" 'exit=0'
printf 'r-alpha|2\nr-beta|4\nr-new|0\n' > "$WORK/people/more"
report "SC-AUTH-141: more people and a new realm are green" "$(people more check "$WORK/people/before")" 'exit=0'
printf 'r-alpha|2\nr-beta|0\n' > "$WORK/people/fewer"
report "SC-AUTH-141: fewer people in one realm is red and names its number" \
    "$(people fewer check "$WORK/people/before") $(said 'область номер 2: людей было 3, стало 0') $(said 'r-beta')" 'exit=1 1 0'
printf 'r-alpha|2\n' > "$WORK/people/gone"
report "SC-AUTH-141: a realm gone is red" "$(people gone check "$WORK/people/before")" 'exit=1'
printf 'r-alpha|2\nr-empty|0\n' > "$WORK/people/with-empty"
printf 'r-alpha|2\n' > "$WORK/people/empty-gone"
report "SC-AUTH-141: a realm gone that had no people is red" \
    "$(people empty-gone check "$WORK/people/with-empty") $(said 'область номер 2: пропала')" 'exit=1 1'
: > "$WORK/people/none-after"
report "SC-AUTH-141: no realm at all after the restart is red" \
    "$(people none-after check "$WORK/people/before") $(said 'люди после: областей 0, людей 0')" 'exit=1 1'
report "SC-AUTH-141: a check without the count before is refused" "$(people before-db check "$WORK/people/none")" 'exit=1'
report "SC-AUTH-141: Keycloak looking at another base is refused" \
    "$(KC_HOST=db people before-db count | tail -1) $(said 'сверять нечего')" 'exit=1 1'
report "SC-AUTH-141: a silent base is refused" "$(DB_CODE=1 people before-db count | tail -1) $(said 'база не отвечает')" 'exit=1 1'
# --- the files of the extensions ----------------------------------------------------------------

P="$WORK/providers"
mkdir -p "$P/dir"
touch "$P/dir/rt-auth-keycloak-theme.jar" "$P/dir/other-product.jar" "$P/dir/notes.txt" "$P/target.jar"
ln -s "$P/target.jar" "$P/dir/linked-product.jar"
prov() { bash "$NODE_SCRIPTS/providers.sh" "$@" 2> "$P/err"; echo "exit=$?"; }
report "SC-AUTH-143: the list names the jar files of the folder only, a link to one too" \
    "$(bash "$NODE_SCRIPTS/providers.sh" list "$P/dir" | tr '\n' ';')" 'linked-product.jar;other-product.jar;rt-auth-keycloak-theme.jar;'
bash "$NODE_SCRIPTS/providers.sh" list "$P/dir" > "$P/before"
touch "$P/dir/new-product.jar"
report "SC-AUTH-143: every listed file in place and a new one is green" "$(prov check "$P/dir" "$P/before")" 'exit=0'
rm "$P/dir/other-product.jar"
report "SC-AUTH-143: a listed file gone is red and named by a number" \
    "$(prov check "$P/dir" "$P/before") $(grep -c 'пропали файлы дополнений: 1' "$P/err") $(grep -c 'other-product' "$P/err")" 'exit=1 1 0'
report "SC-AUTH-143: a folder gone is red" "$(prov check "$P/none" "$P/before")" 'exit=1'
report "SC-AUTH-143: no list before the sync is refused" \
    "$(prov check "$P/dir" "$P/missing") $(grep -c 'сверять не с чем' "$P/err")" 'exit=1 1'
# The rollout sync keeps foreign files of providers: the same filters, out/ onto a node.
mkdir -p "$P/out/providers" "$P/node/providers"
touch "$P/out/providers/rt-auth-keycloak-theme.jar" "$P/node/providers/other-product.jar"
filters=()
while IFS= read -r rule; do filters+=("--filter=$rule"); done < <(sed -n "s/^ *--filter '\(P [^']*\)' \\\\$/\1/p" "$TOOLS/../.github/workflows/deploy-auth.yml")
rsync -a --delete "${filters[@]}" "$P/out/" "$P/node/" 2> /dev/null
report "SC-AUTH-143: the rollout sync keeps a foreign file of providers and puts the theme" \
    "$(ls "$P/node/providers" | tr '\n' ';')" 'other-product.jar;rt-auth-keycloak-theme.jar;'

report "SC-AUTH-141: the count leaves the input of a step given through bash -s" \
    "$(printf 'bash people.sh count > /dev/null 2>&1\necho marker\n' | (cd "$WORK/people" && PEOPLE="$WORK/people/before-db" PATH="$WORK/people/bin:$PATH" bash -s))" 'marker'

# --- the small Keycloak ------------------------------------------------------------------------

cat > "$WORK/keycloak.py" <<'PY'
import json, os, sys, urllib.parse
from http.server import BaseHTTPRequestHandler, HTTPServer

work = sys.argv[1]
held = set()
optional = {'c1'} if os.path.exists(os.path.join(work, 'optional')) else set()
CLIENTS = {
    'master': [{'id': 'ar', 'clientId': 'alpha-realm'}],
    'alpha': [
        {'id': 'rm', 'clientId': 'realm-management'},
        {'id': 'c1', 'clientId': 'caller', 'serviceAccountsEnabled': True},
        {'id': 'c2', 'clientId': 'plain', 'serviceAccountsEnabled': True},
        {'id': 'c3', 'clientId': 'screen'},
        {'id': 'c4', 'clientId': 'gone', 'serviceAccountsEnabled': True, 'enabled': False},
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
        # A scope held as optional is not moved to the default list, as a real Keycloak does; `deaf`
        # answers the same and keeps nothing.
        if parts[5] not in optional and 'deaf' not in self.mode():
            held.add(parts[5])
        open(os.path.join(work, 'puts'), 'a').write(self.path + '\n')
        self.reply(204)

    def do_DELETE(self):
        optional.discard(self.path.split('/')[5])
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
            if 'text' in self.mode() and parts[1] == 'alpha':
                self.send_response(200)
                self.end_headers()
                return self.wfile.write(b'a page of a proxy')
            broken = 'broken' in self.mode() and parts[1] == 'alpha'
            base = f'http://127.0.0.1:{self.server.server_port}/realms/{parts[1]}'
            issuer = 'https://other.test' if 'issuer' in self.mode() and parts[1] == 'alpha' else base
            return self.reply(503 if broken else 200, {'issuer': issuer})
        if path == '/admin/realms':
            return self.reply(200, [{'realm': 'master'}, {'realm': 'alpha'}])
        realm, tail = parts[2], parts[3:]
        if token != 'admin':
            allowed = ('c1' if token == 'caller' else 'c2') in held and 'refuse' not in self.mode()
            if 'former' in self.mode():
                allowed = True
            if 'failing' in self.mode():
                return self.reply(500)
            if allowed and tail == ['clients']:
                return self.reply(403)
            return self.reply(200 if allowed else 401, [])
        if tail == ['clients']:
            # `creator`: a client of `master` holding no role but the one that creates realms.
            extra = [{'id': 'c5', 'clientId': 'maker', 'serviceAccountsEnabled': True}]
            return self.reply(200, CLIENTS[realm] + (extra if realm == 'master' and 'creator' in self.mode() else []))
        if tail == ['client-scopes']:
            former = 'old' in self.mode() or 'former' in self.mode()
            return self.reply(200, [] if former else [{'id': 's1', 'name': 'kc-admin-api'}])
        if tail[-1] == 'service-account-user':
            return self.reply(200, {'id': 'u-' + tail[1]})
        if tail[-1] == 'composite':
            if tail[1] == 'u-c5' and tail[-2] == 'realm':
                return self.reply(200, [{'name': 'create-realm'}])
            return self.reply(200, [{'name': 'manage-users'}] if tail[1] == 'u-c1' and tail[-2] == 'rm' else [])
        if tail[-1] == 'default-client-scopes':
            return self.reply(200, [{'id': 's1', 'name': 'kc-admin-api'}] if tail[1] in held else [])
        if tail[-1] == 'optional-client-scopes':
            return self.reply(200, [{'id': 's1', 'name': 'kc-admin-api'}] if tail[1] in optional else [])
        if tail[-1] == 'client-secret':
            return self.reply(200, {} if 'unsecret' in self.mode() else {'value': 'hidden-value-of-' + tail[1]})
        self.reply(404)


server = HTTPServer(('127.0.0.1', 0), Handler)
open(os.path.join(work, 'port'), 'w').write(str(server.server_port))
server.serve_forever()
PY

# Raised anew where a scenario needs a Keycloak that has given nothing yet.
keycloak() {
    [ -n "${SERVER:-}" ] && { kill "$SERVER" && wait "$SERVER"; } 2>/dev/null
    rm -f "$WORK/port"
    python3 "$WORK/keycloak.py" "$WORK" &
    SERVER=$!
    for _ in $(seq 1 50); do
        [ -s "$WORK/port" ] && break
        sleep 0.1
    done
    URL="http://127.0.0.1:$(cat "$WORK/port")"
}
keycloak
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
report "SC-AUTH-131: asking gives nothing and ends red while a caller is not let in" \
    "$(scope --ask) $(said 'область НЕ ВЫДАНА') $(puts)" '1 1 0'
# The former Keycloak lets the caller in: only the absence of the scope may end the apply red.
mode former
report "SC-AUTH-131: a Keycloak without the scope ends the apply red" "$(scope --apply) $(said 'нет `kc-admin-api`')" '1 1'
mode deaf
report "SC-AUTH-131: a scope Keycloak did not keep ends the apply red" "$(scope --apply) $(said 'область не выдалась')" '1 1'
mode unsecret
report "SC-AUTH-131: a caller without a secret is not asked and ends red" "$(scope --ask) $(said 'клиент входит не секретом')" '1 1'
mode creator
report "SC-AUTH-131: a client of master that creates realms is a caller" "$(scope) $(said 'master/maker: зовёт API')" '0 1'
mode refuse
report "SC-AUTH-131: a caller the API answers 401 ends the apply red" "$(scope --apply) $(said 'ОТКАЗ')" '1 1'
mode
: > "$WORK/puts"
report "SC-AUTH-131: the apply lets the caller in" "$(scope --apply) $(said '; пущен')" '0 1'
report "SC-AUTH-131: a scope already held is not given again" "$(said 'область есть') $(puts)" '1 0'
report "SC-AUTH-131: no secret is printed" "$(said 'hidden-value')" 0
report "SC-AUTH-131: a client named by hand is served too" "$(scope --apply --also alpha/plain) $(said 'alpha/plain: область выдана')" '0 1'
report "SC-AUTH-131: a disabled client is named as skipped" "$(said 'alpha/gone: выключен')" 1
report "SC-AUTH-131: an answer 403 is an answer" "$(said 'clients=403; пущен')" 2
mode failing
report "SC-AUTH-131: an answer 500 is not let in" "$(scope --apply) $(said 'users=500 clients=500; ОТКАЗ')" '1 1'
mode former
: > "$WORK/puts"
report "SC-AUTH-131: the former Keycloak is asked before the upgrade without a change" \
    "$(scope --ask) $(said 'users=200 clients=403; пущен') $(puts)" '0 1 0'
mode
touch "$WORK/optional"
keycloak
report "SC-AUTH-131: a scope held as optional is moved to the default ones" "$(scope --apply) $(said '; пущен')" '0 1'
rm -f "$WORK/optional"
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
mode text
report "SC-AUTH-132: an answer 200 that is no description is asked again and ends red" \
    "$(realms "$WORK/realm") $(grep -c '^попытка' "$WORK/realms")" '1 2'
mode
mkdir -p "$WORK/bad-realm"
ln -s "$WORK/nowhere" "$WORK/bad-realm/alpha.json"
report "SC-AUTH-132: an unreadable realm file is named by its number alone" \
    "$(realms "$WORK/bad-realm") $(grep -c 'номер 1 не читается' "$WORK/realms") $(grep -c 'alpha' "$WORK/realms")" '1 1 0'
report "SC-AUTH-132: no realm file ends red" "$(realms "$WORK/no-realm")" 1

suite_result "the scripts of the Keycloak node"
