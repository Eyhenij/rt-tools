#!/usr/bin/env bash
#
# Файлы дополнений общего Keycloak в `/opt/auth/providers` — до синхронизации выкатки и после
# перезапуска.
#
#   bash providers.sh list <каталог> > <файл>   — записать имена файлов `.jar` каталога
#   bash providers.sh check <каталог> <файл>    — сверить каталог с записанным списком
#
# Каталог держит и чужие дополнения: их кладут выкатки других продуктов. Прогон №13 стёр одно из
# них, и операции с людьми того продукта отвечали 404, а выкатка была зелёной. Пропал после
# перезапуска любой файл из списка — сверка красная. Журнал выкатки открыт: в вывод идёт число.
set -euo pipefail

jars() {
    if [ -d "$1" ]; then
        find "$1" -maxdepth 1 -type f -name '*.jar' -exec basename {} \; | LC_ALL=C sort
    fi
}

case "${1:-}" in
    list)
        jars "${2:?providers: назови каталог}"
        ;;

    check)
        before="${3:-}"
        # Без списка сверять не с чем: пустая сверка была бы зелёной при любой пропаже.
        if [ -z "${before}" ] || [ ! -f "${before}" ]; then
            echo 'providers: списка файлов до синхронизации нет — сверять не с чем' >&2
            exit 1
        fi
        gone="$(LC_ALL=C comm -23 <(LC_ALL=C sort "${before}") <(jars "${2:?providers: назови каталог}"))"
        if [ -n "${gone}" ]; then
            echo "providers: пропали файлы дополнений: $(printf '%s\n' "${gone}" | wc -l | tr -d ' ')" >&2
            exit 1
        fi
        echo 'providers: файлы дополнений на месте' >&2
        ;;

    *)
        echo 'providers: list <каталог> | check <каталог> <файл списка>' >&2
        exit 1
        ;;
esac
