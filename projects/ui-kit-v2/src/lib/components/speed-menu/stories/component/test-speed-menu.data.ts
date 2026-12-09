import { IRtSpeedMenu } from '../../rt-speed-menu.model';

/** Меню масштаба, как у приложения: значки — имена Material, кит переводит их парами. */
export const SPEED_MENU_ZOOM: readonly IRtSpeedMenu.Action[] = [
    { value: 'zoom-in', glyph: 'ico-plus', label: 'Приблизить' },
    { value: 'zoom-out', glyph: 'minus', label: 'Отдалить' },
    { value: 'reset', glyph: 'undo', label: 'Сбросить масштаб' },
];

/** То же меню с недоступным действием посередине. */
export const SPEED_MENU_ZOOM_UNAVAILABLE: readonly IRtSpeedMenu.Action[] = [
    { value: 'zoom-in', glyph: 'ico-plus', label: 'Приблизить' },
    { value: 'zoom-out', glyph: 'minus', label: 'Отдалить', disabled: true },
    { value: 'reset', glyph: 'undo', label: 'Сбросить масштаб' },
];
