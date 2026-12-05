# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 2 of 2 — тексты и раскладка, кончились
- **Done:** оба этапа; план одобрен 05.12 («Одобряю план RT-3937», отпечаток 87aa609e92ba)
- **Next step:** первый круг ревью
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Признак вызова видит env с переменной
- [x] 1.2 Строка таблицы решений
- [x] 1.3 Отказ сложенной подписи
- [x] 1.4 Проход готовой формы
- [x] 2.1 Сценарии спек
- [x] 2.2 Журнал пакета
- [x] 2.3 Раскладка в дерево

## Decisions along the way

- **Второе чтение плана 05.12 — ok у трёх ролей; замечания без блокеров берутся в работу так.** Тела
  heredoc отрезаются готовым `rt_no_heredocs` из `script-files.sh`, который гард доставки уже подключил, без
  своего подключения: связи хука подписи остаются 2 → 2 (qa 1). Пример формы в `-m` за `;` или `(` даёт редкий
  ложный отказ — цена принята (qa 2). `env -u X $C git commit` признак не узнаёт, как и прежде `env -u X git
  push`: ключ с отдельным доводом (qa 3). Мера считается по вызовам инструмента Bash с `--reset-author` или
  `filter-branch` в `tool_input.command`, а не по тексту журнала: текст отказа подписи сам несёт эти слова
  (goal-critic З1, product-strategist 1, qa 4). Новый отказ — сценарии спеки, правила спеки без изменений
  (qa 5).
- **Живая проверка 05.12** — после раскладки в этой копии команда `C='GIT_AUTHOR_NAME=x'; env $C git commit
  -m 'probe' --allow-empty` отказана до запуска: «the commit hands its signature to git in one word»; отказ
  назвал готовую форму с логином `rt-tools-dev` и объявленной почтой, коммита нет. Наборы: `cmd-bound` 27 ok,
  `git-guards-signature` 41 ok, `decision-table` 518 ok, `projects/agent-kit/tests/run.sh` — все наборы
  зелёные; `agent-kit:check` сходится, `check-specs`, `check-file-size`, `check-doc-paths` — без отказов.
- **Первый круг ревью 05.12** — исправлено: суд сложенной подписи строится на общем признаке `RT_CMD_BOUND`, а
  не на своей копии начала вызова (qa 1, goal-critic Р1): `nohup env $C`, `timeout 60 env $C`, `command env $C`,
  `GH_TOKEN="a b" env $C` и git по полному пути отказываются; строки в кавычках вырезаются готовым `rt_bare`,
  слово `"$ИМЯ"` раскрывается до него — форма в тексте `-m` после `;` или `(`, в многострочном `-m` и в
  печати строки проходит (product-strategist 1, goal-critic Р2); `env $C git log --grep commit` и
  `env -P "$PATH" git commit` проходят: между `git` и `commit` только ключи, довод ключа `env` подписью не
  считается (qa 3); «{what}» показывает команду от `env`, готовая форма несёт доводы самого коммита (qa 4, 6);
  слова отказа не утверждают, что не дойдёт ни одна переменная (qa 4); без `rt_bare` или `rt_no_heredocs`
  отказ молчит, а не судит сырой текст (qa 5); сквозной случай `env $T git push` на ветке с чужой подписью —
  отказ (product-strategist 2). Мутант без вырезания кавычек — 4 провала. Наборы: `git-guards-signature` 52 ok,
  `decision-table` 518 ok, `run.sh` — все зелёные. Списано с причиной: `env -u X $C` и `/usr/bin/env $C`
  признак не узнаёт — ключ с отдельным доводом и путь перед запускателем он не принимал и прежде для любого
  запускателя; `export $PROXY; git commit` с переменной не о подписи даёт редкий ложный отказ — хук не знает
  содержимого переменной, цена принята; мера считается по вызовам инструмента (решение второго чтения плана).
- **Второй круг ревью 05.12** — блокеров нет у трёх ролей; qa сверил итог с планом — match. Исправлено:
  хвост готовой формы берётся от найденного вызова `env` или `export`, а не от первого « commit» команды —
  `git add commit.txt && env $C git commit -m x` даёт форму с хвостом `-m x` (qa 1, product-strategist 1);
  голое `--` среди ключей `env` больше не уводит мимо отказа: `env -i -- $C git commit` отказан (qa 2); журнал
  пакета говорит «не доходят до git в записанном виде», как и текст отказа (qa 4). Списано с причиной: строка
  «Зависимости» плана не называет `rt_bare` и `rt_no_heredocs` — план заморожен, связей не прибавилось,
  `check-coupling` 10782 → 10782 (qa 3); `env -u X $C`, `/usr/bin/env $C` и `env $C bash -c '…'` — общая
  слепота признака вызова для любого запускателя, вне условий выхода плана, отдельная работа эпика (goal-critic
  Н1); хвост с `&& git push` в готовой форме — верный ход (goal-critic Н2); отказ без функций гарда доставки
  молчит — они в «Requires» гарда (goal-critic Н3). Наборы: `git-guards-signature` 54 ok, `run.sh` — все
  зелёные, `agent-kit:check` сходится.
- **Цена:** отказ судит текст команды, поэтому редкая цитата формы вне кавычек и `export $ЧУЖАЯ` перед коммитом
  отказываются; ход — четыре переменные словами.
- **Отменено:** нет.

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

## Sessions

### 2026-12-05

- разбор и план после слияния RT-3936; первое чтение — блокеры у трёх ролей: признак вызова `RT_CMD_BOUND` не
  видит `env $C git …`, поэтому отказ у места, где хук узнаёт коммит, не сработал бы; ход `commit` в таблице
  решений краснит её набор. План переписан до окна: правка признака в `hook-input.sh`, ход `run_command`,
  форма `export $C`, отказ на фикстуре с чистым вкладом

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3937-commit-env-var-guard

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 2 of 2 — тексты и раскладка, кончились
- **Next step:** первый круг ревью
- **PR:** ещё не открыт

The progress in full — `docs/tasks/RT-3937-commit-env-var-guard/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
07924b31e fix(rt:agent-kit): суд сложенной подписи на общем признаке вызова, без строк в кавычках, после первого круга ревью (RT-3937)
740807594 feat(rt:agent-kit): подпись коммита одним словом отказана до коммита, признак вызова видит env с переменной (RT-3937)
66034015f docs: ход RT-3937 — план одобрен, первый этап (RT-3937)
f4c27f28a docs: план RT-3937 — гард коммита отказывает подпись через env $VAR до запуска (RT-3937)
99e012cef docs: разбор RT-3937 — причина в признаке вызова, env с переменной гарды не видят (RT-3937)
a7d0de273 docs: разбор RT-3937 — гард коммита отказывает подпись через env $VAR до запуска (RT-3937)
47be235c9 [RT-3936] Папка задачи разбирается только по зелёному итогу набора перед отправкой (#3963)
345a20cb6 docs: папка задачи RT-3936 разобрана в запись архива (RT-3936)
d0d72dc2f docs: второй круг ревью без исправлений, набор перед отправкой зелёный (RT-3936)
df5c3c640 fix: вопрос набора о PR без ответа и перенос файла в папку отказывают разбор после первого круга ревью (RT-3936)
88fa1e64e docs: правило записи архива и образец хода задачи — код 3 не вердикт, разбор ждёт зелёного итога (RT-3936)
e854acfe8 feat: папка задачи разбирается только по зелёному итогу набора перед отправкой (RT-3936)
02446c7ca docs: ход RT-3936 — план одобрен, первый этап (RT-3936)
d8bbf6d6e docs: план RT-3936 — запись архива ждёт зелёного итога набора перед отправкой (RT-3936)
e64213067 docs: разбор RT-3936 — разбор папки задачи спрашивает итог набора перед отправкой (RT-3936)
a8581c095 [RT-3954] Окно одобрения плана ждёт отдачи владельцу файла плана в боковую панель (#3957)
9ead49223 docs: папка задачи RT-3954 разобрана в запись архива (RT-3954)
0013cb46c docs: цена и отменённое RT-3954 в ходе работы (RT-3954)
fd04f60fd fix: проходы окна в наборе причины идут с отдачей файла плана, отказ ждёт её результата, после второго круга ревью (RT-3954)
fa67cf696 docs: просроченные записи архива RT-3747 и RT-3763 убраны (RT-3954)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
