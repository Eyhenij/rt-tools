# Progress

## Где мы

- **State:** `этапы-кончились`
- **Stage:** 1 of 1 — Cargo и rustc от rustup в обвязке наборов
- **Done:** план одобрен словами «Одобряю план RT-4106»; `lib.sh` берёт cargo и rustc у `rustup which`; шаг 1.1 — `ok`; `RUSTC` вызывающего сохраняется; наборы пакета зелёные; два круга ревью закрыты; набор перед пушем зелёный
- **Next step:** запись архива, пуш, PR в ветку эпика
- **PR:** not open yet

## Steps

- [x] 1.1 Обвязка наборов берёт cargo и rustc у `rustup which`, как инструмент выпуска

## Решения по ходу

- **Первый круг ревью: сборка в обвязке одной строкой** — `qa-engineer` и `goal-critic` назвали вложенный `! if … fi` вокруг сборки трудным для правки. Заменён вызовом с RUSTC только при ответе rustup. Шаг 1.1 перемерен и совпал. Affected stage of the plan: 1.
- **Второй круг ревью: сборка в подоболочке** — `qa-engineer` воспроизвёл заглушкой путь cargo со знаком `=`: `env` принимал его за присваивание, сборка не шла. Сборка идёт в подоболочке, RUSTC экспортируется только там, cargo вызывается по пути. Шаг 1.1 перемерен и совпал; заглушка в папке `a=b` получает rustc от rustup, после обвязки RUSTC пуст. Второй круг назначен командой `review-path --round-two --serious 0`: правка первого круга тронула код. Affected stage of the plan: 1.
- **Списано: провал сборки только пишет предупреждение** — `goal-critic`: наборы идут на прежнем бинарнике при любом сбое сборки. Карточка RT-4106 требует только поиска cargo, грилл этого не обещал. Affected stage of the plan: 1.
- **Списано: случай RUSTC вызывающего вне проверки шага** — `product-strategist`: проверка плана не держит cargo от rustup вместе с RUSTC вызывающего. Признак эпика этого не требует; случай проверен заглушкой, ответ `rustc=[/mine]`. Affected stage of the plan: 1.
- **Цена:** два круга ревью трёх ролей и одно чтение правки второго круга ролью `qa-engineer`; правка первого круга внесла сбой на пути со знаком `=`, его нашёл второй круг. Два запуска набора перед пушем: первый остановлен ради правки второго круга.
- **Отменено:** ничего.

## Sessions

### 2026-12-09

- Задача взята первой в эпике RT-4105; признак сегодня даёт 1.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4106-tests-cargo-rustup

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 1 of 1 — Cargo и rustc от rustup в обвязке наборов
- **Next step:** круг ревью, набор перед пушем, PR в ветку эпика
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4106-tests-cargo-rustup/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-4106-tests-cargo-rustup/progress.md
 M projects/agent-kit/tests/lib.sh
```

### Commits over the main branch

```
6cd5cac27 docs(rt:agent-kit): план одобрен, ход работы заведён (RT-4106)
5c8b3cd6b docs(rt:agent-kit): проверка плана требует новый бинарник и порядок CARGO (RT-4106)
33f5ee7d6 docs(rt:agent-kit): план обвязки наборов, которая берёт cargo у rustup (RT-4106)
c062dacb5 docs(rt:agent-kit): признак RT-4106 держит реестр cargo и называет rustc (RT-4105)
dc91e5158 docs(rt:agent-kit): план эпика называет точные признаки и выпуск после слияния (RT-4105)
fafe47a69 docs(rt:agent-kit): план эпика доработок после выпуска 0.49.0 (RT-4105)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
