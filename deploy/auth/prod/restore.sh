#!/usr/bin/env bash
#
# Дорога назад после смены версии Keycloak: база общего Keycloak возвращается из копии.
#
#   bash /opt/auth/restore.sh <файл копии> --yes
#
# Копия сперва читается; Keycloak останавливается; база удаляется, создаётся заново и
# загружается из копии. Keycloak остаётся остановленным: прежнюю версию кладёт выкатка, она его
# и поднимает.
#
# Загрузка поверх живой базы дорогой назад не годится: схема, переведённая новой версией,
# сохраняет её таблицы и ограничения, и прежняя версия на ней отвечает на готовность, а людей
# не заводит.
#
# Всё, что люди сделали после снятия копии, пропадает: регистрации, пароли, входы.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="${ROOT}/.env.prod"
file="${1:-}"

if [ -z "${file}" ] || [ ! -s "${file}" ] || [ "${2:-}" != '--yes' ]; then
    echo 'restore: bash restore.sh <непустой файл копии> --yes. База будет удалена и загружена из этого файла.' >&2
    exit 1
fi
if [ ! -f "${ENV_FILE}" ]; then
    echo "restore: окружения прода нет — ${ENV_FILE}" >&2
    exit 1
fi

# shellcheck disable=SC1090
set -a
. "${ENV_FILE}"
set +a

compose() {
    docker compose -f "${ROOT}/docker-compose.prod.yml" --env-file "${ENV_FILE}" "$@"
}

# Файл, который копией не является, отвергается здесь: до этой строки ничего не изменено.
if ! compose exec -T db pg_restore --list < "${file}" > /dev/null; then
    echo "restore: файл не читается как копия базы — ${file}. Ничего не изменено." >&2
    exit 1
fi

compose stop keycloak
compose exec -T db psql -U "${POSTGRES_USER}" -d postgres -v ON_ERROR_STOP=1 \
    -c "drop database \"${POSTGRES_DB}\" with (force)" -c "create database \"${POSTGRES_DB}\""
compose exec -T db pg_restore -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" \
    --no-owner --no-privileges --exit-on-error < "${file}"

echo "restore: база загружена из ${file}"
echo 'restore: Keycloak остановлен — выкати прежний состав («Deploy Auth»), он его поднимет'
