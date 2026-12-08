import { IRtIcon } from '@rt-tools/ui-kit-v2/core';

export namespace IRtPageHeader {
    /** Вид шапки: разделы в ряд или рейкой по левому краю окна. */
    export type Layout = 'horizontal' | 'vertical';

    /**
     * Описание пункта верхней навигации — раздела первого уровня или пункта
     * панели второго.
     *
     * Форма пункта решается его полями:
     * - `columns` с хотя бы одним пунктом внутри → кнопка-триггер с указателем
     *   раскрытия; панель открывается наведением, `route` родителя игнорируется,
     *   родитель подсвечивается при активном вложенном адресе;
     * - `route` задан и `!disabled` → анкор с `[routerLink]`/`routerLinkActive`;
     * - иначе → `<button>`: `itemClick` у доступного, ничего у недоступного.
     */
    export interface Item {
        readonly id: string;
        readonly label: string;
        /**
         * У пункта панели иконку носит заголовок его группы, а не он сам.
         * @deprecated Задайте `glyph`; поле снимается не раньше следующей минорной версии после выпуска с RT-3872.
         */
        readonly icon?: IRtIcon.Name;
        /** Иконка строкой; сильнее `icon`, пустая строка снимает иконку. */
        readonly glyph?: string;
        readonly route?: string;
        /** По умолчанию `false`. */
        readonly routerLinkActiveExact?: boolean;
        readonly disabled?: boolean;
        /**
         * Непросмотренное: пункт с признаком показывает точку у правого края.
         * У раздела с панелью точка горит и от признака любого пункта внутри.
         */
        readonly unread?: boolean;
        /** Кнопка подвала рейки включена: например, открыт ассистент. У разделов поле не читается. */
        readonly active?: boolean;
        /** Панель второго уровня: колонка → группа → пункт. */
        readonly columns?: ReadonlyArray<Column>;
        /**
         * Важность раздела верхнего ряда: в какой очереди он уходит в пункт «Ещё», когда ряду
         * не хватает ширины. Чем меньше число, тем раньше раздел уходит. По умолчанию `0`; среди
         * разделов с равной важностью первым уходит стоящий дальше от начала списка. У пункта
         * панели поле не читается.
         */
        readonly priority?: number;
    }

    /** Колонка панели. Ширина панели считается числом колонок, а не содержимым. */
    export interface Column {
        readonly id: string;
        readonly groups: ReadonlyArray<Group>;
    }

    /** Группа пунктов внутри колонки. Без `label` группа идёт без заголовка. */
    export interface Group {
        readonly id: string;
        readonly label?: string;
        /** @deprecated Задайте `glyph`; поле снимается не раньше следующей минорной версии после выпуска с RT-3872. */
        readonly icon?: IRtIcon.Name;
        /** Иконка заголовка строкой; сильнее `icon`, пустая строка снимает иконку. */
        readonly glyph?: string;
        readonly items: ReadonlyArray<Item>;
    }

    /**
     * Юзер-блок справа от навигации.
     *
     * `avatar` — заранее посчитанные инициалы (одна буква в верхнем регистре);
     * fallback'ом берётся первая буква `name`.
     */
    export interface User {
        readonly name: string;
        readonly avatar?: string;
    }
}
