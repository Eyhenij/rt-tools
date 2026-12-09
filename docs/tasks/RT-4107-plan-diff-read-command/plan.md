# План

**Task:** RT-4107 · **Branch:** RT-4107-plan-diff-read-command
**Путь:** полный · правило и паттерн цикла задачи, их защищают охраны правил
**Behaviour:** unchanged — тексты правил дерева, кода приложений нет: «заведи новый эпик с доработками»
**Причина:** правило и паттерн цикла задачи называют чтение дифа коротким именем, не называют новое чтение после коммита и окно `plan-window` слово в слово, а образец открытия PR не говорит о таблице цели и метке с карточки — `docs/plans/post-049-fixes.md`, RT-4107

## Точки

- **A:** правило велит читать диф «by `plan-diff-read`», а проверка засчитывает только `node tools/task-flow-script.mjs plan-diff-read`; набор перед пушем краснеет на ответе роли, окно одобрения отказывают за пересказ, PR не открывается без таблицы цели и с меткой не с карточки.
- **Эта задача доводит до:** правило и паттерн дают готовые строки, и роль, окно и открытие PR проходят с первого раза.
- **Признак:** `grep -c 'node tools/task-flow-script.mjs plan-diff-read'` по правилу и паттерну — по 1 и больше в обоих; сегодня 0.

## След задачи

| Что | Где |
| --- | --- |
| Правило цикла (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Паттерн цикла (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

Решения нет: правятся только тексты правила и паттерна дерева и строка состава в плане эпика; кода, наборов и символов нет.

## Этапы

### 1. Точные строки цикла задачи

- **Steps:**
    1. Правило называет голую команду чтения дифа и новое чтение после коммита
       Check: `awk '/\140node tools\/task-flow-script\.mjs plan-diff-read( --part N)?\140/{c=NR} /read anew after a commit/{n=NR} /node tools\/task-flow-script\.mjs plan-diff-read [^-]/{x++} END{d=c-n; if(d<0)d=-d; print (c && n && d<=3 && !x) ? "ok" : "red c=" c+0 " n=" n+0 " x=" x+0}' .claude/skills/task-delivery-loop/SKILL.md` → `ok`
    2. Паттерн даёт строку для qa-engineer с голой командой и окно plan-window слово в слово
       Check: `awk '/^node tools\/task-flow-script\.mjs plan-diff-read$/{a++} /\140node tools\/task-flow-script\.mjs plan-window\140 goes into the window word for word/{b++} /window is \140plan-window\140/{s++} /node tools\/task-flow-script\.mjs plan-diff-read [^-]/{x++} END{print (a && b && !s && !x) ? "ok" : "red a=" a+0 " b=" b+0 " s=" s+0 " x=" x+0}' .claude/skills/task-delivery-loop-run/SKILL.md` → `ok`
    3. Раздел 13 паттерна называет таблицу goal-critic в «Цель» и метки с карточки внутри вызова
       Check: `awk '/^## 13/{in13=1} /^## After/{in13=0} in13 && /holds the table of the \140goal-critic\140 reply word for word/{a++} in13 && /labels are read from the card inside the call/{b++} in13 && /--label <label>/{p++} END{print (a && b && !p) ? "ok" : "red a=" a+0 " b=" b+0 " p=" p+0}' .claude/skills/task-delivery-loop-run/SKILL.md` → `ok`
    4. План эпика отмечает RT-4106 влитой
       Check: `grep -c '^| 1 .*RT-4106.*| влито' docs/plans/post-049-fixes.md` → `1`

Проверки сегодня красные: `red c=0 n=0 x=0`, `red a=0 b=0 s=1 x=0`, `red a=0 b=0 p=1` и код 1 у `grep`. Команда должна стоять в обратных кавычках целиком: голая или с `--part N`, как её засчитывает `tools/plan-drift.mjs:239`. Хвост с путём или с трубой красит проверку (`x`). Новое чтение после коммита стоит не дальше трёх строк от команды. Строка для `qa-engineer` в паттерне — отдельная строка блока `text`. Короткое «the window is `plan-window`» уходит (`s`). Заглушка `--label <label>` уходит из раздела 13 (`p`); в разделе о задаче она остаётся. Предел строк этих файлов — 500: `proseRoots` в `tools/rt-kit-checks.config.mjs` пуст, и предел текстов 330 их не судит. Тексты проверяются ещё `node tools/check-file-size.mjs`, `node tools/check-doc-paths.mjs` и `node tools/check-specs.mjs`.
