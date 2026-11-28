# `rt-page-bar`

```html
<rt-page-bar pageTitle="Все брони" [filtersActive]="active()" (filtersApply)="apply()" (filtersReset)="reset()">
    <ng-template rtPageBarSearch><rt-input size="sm" [formControl]="query" /></ng-template>
    <ng-template rtPageBarFilter><rt-select size="sm" [options]="cities" [formControl]="city" /></ng-template>
    <ng-template rtPageBarFilter rtPageBarFilterSecond><rt-toggle-switch label="Свободные" [formControl]="free" /></ng-template>
</rt-page-bar>
```

Компактная шапка страницы: заголовок, поиск, отборы и действия в одну или две строки. Входы,
выходы и расчёт вида описаны в [`../CONTEXT.md`](../CONTEXT.md).

## Главное, что нужно знать

**На телефоне отборы стоят в нижней шторке.** «Применить» — на всю ширину её подвала, «Сбросить» —
значок шапки: шторка остаётся открытой, отборы очищает приложение по `filtersReset`. Справку над
«Применить», например «Найдено: 12», даёт приложение входом `sheetInfo`; без него строки справки нет.

**Отбор второго экрана — признак `rtPageBarFilterSecond`.** В шторке телефона такой отбор стоит за
«⋮» левее сброса, второй экран назван «Ещё» на языке кита. Шире телефона он стоит обычным отбором,
и «⋮» нет. Правка на втором экране считается неприменённой: шторка перед закрытием спрашивает.
