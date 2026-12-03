# Разбор правил по закрытию RT-3808

Ответ роли `skill-curator` после PR #3885 (истории шторки панели даты и периода). Пять предложений ждут
слова владельца; ни одно не внесено.

## 1. `kit-approval-record` · дерево: правка без своего кадра и где лежат входы сверки

- **Файл:** `.claude/skills/kit-approval-record/SKILL.md`, раздел «The match before the showcase
  question», абзац после пункта 4, перед «A refusal is not written.».
- **Текст:**

```
A showcase edit with no frame of its own is matched against the frame of the block whose look it
repeats, and the story box takes that frame's width; «no frame» is not a number for the question.
The two JSON files are inputs, not records: they leave the task folder before the archive command,
which refuses a foreign file there, and the record keeps the match line and the commit that held them.
```

- **Причина:** первый вопрос по витрине ушёл без числа совпадения («отдельного кадра макета у них нет»);
  ширина 360 против 375 нашлась только по условию владельца «Если матчится с макетом то одобряю»; снимки
  переснимались трижды; входы сверки в папке задачи отказал `task:archive`.
- **Моё мнение:** согласен с первой фразой — она закрывает пропуск числа. Вторая — по делу, но короче
  сказать «входы сверки в папку задачи не кладутся».

## 2. `ui-component-tests-screens` · дерево: путь пересъёмки в горячей статье

- **Файл:** `.claude/skills/ui-component-tests-screens/SKILL.md`, «How the law applies here», хвост к
  статье «A reference is re-taken deliberately and one at a time.».
- **Текст:**

```
- **A reference is re-taken deliberately and one at a time.** By the gate only:
  `node tools/visual-gate.mjs ui-kit-v2 --update '<story file paths>'`; the harness run by hand refuses.
```

- **Причина:** пересъёмка запуском самой обвязки отказана, путь узнан из отказа.
- **Моё мнение:** согласен, дёшево и снимает отказ.

## 3. `rt-tools-storybook` · дерево: тексты истории правятся вместе с её видом

- **Файл:** `.claude/skills/rt-tools-storybook/SKILL.md`, «How the law applies here», после статьи о
  шаблонной истории; строка в `implementation.md` рядом.
- **Текст в правило:**

```
- **A change of what a story shows rewrites every text that describes it, before the review.** The
  story descriptions, the wrapper comments and the family's Overview are searched by the old look's words.
```

- **Текст в `implementation.md`:**

```
- **A change of what a story shows rewrites every text that describes it, before the review.** — Not checked. No check reads a story description against its template; the review rounds are the only reader.
```

- **Причина:** оба круга ревью нашли устаревшие описания историй и `Overview.mdx`; набор перед отправкой
  перезапускался.
- **Моё мнение:** согласен — это главный промах задачи.

## 4. `doc-style` · пакет: слэш в обратных кавычках — адрес

- **Ресурс:** `rules/doc-style.md`, хвост к статье «A bare name or directory counts as a full path.»;
  правка в исходнике пакета.
- **Текст:**

```
- **A bare name or directory counts as a full path.** Any slash in backticks is an address to it: a
  story title or a route goes without backticks.
```

- **Причина:** набор перед отправкой покраснел на проверке путей из-за названия истории панели даты со
  слэшем в обратных кавычках в плане эпика.
- **Моё мнение:** согласен.

## 5. `browser-verification-measure` · пакет: пакет историй витрины не в один вызов

- **Ресурс:** `patterns/browser-verification-measure.md`, абзац перед «Narrow screen».
- **Текст:**

```
A batch of showcase stories does not fit into one call: each frame boots the whole showcase, and six
of them outlasted the limit. Such a batch goes by the order in «A long run is started in the page» —
the frames are put into a page variable, and the following calls poll it.
```

- **Причина:** замер шести историй одним вызовом упал по пределу 45 с.
- **Моё мнение:** согласен, но это мелочь — потеря была в один вызов.

## Не предлагается

- Шестую историю поймали читатели плана до одобрения; `pipefail` объясняет сам сторож; «Готово» против
  «Применить» — деталь задачи.
- Строка «Где стоим» хода отстала от отметок шагов — кандидат в проверку (`tools/flow-guard.mjs:judgeProgress`),
  отдельной задачей, если владелец захочет.
