# План

**Task:** RT-4140 · **Branch:** RT-4140-operator-desk
**Путь:** полный · вид кита меняется, новые входы публичного API
**Spec:** `docs/specs/ui-kit-v2/workspace-breakpoint/spec.md`
**Behaviour:** changes
**Cause:** рабочий стол уже 1080 не умеет поставить сведения в середину, а у карточки человека нет метки в строке и плашки — задача #4140

## Точки

- **A:** на планшете и телефоне сведения о человеке закрывают рабочий стол панелью поверх окна, над разговором стоит лишняя полоса кнопок; в карточке нельзя показать, подтверждена ли почта и что человек уже писал.
- **Эта задача доводит до:** на 768 и 375 оператор видит в середине разговор или карточку человека, набранный ответ при этом не пропадает; карточка показывает метку почты и плашку «похоже, тот же человек» с кнопкой.
- **Признак:** `node tools/kit-match.mjs numbers <макет> <витрина>` отвечает «N из N», владелец одобрил витрину, версия кита с правкой стоит в `npm view @rt-tools/ui-kit-v2 versions --json`.
- **Milestone G of the epic:** эпика нет: части просьбы сливаются и выпускаются порознь.
- **Metric:** нет: правка компонентов кита, а не правила или проверки.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:RtWorkspaceComponent` (вход необязательный, вызовы не меняются) — раскладывает колонки, новый вход `narrowView`; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.model.ts:IRtWorkspace` (вызовы не меняются) — типы, новый `NarrowView`; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-threshold.logic.ts:rtWorkspaceThreshold` — читает порог одной колонки из входа, уходит из компонента, чтобы он остался в пределе длины; `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.ts:RtWorkspaceDetailsComponent` (вход необязательный, вызовы не меняются) — рисует сведения, новый вход `notice`; `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts:IRtWorkspaceDetails` (вызовы не меняются) — поле строки `tag` и тип `Notice`; `projects/ui-kit-v2/src/rich-editor/lib/pipes/rt-chat-status-label.pipe.ts:RtChatStatusLabelPipe` (второй аргумент необязательный, вызовы не меняются) — с подписями кита отдаёт слово |
| Dependencies | сведения берут `rt-tag` и `rt-message` из их входов; логика порога никого не импортирует, её зовёт только компонент рабочего стола; тема входа теряет свой обход и ничего нового не берёт |
| Coupling | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` исходящие 7 → 8; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.model.ts` исходящие 1 → 1; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-threshold.logic.ts` исходящие 0 → 0; `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.ts` исходящие 21 → 23; `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts` исходящие 6 → 7; `projects/ui-kit-v2/src/rich-editor/lib/pipes/rt-chat-status-label.pipe.ts` исходящие 1 → 2; циклов нет, импортов мимо входа нет |
| Patterns | no pattern: два необязательных входа, поле строки и второй аргумент пайпа; вид середины считает один `computed` |
| Terms | вид середины, метка строки, плашка карточки — записываются в `docs/specs/ui-kit-v2/workspace-breakpoint/spec.md` и `docs/specs/ui-kit-v2/workspace-person/spec.md`; в глоссарий не идут: слова двух компонентов |
| Input | от приложения: `narrowView` — `center` ставит в середину разговор, `aside` — сведения, без входа всё как раньше; `tag` строки — цвет метки, без него значение текстом; `notice` — цвет и текст плашки, без него плашки нет. Отказ: на месте шире 1080 и без шаблона сведений `narrowView` ничего не меняет. new: SC-UKV-2249…SC-UKV-2257; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-narrow-view.spec.ts`, `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details-person.spec.ts`, `projects/ui-kit-v2/src/rich-editor/lib/pipes/rt-chat-status-label.pipe.spec.ts`, `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button-hidden.spec.ts` |
| Bounds | прежние входы, события и подписи не меняются; без новых входов рабочий стол и сведения рисуются как раньше; пайп без второго аргумента отдаёт ключ; сетевых адресов и хранилищ нет |
| Priority | набранный ответ оператора над лёгкостью дерева: разговор под сведениями прячется, а не удаляется; совпадение с макетом над удобством вёрстки |
| Budget | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` до 500; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-threshold.logic.ts` до 30; `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.ts` до 345; `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts` до 115; `projects/ui-kit-v2/src/rich-editor/lib/pipes/rt-chat-status-label.pipe.ts` до 50; new code files: 1; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/workspace-breakpoint/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/workspace-breakpoint/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/workspace-breakpoint/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/workspace-person/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/workspace-person/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/workspace-person/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-undelivered/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-undelivered/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/chat-undelivered/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/icon-button-host/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/icon-button-host/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/icon-button-host/implementation.md` |
| Laws | `docs/constitution/mockups.md` |
| Rules | `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.model.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-threshold.logic.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/pipes/rt-chat-status-label.pipe.ts` |
| Code (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.scss` |
| Code (правится) | `projects/auth-keycloak-theme/src/styles.scss` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-narrow-view.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details-person.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/rich-editor/lib/pipes/rt-chat-status-label.pipe.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button-hidden.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts` |
| Tests (правится) | `apps/auth-example-e2e/src/support-chat.spec.ts` |
| Tests (правится) | `apps/message-bus-admin-e2e/src/chat-section.spec.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/lib/components/workspace/CONTEXT.md` |
| Showcase (правится) | `projects/ui-kit-v2/src/lib/components/workspace/Overview.mdx` |
| Showcase (правится) | `projects/ui-kit-v2/src/lib/components/workspace-details/CONTEXT.md` |
| Showcase (правится) | `projects/ui-kit-v2/src/lib/components/workspace-details/Overview.mdx` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/operator-desk.stories.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-operator-desk.component.ts` |
| Showcase (правится) | `projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/component/test-operator-desk.component.html` |
| Showcase (правится) | `projects/ui-kit-v2/src/lib/components/workspace-details/stories/workspace-details-person.stories.ts` |
| Plan (правится) | `docs/plans/support-chat-three-parts.md` |
| Plan (правится) | `docs/plans/support-chat-three-parts-findings.md` |

## Что считается готовым

- Рабочий стол на 1440, 768 и 375 и четыре вида карточки совпали с кадрами числами.
- Владелец одобрил витрину.
- Прежние истории рабочего стола, сведений и чата не изменились: их снимки сошлись с эталонами.
- PR влит в main, версия кита вышла в npm.

## Этапы

### 1. Компоненты

- **Steps:**
    1. Рабочий стол: вход `narrowView` ставит в середину разговор или сведения
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-workspace-narrow-view --testNamePattern='SC-UKV-22(49|50|51|52)' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 4
    2. Карточка человека: метка в строке и плашка над строками
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-workspace-details-person --testNamePattern='SC-UKV-225[345]' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 3
    3. Состояние ответа названо словом, спрятанная кнопка-значок не занимает места
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile='rt-(chat-status-label|icon-button-hidden)' --testNamePattern='SC-UKV-225[67]' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 2
    4. Страница входа больше не обходит обе неисправности, сквозные тесты чата их проверяют
       Check: `! grep -q 'rt-kc-support \[hidden\]' projects/auth-keycloak-theme/src/styles.scss && ! grep -q 'chat-message-status' projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts && grep -q 'SC-UKV-2256' apps/message-bus-admin-e2e/src/chat-section.spec.ts && grep -q 'SC-UKV-2257' apps/auth-example-e2e/src/support-chat.spec.ts` → exit 0
- **Readiness sign:** новые тесты зелёные, прежние тесты рабочего стола, сведений и чата не тронуты.
- **Verified by:** `pnpm exec nx affected -t lint typecheck test --parallel --base=origin/RT-4139-entry-support-chat` — код 0.

### 2. Витрина и показ

- **Steps:**
    1. Истории рабочего стола: 1440, а на 768 и 375 с разговором и со сведениями
       Check: `grep -cE '^export const (Desktop|TabletTalk|TabletDetails|PhoneTalk|PhoneDetails): ' projects/ui-kit-v2/src/rich-editor/lib/components/chat/stories/operator-desk.stories.ts` → = 5
    2. Истории карточки человека: четыре вида
       Check: `grep -cE '^export const (EmailConfirmed|EmailNotConfirmed|Visitor|SamePerson): ' projects/ui-kit-v2/src/lib/components/workspace-details/stories/workspace-details-person.stories.ts` → = 4
    3. Числа витрины совпали с кадрами, показ владельцу
       Check: `grep -c '^- \*\*Витрина:\*\* «' docs/tasks/RT-4140-operator-desk/approvals.md` → = 1
- **Readiness sign:** `kit-match` отвечает «N из N», владелец одобрил витрину.
- **Verified by:** `node tools/check-kit-approval.mjs` — без отказа.

### 3. Описание

- **Steps:**
    1. Правила и сценарии описаны, привязки стоят
       Check: `set -o pipefail; grep -rhE '^### SC-UKV-22(49|5[0-7]) ' docs/specs/ui-kit-v2 --include=scenarios.md | wc -l | tr -d ' '` → = 9
    2. Страницы обзора называют новые входы
       Check: `set -o pipefail; cat projects/ui-kit-v2/src/lib/components/workspace/Overview.mdx projects/ui-kit-v2/src/lib/components/workspace-details/Overview.mdx | grep -cE '^\| .(narrowView|notice). '` → = 2
    3. Список трёх частей и находки обзора дополнены
       Check: `grep -cE '^## RT-(4139|4162)' docs/plans/support-chat-three-parts-findings.md` → = 2
- **Readiness sign:** проверка описаний зелёная.
- **Verified by:** `node tools/check-specs.mjs && node tools/verify-ui-kit-v2-docs.cjs` — код 0.

## Чего эта работа не делает

- Процедуры сервера, тексты и страницы приложений.
- Красная заглушка сбоя списка и точка у кнопки меню сделаны в RT-3933.
- Макет не правится.
