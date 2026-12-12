# message-bus-schema

Схема хранилища приёмника и цепочка её переездов. Проект nx без кода: правка схемы или переезда делает
затронутым приёмник `message-bus`, а с ним его цель `schema-drift` и образ.

`schema-drift.sh` — тело цели `schema-drift` приёмника: поднимает одноразовую базу на порту 55452,
ждёт её и применяет всю цепочку переездов с пустого хранилища проверкой `tools/check-schema-drift.mjs`.

```bash
pnpm exec nx run message-bus:schema-drift
```
