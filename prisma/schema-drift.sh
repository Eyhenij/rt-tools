#!/usr/bin/env bash
# Цепочка переездов хранилища на чистой базе — тело цели `schema-drift` приёмника. Поднимает
# одноразовую базу на своём порту, ждёт её по TCP и зовёт проверку `tools/check-schema-drift.mjs`.
# Порт и имя контейнера свои: на машине раннера порт 55432 занят рабочей базой. Контейнер остаётся до
# выхода, лог печатается при падении: однажды шаг без предела ждал 36 минут уже стёртый контейнер.
set -euo pipefail

name="rt-schema-${GITHUB_RUN_ID:-local}-$$"
export DATABASE_URL="postgresql://message_bus:message_bus@localhost:55452/message_bus"
trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
docker run -d --name "$name" \
    -e POSTGRES_USER=message_bus -e POSTGRES_PASSWORD=message_bus \
    -e POSTGRES_DB=message_bus -p 55452:5432 postgres:16-alpine >/dev/null

# Готовность спрашивается по TCP: через сокет образ отвечает «готов» до своего перезапуска.
for attempt in $(seq 1 90); do
    if docker exec "$name" pg_isready -h 127.0.0.1 -U message_bus >/dev/null 2>&1; then
        node tools/check-schema-drift.mjs
        exit $?
    fi
    if [ "$(docker inspect -f '{{.State.Running}}' "$name" 2>/dev/null)" != "true" ]; then
        echo "Контейнер $name остановился до готовности базы, его лог:"
        docker logs --tail 20 "$name" 2>&1 || true
        exit 1
    fi
    sleep 1
done
echo "База не ответила за 90 секунд"
docker logs --tail 20 "$name" 2>&1 || true
exit 1
