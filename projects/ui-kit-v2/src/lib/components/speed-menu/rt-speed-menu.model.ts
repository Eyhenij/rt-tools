import { TRtIconBy } from '@rt-tools/ui-kit-v2/icon';
import { IRtIconButton } from '@rt-tools/ui-kit-v2/icon-button';

/**
 * Модель `<rt-speed-menu>`: один корневой неймспейс с префиксом `I`.
 */
export namespace IRtSpeedMenu {
    /** Сторона кнопки, на которую раскрываются действия. `start` и `end` следуют направлению письма. */
    export type Direction = 'up' | 'down' | 'start' | 'end';

    /** Размер кнопки меню; действия на шаг меньше. */
    export type Size = 'sm' | 'md' | 'lg' | 'xl';

    /** Палитра кнопки меню. */
    export type Variant = IRtIconButton.Variant;

    /**
     * Одно действие меню. Значок задаётся `icon` или строкой `glyph`; строка сильнее, пустая
     * снимает значок. Имя кита рисуется рисунком, другое — лигатурой шрифта Material.
     * Поле `icon` устарело: метка `@deprecated` стоит у него в `TRtIconBy`, замена — `glyph`.
     */
    export type Action = TRtIconBy<string> & {
        /** Что уходит выходом `actionSelect` при выборе. */
        value: string;
        /** Имя действия: подсказка и доступное имя кнопки. */
        label: string;
        /** Недоступное действие видно, но не нажимается. */
        disabled?: boolean;
    };
}
