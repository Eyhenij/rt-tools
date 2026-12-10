# План

**Task:** RT-4138 · **Branch:** RT-4138-chat-widget-signed-in
**Путь:** полный · вид кита меняется, новые входы публичного API
**Spec:** `docs/specs/ui-kit-v2/chat-widget/spec.md`
**Behaviour:** changes
**Cause:** у виджета нет входов для человека, который уже вошёл или уже писал, а кнопка запуска и значок зашиты в шаблон — слово владельца «Входов для пунктов 1–5 там нет»

## Точки

- **A:** виджет чата знает только незнакомого человека: форма с именем и почтой видна и вошедшему, войти из окна нельзя, круглая кнопка с пузырём стоит всегда.
- **Эта задача доводит до:** человек видит в окне «Войти», вошедший пишет сразу, человек без подтверждённой почты видит плашку и пишет; сайт открывает окно своей кнопкой и ставит свой значок.
- **Признак:** `node tools/kit-match.mjs numbers <макет> <витрина>` отвечает «N из N», владелец одобрил витрину, версия кита с правкой стоит в `npm view @rt-tools/ui-kit-v2 versions --json`.
- **Milestone G of the epic:** эпика нет: части просьбы сливаются и выпускаются порознь.
- **Metric:** нет: правка компонента кита, а не правила или проверки.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:RtChatWidgetComponent` (входы необязательные, вызовы не меняются) — показывает окно чата и отдаёт действия; новые входы `signInPrompt`, `signedIn`, `confirmEmail`, `launcher`, `glyph` и выход `signIn`; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts:IRtChatWidget` (вызовы не меняются) — типы виджета, подписи `signInLead` и `signIn` |
| Dependencies | виджет берёт `rt-message`, `rtButton` и `rtIconPlace` из основного входа кита, откуда уже берёт остальное; основной вход виджета не знает; модель никого не импортирует |
| Coupling | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` исходящие 6 → 6; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts` исходящие 0 → 0; `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` исходящие 0 → 0; циклов нет, импортов мимо входа нет |
| Patterns | no pattern: пять входов и один выход того же компонента; вид тела считает один `computed` |
| Terms | вошедший, плашка входа, плашка почты — записываются в `docs/specs/ui-kit-v2/chat-widget/spec.md`; в глоссарий не идут: слова одного компонента |
| Input | от приложения: `signInPrompt` — плашка над формой; `signedIn` вместе с видом «форма» — переписка без формы; `confirmEmail` — текст плашки, пустой её прячет; `launcher` со значением `false` — кнопки в углу нет; `glyph` — имя значка, пустое оставляет пузырь. Отказ: плашка входа не видна вошедшему и в переписке. new: SC-UKV-2243…SC-UKV-2247; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` |
| Bounds | прежние входы, выходы и подписи виджета не меняются; без новых входов окно и кнопка рисуются как раньше; сетевых адресов и хранилищ нет |
| Priority | совпадение с макетом над удобством вёрстки; простота над гибкостью — без своих шаблонов у плашек |
| Budget | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` до 410; `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts` до 60; `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` плюс 2; `projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` плюс 2; new code files: 0; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-widget/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-widget/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-widget/implementation.md` |
| Laws | `docs/constitution/mockups.md` |
| Rules | `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.model.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` |
| Code (правится) | `tools/kit-weight-threshold.json` |
| Tests (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/Overview.mdx` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/chat-widget.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/component/test-chat-widget.component.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/component/test-chat-widget.component.html` |
| Showcase (правится) | `projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--sign-in.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--tablet-sign-in.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-sign-in.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--signed-in.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--signed-in-empty.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--tablet-signed-in.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-signed-in.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--confirm-email.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--tablet-confirm-email.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--phone-confirm-email.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--without-launcher.png` |
| Snapshots | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-chat-widget--own-glyph.png` |

## Что считается готовым

- Плашка входа, режим вошедшего и плашка почты совпали с кадрами 9156:4085–9156:5507 числами.
- Владелец одобрил витрину.
- Прежние истории виджета не изменились: их снимки сошлись с эталонами.
- PR влит в main, версия кита вышла в npm.

## Этапы

### 1. Входы виджета

- **Steps:**
    1. Плашка входа над формой: вход `signInPrompt`, выход `signIn`, подписи `signInLead` и `signIn`
       Check: `grep -c 'SC-UKV-2243' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` → >= 1
    2. Режим вошедшего: вход `signedIn` показывает переписку на месте формы
       Check: `grep -c 'SC-UKV-2244' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` → >= 1
    3. Плашка «подтвердите почту»: вход `confirmEmail` над перепиской
       Check: `grep -c 'SC-UKV-2245' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` → >= 1
    4. Кнопка запуска выключается входом `launcher`, фокус возвращается на кнопку приложения
       Check: `grep -c 'SC-UKV-2246' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` → >= 1
    5. Значок кнопки запуска и шапки задаёт вход `glyph`
       Check: `grep -c 'SC-UKV-2247' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts` → >= 1
    6. Новые тесты проходят
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-chat-widget.component --testNamePattern='SC-UKV-224[3-7]' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 5
- **Readiness sign:** тесты пяти новых входов зелёные, прежние тесты виджета не тронуты.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=rt-chat-widget` — все тесты прошли.

### 2. Витрина и сверка с макетом

- **Steps:**
    1. Истории новых состояний на трёх раскладках, без кнопки запуска и со своим значком
       Check: `grep -cE '^export const (SignIn|TabletSignIn|PhoneSignIn|SignedIn|SignedInEmpty|TabletSignedIn|PhoneSignedIn|ConfirmEmail|TabletConfirmEmail|PhoneConfirmEmail|WithoutLauncher|OwnGlyph): TStory' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/stories/chat-widget.stories.ts` → = 12
    2. Числа витрины сверены с девятью кадрами, показ владельцу
       Check: `grep -c '^- \*\*Витрина:\*\* «' docs/tasks/RT-4138-chat-widget-signed-in/approvals.md` → = 1
- **Readiness sign:** `kit-match` отвечает «N из N», владелец одобрил витрину.
- **Verified by:** `node tools/check-kit-approval.mjs` — без отказа.

### 3. Описание

- **Steps:**
    1. Правила и сценарии виджета описаны, привязки стоят
       Check: `grep -c 'SC-UKV-224[3-7]' docs/specs/ui-kit-v2/chat-widget/scenarios.md` → >= 5
    2. Страница обзора и порог веса кита отвечают новым входам
       Check: `grep -cE '^\| .(signInPrompt|signedIn|confirmEmail|launcher|glyph|signIn). ' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/Overview.mdx` → = 6
    3. Порог окна во весь экран в обзоре, стилях и тестах виджета назван верно: 1080, а не 640
       Check: `! grep -rqiE '(уже|шире) 640' projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget` → exit 0
- **Readiness sign:** проверка описаний и порог веса зелёные.
- **Verified by:** `node tools/check-specs.mjs && node tools/verify-ui-kit-v2-docs.cjs` — код 0.

## Чего эта работа не делает

- Тема страниц входа — RT-4139. Рабочий стол оператора — RT-4140.
- Макет не правится: расхождение значка, наушники против пузыря, называется владельцу.
