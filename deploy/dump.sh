#!/usr/bin/env bash
#
# Выгрузка и загрузка хранилища приёмника на узле.
#
#   bash /opt/message-bus/dump.sh save            — снять дамп в /opt/message-bus/dumps
#   bash /opt/message-bus/dump.sh load <файл>     — загрузить дамп поверх пустого хранилища
#   bash /opt/message-bus/dump.sh probe [<файл>]  — проверить, что дамп загружается обратно
#   bash /opt/message-bus/dump.sh client <команда> — команда клиента Postgres в базу узла
#
# Тот же сценарий снимает базу общего Keycloak в `/opt/auth`. Там базы в составе нет: она — экземпляр
# Cloud SQL за службой `cloud-sql-proxy`, и клиент ходит к ней одноразовым контейнером.
#
# Одна команда на каждое действие, а не четыре вызова по памяти: выгрузка, которую собирают из
# кусков, снимается в тот день, когда её пишут, и больше никогда.
#
# Проба идёт на одноразовой базе рядом — тот же образ и то же окружение, что у боевой, — и
# боевое хранилище не трогает: второго узла нет, а откатываться после неудачной загрузки
# пришлось бы тем же путём, который проверяют. Без файла проба снимает свежий дамп сама: между
# выгрузкой и сверкой тогда проходят секунды, и приехавший в это окно груз не красит пробу.
# Годность судится отпечатками, а не взглядом: по каждой таблице считаются строки и сумма всех
# строк в обеих базах, и расхождение называет таблицу.
#
# Дамп несёт хранилище целиком — деревья с признаками, токены с их состоянием, учётные записи,
# записи месяца, предложения и разборы. Отбора у выгрузки нет: половина дампа не отвечает ни на
# один вопрос, ради которого его снимают, а токены, потерянные при отборе, оставляют деревья без
# права слать.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE="${ROOT}/docker-compose.prod.yml"
ENV_FILE="${ROOT}/.env.prod"
DUMPS="${ROOT}/dumps"

# Пароль и имена базы живут в окружении узла и в вывод не попадают: команда зовётся внутри
# контейнера, которому они и так известны.
if [ ! -f "${ENV_FILE}" ]; then
    echo "dump: окружения прода нет — ${ENV_FILE}" >&2
    exit 1
fi

# shellcheck disable=SC1090
set -a
. "${ENV_FILE}"
set +a

compose() {
    docker compose -f "${COMPOSE}" --env-file "${ENV_FILE}" "$@"
}

# Клиент базы, которой в составе нет. Старшая версия — версия сервера Cloud SQL: `pg_dump` моложе
# сервера отказывает. Тот же образ поднимает одноразовую базу пробы.
CLIENT_IMAGE='postgres:18.3-alpine'

# Служба, за которой база узла: `db` состава, а где её нет — экземпляр Cloud SQL за прокси. Только
# она это решает; соседи спрашивают её подкомандой `where`.
side() {
    case $'\n'"${SERVICES}"$'\n' in *$'\n'db$'\n'*) echo db ;; *) echo cloud-sql-proxy ;; esac
}
# Состав читается один раз. Не прочитался — сценарий стоит: молчаливый ответ «прокси» повёл бы копию
# приёмника мимо его службы `db`.
SERVICES="$(compose config --services)" || { echo "dump: состав не читается — ${COMPOSE}" >&2; exit 1; }

# Команда клиента Postgres в базу узла, за службой из `side`. Клиент встаёт в сеть контейнера прокси
# и ходит на его порт; пароль идёт переменной окружения, а не доводом, и в списке процессов его нет.
# Ввод передаётся команде: `pg_restore` читает копию с него. Вызывающий без ввода даёт `< /dev/null`,
# иначе клиент съест ввод сценария, поданного узлу через `bash -s`.
db() {
    local proxy
    if [ "$(side)" = db ]; then
        compose exec -T db "$@"
        return
    fi
    proxy="$(compose ps -q cloud-sql-proxy)"
    if [ -z "${proxy}" ]; then
        echo 'dump: базы нет — в составе нет службы db, а прокси Cloud SQL не запущен' >&2
        return 1
    fi
    PGPASSWORD="${POSTGRES_PASSWORD}" docker run --rm -i --network "container:${proxy}" \
        -e PGPASSWORD -e PGHOST=127.0.0.1 "${CLIENT_IMAGE}" "$@"
}

# Образ одноразовой базы пробы: тот, что у боевой. Где боевая в составе — из состава: разойдясь,
# две записи проверяли бы загрузку не в ту базу, в которую она пойдёт.
db_image() {
    if [ "$(side)" = db ]; then
        compose config --images db
    else
        printf '%s\n' "${CLIENT_IMAGE}"
    fi
}

# Сколько последних дампов живёт на узле. Выгрузка идёт раз в сутки, и неделя — глубина, за
# которую промах в данных успевают заметить; семь файлов диск узла не съедают.
KEEP_DUMPS="${KEEP_DUMPS:-7}"

# Начало имени файла дампа. Тот же сценарий снимает и базу общего Keycloak на его узле: там
# расписание задаёт `DUMP_NAME=auth`.
DUMP_NAME="${DUMP_NAME:-message-bus}"

save() {
    mkdir -p "${DUMPS}"
    # Метка времени в имени: дамп, перезаписывающий предыдущий, оставляет ровно одну точку
    # возврата — ту, что снята последней, в том числе снятой поверх уже испорченного.
    target="${DUMPS}/${DUMP_NAME}-$(date -u +%Y%m%dT%H%M%SZ).dump"
    # Своим форматом, а не текстом: он сжат, и загрузка идёт с параллелью и без разбора SQL.
    db pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" --format=custom < /dev/null > "${target}"
    echo "dump: снят ${target} ($(du -h "${target}" | cut -f1))" >&2
    # Старше предела — снимаются после выгрузки, а не до: неудачная выгрузка иначе оставила бы
    # на один файл меньше, не прибавив нового. Порядок по имени и есть порядок по времени.
    ls -1 "${DUMPS}"/"${DUMP_NAME}"-*.dump | sort -r | tail -n "+$((KEEP_DUMPS + 1))" | while read -r old; do
        rm -f "${old}"
        echo "dump: снят старый ${old}" >&2
    done
    printf '%s\n' "${target}"
}

# Отпечаток базы: по каждой таблице схемы — число строк и сумма всех строк в их текстовом виде.
# Первый довод — команда, которая доводит psql до нужной базы; таблицы читаются из неё же, а не
# перечисляются здесь: новая миграция иначе прибавила бы таблицу, которой проба не видит.
fingerprint() {
    local tables query
    # Порядок побайтовый, `collate "C"`: у Cloud SQL и у образа пробы разные правила сравнения строк,
    # и тот же набор строк дал бы два отпечатка.
    tables=$("$@" -Atc "select tablename from pg_tables where schemaname = 'public' order by tablename collate \"C\"" < /dev/null)
    query=$(printf '%s\n' "${tables}" | awk '
        NR > 1 { printf " union all " }
        { printf "select %c%s%c, count(*), coalesce(md5(string_agg(x::text, chr(10) order by x::text collate \"C\")), %c-%c) from \"%s\" x", 39, $0, 39, 39, 39, $0 }
    ')
    "$@" -Atc "${query}" < /dev/null | LC_ALL=C sort
}

# Имя одноразовой базы пробы. Стоит вне функции: его читает ловушка выхода, а она срабатывает,
# когда локальных переменных функции уже нет.
PROBE_NAME='mb-dump-probe'

probe() {
    local file name image live probe_side
    file="${1:-}"
    if [ -z "${file}" ]; then
        file=$(save)
    elif [ ! -f "${file}" ]; then
        echo "probe: файла дампа нет — ${file}" >&2
        exit 1
    fi

    name="${PROBE_NAME}"
    image=$(db_image)
    # Контейнер сносится вместе с томом и при отказе тоже: оставшийся от прошлой пробы он
    # занимает имя, а его том — место на узле, которому 24 ГБ.
    docker rm -f -v "${name}" >/dev/null 2>&1 || true
    trap 'docker rm -f -v "${PROBE_NAME}" >/dev/null 2>&1 || true' EXIT
    docker run -d --name "${name}" \
        -e POSTGRES_USER="${POSTGRES_USER}" -e POSTGRES_PASSWORD \
        -e POSTGRES_DB="${POSTGRES_DB}" "${image}" >/dev/null
    # Готовность по TCP: сервер начальной настройки слушает только сокет и перезапускается.
    for _ in $(seq 1 30); do
        docker exec "${name}" pg_isready -h 127.0.0.1 -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" >/dev/null 2>&1 && break
        sleep 1
    done
    # Копия службы `db` идёт тем путём, которым пойдёт `load`, с теми же ключами. Копия Cloud SQL
    # несёт у столбцов параметр `pg_attver`, которого Postgres пробы не знает: она грузится текстом
    # без этих строк, и любая другая ошибка загрузки останавливает пробу.
    if [ "$(side)" = db ]; then
        docker exec -i "${name}" pg_restore -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" \
            --clean --if-exists --no-owner --no-privileges < "${file}"
    else
        docker exec -i "${name}" pg_restore --clean --if-exists --no-owner --no-privileges -f - < "${file}" |
            sed '/^ALTER TABLE ONLY .* SET (pg_attver=[0-9]*);$/d' |
            docker exec -i "${name}" psql -X -q -v ON_ERROR_STOP=1 -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" > /dev/null
    fi

    live=$(fingerprint db psql -U "${POSTGRES_USER}" -d "${POSTGRES_DB}")
    probe_side=$(fingerprint docker exec "${name}" psql -U "${POSTGRES_USER}" -d "${POSTGRES_DB}")

    echo "probe: дамп ${file}"
    # Шапка набрана пробелами, а не форматом ширины: ширину printf считает в байтах, и слово
    # кириллицей в нём короче своих букв.
    echo 'таблица                     строк  отпечаток'
    printf '%s\n' "${probe_side}" | while IFS='|' read -r table rows sum; do
        printf '%-24s %8s  %s\n' "${table}" "${rows}" "${sum}"
    done

    if [ "${live}" = "${probe_side}" ]; then
        echo "probe: сошлось — таблиц $(printf '%s\n' "${live}" | grep -c .), боевая база и дамп совпадают"
    else
        echo 'probe: разошлось — боевая база и дамп отличаются:' >&2
        diff <(printf '%s\n' "${live}") <(printf '%s\n' "${probe_side}") | grep '^[<>]' | sed 's/^</  боевая: /; s/^>/  дамп:   /' >&2
        exit 1
    fi
}

case "${1:-}" in
    save)
        save >/dev/null
        ;;

    load)
        file="${2:-}"
        if [ -z "${file}" ] || [ ! -f "${file}" ]; then
            echo 'dump: назови файл дампа вторым доводом' >&2
            exit 1
        fi
        # `--clean --if-exists` вместо ручной пересборки базы: загрузка идёт поверх работающего
        # хранилища, и пересоздавать базу пришлось бы, отцепив от неё приёмник.
        db pg_restore -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" \
            --clean --if-exists --no-owner --no-privileges < "${file}"
        echo "dump: загружен ${file}"
        # Приёмник перезапускается: клиент хранилища держит соединения, снятые загрузкой, и
        # первое же обращение после неё иначе отвечает отказом связи.
        compose restart api
        echo 'dump: приёмник перезапущен'
        ;;

    probe)
        probe "${2:-}"
        ;;

    # Для сценариев рядом: дорога назад и сверка людей узла входа ходят в базу этим путём.
    client)
        shift
        db "$@"
        ;;

    where)
        side
        ;;

    *)
        echo 'dump: save | load <файл> | probe [<файл>] | client <команда> | where' >&2
        exit 1
        ;;
esac
