# `rt-workspace`

Трёхколоночный рабочий стол: список, карточка, панель подробностей. Колонки тянутся мышью и
клавиатурой, ширины запоминаются.

```html
<rt-workspace storageKey="inbox" [hasActive]="!!active()" (backClicked)="clearActive()">
    <ng-template rtWorkspaceList let-api><rt-thread-list … /></ng-template>
    <ng-template rtWorkspaceCenter><app-card /></ng-template>
    <ng-template rtWorkspaceAside><rt-workspace-details … /></ng-template>
</rt-workspace>
```

| вход                                                    | тип                   | умолчание       |
| ------------------------------------------------------- | --------------------- | --------------- |
| `storageKey`                                            | `string \| null`      | `null`          |
| `hasActive`                                             | `boolean`             | `false`         |
| `listMinWidth` / `listMaxWidth` / `listDefaultWidth`    | `number \| string`    | 240 / 480 / 320 |
| `asideMinWidth` / `asideMaxWidth` / `asideDefaultWidth` | `number \| string`    | 280 / 560 / 360 |
| `centerMinWidth`                                        | `number \| string`    | 360             |
| `singleColumnBreakpoint`                                | `number \| null`      | `null`          |
| `asideOverlayWidth`                                     | `number \| string`    | 540             |
| `asideTitle`                                            | `string \| null`      | `null`          |
| `asideContentLayout`                                    | `'default' \| 'tabs'` | `'default'`     |
| `detailsInHeader`                                       | `boolean`             | `false`         |

Выход: `backClicked`. API панели: `openAside()`, `closeAside()`, `toggleAside()`,
`toggleAsideCollapsed()`, сигналы `asideOpen()`, `asideCollapsed()`, `asideOverlay()`, `asideButtonInHeader()`, `listWidth()`,
`asideWidth()`.

## Главное, что нужно знать

**Без `storageKey` ширины не запоминаются.** С ключом они переживают пересоздание компонента:
раскладку рабочего стола настраивают один раз, и сбрасывать её на каждом заходе было бы хуже.

**Ширины лежат под `rt.workspace.<storageKey>`.** Прежняя запись `rt-workspace:<storageKey>`
копируется один раз и остаётся. Закрытое или полное хранилище ничего не бросает. Сброс —
`inject(RtKitStorage).clear()`: он забывает ширины и настройки боковых меню, тему и таблицы не
трогает. Ключи общие на адрес.

**Ручки — полноценные разделители**: `role="separator"`, в таб-порядке, стрелки двигают их с
шагом 16px, двойной клик возвращает умолчание. Текущая ширина и границы объявлены через
`aria-valuenow/min/max`.

**Стрелки у правой ручки работают зеркально**: `ArrowLeft` расширяет панель подробностей, потому
что она растёт влево.

**Порог одной колонки задаёт `singleColumnBreakpoint`.** Без входа порог держат стили: 768. С
входом одна колонка остаётся только на месте не шире него. Выше порога список и середина стоят
рядом. Пока место не шире 1080, панель подробностей открывается поверх окна: обычный `rt-aside`
шириной `asideOverlayWidth` с затемнением. У него шапка `rt-aside-header`
(`qa-dataid="workspace-aside-overlay-header"`): стрелка назад (`aside-back`), над заголовком надпись
«Сведения» из подписи `uiAsideDetails`, заголовок из `asideTitle`. Без заголовка шапка остаётся со
стрелкой и надписью. Внизу кнопка «Закрыть» (`workspace-aside-overlay-close`). Шаблон из вкладок
передаётся с `asideContentLayout="tabs"`: полоса вкладок встаёт сразу под шапку. Панель закрывают
стрелка, кнопка, затемнение и Esc, после этого `asideOpen()` возвращает `false`. Сигнал `asideOverlay()` говорит, что панель сейчас
открывается так. Порог выше 1080 не задают: третья колонка появляется на 1080. Так панель открывается
и в одной колонке: от 481 точки она занимает всё окно, и закрывают её стрелка, кнопка и Esc, а
выбранная запись остаётся открытой. До 480 точек панель — шторка во всю высоту, как всякий асайд
кита: «×» слева, заголовок рабочего места по центру, кнопки «Закрыть» нет — её заменяет «×». Без входа порога узкий блок внутри колонки остаётся как был.

## Края

- Ширина всегда зажимается в границы — и при перетаскивании, и с клавиатуры.
- До 1080 появляется полоса с кнопками «назад» и «подробности» (только при `hasActive`); «назад»
  закрывает панель подробностей и поднимает событие. С входом `detailsInHeader` от 768 (или порога
  из входа) до 1080, пока список стоит рядом, полосы нет, и `asideButtonInHeader()` просит
  содержимое поставить кнопку сведений в шапку середины. Без входа полоса остаётся: содержимое без
  своей кнопки иначе потеряло бы доступ к сведениям.
- `asideCollapsed` — это «свернуть на широком экране», `asideOpen` — «показать на узком».

## Рядом

- [`rt-workspace-details`](../workspace-details/CONTEXT.md) — типовое наполнение правой панели.
