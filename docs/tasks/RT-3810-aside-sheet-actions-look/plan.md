# План

**Task:** RT-3810 · **Branch:** RT-3810-aside-sheet-actions-look
**Spec:** `docs/specs/ui-kit-v2/aside/sheet-actions/spec.md`
**Behaviour:** changes

## Точки

- **A:** в шторке асайда на телефоне значки, которые панель кладёт в шапку через `[asideActions]`, стоят без круга (`ghost`, свой размер), а «×», «⋮» кита и значки из подвала — серым кругом 40.
- **Эта задача доводит до:** на телефоне все значки шапки асайда-шторки — серый круг 40 на 40, как «×»; кнопка `rtButton` со значком в слоте — тоже; вне шторки вид прежний.
- **Признак:** снимки витрины `Organisms/Aside/AsideSheet` — `Record` и `ColumnSettings` на 375 совпадают с кадрами 8736:1944 и 8636:3160 по числам (`tools/kit-match.mjs`), в своём и материальном наборе; витрина одобрена владельцем.
- **Milestone G of the epic:** нет: задача вне эпика по слову владельца «Да, отдельной задачей». Ветка взята от ветки эпика RT-3746, где стоит шапка асайда-шторки, PR идёт в ветку эпика; человек увидит правку вместе со слиянием эпика в главную ветку.
- **Metric:** нет: исправляется вид, не правило.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.ts:RtIconButtonComponent` — рисует значок; получает `placeLook`, вид места (вариант, размер, шаг скругления), который ставит хозяин места. `projects/ui-kit-v2/src/lib/components/radius/rt-radius.directive.ts:RtRadiusDirective` — шаг скругления; получает `placeStep`, шаг от места, сильнее входа. `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts:RtAsideHeaderComponent` — шапка панели; в шторке ставит вид «×» значкам и кнопкам со значком, лежащим прямо в `[asideActions]` |
| Dependencies | шапка асайда уже импортирует `@rt-tools/ui-kit-v2/icon-button` и кнопку кита; значок берёт радиус как host directive; новых направлений нет, значок и кнопка шапку не импортируют |
| Coupling | `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` outgoing 10 → 11; `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.ts` outgoing 8 → 8; `projects/ui-kit-v2/src/lib/components/radius/rt-radius.directive.ts` outgoing 1 → 1 |
| Patterns | Mediator — `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts:RtAsideHeaderComponent`: вид значка задаёт место, в которое он попал, как `rt-aside-footer` задаёт `placeLook` кнопкам подвала; dropped: стили шапки, перекрашивающие значок своими правилами, — вторая система вида, расходится с `variant` |
| Terms | вид места — `placeLook`, слово уже есть у кнопки (`projects/ui-kit-v2/src/lib/components/button/rt-button.model.ts`); новых слов нет |
| Input | узлы, лежащие прямо в `[asideActions]`: `rt-icon-button` с любым `variant` (ghost, danger) и `size` (sm, xs) — в шторке серый круг 40; `rtButton` со значком — значок как перенесённый из подвала (`placeLook` `iconOnly`); `rtButton` без значка — не трогается; `rt-icon-button` в `[asideHeaderContent]` или `[asideHeadingContent]` — не трогается; вне шторки — свой вид. SC-UKV-2060, `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header-sheet-actions-look.spec.ts` |
| Bounds | входы `variant`, `size` и `radius` значка не меняются, в шторке их перекрывает место; вне шторки вид прежний; порядок значков шапки прежний; значок внутри своего компонента приложения или под `ng-container asideActions` шапка не видит и не трогает; кнопка `rtButton` без значка остаётся текстом |
| Priority | простота над гибкостью: один вид места для всех значков шторки, без настройки |
| Budget | `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.ts` plus 15; `projects/ui-kit-v2/src/lib/components/radius/rt-radius.directive.ts` plus 6; `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` plus 35; `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.model.ts` plus 10; new code files: 0; new test files: 2; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/sheet-actions/` |
| Specs (правится) | `docs/specs/ui-kit-v2/scenarios.md` |
| Laws | `docs/constitution/mockups.md` |
| Rules | `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/header/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/icon-button/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/radius/` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/` |
| Thresholds (правится) | `tools/kit-weight-threshold.json` |

## Что считается сделанным

- В шторке асайда на 375 значок `[asideActions]` — 40 на 40, скругление полное, фон и цвет значка как у «×», в своём и материальном наборе; вне шторки — прежний вид.
- Снимки `Record`, `ColumnSettings` и соседних историй асайда-шторки пересняты; обзор шапки (`Overview.mdx`) говорит, что вид значков в шторке задаёт кит; витрина одобрена владельцем.

## Этапы

### 1. Вид места у значка

- **Steps:**
    1. `rt-icon-button` и `rtRadius` получают вид места
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=rt-icon-button-place-look --maxWorkers=2 --passWithNoTests=false` → exit 0
    2. Шапка асайда в шторке ставит вид «×» значкам `[asideActions]`
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=rt-aside-header-sheet-actions-look --maxWorkers=2 --passWithNoTests=false` → exit 0
- **Readiness sign:** тест SC-UKV-2060 зелёный, откат строки шапки делает его красным; контрактный тест скругления зелёный.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=aside --maxWorkers=2` и `--testFile=rt-radius` — зелёные.

### 2. Витрина, правило и тексты

- **Steps:**
    1. Снимки историй асайда-шторки пересняты
       Check: `git diff --quiet RT-3746-sheet-actions-layout -- projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--column-settings.png` → exit 1
    2. Правило SC-UKV-2060 записано в `docs/specs/ui-kit-v2/aside/sheet-actions/`, сводный список сценариев и обзор шапки исправлены
       Check: `grep -c SC-UKV-2060 docs/specs/ui-kit-v2/aside/sheet-actions/scenarios.md` → >= 1
    3. Витрина на 375 измерена против кадров 8736:1944 и 8636:3160
       Check: `node tools/kit-match.mjs numbers docs/tasks/RT-3810-aside-sheet-actions-look/figma.json docs/tasks/RT-3810-aside-sheet-actions-look/showcase.json` → exit 0
- **Readiness sign:** витрина одобрена владельцем; порог веса кита пересчитан `pnpm run check:kit-weight -- --write` в том же коммите, что и код.
- **Verified by:** `node tools/kit-match.mjs numbers docs/tasks/RT-3810-aside-sheet-actions-look/figma.json docs/tasks/RT-3810-aside-sheet-actions-look/showcase.json` — все числа совпали.
