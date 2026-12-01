import { TRtTooltipPlacement } from '@rt-tools/ui-kit-v2/core';

/**
 * Модель `[rtTooltip]`: один корневой неймспейс с префиксом `I`.
 */
export namespace IRtTooltip {
    /**
     * Сторона, с которой tooltip пристыкован к host'у. Не поместилась — подсказка уходит на
     * противоположную; боковой не хватило ни одной стороны — встаёт сверху или снизу.
     */
    export type Placement = TRtTooltipPlacement;
}
