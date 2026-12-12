#!/usr/bin/env bash
# Облачная часть узла входа одной командой, из Cloud Shell владельца:
#
#   bash deploy/auth/prod/gcloud-setup.sh --email <адрес для писем о падении входа>
#
# Шаги идут по порядку, и каждый повторяется без вреда: то, что уже есть, не создаётся заново.
# Прерванный запуск запускают ещё раз.
#
# 1. API: Secret Manager, Monitoring, Logging.
# 2. Значения `/opt/auth/.env.prod` — в секреты `auth-node-<ПЕРЕМЕННАЯ>`. Секрет, который уже есть,
#    не трогается: после переноса правда живёт в Secret Manager, и выкатка вписывает её в файл.
# 3. Права машины: список имён секретов проекта без условия, чтение — только секретов `auth-node-`.
#    Условие на список дало бы 403, и выкатка шла бы на прежнем файле с одним предупреждением.
# 4. Область доступа машины `cloud-platform`: без неё токен машины в Secret Manager не пускают.
#    Смена останавливает машину на минуту, и вход всех продуктов это время не работает: шаг ждёт «да».
# 5. Ops Agent на машине собирает журналы контейнеров Docker в Cloud Logging.
# 6. Расписание снимков загрузочного диска: каждую ночь, хранятся 14 дней.
# 7. Проверка доступности описания области `rt` раз в 5 минут и письмо на `--email` при сбое.
#
# Значения не печатаются. Имена машины и адреса входа можно сменить: `AUTH_VM`, `AUTH_HOST`.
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

PROJECT="$(gcloud config get-value project 2>/dev/null)"
[ -n "${PROJECT}" ] || { echo 'проект не выбран: gcloud config set project <проект>' >&2; exit 2; }
NUMBER="$(gcloud projects describe "${PROJECT}" --format='value(projectNumber)')"
ZONE="$(gcloud compute instances list --filter="name=${VM}" --format='value(zone.basename())')"
[ -n "${ZONE}" ] || { echo "машины ${VM} в проекте ${PROJECT} нет" >&2; exit 2; }
REGION="${ZONE%-*}"
ACCOUNT="$(gcloud compute instances describe "${VM}" --zone "${ZONE}" --format='value(serviceAccounts[0].email)')"
DISK="$(gcloud compute instances describe "${VM}" --zone "${ZONE}" --format='value(disks[0].source.basename())')"
on_vm() { gcloud compute ssh "${VM}" --zone "${ZONE}" --quiet --command "$1"; }
echo "проект ${PROJECT}, машина ${VM} (${ZONE}), учётная запись ${ACCOUNT}"

step '1. API'
gcloud services enable secretmanager.googleapis.com monitoring.googleapis.com logging.googleapis.com

step '2. Значения узла в Secret Manager'
existing="$(gcloud secrets list --filter="name:${PREFIX}" --format='value(name.basename())')"
env_text="$(on_vm 'sudo cat /opt/auth/.env.prod')"
keys=()
values=()
# Формы строки, которые compose и `bash .` читают одинаково: без кавычек и без пробела, `$`, `#`,
# `\`; в одинарных кавычках; в двойных без `"`, `\`, `$`, обратной кавычки. Остальное не переносится.
while IFS= read -r line || [ -n "${line}" ]; do
    line="${line%$'\r'}"
    [[ -z "${line}" || "${line}" =~ ^[[:space:]]*# ]] && continue
    if [[ "${line}" =~ ^([A-Z][A-Z0-9_]*)=([^[:space:]\'\"\$#\\\`]*)$ ]] \
        || [[ "${line}" =~ ^([A-Z][A-Z0-9_]*)=\'([^\']*)\'$ ]] \
        || [[ "${line}" =~ ^([A-Z][A-Z0-9_]*)=\"([^\"\\\$\`]*)\"$ ]]; then
        at="${#keys[@]}"
        for ((i = 0; i < ${#keys[@]}; i++)); do [ "${keys[i]}" = "${BASH_REMATCH[1]}" ] && at="${i}"; done
        keys[at]="${BASH_REMATCH[1]}"
        values[at]="${BASH_REMATCH[2]}"
    else
        echo "${line%%=*}: строка не перенесена — создайте секрет ${PREFIX}${line%%=*} в консоли" >&2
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

step '3. Права машины на секреты'
gcloud projects add-iam-policy-binding "${PROJECT}" --member "serviceAccount:${ACCOUNT}" \
    --role roles/secretmanager.viewer --condition=None --quiet > /dev/null
gcloud projects add-iam-policy-binding "${PROJECT}" --member "serviceAccount:${ACCOUNT}" \
    --role roles/secretmanager.secretAccessor --quiet \
    --condition="expression=resource.name.startsWith(\"projects/${NUMBER}/secrets/${PREFIX}\"),title=auth-node-secrets" > /dev/null
echo "список секретов — без условия, чтение — секретов ${PREFIX}"

step '4. Область доступа машины'
# Обрыв Cloud Shell между остановкой и запуском оставляет машину выключенной; повтор её запускает.
if [ "$(gcloud compute instances describe "${VM}" --zone "${ZONE}" --format='value(status)')" = 'TERMINATED' ]; then
    gcloud compute instances start "${VM}" --zone "${ZONE}" --quiet
    echo 'машина была выключена — запущена'
fi
scopes="$(gcloud compute instances describe "${VM}" --zone "${ZONE}" --format='value(serviceAccounts[0].scopes)')"
if grep -q 'auth/cloud-platform' <<< "${scopes}"; then
    echo 'cloud-platform уже стоит'
else
    printf 'Остановить %s примерно на минуту и поставить область cloud-platform? Вход всех продуктов это время не работает. [да/нет] ' "${VM}"
    read -r answer
    if [ "${answer}" != 'да' ]; then
        echo 'область не сменена: выкатка будет писать «Secret Manager закрыт», остальные шаги идут дальше'
    else
        ip="$(gcloud compute instances describe "${VM}" --zone "${ZONE}" \
            --format='value(networkInterfaces[0].accessConfigs[0].natIP)')"
        if [ -n "${ip}" ] && [ -z "$(gcloud compute addresses list --filter="address=${ip}" --format='value(name)')" ]; then
            gcloud compute addresses create auth-node-ip --addresses "${ip}" --region "${REGION}" --quiet
            echo "адрес ${ip} закреплён: после запуска он не сменится"
        fi
        trap 'gcloud compute instances start "${VM}" --zone "${ZONE}" --quiet' EXIT
        gcloud compute instances stop "${VM}" --zone "${ZONE}" --quiet
        gcloud compute instances set-service-account "${VM}" --zone "${ZONE}" \
            --service-account "${ACCOUNT}" --scopes cloud-platform --quiet
        gcloud compute instances start "${VM}" --zone "${ZONE}" --quiet
        trap - EXIT
        for _ in $(seq 1 30); do
            curl -fsS -m 10 -o /dev/null "https://${HOST}/realms/rt/.well-known/openid-configuration" && break
            sleep 10
        done
        echo 'машина запущена'
    fi
fi

step '5. Журналы контейнеров в Cloud Logging'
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

step '6. Снимки загрузочного диска'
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

step '7. Проверка доступности и письмо'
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
if [ -z "$(gcloud alpha monitoring policies list --filter='displayName="auth-login down"' --format='value(name)')" ]; then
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

printf '\nузел входа настроен\n'
