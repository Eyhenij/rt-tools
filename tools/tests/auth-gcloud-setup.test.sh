#!/usr/bin/env bash
# The scenarios of the cloud part of the Keycloak node set up from Cloud Shell. `gcloud`, `curl` and
# `sleep` are stubs: they write down their calls and answer from what a case put into the environment
# and files. The state of the machine lives in a file, so a stop, a start and an ssh see one machine.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the cloud part of the Keycloak node"

SETUP="$TOOLS/../deploy/auth/prod/gcloud-setup.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/bin" "$WORK/values"
export CALLS="$WORK/calls" SECRETS_LIST="$WORK/existing" VALUES="$WORK/values" ENV_PROD="$WORK/env.prod"
export MACHINE="$WORK/status" POLICY_FILE="$WORK/policy.json"

cat > "$WORK/bin/gcloud" <<'SH'
#!/usr/bin/env bash
echo "$*" >> "$CALLS"
case "$*" in
    'config get-value project') echo proj ;;
    'projects describe proj'*) echo 123 ;;
    'projects get-iam-policy'*) echo "${ROLES:-roles/cloudsql.client}" ;;
    'compute instances list'*) echo europe-west1-b ;;
    *'instances describe'*'serviceAccounts[0].email'*) echo "${ACCOUNT_EMAIL:-sa@proj.iam.gserviceaccount.com}" ;;
    *'instances describe'*'disks[0]'*) echo vm-auth-disk ;;
    *'instances describe'*'value(status)'*) cat "$MACHINE" ;;
    *'instances describe'*'natIP'*) echo 203.0.113.7 ;;
    *'instances describe'*'scopes'*) echo "${SCOPES:-https://www.googleapis.com/auth/devstorage.read_only}" ;;
    *'instances stop'*) echo TERMINATED > "$MACHINE" ;;
    *'instances start'*) echo RUNNING > "$MACHINE" ;;
    *'set-service-account'*) exit "${SA_CODE:-0}" ;;
    *'addresses list'*) echo "${ADDRESS:-}" ;;
    'iam service-accounts describe'*) exit "${NODE_SA_CODE:-1}" ;;
    *'compute ssh'*) [ "$(cat "$MACHINE")" = RUNNING ] || exit 255
        case "$*" in *'sudo cat /opt/auth/.env.prod'*) cat "$ENV_PROD" ;; *) echo 'Ops Agent работает' ;; esac ;;
    'secrets list'*) cat "$SECRETS_LIST" 2>/dev/null ;;
    'secrets create '*) name="$3"; cat > "$VALUES/$name"; echo "$name" >> "$SECRETS_LIST" ;;
    *'resource-policies describe'*) exit "${POLICY_CODE:-1}" ;;
    *'disks describe'*) echo "${DISK_POLICIES:-}" ;;
    *'channels list'*) echo "${CHANNEL:-}" ;;
    *'channels create'*) echo projects/proj/notificationChannels/7 ;;
    *'uptime list-configs'*) echo "${CHECK:-}" ;;
    *'uptime create'*) echo "${NEW_CHECK-auth-login-abc}" ;;
    *'policies list'*) echo "${POLICY:-}" ;;
    *'policies create'*) for arg; do case "$arg" in --policy-from-file=*) cp "${arg#*=}" "$POLICY_FILE" ;; esac; done ;;
esac
exit 0
SH
printf '#!/usr/bin/env bash\necho "curl $*" >> "$CALLS"\nexit "${CURL_CODE:-0}"\n' > "$WORK/bin/curl"
printf '#!/usr/bin/env bash\nexit 0\n' > "$WORK/bin/sleep"
chmod +x "$WORK/bin/gcloud" "$WORK/bin/curl" "$WORK/bin/sleep"
export PATH="$WORK/bin:$PATH"

setup() { : > "$CALLS"; rm -f "$POLICY_FILE"; bash "$SETUP" "$@" > "$WORK/out" 2>&1; echo "exit=$?"; }
called() { grep -c -- "$1" "$CALLS"; }
fresh() { : > "$SECRETS_LIST"; rm -f "$VALUES"/*; echo RUNNING > "$MACHINE"; }

printf '%s\n' '# узел' "POSTGRES_PASSWORD='pass\$word & more #1'" 'KC_ADMIN_USER=admin' \
    'AUTH_HOSTS="a.example.com,b.example.com"' $'CLOUD_SQL_INSTANCE=p:r:i\r' 'EMPTY=' 'RT_A=first' 'RT_A=second' \
    "RT_BS='a\\b'" 'RT_RAW=pass$word' 'RT_SPACE=a b' 'RT_AMP=a&b' 'RT_SEMI=a;b' 'export RT_EXPORTED=x' \
    'garbage-without-name' > "$ENV_PROD"
fresh

# --- SC-AUTH-167: the first run sets up the whole cloud part ------------------------------------------

report "SC-AUTH-167: a run without --email is refused" "$(setup)" 'exit=2'
report "SC-AUTH-167: a run without --email changes nothing" "$(wc -l < "$CALLS" | tr -d ' ')" '0'

report "SC-AUTH-167: the first run ends green" "$(echo да | setup --email owner@example.com)" 'exit=0'
report "SC-AUTH-167: the first run ends with the line of the done setup" "$(tail -1 "$WORK/out")" 'узел входа настроен'
report "SC-AUTH-167: every value both readers agree on becomes a secret with the prefix" \
    "$(sort "$SECRETS_LIST" | tr '\n' ' ')" \
    'auth-node-AUTH_HOSTS auth-node-CLOUD_SQL_INSTANCE auth-node-KC_ADMIN_USER auth-node-POSTGRES_PASSWORD auth-node-RT_A auth-node-RT_BS '
for key in POSTGRES_PASSWORD KC_ADMIN_USER AUTH_HOSTS CLOUD_SQL_INSTANCE RT_A RT_BS; do
    report "SC-AUTH-167: the secret $key holds what bash reads from the file" \
        "$(cat "$VALUES/auth-node-$key")" \
        "$(tr -d '\r' < "$ENV_PROD" | grep -E '^(POSTGRES_PASSWORD|KC_ADMIN_USER|AUTH_HOSTS|CLOUD_SQL_INSTANCE|RT_A|RT_BS)=' > "$WORK/plain"; set -a; . "$WORK/plain"; set +a; printf '%s' "${!key}")"
done
report "SC-AUTH-167: a variable named twice keeps the last value" "$(cat "$VALUES/auth-node-RT_A")" 'second'
report "SC-AUTH-167: a line both readers may read apart is named by its variable and not moved" \
    "$(grep -cE '^(RT_RAW|RT_SPACE|RT_AMP|RT_SEMI): строка не перенесена' "$WORK/out")" '4'
report "SC-AUTH-167: a line with no variable, an export too, is not moved and not printed" \
    "$(grep -c 'строка без имени переменной не перенесена' "$WORK/out"):$(grep -c 'garbage\|RT_EXPORTED' "$WORK/out")" '2:0'
report "SC-AUTH-167: an empty value makes no secret" "$(test -e "$VALUES/auth-node-EMPTY" && echo made || echo none)" 'none'
report "SC-AUTH-167: the values are not printed" "$(grep -c 'pass\$word\|a.example.com\|second' "$WORK/out")" '0'
report "SC-AUTH-167: a narrow account of the machine stays its account" \
    "$(called 'service-accounts create'):$(grep 'set-service-account' "$CALLS" | grep -c 'service-account sa@proj')" '0:1'
report "SC-AUTH-167: the account of the node may reach Cloud SQL and write logs and metrics" \
    "$(grep 'serviceAccount:sa@proj' "$CALLS" | grep -cE 'roles/(cloudsql.client|logging.logWriter|monitoring.metricWriter)')" '3'
report "SC-AUTH-167: the list of secrets is given without a condition" \
    "$(grep 'secretmanager.viewer' "$CALLS" | grep -c -- '--condition=None')" '1'
report "SC-AUTH-167: reading is given only to the secrets of the prefix by the number of the project" \
    "$(grep 'secretAccessor' "$CALLS" | grep -c 'startsWith(\"projects/123/secrets/auth-node-\")')" '1'
report "SC-AUTH-167: an ephemeral address is kept before the stop, the scope is changed between a stop and a start" \
    "$(grep -oE 'addresses create auth-node-ip --addresses 203.0.113.7|instances (stop|set-service-account|start)' "$CALLS" | tr '\n' '|')" \
    'addresses create auth-node-ip --addresses 203.0.113.7|instances stop|instances set-service-account|instances start|'
report "SC-AUTH-167: the new scope is cloud-platform" "$(grep 'set-service-account' "$CALLS" | grep -c -- '--scopes cloud-platform')" '1'
report "SC-AUTH-167: the snapshot schedule is made and put on the disk" \
    "$(called 'snapshot-schedule auth-daily'):$(called 'add-resource-policies vm-auth-disk')" '1:1'
report "SC-AUTH-167: the alert of the login goes to the letter channel and watches the made check" \
    "$(python3 -c 'import json,sys; p=json.load(open(sys.argv[1])); c=p["conditions"][0]["conditionThreshold"]["filter"]; print(p["notificationChannels"][0], "check_id=\"auth-login-abc\"" in c)' "$POLICY_FILE")" \
    'projects/proj/notificationChannels/7 True'
report "SC-AUTH-167: the check asks the discovery of the realm rt" \
    "$(grep 'uptime create' "$CALLS" | grep -c 'path=/realms/rt/.well-known/openid-configuration')" '1'

for case in 'default:123-compute@developer.gserviceaccount.com:roles/cloudsql.client' 'editor:sa@proj.iam.gserviceaccount.com:roles/editor'; do
    IFS=: read -r why email role <<< "$case"
    fresh
    report "SC-AUTH-167: a $why account of the machine gets its own account of the node" \
        "$(echo да | ACCOUNT_EMAIL="$email" ROLES="$role" setup --email owner@example.com):$(called 'service-accounts create auth-node'):$(grep 'set-service-account' "$CALLS" | grep -c 'service-account auth-node@proj.iam.gserviceaccount.com')" \
        'exit=0:1:1'
    report "SC-AUTH-167: a $why account: the secrets are read by the account of the node only" \
        "$(grep 'secretAccessor' "$CALLS" | grep -c 'serviceAccount:auth-node@proj'):$(grep 'secretmanager' "$CALLS" | grep -c "serviceAccount:$email")" '1:0'
done

# --- SC-AUTH-168: a second run creates nothing, a «no» keeps the machine running ----------------------

fresh
echo да | setup --email owner@example.com > /dev/null
export SCOPES='https://www.googleapis.com/auth/cloud-platform' POLICY_CODE=0 DISK_POLICIES='.../resourcePolicies/auth-daily'
export CHANNEL=projects/proj/notificationChannels/7 CHECK=auth-login-abc POLICY=projects/proj/alertPolicies/1 NODE_SA_CODE=0
report "SC-AUTH-168: a second run ends green" "$(setup --email owner@example.com)" 'exit=0'
report "SC-AUTH-168: a second run creates nothing" "$(called ' create')" '0'
report "SC-AUTH-168: a second run does not stop the machine" "$(called 'instances stop')" '0'
report "SC-AUTH-168: a second run puts nothing on the disk" "$(called 'add-resource-policies')" '0'
report "SC-AUTH-168: a secret that stands is not touched" "$(grep -c 'auth-node-POSTGRES_PASSWORD: уже есть, не трогаю' "$WORK/out")" '1'

printf 'RT_LATER=new\n' >> "$ENV_PROD"
report "SC-AUTH-168: a variable added to the file later gets its secret on a second run" \
    "$(setup --email owner@example.com):$(called 'secrets create auth-node-RT_LATER'):$(called ' create')" 'exit=0:1:1'

echo TERMINATED > "$MACHINE"
report "SC-AUTH-168: a machine left stopped by a broken run is started before anything reaches it" \
    "$(setup --email owner@example.com):$(grep -oE 'instances start|compute ssh' "$CALLS" | head -2 | tr '\n' '|')" \
    'exit=0:instances start|compute ssh|'

unset SCOPES
export ADDRESS=auth-node-ip SA_CODE=1
report "SC-AUTH-168: a failed change of the scope is red" "$(echo да | setup --email owner@example.com)" 'exit=1'
report "SC-AUTH-168: a failed change of the scope still starts the machine" \
    "$(called 'instances stop'):$(called 'instances start'):$(cat "$MACHINE")" '1:1:RUNNING'
report "SC-AUTH-168: a kept address is not made again" "$(called 'addresses create')" '0'
unset SA_CODE

report "SC-AUTH-168: a login that does not answer after the start is red" "$(echo да | CURL_CODE=1 setup --email owner@example.com)" 'exit=1'
report "SC-AUTH-168: a login that does not answer is named, the setup is not called done" \
    "$(grep -c 'вход не ответил за 5 минут' "$WORK/out"):$(grep -cx 'узел входа настроен' "$WORK/out")" '1:0'

report "SC-AUTH-168: a «no» to the scope is red" "$(echo нет | setup --email owner@example.com)" 'exit=1'
report "SC-AUTH-168: a «no» does not stop the machine" "$(called 'instances stop'):$(called 'set-service-account')" '0:0'
report "SC-AUTH-168: a «no» says what the rollout will print and what is not done" \
    "$(grep -c 'Secret Manager закрыт' "$WORK/out"):$(grep -c 'учётная запись и область машины не сменены' "$WORK/out")" '1:1'

export SCOPES='https://www.googleapis.com/auth/cloud-platform' CHECK='' POLICY='' NEW_CHECK=''
report "SC-AUTH-168: a check that was not made leaves no blind alert and is red" \
    "$(setup --email owner@example.com):$(called 'policies create'):$(grep -c 'оповещение не поставлено' "$WORK/out")" 'exit=1:0:1'

suite_result "the cloud part of the Keycloak node"
