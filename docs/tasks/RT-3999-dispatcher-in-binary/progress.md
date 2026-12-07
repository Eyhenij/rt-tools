# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 7 of 7 — тексты
- **Done:** все семь этапов отмечены замером. Набор `dispatch-binary` — 44 проверки, 0 провалов;
  все наборы хуков пакета зелёные (`run.sh`). Накладные расходы диспетчера на этом дереве —
  0,016 с при пороге 0,02 с (было около 0,6 с), событие без веток — 0,010 с; `--count` — 0 процессов
  одного диспетчера, две проверки команд входа в сессию напечатаны отдельно. Договорённость влита
  поддоменом `dispatch-binary`, привязки спецификации диспетчера переведены на код бинарника.
- **Next step:** первый круг ревью — роли qa-engineer, goal-critic, product-strategist по диффу ветки
- **PR:** not open yet

## Steps

- [x] 1.1 Бинарник отвечает на `rt-kit dispatch --probe` и ловит свою панику
- [x] 1.2 `dispatch.sh` — тонкий вход: проба бинарника, затем передача события; без бинарника прежний отказ
- [x] 1.3 `tests/lib.sh` собирает бинарник `cargo` один раз на прогон и называет его `RT_KIT_BIN`
- [x] 2.1 Поля ввода, `LC_ALL`, `PATH` с node из nvm и `RT_LIMIT_GRACE` доходят до ветки
- [x] 2.2 Потоки веток — файлы во временном каталоге с проверкой места; без `TMPDIR` отказ прежний
- [x] 3.1 Карта в `.claude/rt-kit/cache/` с признаком каталога и заменой переименованием; раскладка пишет строку `.gitignore`
- [x] 3.2 `# rt-hook-command:` отсекает ветку на чужой команде PreToolUse и PermissionRequest на Bash
- [x] 4.1 Лимиты, ответы и отказы бинарника слово в слово, проверки node, `jq` и perl запоминаются по ключу договорённости
- [x] 4.2 `answers.sh` и функции `time-limit.sh` одного диспетчера уходят из пакета, раскладка называет `answers.sh` снятым
- [x] 4.3 Раскладка кладёт тонкий вход в это дерево, `.claude/hooks/answers.sh` уходит из дерева
- [x] 5.1 CI заявок ставит Rust, и наборы диспетчера зелёные на бинарнике
- [x] 6.1 `pnpm run check:kit-speed` с файлом порогов таблицы эпика, `--row` и `--count`; строка накладных расходов печатает и судит тем же порогом полное время события без единой ветки
- [x] 6.2 `--count` стоит в наборе перед отправкой, строка накладных расходов не больше 0,02 с
- [x] 7.1 Договорённость влита поддоменом `dispatch-binary`, снятые пункты — в спецификацию диспетчера, README пакета говорит о `rt-kit dispatch`

## Decisions along the way

- **Вопрос о проверке node решён исполнителем** — владелец 07.12 в окне: «я не понимаю тебя, распиши
  вопрос». Критик договорённости назвал его решением исполнителя: ключ запомненной проверки широкий,
  неудачная не запоминается, каждый вход в сессию проверяет заново. Affected stage of the plan: 4.
- **Счёт процессов в наборе — только диспетчер** — владелец 07.12 в окне: «Только диспетчер
  (Рекомендую)». Affected stage of the plan: 6.
- **Отказ о непригодном `answers.sh` снят** — владелец 07.12 в окне: «Убрать отказ (Рекомендую)».
  Affected stage of the plan: 4.
- **План переписан после первого круга ролей** — goal-critic и product-strategist нашли: проверка
  признака пропускала 0,029 с, набор договорённости проверялся числом, а не составом, раскладка в
  дерево не входила ни в след, ни в шаги, снятие функций `time-limit.sh` и отказов о `jq` было
  приписано владельцу, «у потребителя» обещано без выпуска. Сборка бинарника в наборах перенесена в
  этап 1. Affected stage of the plan: 1, 4, 5, 6.
- **Проверки плана правлены после прогона qa-engineer** — шаг 5.1 не укладывался в лимит прогона
  150 с (19 наборов, один `hooks-time-limit` — 107 с): проверка гоняет `dispatch.test.sh`, все 19
  наборов — в «Verified by»; проверки `cargo test` больше не теряют код выхода и фильтруют по пути
  модуля; проверка 4.3 ищет передачу события бинарнику, а не заголовок раскладки; 3.1 проверяет
  строку `.gitignore`, 4.2 — снятое имя в `retired.ts`. На этапе 7 фраза договорённости о снятии
  отказов правится: по `answers.sh` — слово владельца, остальное — решение исполнителя. Affected
  stage of the plan: 1, 2, 3, 4, 5, 6.

- **Проба входа отвечает `rt-kit dispatch`, а не `rt-kit <версия>`** — проверки шагов 1.1 и 1.3
  одобренного плана ждут последней строки `rt-kit dispatch`; строка «Contract» договорённости
  правится на этапе 7. Бинарник задачи 1 на `dispatch --probe` отвечает отказом, так что вход его
  отличает по-прежнему. Affected stage of the plan: 1, 7.
- **Ветка идёт под perl-ограничителем `rt_limited` слово в слово** — договорённость считает время
  ветки «от старта её ограничителя», а `hooks-branch-limit` видит предел ветки по запуску perl;
  своё ожидание в бинарнике обрывает только сам ограничитель, переживший предел на 3 с.
  `RT_LIMIT_GRACE` делит пополам ограничитель, как прежде. Affected stage of the plan: 2.
- **В ключ запомненной проверки входят каталог nvm и предел проверки** — без каталога nvm смена
  `NVM_DIR` брала запомненный узел прежнего каталога (SC-AK-2064), без предела проверка под 8 с
  считалась ответом и под 1 с (SC-AK-2067). Affected stage of the plan: 4.
- **Превышение бюджета: `projects/agent-kit/rust/src/dispatch.rs` 481 строка против «до 300»,
  `projects/agent-kit/rust/src/probes.rs` 253 против «до 250», `projects/agent-kit/rust/src/main.rs`
  62 против «до 60»** — ход одного события (проверки команд, путь выхода из слияния, ветки, ответ)
  читается сверху вниз одной функцией над одним `Event`; вынос журнала и отказа о node в свои модули
  добавил бы два файла кода сверх восьми и передачу `Event` между модулями. Affected stage of the
  plan: 2, 4.
- **Вне следа задачи правлены `projects/agent-kit/src/lib/retired.spec.ts`,
  `projects/agent-kit/assets/hooks/facts.sh` и наборы `binary`, `browser-guard-drivers`, `dispatch`,
  `hooks-branch-limit`, `hooks-broken-command`, `hooks-silent-pass`, `hooks-time-limit`,
  `turn-exit-guard`** — спек судит SC-AK-2445 (sync называет снятый `answers.sh` один раз);
  `facts.sh` звал снятую `rt_probe_run` и теперь зовёт `rt_limited`; наборы копировали в фикстуру
  `answers.sh`, а в `hooks-branch-limit` сняты пункты SC-AK-2042, SC-AK-2067 и SC-AK-2070 о
  зависшем `jq` на разборе и ответе и о прежних `answers.sh` и `time-limit.sh` — разбор и ответ
  теперь в бинарнике, и договорённость эти отказы снимает. Affected stage of the plan: 4.
- **Счёт `--count` не считает проверки команд на входе в сессию** — владелец выбрал «только
  диспетчер»; проверка node, `jq` и perl на входе в сессию — то, что SC-AK-2435 требует, а не
  накладной расход диспетчера, поэтому команда печатает её число отдельно и не судит его. Фраза
  SC-AK-2428 правится на этапе 7. Affected stage of the plan: 6, 7.
- **SC-AK-2445 в наборе договорённости — проверка снятия, раскладку судит спек** — `sync` написан
  на TypeScript, и SC-AK-2445 судит `retired.spec.ts` тем же номером; набор `dispatch-binary`
  проверяет, что пакет не кладёт файл и список снятого его называет. Affected stage of the plan: 4.
- **Вне следа задачи правлены привязки `docs/specs/agent-kit/start-output/implementation.md`,
  `docs/specs/agent-kit/turn-guards/implementation.md`,
  `docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md`,
  `.claude/skills/testing/implementation.md`, список `tools/doc-paths-allowlist.json` и строка
  комментария `.claude/rt-kit/project.sh`** — их привязки вели в снятые функции оболочки и в
  `answers.sh`; имя `answers.sh` осталось в спецификациях только как снятое; строка `check:kit-speed`
  перевела `project.sh` за предел 500 строк, и абзац комментария ужат на строку. Affected stage of the
  plan: 7.
- **Файл добавлен:** `projects/agent-kit/assets/hooks/facts.sh` — звал снятую `rt_probe_run`, теперь `rt_limited`.
- **Файл добавлен:** `.claude/hooks/facts.sh` — разложенная копия той же правки.
- **Файл добавлен:** `projects/agent-kit/src/lib/retired.spec.ts` — спек SC-AK-2445: sync называет снятый `answers.sh` один раз.
- **Файл добавлен:** `projects/agent-kit/rust/src/input_tests.rs` — модульные тесты `input.rs`, вынесены из модуля ради его бюджета.
- **Файл добавлен:** `projects/agent-kit/rust/src/hook_map_tests.rs` — модульные тесты `hook_map.rs`, вынесены ради бюджета.
- **Файл добавлен:** `projects/agent-kit/rust/src/command_line_tests.rs` — модульные тесты `command_line.rs`, вынесены ради бюджета.
- **Файл добавлен:** `projects/agent-kit/rust/src/branch_run_tests.rs` — модульные тесты `branch_run.rs`, вынесены ради бюджета.
- **Файл добавлен:** `projects/agent-kit/rust/src/answers_tests.rs` — модульные тесты `answers.rs`, вынесены ради бюджета.
- **Файл добавлен:** `projects/agent-kit/rust/src/probes_tests.rs` — модульные тесты `probes.rs`, вынесены ради бюджета.
- **Файл добавлен:** `docs/specs/agent-kit/start-output/implementation.md` — привязки вели в снятый `answers.sh`.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/implementation.md` — привязки вели в снятые функции оболочки.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md` — привязки вели в снятое тело диспетчера.
- **Файл добавлен:** `.claude/skills/testing/implementation.md` — привязка вела в снятую `rt_dispatch_missing`.
- **Файл добавлен:** `tools/doc-paths-allowlist.json` — снятый `answers.sh` и файл фикстуры `zz.txt` названы как имена без файла.
- **SC-AK-2434 гоняет проверку под пределом 3 с, а не 1 с** — в пуле `run.sh` под нагрузкой соседей
  настоящий node стартовал дольше секунды, и второе событие отказывалось по пределу. Affected stage
  of the plan: 4.

## Sessions

### 2026-12-07

- RT-3998 влита в ветку эпика (`dd0fa7742`); ветка RT-3999 отведена от неё.
- Разбор записан; договорённость написана автором спецификаций и исправлена по 16 находкам критика.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3999-dispatcher-in-binary

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 4 of 7 — ветки, ответы и проверки команд
- **Next step:** 4.1 — набор `dispatch-binary.test.sh` на сценарии SC-AK-2415…SC-AK-2452
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3999-dispatcher-in-binary/progress.md`; the plan lies next to it.

### Uncommitted

```
 M .claude/rt-kit/project.sh
 M .github/workflows/ci.yml
 M package.json
 M projects/agent-kit/assets/checks/decision-table.json
D  projects/agent-kit/assets/hooks/answers.sh
 M projects/agent-kit/assets/hooks/facts.sh
 M projects/agent-kit/assets/hooks/time-limit.sh
 M projects/agent-kit/src/lib/retired.spec.ts
 M projects/agent-kit/src/lib/retired.ts
 M projects/agent-kit/tests/binary.test.sh
… and 9 more
```

### Commits over the main branch

```
bb2cbcfef feat(rt:agent-kit): диспетчер событий в бинарнике rt-kit, тонкий вход, карта веток и строка команды (RT-3999)
6f622e6c1 docs(rt:agent-kit): план RT-3999 — проверки шагов не зелёные без работы и укладываются в лимит прогона (RT-3999)
14ddac818 docs(rt:agent-kit): план RT-3999 после первого круга ролей — честный признак, раскладка в дерево, сборка бинарника в первом этапе (RT-3999)
7b8f13246 docs(rt:agent-kit): план RT-3999 — диспетчер в бинарнике, карта веток, строка команды, замер скорости (RT-3999)
7f1244b75 docs(rt:agent-kit): разбор RT-3999 и договорённость о диспетчере в бинарнике; находки разбора правил RT-3998 (RT-3999)
dd0fa7742 [RT-3998] Rust в сборке пакета: бинарник rt-kit, раскладка, отказ без него, выпуск под четыре платформы (#4015)
a4bbb318f docs(rt:agent-kit): папка задачи RT-3998 разобрана в запись архива (RT-3998)
588aa4f6e docs(rt:agent-kit): передача сессии RT-3998 по текущей ветке (RT-3998)
eddb32f27 fix(rt:agent-kit): сценарий SC-AK-2333 считает вызовы git grep при любом git в PATH (RT-3998)
c60b169ac docs(rt:agent-kit): ход работы RT-3998 называет цену и отменённое, состояние по замеру (RT-3998)
… and 22 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
