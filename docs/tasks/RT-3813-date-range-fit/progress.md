# Ход

## Где стоим

- **State:** `этап-идёт`
- **Stage:** 1 of 3 — Один месяц в панели
- **Done:** план одобрен словом «Одобряю план (Рекомендую)», plan-red красный на всех девяти шагах
- **Next step:** вход `single` панели и его тесты
- **PR:** not open yet

## Steps

- [x] 1.1 Панель показывает один месяц по входу `single`: стрелки, «вперёд» и сетки месяцев и лет считают его
- [x] 2.1 Поле ставит поповеру `rtPopoverFitViewport`, панель прокручивается по высоте, `single` включается на окнах уже 860, шторка — на окнах до 600; тесты папки поля, что подменяли `BreakpointsService.phone`, подменяют ширину окна
- [>] 2.2 История витрины `FieldsToTheRight`: поле дат и два поля правее
- [ ] 3.1 Сценарии SC-UKV-2103…2107 записаны в спеку поля, каждый своим номером
- [ ] 3.2 Правило о двух месяцах получает исключение для окон уже 860, правила панели в окне и шторки до 600 записаны в спеку поля
- [ ] 3.3 Сводный список сценариев кита называет SC-UKV-2103…2107
- [ ] 3.4 Порог шторки до 600 записан в `CONTEXT.md` и `Overview.mdx` поля
- [ ] 3.5 В плане эпика обе строки «Чего эпик не делает», которые задача меняет, получают исключение для RT-3813
- [ ] 3.6 В «Точках» плана эпика — точка RT-3813

## Decisions along the way

- **Ветка эпика снова догнала главную ветку слиянием** — сторож не дал взять ветку задачи: главная ушла на 118 коммитов; слияние прошло без конфликтов. Affected stage of the plan: 1.
- **Номера сценариев SC-UKV-2103…2107 вместо 2091…2095** — 2091 занял сценарий значков шапки боковой панели при починке конфликтов PR эпика; `pnpm run spec:next-id SC-UKV` → 2103. Affected stage of the plan: 3.

## Sessions

### 2026-12-01

- Задача взята, ветка от `RT-3746-sheet-actions-layout` после слияния главной ветки, разбор и план записаны.

### 2026-12-02

- План прочитали `product-strategist` и `goal-critic`. Внесено: вторая строка «Чего эпик не делает» (порог шторки 480) получает исключение; проверки текстов меряют каждую правку своей строкой; этап 2 гоняет всю папку поля (58 тестов сейчас) — замена источника ширины задевает тесты шторки вне спеки поля; в признак — числа сеток, прокрутка на 1024×420, фокус при перелистывании и после закрытия, слово владельца по витрине; `CONTEXT.md` и `Overview.mdx` в следе; выключенная шторка на узком окне — в «Чего эта работа не делает». Расхождение карточки («на 20 точек») и разбора (−304): разная раскладка полей правее — карточка писана по раскладке приложения, разбор мерил историю с двумя полями по 150.
- Черновик папки отложен на время починки конфликтов PR эпика и задачи RT-3839, восстановлен после влития #3840; ветка эпика слита сюда.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/sviatoslavkhutornoy/WebstormProjects/rt-sheet-actions
**Branch:** RT-3813-date-range-fit

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 3 — Один месяц в панели
- **Next step:** вход `single` панели и его тесты
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3813-date-range-fit/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-3813-date-range-fit/progress.md
 M projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts
 M projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.html
 M projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.scss
 M projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.spec.ts
 M projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.ts
```

### Commits over the main branch

```
98aa20928 feat(rt:ui-kit-v2): панель периода показывает один месяц по входу single (RT-3813)
c644054c6 docs(rt:ui-kit-v2): разбор и план панели периода в окне (RT-3813)
f3a16ab49 docs(rt:ui-kit-v2): задача RT-3839 отмечена влитой в плане эпика (RT-3813)
42eb1c6dd Merge remote-tracking branch 'origin/RT-3746-sheet-actions-layout' into RT-3813-date-range-fit
e8dfb9c14 [RT-3839] Тесты шторки отборов чата ждут на экране число строк ответа, номера темы входа без повторов (#3840)
eb195b227 docs(rt:message-bus): папка задачи теста отборов чата разобрана в запись архива (RT-3839)
1f6b44100 test(rt:message-bus): отбор чата сужает список, задача в плане эпика после второго круга ревью (RT-3839)
1ee25f1d1 docs(rt:ui-kit-v2): предложения разбора правил по закрытию RT-3812 ждут слова владельца (RT-3839)
d65145f0d docs(rt:message-bus): ход — этапы кончились (RT-3839)
cdc07a47b test(rt:message-bus): тесты отборов чата ждут на экране число строк ответа после первого круга ревью (RT-3839)
7e5aad650 test(rt:message-bus): тест отборов чата считает строки после чтения списка, номера темы входа без повторов (RT-3839)
5b57b87a7 docs(rt:ui-kit-v2): ход задачи с шагами плана (RT-3839)
59baf9063 docs(rt:ui-kit-v2): разбор и план починки теста отборов чата и номеров темы входа (RT-3839)
c4952539b Merge remote-tracking branch 'origin/main' into RT-3746-sheet-actions-layout
74485f1fb docs(rt:ui-kit-v2): задачи RT-3811 и RT-3812 отмечены влитыми в плане эпика (RT-3813)
a91162482 [RT-3811] Страница выхода говорит о выходе во всех приложениях по центру, поля нового пароля с подсказками (#3824)
6f1330f17 Merge remote-tracking branch 'origin/RT-3746-sheet-actions-layout' into RT-3811-login-page-texts
b5b4d13ee [RT-3812] Макеты шторок: клавиатуры iOS и Android из наборов Apple и Material 3, буквенная и цифровая (#3830)
faf148408 Merge branch 'RT-3746-sheet-actions-layout' into RT-3811-login-page-texts
37138498b chore(rt:agent-kit): адрес плана эпика RT-3756 в исключениях проверки адресов (RT-3812)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
