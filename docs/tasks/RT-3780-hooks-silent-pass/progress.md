# Progress

## Where we stand

- **State:** `разбор-кончился`
- **Stage:** 4 of 4 — закон, правило, шапки хуков и описания поведения
- **Done:** все четыре этапа и живая проверка. Новый набор — 80 ok; на хуках ветки эпика — 14 ok и
  66 провалов; разложенное сходится с пакетом
- **Next step:** первый круг ревью
- **PR:** not open yet

## Live check

Установленные хуки дерева на коммите `0ad5ff5da`.

- Вызов `Bash` без `node` и без `jq` в PATH: запрет с названием команды. Те же команды на месте:
  пустой ответ. Хуки ветки эпика без `jq`: код 0 и пустой ответ.
- Без `node` в PATH под настоящим `NVM_DIR`: узел берётся из `.nvmrc`, отказа нет.
- Монитор с зависшим поддельным движком и пределом 1 с: запрет за 2 с с `RT_MONITOR_CALL_LIMIT`.
  Настоящий движок при пределе по умолчанию: 0 с, отказа по пределу нет.
- Настоящее время на записи сессии 26 МБ: проверка остановки 0,21 с, затем 0,03 с при пределе 10 с;
  проверка выхода 3,5 с при пределе 75 с; проверка шагов 0,15 с при пределе 60 с.
- `pre-push.sh` и `commit-msg.sh` без `jq`: отказ с кодом 1. С командами и без `commitlint`:
  `commit-msg.sh` проходит.
- Свежее дерево: записи получают 2400 с и 690 с. `sync --check` на записи 1800 с называет
  нужные 2400 с и место.

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Диспетчер отказывает без `node`, `jq`, perl и без ограничителя, берёт узел из `.nvmrc`, выходы
- [x] 2.1 Функция `rt_limit_refused` и её вызов из пяти хуков и из диспетчера, переменные пределов;
- [x] 2.2 Наборы затронутых хуков зелёные
- [x] 3.1 `pre-push.sh` и `commit-msg.sh` берут узел из `.nvmrc` и отказывают без `node`, `jq` и
- [x] 3.2 Предел события — сумма пределов плюс умолчание приложения, проверка файлов краснеет на коротком
- [x] 3.3 Новый набор краснеет на хуках ветки эпика
- [x] 4.1 Фраза о нехватке команды и пределе стоит в законе и правиле, словарь называет исключение
- [x] 4.2 Блоки `FAIL-OPEN` хуков не обещают пропуск без команд и по пределу
- [x] 4.3 Описания поведения несут сценарии, разложенные копии совпадают с пакетом

## Decisions along the way

- **Отказ от имени `RT_FLOW_STEP_LIMIT` в пользу `RT_FLOW_GUARD_LIMIT`**
  (`projects/agent-kit/assets/hooks/flow-step-guard.sh`): рядом уже есть `RT_FLOW_STEP_LIMIT_MS`
  другого смысла. Затронут этап 2.
- **Прежние случаи пропуска по пределу переписаны на отказ:** SC-AK-1437, SC-AK-1438, SC-AK-2014,
  SC-AK-2017 и случаи ветки диспетчера в SC-AK-2033. Копии диспетчера в наборах получили
  `time-limit.sh`. Затронуты этапы 1 и 2.
- **Средние замечания последнего просмотра разбираются по ходу кода, этапы 1–3.** Первое: переменную
  предела выше потолка обрезать до него, негодную заменить умолчанием. Второе: у ветки диспетчера без
  своей переменной отказ называет другой выход. Третье: сообщение о коротком пределе называет нужное
  число и место правки. Четвёртое: узел из `.nvmrc` диспетчер берёт и при старом `node` в PATH — или
  это называется несделанным. Пятое: старый `time-limit.sh` при слиянии не запирает выход из слияния.
- **Низкие замечания того же просмотра идут туда же:** `stop_hook_active` без `jq` со случаем набора;
  отказ о PATH называет полное значение; имя переменной стража шагов не путается с
  `RT_FLOW_STEP_LIMIT_MS`; наборы хода выхода гоняются все.

- **Отказ git-хука не снимается молчанием решателя** (`projects/agent-kit/assets/hooks/pre-push.sh`,
  `projects/agent-kit/assets/hooks/commit-msg.sh`): ответ «разрешено» и сломанный решатель неотличимы,
  поэтому ветка отказа печатает свою строку и выходит не нулём. Затронут этап 3.
- **Превышение следа: `projects/agent-kit/src/lib/sync.ts` плюс 5 строк.** Проверка файлов читает
  пределы без записи на диск, а сведения для неё собирает этот файл. Затронут этап 3.
- **Превышение следа: `projects/agent-kit/assets/hooks/time-limit.sh` плюс 55 строк вместо 45.**
  Отказ несёт журнал отпущенной остановки и потолок переменной, шапка называет новые функции.
- **Превышение следа: `projects/agent-kit/assets/hooks/commit-msg.sh` плюс 26 строк вместо 20.**
  Хук ищет соседние файлы и отказывает без `facts.sh` и без решателя.
- **Отказ от объявления `projects/agent-kit/assets/hooks/conscience-guard.sh:engine`:** это
  переменная цикла поиска движка, а отказ по пределу стоит сразу после его вызова.
- **Отказ от проверки объявления `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_broken`:**
  функция объявлена, строка 103. Сверка замысла принимает ветку `case` со знаками `/*)` за начало
  комментария и теряет объявление. Исправление сверки идёт отдельной задачей.

## Sessions

### 2026-11-30

- разбор и замысел записаны по коду: 99 файлов хуков, 40 с обещанием пропуска в шапке

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3780-hooks-silent-pass

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 2 of 4 — отказ по истёкшему пределу
- **Next step:** шаг 2.1 — отказ по пределу в диспетчере и пяти хуках
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3780-hooks-silent-pass/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-3780-hooks-silent-pass/progress.md
 M projects/agent-kit/assets/hooks/conscience-guard.sh
 M projects/agent-kit/assets/hooks/dispatch.sh
 M projects/agent-kit/assets/hooks/flow-step-guard.sh
 M projects/agent-kit/assets/hooks/monitor-stream-guard.sh
 M projects/agent-kit/assets/hooks/owner-stop-call-guard.sh
 M projects/agent-kit/assets/hooks/time-limit.sh
 M projects/agent-kit/assets/hooks/turn-exit-guard.sh
 M projects/agent-kit/tests/browser-guard-drivers.test.sh
 M projects/agent-kit/tests/dispatch.test.sh
 M projects/agent-kit/tests/hooks-time-limit.test.sh
 M projects/agent-kit/tests/monitor-stream-guard.test.sh
 M projects/agent-kit/tests/owner-stop-call-guard.test.sh
 M projects/agent-kit/tests/turn-exit-guard.test.sh
?? projects/agent-kit/tests/hooks-silent-pass.test.sh
```

### Commits over the main branch

```
e0b00fea5 docs(rt:agent-kit): разбор и план задачи о хуках без команд и по пределу (RT-3780)
acfef9e21 chore(rt:agent-kit): главная ветка влита в ветку эпика RT-3778 (RT-3778)
eff8f1387 [RT-3779] Пять хуков пакета снимают по пределу вызов вместе с потомками (#3785)
b1da4e0fd docs(rt:agent-kit): папка задачи RT-3779 разобрана в архивную запись (RT-3779)
5007adec9 docs(rt:agent-kit): пауза вложенного ограничителя в спеке и замер живой проверки на новом порядке (RT-3779)
c812a35ea fix(rt:agent-kit): вложенный ограничитель ждёт после сигнала вдвое меньше внешнего после второго круга ревью (RT-3779)
cc6861e3b chore(rt:agent-kit): пять архивных записей старше недели сняты (RT-3779)
16c702348 fix(rt:agent-kit): perl идёт первым ограничителем, и вызов не переживает снятие хука после первого круга ревью (RT-3779)
3942f22d5 docs(rt:agent-kit): живая проверка RT-3779 и состояние перед первым кругом ревью (RT-3779)
d29fa6e83 docs(rt:agent-kit): задача RT-3779 в работе в плане эпика RT-3778 (RT-3779)
a9905e8c2 docs(rt:agent-kit): сценарий SC-AK-2033 в спеках и разложенные копии хуков с ограничителем (RT-3779)
2e10537f2 test(rt:agent-kit): набор проверяет, что по пределу хуки снимают вызов вместе с потомками (RT-3779)
e3bc3ed83 fix(rt:agent-kit): пять хуков ограничивают время через rt_limited и снимают по пределу вызов вместе с потомками (RT-3779)
d48c19b2a docs(rt:agent-kit): ход работы RT-3779 повторяет шаги плана, план одобрен (RT-3779)
ed104fe65 docs(rt:agent-kit): разбор и план задачи RT-3779 — пять хуков снимают по пределу вызов вместе с потомками (RT-3779)
7faf40440 docs(rt:agent-kit): план эпика RT-3778 — хуки снимают потомков по пределу и не пропускают правку без node, jq и perl (RT-3778)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
