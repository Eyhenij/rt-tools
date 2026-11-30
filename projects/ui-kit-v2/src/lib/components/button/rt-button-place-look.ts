import { Renderer2 } from '@angular/core';

const ARIA_LABEL: string = 'aria-label';

/**
 * Ставит кнопке имя места «только значок» — её подпись, пока у кнопки нет своего `aria-label`.
 * `placed` — имя, поставленное прошлым вызовом; ответ — имя, поставленное этим, или null. Своё имя
 * кнопки, названное приложением, не трогается ни при постановке, ни при снятии.
 */
export function rtNamePlaceIcon(renderer: Renderer2, button: HTMLElement, name: string | null, placed: string | null): string | null {
    const current: string | null = button.getAttribute(ARIA_LABEL);
    const ownName: boolean = current !== null && current !== placed;

    if (placed !== null && !ownName) {
        renderer.removeAttribute(button, ARIA_LABEL);
    }

    if (name === null || ownName) {
        return null;
    }

    renderer.setAttribute(button, ARIA_LABEL, name);

    return name;
}
