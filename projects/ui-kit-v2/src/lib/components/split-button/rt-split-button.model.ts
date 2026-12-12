import { IButton } from '@rt-tools/ui-kit-v2/core';

/**
 * Модель `rt-split-button`: один корневой неймспейс с префиксом `I`.
 */
export namespace IRtSplitButton {
    /** Пункт выпадающего меню второстепенных действий. */
    export interface MenuItem {
        /** Машинный ключ — эмитится в `(itemSelect)` при выборе пункта. */
        value: string;
        /** Видимая подпись пункта. */
        label: string;
        /**
         * Опциональная иконка слева от подписи.
         * @deprecated Задайте `glyph`; поле снимается не раньше следующей минорной версии после выпуска с RT-3872.
         */
        icon?: string;
        /** Значок пункта строкой; сильнее `icon`, пустая строка снимает значок. */
        glyph?: string;
        /** Пункт заблокирован (не кликабелен). */
        disabled?: boolean;
    }

    /** Палитра — подмножество темы `[rtButton]` (общий вид лица и каретки). */
    export type Theme = IButton.Theme;

    /** Размер — как у `[rtButton]`. */
    export type Size = IButton.Size;
}
