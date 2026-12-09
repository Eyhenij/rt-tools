# Ход работы

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 1 of 1 — CI берёт хранилище pnpm с диска раннера
- **Done:** план одобрен владельцем («Одобряю план RT-4075», отпечаток cab15f8aa595); правка `ci.yml` и
  `checks.json`, шаги 1.1–1.3 совпали; живая проверка
- **Next step:** первый круг ревью, тексты домена, набор перед отправкой

## Live check

Установка из `ci.yml` повторена на этой машине в отдельной копии на коммите задачи:
`CI=true pnpm install --frozen-lockfile --ignore-scripts --store-dir <scratch>/pnpm-store`, дважды подряд.

| Запуск | Время | Лог pnpm |
| --- | --- | --- |
| холодный, хранилище пустое | 25 с | `reused 0, downloaded 2198` |
| тёплый, хранилище с прошлого запуска | 9 с | `reused 2198, downloaded 0` |

Хранилище после первого запуска — 1.4G. Было в CI 48199685693: 423 с скачивания архива плюс 11 с установки.
Время шага «Setup Node» без кэша здесь не меряется: CI на PR задачи в ветку эпика не идёт, оно видно в
запусках у PR эпика.
- **PR:** not open yet

## Steps

- [x] 1.1 Шаг установки Node в CI не качает кэш pnpm и по-прежнему ставит Node
- [x] 1.2 Установка зависимостей берёт постоянное хранилище раннера вне папки «Install pnpm»
- [x] 1.3 Шаг установки Node назван «Setup Node» и объявлен в наборе под этим именем

## Decisions along the way

- Находка product-strategist по плану: признак B1 в `docs/plans/ci-reuse-runner-work.md` (ветка эпика) требует
  «меньше 60 с в первом запуске», а первый запуск холодный. Признак B1 правится коммитом в ветке эпика на
  «во втором запуске, время холодного записано рядом», ветка эпика затем вливается в ветку задачи.
- Находка product-strategist «`--store-dir` только у `pnpm install`» списана: в `.github/workflows/ci.yml` один
  вызов `pnpm install` (строка 94), остальные — в `publish-*.yml`, которые план не трогает.

## Sessions

### 2026-12-09

- Эпик RT-4074 заведён, ветка эпика на сервере; задачи #4075, #4076, #4077.
- План переписан до одобрения по находкам qa-engineer: хранилище pnpm в CI лежит в папке, которую
  `pnpm/action-setup` стирает каждый запуск, поэтому установке нужен свой `--store-dir`; старое имя шага
  объявлено в `.claude/rt-kit/checks.json`; признак меряет оба шага установки и `downloaded 0`.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4075-ci-no-pnpm-cache

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** 1 of 1 — CI берёт хранилище pnpm с диска раннера
- **Next step:** роли читают план, затем окно одобрения
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4075-ci-no-pnpm-cache/progress.md`; the plan lies next to it.

### Uncommitted

```
?? docs/tasks/RT-4075-ci-no-pnpm-cache/progress.md
```

### Commits over the main branch

```
93c811b23 docs(rt:message-bus): разбор и план задачи RT-4075 — CI не качает кэш pnpm
c806d9f4c docs(rt:message-bus): план эпика RT-4074 — CI не делает работу, которую машина раннера уже сделала
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
