import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { TRtIconBy } from '@rt-tools/ui-kit-v2/icon';

export namespace IRtSectionNav {
    /**
     * Пункт навигации: значок задаётся именем кита `icon` или строкой `glyph`; строка сильнее.
     * Поле `icon` устарело: метка `@deprecated` стоит у него в `TRtIconBy`, замена — `glyph`.
     */
    export type Item = TRtIconBy<IRtIcon.Name> & {
        id: string;
        label: string;
        active: boolean;
    };
}
