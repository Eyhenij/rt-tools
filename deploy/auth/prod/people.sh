#!/usr/bin/env bash
#
# Счёт людей общего Keycloak по областям его базы — до перезапуска и после него.
#
#   bash /opt/auth/people.sh count > <файл>   — записать счёт по областям
#   bash /opt/auth/people.sh check <файл>     — сверить нынешний счёт с записанным
#
# Выкатка зовёт обе: счёт до перезапуска Keycloak и сверку после наложения областей. Прогон, после
# которого в любой области людей меньше, чем было, красный: Keycloak, поднятый на пустой базе,
# отвечает на готовность и отдаёт страницы входа, и проверка областей этого не видит.
#
# Человек — запись `user_entity` без связи со служебным клиентом. Счёт берётся из той базы, куда
# смотрит Keycloak: адрес базы в его настройках и путь клиента сверяются до счёта. Журнал выкатки
# открыт, поэтому в вывод идут числа, а не имена областей: имена остаются в файле счёта на узле.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="${ROOT}/.env.prod"

compose() {
    docker compose -f "${ROOT}/docker-compose.prod.yml" --env-file "${ENV_FILE}" "$@"
}

# Клиент базы — тот же, что у копии. Ввод закрыт: выкатка подаёт сценарий узлу вводом `bash -s`, и
# клиент, читающий ввод, съел бы остаток сценария вместе со сверкой.
client() {
    bash "${ROOT}/dump.sh" client "$@" < /dev/null
}

# Служба, куда смотрит Keycloak, — из адреса базы в его настройках; служба, куда идёт клиент, —
# ответ `dump.sh where`. Разойдясь, они сверили бы базу, которой Keycloak не видит: так прогон
# №13 поднял Keycloak на пустой базе, а люди лежали целыми в другой.
same_base() {
    local keycloak client_side
    keycloak="$(compose config keycloak | sed -n 's#.*KC_DB_URL: jdbc:postgresql://\([^:/]*\).*#\1#p' | sed -n 1p)"
    client_side="$(bash "${ROOT}/dump.sh" where < /dev/null)"
    if [ "${keycloak}" != "${client_side}" ]; then
        echo "people: Keycloak смотрит в «${keycloak:-?}», а счёт идёт в «${client_side}» — сверять нечего" >&2
        return 1
    fi
}

# Прокси, поднятый только что, отвечает не сразу: до 30 попыток раз в секунду. Набор проверок
# сокращает ожидание переменной.
ready() {
    for _ in $(seq 1 "${PEOPLE_WAIT:-30}"); do
        client pg_isready -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" > /dev/null 2>&1 && return 0
        sleep 1
    done
    echo "people: база не отвечает ${PEOPLE_WAIT:-30} с" >&2
    return 1
}

# Строка на область: её идентификатор и число людей, по идентификатору.
count() {
    same_base
    ready
    client psql -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" -XAtq -v ON_ERROR_STOP=1 -c "
        select r.id || '|' || count(u.id)
        from realm r
        left join user_entity u on u.realm_id = r.id and u.service_account_client_link is null
        group by r.id
        order by r.id"
}

total() {
    awk -F'|' '{ n += $2 } END { printf "областей %d, людей %d", NR, n }' "$1"
}

# Окружение узла: имя и пользователь базы.
if [ ! -f "${ENV_FILE}" ]; then
    echo "people: окружения прода нет — ${ENV_FILE}" >&2
    exit 1
fi
# shellcheck disable=SC1090
set -a
. "${ENV_FILE}"
set +a

case "${1:-}" in
    count)
        now="$(mktemp)"
        trap 'rm -f "${now}"' EXIT
        count > "${now}"
        echo "люди до: $(total "${now}")" >&2
        # Ноль людей до перезапуска — не точка отсчёта: от нуля «меньше» не бывает, и сверка
        # пропустила бы любую базу. Ноль значит, что счёт смотрит не туда.
        if [ "$(awk -F'|' '{ n += $2 } END { print n + 0 }' "${now}")" -eq 0 ]; then
            echo 'people: людей до перезапуска ноль — база не та, перезапуск не идёт' >&2
            exit 1
        fi
        cat "${now}"
        ;;

    check)
        before="${2:-}"
        if [ -z "${before}" ] || [ ! -s "${before}" ]; then
            echo 'people: назови непустой файл счёта до перезапуска' >&2
            exit 1
        fi
        now="$(mktemp)"
        trap 'rm -f "${now}"' EXIT
        count > "${now}"
        echo "люди после: $(total "${now}")" >&2
        # Область называется номером строки файла счёта, а не именем: журнал открыт. Нынешний счёт
        # узнаётся по имени файла, а не по `NR == FNR`: пустой он иначе принял бы прежний за себя.
        fewer="$(awk -F'|' 'FILENAME == ARGV[1] { now[$1] = $2; next }
            !($1 in now) { printf "  область номер %d: пропала, людей было %d\n", FNR, $2; next }
            now[$1] < $2 { printf "  область номер %d: людей было %d, стало %d\n", FNR, $2, now[$1] }' "${now}" "${before}")"
        if [ -n "${fewer}" ]; then
            echo 'people: людей стало меньше — прогон красный:' >&2
            printf '%s\n' "${fewer}" >&2
            exit 1
        fi
        echo 'people: людей не меньше, чем до перезапуска' >&2
        ;;

    *)
        echo 'people: count | check <файл счёта>' >&2
        exit 1
        ;;
esac
