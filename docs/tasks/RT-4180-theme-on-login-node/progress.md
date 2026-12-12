# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 1 of 1 — тема 0.6.1 в выкатке
- **Done:** разбор и план, план одобрен владельцем («Одобряю план RT-4180»)
- **Next step:** 1.1 — версия темы в выкатке
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Выкатка называет тему 0.6.1
- [x] 1.2 Сумма в выкатке совпадает с файлом выпуска 0.6.1
- [x] 1.3 Запуск выкатки с ветки скачал тему и сошёлся по сумме

## Decisions along the way

- **Ветка отправлена до PR набором `--no-pr`** — запуск «Deploy Auth» с ветки возможен только с ветки на сервере; запуск 48935948988 на коммите a02078741 зелёный, шаги с узлом пропущены. Affected stage of the plan: 1.
- **Первый круг ревью без находок для правки** — `qa-engineer` и `goal-critic` без находок; блокер `product-strategist` — отсутствие запуска с ветки — закрыт шагом 1.3. Affected stage of the plan: 1.

- **Цена:** план читался тремя ролями три раза: первая редакция обещала чат людям, а узел без двух настроек владельца его не покажет; вторая ставила владельцу шаг `frame-src`, который уже даёт сборка области. Отдельный набор `--no-pr` ради запуска с ветки — около 3 минут.
- **Отменено:** нет

## Sessions

### <date>

- <what was done, in numbers: files, commits, what is green>
- <what we stumbled on and what caught it>
