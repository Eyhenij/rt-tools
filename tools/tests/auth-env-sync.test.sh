#!/usr/bin/env bash
# The scenarios of the values of the Keycloak node taken from Secret Manager before the composition is
# raised. A small server stands for the metadata of the machine and for the REST of Secret Manager; its
# answers are read from a state file each case writes.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the values of the Keycloak node from Secret Manager"

SYNC="$TOOLS/../deploy/auth/prod/env-sync.py"
WORK="$(mktemp -d)"
trap '[ -n "${SERVER:-}" ] && { kill "$SERVER" && wait "$SERVER"; } 2>/dev/null; rm -rf "$WORK"' EXIT

cat > "$WORK/server.py" <<'PY'
import base64, json, os, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs

STATE = sys.argv[1]

class Answer(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send(self, code, body):
        data = json.dumps(body).encode() if not isinstance(body, bytes) else body
        self.send_response(code)
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        state = json.load(open(STATE))
        url = urlparse(self.path)
        if url.path == '/meta/project/project-id':
            return self.send(200, b'proj')
        if url.path == '/meta/instance/service-accounts/default/token':
            return self.send(200, {'access_token': 'tok'})
        if self.headers.get('Authorization') != 'Bearer tok':
            return self.send(401, {})
        if url.path == '/sm/projects/proj/secrets':
            if state.get('list', 200) != 200:
                return self.send(state['list'], {})
            pages = state['pages']
            at = int(parse_qs(url.query).get('pageToken', ['0'])[0] or 0)
            body = {'secrets': [{'name': f'projects/proj/secrets/{n}'} for n in pages[at]]}
            if at + 1 < len(pages):
                body['nextPageToken'] = str(at + 1)
            return self.send(200, body)
        if url.path.startswith('/sm/projects/proj/secrets/') and url.path.endswith('/versions/latest:access'):
            name = url.path.split('/')[5]
            if name not in state['values']:
                return self.send(404, {})
            data = base64.b64encode(state['values'][name].encode()).decode()
            return self.send(200, {'payload': {'data': data}})
        return self.send(404, {})

server = HTTPServer(('127.0.0.1', 0), Answer)
print(server.server_address[1], flush=True)
server.serve_forever()
PY

python3 "$WORK/server.py" "$WORK/state.json" > "$WORK/port" &
SERVER=$!
for _ in $(seq 1 50); do [ -s "$WORK/port" ] && break; sleep 0.1; done
PORT="$(cat "$WORK/port")"
export AUTH_METADATA_URL="http://127.0.0.1:$PORT/meta" AUTH_SECRETS_URL="http://127.0.0.1:$PORT/sm"

# state <json> — the answers of the server; env <text> — the file of the node before the call.
state() { printf '%s' "$1" > "$WORK/state.json"; }
env_file() { printf '%s' "$1" > "$WORK/.env.prod"; chmod 644 "$WORK/.env.prod"; }
sync() { python3 "$SYNC" "$WORK/.env.prod" > "$WORK/out" 2>&1; echo "exit=$?"; }

# --- SC-AUTH-164: the values of the secrets go into the file, the rest stays -------------------------

state '{"pages": [["auth-node-POSTGRES_PASSWORD"], ["auth-node-SUPPORT_API_BY_REALM", "other-secret"]],
        "values": {"auth-node-POSTGRES_PASSWORD": "new-pass\n", "auth-node-SUPPORT_API_BY_REALM": "rt=https://api.example.com/$x",
                   "other-secret": "never"}}'
env_file $'# узел входа\nPOSTGRES_USER=kc\nPOSTGRES_PASSWORD=old-pass\nAUTH_HOSTS=auth.example.com\n'
report "SC-AUTH-164: the call ends green" "$(sync)" 'exit=0'
report "SC-AUTH-164: a value with a secret is replaced in place" \
    "$(sed -n 3p "$WORK/.env.prod")" "POSTGRES_PASSWORD='new-pass'"
report "SC-AUTH-164: a value with a secret and no line is added, the dollar stays literal" \
    "$(tail -1 "$WORK/.env.prod")" "SUPPORT_API_BY_REALM='rt=https://api.example.com/\$x'"
report "SC-AUTH-164: lines without a secret stay, the comment too" \
    "$(sed -n '1p;2p;4p' "$WORK/.env.prod" | tr '\n' '|')" '# узел входа|POSTGRES_USER=kc|AUTH_HOSTS=auth.example.com|'
report "SC-AUTH-164: a secret without the prefix is not read" "$(grep -c never "$WORK/.env.prod")" '0'
report "SC-AUTH-164: the file is readable by its owner only" "$(stat -f %Lp "$WORK/.env.prod" 2>/dev/null || stat -c %a "$WORK/.env.prod")" '600'
report "SC-AUTH-164: the log names the secrets, not the values" \
    "$(grep -c 'вписаны: POSTGRES_PASSWORD, SUPPORT_API_BY_REALM' "$WORK/out"):$(grep -c 'new-pass\|api.example' "$WORK/out")" '1:0'

before="$(ls -i "$WORK/.env.prod")"
report "SC-AUTH-164: a second call with the same secrets is green" "$(sync)" 'exit=0'
report "SC-AUTH-164: a second call leaves the file as it was" "$(ls -i "$WORK/.env.prod")" "$before"
report "SC-AUTH-164: a second call says nothing changed" "$(grep -c 'без изменений: секретов 2' "$WORK/out")" '1'

state '{"pages": [["auth-node-A"]], "values": {"auth-node-A": "1"}}'
env_file $'A=0\nB=2\nA=3\n'
sync > /dev/null
report "SC-AUTH-164: a variable named twice keeps one line" "$(tr '\n' '|' < "$WORK/.env.prod")" "A='1'|B=2|"

# --- SC-AUTH-165: a closed Secret Manager leaves the file and the rollout goes on --------------------

for code in 403 401; do
    state "{\"list\": $code, \"pages\": [], \"values\": {}}"
    env_file $'POSTGRES_PASSWORD=old-pass\n'
    report "SC-AUTH-165: a list answered $code is green" "$(sync)" 'exit=0'
    report "SC-AUTH-165: a list answered $code leaves the file" "$(cat "$WORK/.env.prod")" 'POSTGRES_PASSWORD=old-pass'
    report "SC-AUTH-165: a list answered $code is a warning of the rollout" "$(grep -c '^::warning::Secret Manager закрыт' "$WORK/out")" '1'
done

# --- SC-AUTH-166: a value the file cannot hold stops the rollout and names the secret ---------------

for case in 'line:a\nb:перевод строки' "quote:it'"'s'":одинарная кавычка"; do
    IFS=: read -r name value why <<< "$case"
    state "{\"pages\": [[\"auth-node-OK\", \"auth-node-BAD\"]], \"values\": {\"auth-node-OK\": \"fine\", \"auth-node-BAD\": \"$value\"}}"
    env_file $'OK=old\n'
    report "SC-AUTH-166: a value with a $name is red" "$(sync)" 'exit=1'
    report "SC-AUTH-166: a value with a $name names the secret and the reason" \
        "$(grep -c "^::error::.*auth-node-BAD: в значении $why" "$WORK/out")" '1'
    report "SC-AUTH-166: a value with a $name writes nothing, the good one neither" "$(cat "$WORK/.env.prod")" 'OK=old'
done
for value in '\"edge' 'edge\"'; do
    state "{\"pages\": [[\"auth-node-EDGE\"]], \"values\": {\"auth-node-EDGE\": \"$value\"}}"
    env_file $'OK=old\n'
    report "SC-AUTH-166: a double quote at the edge is red: $value" "$(sync):$(grep -c '::error::.*auth-node-EDGE: двойная кавычка на краю' "$WORK/out")" 'exit=1:1'
done
state '{"pages": [["auth-node-MID"]], "values": {"auth-node-MID": "a\"b c & d #e \\\\f $g"}}'
env_file $'OK=old\n'
sync > /dev/null
report "SC-AUTH-166: compose, bash and admin-scope read one value from the written line" \
    "$( (set -a; . "$WORK/.env.prod"; printf '%s' "$MID") )|$(python3 -c "import importlib.util as u,sys; s=u.spec_from_file_location('a','$TOOLS/../deploy/auth/prod/admin-scope.py'); m=u.module_from_spec(s); s.loader.exec_module(m); print(m.environment(sys.argv[1])['MID'], end='')" "$WORK/.env.prod")" \
    'a"b c & d #e \\f $g|a"b c & d #e \\f $g'
report "SC-AUTH-166: the refusal does not print the value" "$(grep -c "it's" "$WORK/out")" '0'

state '{"pages": [["auth-node-lower"]], "values": {"auth-node-lower": "x"}}'
env_file $'OK=old\n'
report "SC-AUTH-166: a name that is no variable is red" "$(sync)" 'exit=1'
report "SC-AUTH-166: a name that is no variable is named" "$(grep -c '::error::.*auth-node-lower: после' "$WORK/out")" '1'

state '{"pages": [["auth-node-GONE"]], "values": {}}'
report "SC-AUTH-166: a secret without a readable version is red" "$(sync)" 'exit=1'
report "SC-AUTH-166: a secret without a readable version is named" "$(grep -c '::error::.*auth-node-GONE: последняя версия не читается, ответ 404' "$WORK/out")" '1'

suite_result "the values of the Keycloak node from Secret Manager"
