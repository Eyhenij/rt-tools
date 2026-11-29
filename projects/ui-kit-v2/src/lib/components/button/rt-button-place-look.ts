import { DestroyRef, Renderer2, Signal } from '@angular/core';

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

/**
 * Ожидание блокирует нажатие и с клавиатуры: на кнопке, у которой подписи не видно, только спиннер
 * говорит, что действие уже идёт. Перехват на погружении стоит раньше обработчика приложения на том
 * же узле.
 */
export function rtBlockClickWhileLoading(button: HTMLElement, loading: Signal<boolean>, destroyRef: DestroyRef): void {
    const block: (event: Event) => void = (event: Event): void => {
        if (loading()) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    };

    button.addEventListener('click', block, true);
    destroyRef.onDestroy((): void => button.removeEventListener('click', block, true));
}
