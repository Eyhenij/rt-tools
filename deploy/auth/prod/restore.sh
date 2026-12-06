#!/usr/bin/env bash
#
# Дорога назад после смены версии Keycloak: база общего Keycloak возвращается из копии.
#
#   bash /opt/auth/restore.sh <файл копии> --to <версия Keycloak> --yes
#
# Сперва на узел выкаткой возвращается прежний состав, потом идёт эта команда: с прежним составом
# на узле никакой чужой `up` или `run` не переведёт возвращённую базу заново. Состав другой
# версии команда отвергает.
#
# Копия сперва читается целиком; Keycloak останавливается; база удаляется, создаётся заново и
# загружается из копии; Keycloak поднимается.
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
version="${3:-}"

if [ -z "${file}" ] || [ ! -s "${file}" ] || [ "${2:-}" != '--to' ] || [ -z "${version}" ] || [ "${4:-}" != '--yes' ]; then
    echo 'restore: bash restore.sh <непустой файл копии> --to <версия> --yes. База будет удалена и загружена из этого файла.' >&2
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

# Клиент базы — тот же, что у копии: база узла — экземпляр Cloud SQL за прокси, и где она, знает
# `dump.sh`. Через прокси база удаляется и создаётся заново тем же пользователем: он состоит в роли
# владельца базы и создаёт базы.
db() {
    bash "${ROOT}/dump.sh" client "$@"
}

# Отказы до остановки Keycloak ничего не меняют.
images="$(compose config --images keycloak)"
if ! printf '%s\n' "${images}" | grep -qE "keycloak:${version//./\\.}([-@]|$)"; then
    echo "restore: на узле состав не с Keycloak ${version}. Сперва выкати прежний состав. Ничего не изменено." >&2
    exit 1
fi
if ! db pg_isready -U "${POSTGRES_USER}" < /dev/null > /dev/null; then
    echo 'restore: база не отвечает. Ничего не изменено.' >&2
    exit 1
fi
# Файл читается весь, а не одно оглавление: у обрезанной копии оно цело.
if ! db pg_restore -f /dev/null < "${file}"; then
    echo "restore: файл не читается как копия базы — ${file}. Ничего не изменено." >&2
    exit 1
fi

compose stop keycloak
# `if exists`: прогон, оборванный между удалением и созданием, повторяется той же командой.
db psql -U "${POSTGRES_USER}" -d postgres -v ON_ERROR_STOP=1 \
    -c "drop database if exists \"${POSTGRES_DB}\" with (force)" -c "create database \"${POSTGRES_DB}\"" < /dev/null
db pg_restore -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" \
    --no-owner --no-privileges --exit-on-error < "${file}"
echo "restore: база загружена из ${file}"

compose up -d --wait keycloak
echo "restore: Keycloak ${version} запущен. Готов ли он, скажет проверка областей: python3 ${ROOT}/realm-check.py"
