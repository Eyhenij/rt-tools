import { numberAttribute } from '@angular/core';

/** Порог одной колонки стилей без входа, пиксели места страницы: то же число стоит в `.scss` */
export const RT_WORKSPACE_SINGLE_WIDTH: number = 768;

/** Что принимает вход порога: число, строка атрибута или `null` */
export type TRtWorkspaceThresholdInput = number | string | null;

/** Порог одной колонки из входа: пустое значение оставляет порог стилей. */
export function rtWorkspaceThreshold(value: TRtWorkspaceThresholdInput): number | null {
    return value === null || value === '' ? null : numberAttribute(value);
}
