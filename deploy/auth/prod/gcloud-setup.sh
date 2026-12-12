#!/usr/bin/env bash
# Облачная часть узла входа одной командой, из Cloud Shell владельца:
#
#   bash deploy/auth/prod/gcloud-setup.sh --email <адрес для писем о падении входа>
#
# Шаги идут по порядку, и каждый повторяется без вреда: то, что уже есть, не создаётся заново.
# Прерванный запуск запускают ещё раз; выключенную машину он сначала запускает.
#
# 1. API: Secret Manager, Monitoring, Logging, IAM.
# 2. Учётная запись машины. Учётная запись Compute по умолчанию или с ролью Editor/Owner с областью
#    `cloud-platform` дала бы каждому контейнеру права всего проекта: тогда машине заводится своя
#    `auth-node`. Ей даются Cloud SQL Client, запись журналов и метрик.
# 3. Значения `/opt/auth/.env.prod` — в секреты `auth-node-<ПЕРЕМЕННАЯ>`. Секрет, который уже есть,
#    не трогается: после переноса правда живёт в Secret Manager, и выкатка вписывает её в файл.
# 4. Права на секреты: список имён без условия, чтение — только секретов `auth-node-`. Условие на
#    список дало бы 403, и выкатка шла бы на прежнем файле с одним предупреждением.
# 5. Учётная запись узла и область `cloud-platform` на машине. Смена останавливает машину на минуту,
#    и вход всех продуктов это время не работает: шаг ждёт «да». Внешний адрес закрепляется до
#    остановки, а машина запускается при любом сбое.
# 6. Ops Agent на машине собирает журналы контейнеров Docker в Cloud Logging.
# 7. Расписание снимков загрузочного диска: каждую ночь, хранятся 14 дней.
# 8. Проверка доступности описания области `rt` раз в 5 минут и письмо на `--email` при сбое.
#
# Последняя строка удачного запуска называет узел готовым, иначе код 1 и названо, что не сделано. Значения не
# печатаются. Имена машины и адреса входа можно сменить: `AUTH_VM`, `AUTH_HOST`.
set -euo pipefail

VM="${AUTH_VM:-vm-auth}"
HOST="${AUTH_HOST:-auth.message-bus.dev}"
PREFIX='auth-node-'
EMAIL=''
while [ $# -gt 0 ]; do
    case "$1" in
        --email) EMAIL="${2:-}"; shift 2 ;;
        *) echo "неизвестный довод: $1" >&2; exit 2 ;;
    esac
done
[ -n "${EMAIL}" ] || { echo 'нужен --email <адрес>: туда придёт письмо, когда вход не отвечает' >&2; exit 2; }

step() { printf '\n== %s\n' "$*"; }
undone=()

PROJECT="$(gcloud config get-value project 2>/dev/null)"
[ -n "${PROJECT}" ] || { echo 'проект не выбран: gcloud config set project <проект>' >&2; exit 2; }
NUMBER="$(gcloud projects describe "${PROJECT}" --format='value(projectNumber)')"
ZONE="$(gcloud compute instances list --filter="name=${VM}" --format='value(zone.basename())')"
[ -n "${ZONE}" ] || { echo "машины ${VM} в проекте ${PROJECT} нет" >&2; exit 2; }
REGION="${ZONE%-*}"
describe() { gcloud compute instances describe "${VM}" --zone "${ZONE}" --format="value($1)"; }
on_vm() { gcloud compute ssh "${VM}" --zone "${ZONE}" --quiet --command "$1"; }
login_answers() {
    for _ in $(seq 1 30); do
        curl -fsS -m 10 -o /dev/null "https://${HOST}/realms/rt/.well-known/openid-configuration" && return 0
        sleep 10
    done
    return 1
}
ACCOUNT="$(describe 'serviceAccounts[0].email')"
DISK="$(describe 'disks[0].source.basename()')"
echo "проект ${PROJECT}, машина ${VM} (${ZONE}), учётная запись ${ACCOUNT}"

# Обрыв Cloud Shell между остановкой и запуском оставляет машину выключенной, а шаги ниже ходят на неё.
if [ "$(describe status)" = 'TERMINATED' ]; then
    gcloud compute instances start "${VM}" --zone "${ZONE}" --quiet
    echo 'машина была выключена — запущена'
    login_answers || undone+=('вход не ответил после запуска выключенной машины')
fi

step '1. API'
gcloud services enable secretmanager.googleapis.com monitoring.googleapis.com logging.googleapis.com iam.googleapis.com

step '2. Учётная запись машины'
roles="$(gcloud projects get-iam-policy "${PROJECT}" --flatten='bindings[].members' \
    --filter="bindings.members:serviceAccount:${ACCOUNT}" --format='value(bindings.role)')"
TARGET="${ACCOUNT}"
if [[ "${ACCOUNT}" == *-compute@developer.gserviceaccount.com ]] || grep -qE '^roles/(editor|owner)$' <<< "${roles}"; then
    TARGET="auth-node@${PROJECT}.iam.gserviceaccount.com"
    echo "${ACCOUNT} даёт права всего проекта — машине нужна своя ${TARGET}"
    gcloud iam service-accounts describe "${TARGET}" > /dev/null 2>&1 \
        || gcloud iam service-accounts create auth-node --display-name='узел входа' --quiet
fi
for role in roles/cloudsql.client roles/logging.logWriter roles/monitoring.metricWriter; do
    gcloud projects add-iam-policy-binding "${PROJECT}" --member "serviceAccount:${TARGET}" \
        --role "${role}" --condition=None --quiet > /dev/null
done
echo "учётная запись узла ${TARGET}"

step '3. Значения узла в Secret Manager'
existing="$(gcloud secrets list --filter="name:${PREFIX}" --format='value(name.basename())')"
env_text="$(on_vm 'sudo cat /opt/auth/.env.prod')"
keys=()
values=()
# Формы строки, которые compose и `bash .` читают одинаково. Шаблоны лежат в переменных: так
# разбор скобок не зависит от версии bash. Остальное не переносится.
plain='^([A-Z][A-Z0-9_]*)=([A-Za-z0-9_./:,@+=%-]*)$'
single="^([A-Z][A-Z0-9_]*)='([^']*)'\$"
double='^([A-Z][A-Z0-9_]*)="([^"\\$`]*)"$'
named='^([A-Za-z_][A-Za-z0-9_]*)='
while IFS= read -r line || [ -n "${line}" ]; do
    line="${line%$'\r'}"
    [[ -z "${line}" || "${line}" =~ ^[[:space:]]*# ]] && continue
    if [[ "${line}" =~ ${plain} ]] || [[ "${line}" =~ ${single} ]] || [[ "${line}" =~ ${double} ]]; then
        at="${#keys[@]}"
        for ((i = 0; i < ${#keys[@]}; i++)); do [ "${keys[i]}" = "${BASH_REMATCH[1]}" ] && at="${i}"; done
        keys[at]="${BASH_REMATCH[1]}"
        values[at]="${BASH_REMATCH[2]}"
    elif [[ "${line}" =~ ${named} ]]; then
        echo "${BASH_REMATCH[1]}: строка не перенесена — создайте секрет ${PREFIX}${BASH_REMATCH[1]} в консоли" >&2
    else
        echo 'строка без имени переменной не перенесена' >&2
    fi
done <<< "${env_text}"
for ((i = 0; i < ${#keys[@]}; i++)); do
    secret="${PREFIX}${keys[i]}"
    if grep -qxF "${secret}" <<< "${existing}"; then
        echo "${secret}: уже есть, не трогаю"
    elif [ -z "${values[i]}" ]; then
        echo "${secret}: значение пустое, секрет не создаю"
    else
        printf '%s' "${values[i]}" | gcloud secrets create "${secret}" --replication-policy=automatic --data-file=- --quiet
        echo "${secret}: создан"
    fi
done

step '4. Права на секреты'
gcloud projects add-iam-policy-binding "${PROJECT}" --member "serviceAccount:${TARGET}" \
    --role roles/secretmanager.viewer --condition=None --quiet > /dev/null
gcloud projects add-iam-policy-binding "${PROJECT}" --member "serviceAccount:${TARGET}" \
    --role roles/secretmanager.secretAccessor --quiet \
    --condition="expression=resource.name.startsWith(\"projects/${NUMBER}/secrets/${PREFIX}\"),title=auth-node-secrets" > /dev/null
echo "список секретов — без условия, чтение — секретов ${PREFIX}"

step '5. Учётная запись и область доступа машины'
if [ "${ACCOUNT}" = "${TARGET}" ] && grep -q 'auth/cloud-platform' <<< "$(describe 'serviceAccounts[0].scopes')"; then
    echo "${TARGET} и cloud-platform уже стоят"
else
    printf 'Остановить %s примерно на минуту и поставить %s с областью cloud-platform? Вход всех продуктов это время не работает. [да/нет] ' "${VM}" "${TARGET}"
    read -r answer
    if [ "${answer}" != 'да' ]; then
        echo 'не сменено: выкатка будет писать «Secret Manager закрыт», остальные шаги идут дальше'
        undone+=('учётная запись и область машины не сменены')
    else
        ip="$(describe 'networkInterfaces[0].accessConfigs[0].natIP')"
        if [ -n "${ip}" ] && [ -z "$(gcloud compute addresses list --filter="address=${ip}" --format='value(name)')" ]; then
            gcloud compute addresses create auth-node-ip --addresses "${ip}" --region "${REGION}" --quiet
            echo "адрес ${ip} закреплён: после запуска он не сменится"
        fi
        trap 'gcloud compute instances start "${VM}" --zone "${ZONE}" --quiet' EXIT
        gcloud compute instances stop "${VM}" --zone "${ZONE}" --quiet
        gcloud compute instances set-service-account "${VM}" --zone "${ZONE}" \
            --service-account "${TARGET}" --scopes cloud-platform --quiet
        gcloud compute instances start "${VM}" --zone "${ZONE}" --quiet
        trap - EXIT
        if login_answers; then echo 'машина запущена, вход отвечает'; else undone+=('вход не ответил за 5 минут после запуска'); fi
    fi
fi

step '6. Журналы контейнеров в Cloud Logging'
on_vm "$(cat <<'SH'
set -e
if ! systemctl is-active --quiet google-cloud-ops-agent; then
    curl -fsSO https://dl.google.com/cloudagents/add-google-cloud-ops-agent-repo.sh
    sudo bash add-google-cloud-ops-agent-repo.sh --also-install
fi
want='logging:
  receivers:
    docker:
      type: files
      include_paths: [/var/lib/docker/containers/*/*-json.log]
  service:
    pipelines:
      docker:
        receivers: [docker]
'
if [ "$(sudo cat /etc/google-cloud-ops-agent/config.yaml 2>/dev/null)" != "${want%$'\n'}" ]; then
    printf '%s' "${want}" | sudo tee /etc/google-cloud-ops-agent/config.yaml > /dev/null
    sudo systemctl restart google-cloud-ops-agent
fi
echo 'Ops Agent работает'
SH
)"

step '7. Снимки загрузочного диска'
if ! gcloud compute resource-policies describe auth-daily --region "${REGION}" > /dev/null 2>&1; then
    gcloud compute resource-policies create snapshot-schedule auth-daily --region "${REGION}" \
        --daily-schedule --start-time 20:00 --max-retention-days 14 --on-source-disk-delete keep-auto-snapshots
fi
if gcloud compute disks describe "${DISK}" --zone "${ZONE}" --format='value(resourcePolicies)' | grep -q '/auth-daily'; then
    echo 'расписание auth-daily уже на диске'
else
    gcloud compute disks add-resource-policies "${DISK}" --zone "${ZONE}" --resource-policies auth-daily
    echo 'расписание auth-daily поставлено на диск'
fi

step '8. Проверка доступности и письмо'
channel="$(gcloud beta monitoring channels list --filter="labels.email_address=\"${EMAIL}\"" --format='value(name)' | head -1)"
if [ -z "${channel}" ]; then
    channel="$(gcloud beta monitoring channels create --type=email --display-name="auth ${EMAIL}" \
        --channel-labels="email_address=${EMAIL}" --format='value(name)')"
fi
check="$(gcloud monitoring uptime list-configs --filter='displayName="auth-login"' --format='value(name.basename())' | head -1)"
if [ -z "${check}" ]; then
    check="$(gcloud monitoring uptime create auth-login --resource-type=uptime-url \
        --resource-labels="host=${HOST},project_id=${PROJECT}" --protocol=https \
        --path=/realms/rt/.well-known/openid-configuration --period=5 --format='value(name.basename())')"
fi
if [ -z "${channel}" ] || [ -z "${check}" ]; then
    undone+=('канал письма или проверка доступности не создались — оповещение не поставлено')
elif [ -z "$(gcloud alpha monitoring policies list --filter='displayName="auth-login down"' --format='value(name)')" ]; then
    policy="$(mktemp)"
    cat > "${policy}" <<JSON
{"displayName": "auth-login down", "combiner": "OR", "notificationChannels": ["${channel}"],
 "conditions": [{"displayName": "auth-login fails", "conditionThreshold": {
   "filter": "metric.type=\"monitoring.googleapis.com/uptime_check/check_passed\" AND resource.type=\"uptime_url\" AND metric.label.check_id=\"${check}\"",
   "comparison": "COMPARISON_GT", "thresholdValue": 1, "duration": "300s",
   "trigger": {"count": 1},
   "aggregations": [{"alignmentPeriod": "1200s", "perSeriesAligner": "ALIGN_NEXT_OLDER",
     "crossSeriesReducer": "REDUCE_COUNT_FALSE", "groupByFields": ["resource.label.project_id"]}]}}]}
JSON
    gcloud alpha monitoring policies create --policy-from-file="${policy}" > /dev/null
    rm -f "${policy}"
fi
echo "проверка auth-login и письмо на ${EMAIL}"

if [ "${#undone[@]}" -gt 0 ]; then
    printf '\nнастройка узла входа не закончена:\n'
    printf -- '- %s\n' "${undone[@]}"
    exit 1
fi
printf '\nузел входа настроен\n'
