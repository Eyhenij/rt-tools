# План

**Task:** RT-3850 · **Branch:** RT-3850-popover-hover-frame
**Путь:** лёгкий · 1 строк
**Behaviour:** unchanged — правится параметр истории витрины, кадр и компонент прежние

## Точки

- **A:** полный прогон снимков витрины падает на `Atoms/Popover › HoverTrigger`: панель по
  наведению гаснет до кадра, 2 из 2 полных прогонов 2 декабря.
- **Эта задача доводит до:** история называет свою панель параметром `overlay`, обвязка держит
  панель открытой до снимка, полный прогон снимков проходит.
- **Признак:** `node tools/visual-gate.mjs ui-kit-v2 'popover.stories'` — `Tests: 12 passed`; полный
  прогон снимков в наборе перед отправкой ветки RT-3835, вставшей на эту, — зелёный.
- **Metric:** нет: кадр истории не снимался под нагрузкой.

## Решение

Решения нет: правится одно значение параметра истории, новых символов, файлов и экспортов нет.

## Task footprint

| Что             | Где                                                                  |
| --------------- | -------------------------------------------------------------------- |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/popover/stories/popover.stories.ts` |
| Читается        | `projects/ui-kit-v2/.storybook/test-runner.ts`                       |

## Что считается сделанным

- `HoverTrigger` несёт `snapshot: { fullPage: true, overlay: '.rt-popover-panel' }`.
- Эталон `atoms-popover--hover-trigger.png` не изменён.

## Этапы

### 1. Параметр панели

- **Steps:**
    1. Назвать панель истории параметром `overlay`
       Check: `grep -c "overlay: '.rt-popover-panel'" projects/ui-kit-v2/src/lib/components/popover/stories/popover.stories.ts` → `1`
- **Readiness sign:** история называет панель, прогон одной истории зелёный
- **Verified by:** `node tools/visual-gate.mjs ui-kit-v2 'popover.stories'` — `Tests: 12 passed`

## Что эта работа не делает

- Другие истории без параметра `overlay`: их панели открываются щелчком.
- Обвязку снимков не меняет.
