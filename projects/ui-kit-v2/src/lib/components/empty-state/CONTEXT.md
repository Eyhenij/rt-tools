# `rt-empty-state`

```html
<rt-empty-state glyph="folder" title="Файлов нет" description="Прикрепите первый документ">
    <img rtEmptyIllustration src="/img/empty.svg" alt="" />
    <button rtButton (click)="attach()">Прикрепить</button>
</rt-empty-state>
```

| вход          | тип                                                                          | умолчание |
| ------------- | ---------------------------------------------------------------------------- | --------- |
| `glyph`       | `string \| null` — имя кита или Material                                     | `null`    |
| `icon`        | `IRtIcon.Name \| null` — устарел: задайте `glyph`; снимается задачей RT-3836 | `null`    |
| `title`       | `string`                                                                     | `''`      |
| `description` | `string \| null`                                                             | `null`    |
| `framed`      | `boolean`                                                                    | `false`   |
| `danger`      | `boolean`                                                                    | `false`   |

Выходов нет. Два слота проекции:

- `[rtEmptyIllustration]` — картинка над иконкой;
- слот по умолчанию — действие (кнопка).

## Главное, что нужно знать

**Каждая часть необязательна.** Пустой `title` не создаёт пустой строки в раскладке, `null`-иконка
и `null`-описание просто не рисуются. Заглушка без единого входа — законное состояние: остаётся
только слот действия.

## Как этим пользоваться

- Иконка рисуется крупной (`xl`, 32px) и приглушённой: это заглушка, а не аффорданс. Кликабельным
  должно быть проецируемое действие.
- `framed` обводит заглушку пунктиром: так она читается как зона, куда бросают файл. Сам приём
  файла даёт обёртка [`rt-file-drop`](../file-drop/CONTEXT.md), заглушка только рисует приглашение.
- `danger` превращает заглушку в заглушку ошибки: значок красится в `state-danger`, подложка
  становится `state-danger-bg`. На ней стоят ошибки `rt-chat`, `rt-thread-list` и вид «переписка не
  загрузилась» виджета чата.
- Слот действия существует всегда, даже пустым; прячет его `:empty` в стилях.
- Размеры и подложка — свойства блока: `--rt-empty-state-icon-wrap-size`,
  `--rt-empty-state-icon-wrap-bg`, `--rt-empty-state-icon-size`, `--rt-empty-state-title-size`,
  `--rt-empty-state-title-weight`, `--rt-empty-state-title-color`,
  `--rt-empty-state-description-size`. Поля и зазоры задают `--rt-empty-state-padding`,
  `--rt-empty-state-gap`, `--rt-empty-state-icon-offset` и
  `--rt-empty-state-description-line-height`. Список ставит им назначения `--rt-list-empty-*`. Под
  материальным набором его заглушка рисуется как у первого кита: значок 48px без круга, заголовок
  32px весом 400.
- Ширину заглушки ограничивает `--rt-empty-state-max-width`, по умолчанию без ограничения. Так
  приложение растягивает или сужает заглушку без своего шаблона.
- Вид ошибки загрузки собирает `rtLoadErrorView(error, description, retry)` рядом с компонентом:
  заголовок — текст ошибки или подпись `uiLoadError`, подсказка — описание или `uiLoadErrorHint`,
  контекст своего шаблона `IRtLoadError.Context` — текст ошибки и повтор. На нём стоят ошибки
  `rt-chat` и `rt-workspace-details`.

## Рядом

- [`rt-note`](../note/CONTEXT.md) — когда объяснить нужно, а места под заглушку нет.
