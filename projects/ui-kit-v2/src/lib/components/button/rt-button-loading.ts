import { DestroyRef, Signal } from '@angular/core';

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
