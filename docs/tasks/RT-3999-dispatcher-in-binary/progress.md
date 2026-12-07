# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `разбор-кончился`
- **Stage:** 7 of 7 — тексты; оба круга ревью закрыты
- **Done:** все семь этапов отмечены замером. Первый круг ревью исправлен (`d17313576`), второй —
  (`0b4544502`): набор `dispatch-binary` — 47 проверок, 0 провалов; `cargo test` — 38 passed; все
  наборы хуков пакета зелёные. Накладные расходы диспетчера — 0,016–0,017 с при пороге 0,02 с, событие
  без веток — 0,010 с; `--count` — 0. Шаг CI «Rust for the binary of the kit» объявлен исключением
  набора пуша; тело PR написано и прочитано goal-critic.
- **Next step:** зелёный набор перед отправкой, затем `task:archive` и пуш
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
- **Превышение бюджета: `projects/agent-kit/rust/src/dispatch.rs` 413 строк против «до 300»** —
  после первого круга ревью журнал ушёл в `journal.rs`, сверка образца вызова — в `hook_map.rs`;
  `main.rs` (60) и `probes.rs` (249) в бюджете. Остаток — ход одного события (проверки команд, путь
  выхода из слияния, ветки, ответ) и отказ о node над одним `Event`: отказ о node уходит в
  `answers.rs` только вместе с `Event`, а `answers.rs` стоит на 243 строках из 250. Affected stage of
  the plan: 2, 4.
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
- **Файл добавлен:** `projects/agent-kit/rust/src/journal.rs` — журнал конца хода вынесен из `dispatch.rs` по находке qa-engineer о двух обязанностях модуля.
- **Файл добавлен:** `projects/agent-kit/assets/hooks/binary.sh` — снята мёртвая `rt_binary_probe`, заголовок говорит о пробе `rt-kit dispatch --probe`.
- **Файл добавлен:** `.claude/hooks/binary.sh` — разложенная копия той же правки.
- **Файл добавлен:** `docs/specs/agent-kit/rust-binary/implementation.md` — привязка вела в снятую `rt_binary_probe`.
- **Превышение: `projects/agent-kit/assets/hooks/dispatch.sh` исходящие 6 → 3** против «6 → 2» плана —
  вход подключает `binary.sh`, а для отказа без бинарника ещё `time-limit.sh` и `deny-tail.sh`: отказ
  пишет ответ в форме события; `utf8.sh` вход не подключает, строка зависимостей плана в этом неверна.
  Affected stage of the plan: 1.
- **Превышение: новых файлов кода 9 против «8»** — восемь модулей крейта с `journal.rs` и
  `tools/check-kit-speed.mjs`; файлы `*_tests.rs` — модульные тесты, их бюджет не считает. Affected
  stage of the plan: 4.
- **Первый круг ревью (qa-engineer, goal-critic, product-strategist) — исправлено в ветке:**
  - ветка со строкой `git push` пропускалась на `git -C . push`, `git -c k=v push`, `git --no-pager push`
    (qa 1, goal-critic 1) — глобальные флаги git пропускаются, SC-AK-2423 и модульный тест;
  - git шёл дважды на событие (qa 2, product 6) — верхушка дерева спрашивается только для node, который
    не подходит, три головы слияния — одним `git cat-file --batch-check`; SC-AK-2448 расширен на
    упавшую ветку конца хода и подсказку владельца;
  - временный каталог события был открыт другим (qa 3) — права 0700, модульный тест;
  - подложенная карта в общем `/tmp` исполнила бы любой файл (qa 4) — хранилище читается и пишется,
    только если каталог свой и закрыт, новое правило договорённости и модульный тест;
  - `--count` выносил проверки команд на любом событии (product, дополнение) — отдельно только на
    входе в сессию, проверки помечает переменная `RT_KIT_PROBE` (goal-critic 3), случай без хранилища
    в SC-AK-2428;
  - две обязанности `dispatch.rs` (qa 7) — журнал в `journal.rs`, образец вызова в `hook_map.rs`;
  - мёртвые `rt_binary_probe` и `rt_node_newest_dir`, проверка `facts.sh` по функции, которую никто не
    зовёт (qa 8, 9) — функции сняты, проверка зовёт `rt_node_pin_mismatch` хуков git;
  - строки бюджета и связности (qa 5, 6, goal-critic 4) — записаны превышения выше.
- **Первый круг ревью — списано с причиной:**
  - время запуска ветки входит в ветку, а не в накладные расходы (goal-critic 2) — вторая строка судит
    тем же порогом событие без веток целиком;
  - логика пина node и в `facts.sh`, и в `probes.rs` (qa 9) — `facts.sh` служит хукам git, которые
    идут мимо диспетчера; копия оболочки снимается задачей, переносящей эти хуки;
  - строки плана эпика о признаке вехи G (product 1–4, 8) — вне условий выхода задачи 2, записаны в
    `docs/plans/fast-kit-engine-findings.md` и ждут слова владельца;
  - выпуск (product 5) — выпуск задачи идёт после выпуска задачи 1, запуском владельца, как пишет
    план эпика: каждая задача кончается выпуском пакета; записано в «Оставшийся шаг» PR.
- **Второй круг ревью — исправлено в ветке:** ветка со строкой `git push` всё ещё пропускалась на
  `git -C "my dir" push`, `/usr/bin/git -C . push`, `cd x;git -C . push`, переносе строки `\`,
  подкоманде в кавычках и `--attr-source` (goal-critic, qa 1'). Сверка теперь не разбирает флаги
  git: программа находится по имени или концу пути, остальные слова команды — где угодно после неё,
  знаки оболочки и кавычки делят слова; сомнение зовёт ветку. SC-AK-2423 и модульный тест.
- **Сверка qa после второго круга — исправлено в ветке:** команда из трёх слов с флагом внутри,
  `gh pr -R o/r create`, проходила мимо ветки `gh pr create`: остальные слова искались подряд. Теперь
  они ищутся по порядку, с чем угодно между ними; `gh create pr` и `gh pr list` ветку не зовут.
  Модульный тест `several_commands_are_split_by_a_comma_and_a_space`; `cargo test` — 38 passed,
  `dispatch-binary.test.sh` — 47 ok.
- **Второй круг ревью — списано с причиной:**
  - git дважды на событие, когда node из `PATH` не подходит и событие пишет журнал (qa) — редкий
    путь отказа, второй запуск идёт только при неподходящем node;
  - `hook_map.rs` держит карту, сверку образца и доверие к хранилищу (qa) — образец вызова читается
    из карты, а доверие к каталогу нужно `replace`, который пишет оба хранилища;
  - копия на томе с чужим владельцем или без `chmod` строит карту на каждом событии (qa,
    product-strategist) — ответы те же, медленнее; время у потребителя вне задачи;
  - связь `probes.rs` → `hook_map.rs` не названа строкой зависимостей плана (qa) — хранилище
    проверок пишет и проверяет каталог тем же `replace` и `private`, что карта.
- **Файл добавлен:** `docs/plans/fast-kit-engine-findings.md` — находки product-strategist о признаке вехи G для владельца.
- **Отказ от символа `projects/agent-kit/rust/src/probes.rs:usable`** — проверки команд в модуле
  названы `probes.rs:starts` и `probes.rs:node`, а пригодность файлов помощников судит
  `hook_map.rs:usable`, где строится карта.
- **Отказ от символа `tools/check-kit-speed.mjs:main`** — у сценария нет функции `main`: строки
  судит `tools/check-kit-speed.mjs:judge`, верхний уровень файла только разбирает доводы.
- **Отказ от правки `docs/specs/agent-kit/rust-binary/spec.md`** — договор пробы и снятое легли в поддомен `dispatch-binary` и привязку `rust-binary/implementation.md`, статья спецификации верна как есть.
- **Отказ от правки `projects/agent-kit/tests/hooks-kind.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/turn-exit-guard-foreign.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/turn-exit-guard-night.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/turn-exit-guard-stop.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/turn-exit-guard-wait.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/night-permission-guard.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/night-ask-guard.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/start-output.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/record-count.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/turn-capped-notice.test.sh`** — набор прошёл на бинарнике без единой правки.
- **Отказ от правки `projects/agent-kit/tests/plan-proof.test.sh`** — набор прошёл на бинарнике без единой правки.
- **SC-AK-2434 гоняет проверку под пределом 3 с, а не 1 с** — в пуле `run.sh` под нагрузкой соседей
  настоящий node стартовал дольше секунды, и второе событие отказывалось по пределу. Affected stage
  of the plan: 4.

- **Файл добавлен:** `.claude/rt-kit/checks.json` — новый шаг CI «Rust for the binary of the kit» объявлен исключением набора перед отправкой: так требует `check-push-gate`.
- **Цена:** два круга ревью вместо одного: второй нашёл ещё пять форм `git push` мимо ветки, и сверка
  строки команды переписана целиком; набор перед отправкой запускался трижды — после следа, после
  первого круга и после объявления шага Rust в CI.
- **Отменено:** сверка строки команды по списку глобальных флагов git из первого круга — заменена
  сверкой «сомнение зовёт ветку» после второго круга.

## Sessions

### 2026-12-07

- RT-3998 влита в ветку эпика (`dd0fa7742`); ветка RT-3999 отведена от неё.
- Разбор записан; договорённость написана автором спецификаций и исправлена по 16 находкам критика.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3999-dispatcher-in-binary

### Where we stand at the minute of the compaction

- **State:** `разбор-кончился`
- **Stage:** 7 of 7 — тексты; оба круга ревью закрыты
- **Next step:** зелёный набор перед отправкой, затем `task:archive` и пуш
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3999-dispatcher-in-binary/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
e32a0944c docs(rt:agent-kit): checks.json назван в ходе работы (RT-3999)
56af2294e chore(rt:agent-kit): шаг Rust в CI объявлен исключением набора пуша, цена и отменённое в ходе работы (RT-3999)
0b4544502 fix(rt:agent-kit): строка команды ветки после второго круга ревью (RT-3999)
a7a4a2ce1 docs(rt:agent-kit): ход работы снимает нетронутые пути следа с причиной (RT-3999)
7c904e681 chore(rt:agent-kit): истёкшие записи архива сняты (RT-3999)
d17313576 fix(rt:agent-kit): диспетчер в бинарнике после первого круга ревью (RT-3999)
089e2cb23 fix(rt:agent-kit): main.rs и probes.rs в бюджете плана, файлы вне следа названы в ходе работы (RT-3999)
d082a2016 feat(rt:agent-kit): замер скорости кита, Rust в CI, договорённость влита поддоменом dispatch-binary (RT-3999)
350d5ad93 feat(rt:agent-kit): ответы и проверки команд в бинарнике, answers.sh снят, тонкий вход разложен в дерево (RT-3999)
bb2cbcfef feat(rt:agent-kit): диспетчер событий в бинарнике rt-kit, тонкий вход, карта веток и строка команды (RT-3999)
… and 31 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
