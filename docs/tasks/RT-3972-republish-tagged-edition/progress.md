# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `разбор-кончился`
- **Stage:** 2 of 2 — оба этапа кончились, 0.46.0 в реестре
- **Done:** вход `republish` в workflow выпуска; прогон 0.46.1 отказан шагом проверки; прогон 0.46.0 опубликовал
  издание, `npm view @rt-tools/agent-kit dist-tags` → `latest: 0.46.0`
- **Next step:** набор перед отправкой, тело PR, разбор папки, PR в главную черновиком
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Логический вход republish у workflow
- [x] 1.2 Шаг проверки идёт только при допубликации
- [x] 1.3 Сверка пакета и входов его сборки с меткой
- [x] 1.4 Шаг проверки выставляет VERSION
- [x] 1.5 Подъём версии, раскладка, сценарий, коммит версии и метка пропускаются при допубликации
- [x] 1.6 Пакет в рабочей копии совпадает с меткой 0.46.0
- [x] 2.1 0.46.0 в реестре

## Decisions along the way

- **Файл добавлен:** `projects/agent-kit/CHANGELOG.md` — моя локальная проверка `tools/release-metric.mjs` дописала строку «Метрика выпуска» под 0.45.1; до одобрения плана гард не даёт её убрать, после одобрения она убирается, и ветка этот файл не меняет
- **Файл добавлен:** `tools/doc-paths-allowlist.json` — набор перед отправкой красный на главной: выпуск 0.46.0
  отщепил от журнала часть `projects/agent-kit/CHANGELOG-0.41.0-0.43.0.md` с упоминанием `nvm.sh`, а исключение
  стоит только на `CHANGELOG.md` по точному имени. Часть вносится в исключения с той же причиной; что проверка
  путей не видит отщеплённых частей журнала — правка пакета, вне этой задачи, названа в PR
- **Признак этапа 1:** прогон 47609528877 (`version=0.46.1`, `republish=true`) — `completed failure`, красный шаг
  «Republish check», сборка, публикация и шаги версии `skipped`; `npm view @rt-tools/agent-kit version` → `0.45.1`
- **Первый круг ревью** (qa-engineer, goal-critic, product-strategist; путь полный): блокеров нет. Исправлено: проверка
  реестра отличает E404 от прочих ошибок npm (иначе сбой сети пропускал шаг); комментарий шага называет, с какого
  коммита допубликация проходит; строка назначения несёт слово владельца «обновил, проверь». Списано: `nx.json` вне
  сверки — его настройки на вывод tsc не влияют, список путей назван планом; коммит замка при допубликации — у
  пакета нет зависимых, случай назван планом; устаревший блок передачи пишет хук при сжатии. Шаг проверки прогнан
  локально извлечённым из workflow текстом: `0.46.0` → код 0, `VERSION=0.46.0`; `0.46.1` → код 1, «package.json
  holds 0.46.0, the input says 0.46.1»
- **Второй круг ревью** (qa-engineer, по риску — workflow): находок нет; проверка реестра измерена: E404 проходит,
  стоящая версия и сбой сети (`ENOTFOUND`) отказывают
- **Признак этапа 2:** прогон 47609639932 (`version=0.46.0`, `republish=true`) — `completed success`: шаг проверки,
  сборка, проверка импортов и публикация зелёные, подъём версии, раскладка, сценарий, коммит версии и метка
  `skipped`; npm ответил `+ @rt-tools/agent-kit@0.46.0`, через 105 с `npm view @rt-tools/agent-kit dist-tags` →
  `latest: 0.46.0`; `git ls-remote --tags origin 'rt-agent-kit@0.46*'` — одна метка на `8746238a0`; коммита замка
  не было — новый ключ npm принят
- **Цена:** по плану, плюс три круга чтения плана ролями: первый план отказан блокером qa (путь обычного выпуска
  ничем не проверялся), второй — plan-red (проверка 1.6 зелёная до работы); набор перед отправкой дважды красный
  от сбоя демона nx, снят его перезапуском
- **Отменено:** нет

## Sessions

### 2026-12-06

- эпик RT-3913 влит владельцем в главную (PR #3971); выпуск 0.46.0 (прогон 47605898124) упал на публикации:
  npm ответил `E404`, в главной остались коммит версии `8746238a0` и метка `rt-agent-kit@0.46.0`, в реестре
  0.45.1. Владелец обновил секрет `NPM_TOKEN`; задача RT-3972 заведена вне эпика по его слову, строка
  назначения копии переписана его словами

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3972-republish-tagged-edition

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** 0 of 2 — план записан, ждёт чтения ролями и окна владельца
- **Next step:** чтение плана ролями, окно одобрения
- **PR:** ещё не открыт

The progress in full — `docs/tasks/RT-3972-republish-tagged-edition/progress.md`; the plan lies next to it.

### Uncommitted

```
 M projects/agent-kit/CHANGELOG.md
```

### Commits over the main branch

```
4cf7a147a docs: план RT-3972 — вход republish допубликует помеченное издание, сверяя содержимое с меткой (RT-3972)
0f03e351d docs: разбор RT-3972 — издание agent-kit с меткой, но без публикации, нечем допубликовать (RT-3972)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
