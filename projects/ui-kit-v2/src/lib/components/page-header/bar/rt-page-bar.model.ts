import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { TRtIconBy } from '@rt-tools/ui-kit-v2/icon';

export namespace IRtPageBar {
    /**
     * Действие страницы: кнопка с иконкой в ряду, строка меню в узком виде. Иконка задаётся
     * именем кита `icon` или строкой `glyph`; строка сильнее.
     * Поле `icon` устарело: метка `@deprecated` стоит у него в `TRtIconBy`, замена — `glyph`.
     */
    export type Action = Readonly<TRtIconBy<IRtIcon.Name>> & {
        readonly id: string;
        readonly label: string;
        readonly disabled?: boolean;
    };
}
