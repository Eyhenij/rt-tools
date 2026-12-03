import { InjectionToken } from '@angular/core';

import { IRtIconButton } from './rt-icon-button.model';

/** Компонент, чья кнопка-значок принимает вид места, куда он попал, — как сам `rt-icon-button`. */
export interface IRtIconButtonPlace {
    setPlaceLook(look: IRtIconButton.PlaceLook | null): void;
}

/**
 * Компонент со своей кнопкой-значком внутри объявляет себя этим токеном: хозяин места ставит вид, не
 * зная самого компонента. Так шапка шторки даёт вид «×» меню, не завися от него.
 */
export const RT_ICON_BUTTON_PLACE: InjectionToken<IRtIconButtonPlace> = new InjectionToken<IRtIconButtonPlace>('RT_ICON_BUTTON_PLACE');
