# visual-tests

Снимки витрины кита. У проекта nx есть цель `visual`; он зависит от кита и от браузера снимков, а кит от
него не зависит. Правка скрипта снимков поднимает только снимки, правка кита — снимки и свои проверки кита.

- `visual-gate.mjs` — собирает витрину, раздаёт её файлами (`serve-static.mjs`) и снимает кадры
  браузером из образа;
- `visual-snapshots-v2.mjs` — снимки по поднятой витрине;
- `affected-stories.mjs` и `story-graph.mjs` — какие истории задела правка от базы;
- `showcase-probe.mjs`, `snapshot-icon-probe.mjs`, `snapshot-window-probe.mjs` — проверки обвязки снимков.

Цель снимает затронутые истории от `RT_AFFECTED_BASE`, без неё — все:

```bash
RT_AFFECTED_BASE=origin/main pnpm exec nx run visual-tests:visual
```
