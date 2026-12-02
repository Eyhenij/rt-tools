# Ход работы

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 1 of 1 — параметр панели; план одобрен: «Одобряю план RT-3850 (Recommended)»
- **Done:** история называет панель; прогон её снимков зелёный
- **Next step:** круг ревью, набор перед отправкой, PR; RT-3835 встаёт на эту ветку каскадом
- **PR:** not open yet

## Steps

- [x] 1.1 Назвать панель истории параметром `overlay`

## Decisions along the way

- **Первый круг, исправлено** — `qa-engineer` и `goal-critic`: довод разбора «другие панели
  открываются щелчком» неверен — `PageHeader › More` и `› Panel` открывают поповер наведением без
  `overlay`. `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-more.stories.ts`,
  `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-matrix.stories.ts` —
  превышение следа плана: тот же механизм гашения. Комментарии переведены на язык файлов.
  Affected stage of the plan: 1.
- **Первый круг, списано** — истории подсказок `tooltip-matrix` открывают по несколько подсказок
  разом, и один селектор `overlay` проверит только одну: это отдельная работа. Полный прогон
  снимков под нагрузкой на этой ветке не гонялся: его прогоняет набор RT-3835, вставшей сверху
  каскадом.

- **Цена:** нет
- **Отменено:** нет

## Sessions

### 2026-12-02

- найдено набором перед отправкой RT-3835: два полных прогона снимков, 1261 из 1262; одна история
  отдельно — 12 из 12.
- **Живая проверка** — `node tools/visual-gate.mjs ui-kit-v2 'popover.stories'` после правки:
  `Tests: 12 passed`, `Snapshots: 10 passed`, эталон `atoms-popover--hover-trigger.png` не тронут.
  Под нагрузкой полного прогона правку проверит набор перед отправкой RT-3835, вставшей на эту ветку.
- После первого круга: `node tools/visual-gate.mjs ui-kit-v2 'page-header'` — `Tests: 51 passed`,
  `Snapshots: 103 passed`.
