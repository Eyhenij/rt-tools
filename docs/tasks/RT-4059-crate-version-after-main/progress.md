# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 2 of 2 — номера сценариев и таблица входов после слияния
- **Done:** этап 1: крейт 0.47.0, бинарник отвечает «rt-kit 0.47.0», `agent-kit:check` сходится (`01e4b4151`).
- **Next step:** роли читают план с этапом 2, окно одобрения владельца, затем сдвиг номеров.
- **PR:** not open yet

## Steps

- [x] 1.1 Версия крейта и lock-файла равна версии пакета
- [x] 1.2 Бинарник и хуки разложены из пакета 0.47.0
- [>] 2.1 Номера сценариев эпика идут после номеров главной ветки
- [ ] 2.2 Наборы эпика зелёные под новыми номерами
- [ ] 2.3 Таблица входов набора записана заново

## Decisions along the way

- **Ревизия этапов 08.12:** после этапа 1 лёгкие проверки набора перед отправкой показали ещё два
  следа того же слияния: `node tools/check-specs.mjs` — 23 номера SC-AK-2410…SC-AK-2436 заняты и
  главной веткой, и эпиком; `node tools/push-inputs.mjs verify` — таблица входов не знает файлов
  крейта. План получил этап 2; номера сдвигает эпик, потому что номера главной ветки уже выпущены.

## Sessions

### 2026-12-08

- Задача заведена по слову владельца «Задача-ремонт» после слияния главной ветки в ветку эпика
  (`4d218db94`).

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4059-crate-version-after-main

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** 1 of 1 — версия крейта и раскладка
- **Next step:** план читают роли, затем окно одобрения владельца.
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4059-crate-version-after-main/progress.md`; the plan lies next to it.

### Uncommitted

```
 M .claude/hooks/binary.sh
 M .claude/hooks/conscience-guard.sh
 M .claude/hooks/decide.sh
 M .claude/hooks/dispatch.sh
 M .claude/hooks/facts.sh
 M .claude/hooks/flow-step-guard.sh
 M .claude/hooks/time-limit.sh
 M tools/decision-table.json
```

### Commits over the main branch

```
ccdb55b46 docs(rt:agent-kit): ход работы ремонта версии крейта (RT-4059)
9c12f0ae0 docs(rt:agent-kit): разбор и план ремонта версии крейта после слияния главной ветки (RT-4059)
4d218db94 Merge remote-tracking branch 'origin/main' into RT-3988-fast-kit-engine
37552aba2 docs(rt:agent-kit): эпик закрывается на трёх задачах, остальные в RT-4054 (RT-3988)
f7f7ce974 Merge pull request #4057 from Eyhenij/RT-4000-decide-in-binary
aa20d675e docs(rt:agent-kit): шапка крейта называет решатель и подкоманды stop и guard (RT-4000)
5256014c2 test(rt:agent-kit): помощник изоляции тестов в общем модуле test_support (RT-4000)
39758b0a7 test(rt:agent-kit): тесты решателя и мест идут дочерним процессом без переменных хука (RT-4000)
0eb8a40fe docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-4000)
c2e84f223 test(rt:agent-kit): тесты places идут дочерним процессом без переменных git (RT-4000)
… and 92 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
