import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DRAG_DISMISS_THRESHOLD_PX } from '../lib/components/bottom-sheet/rt-bottom-sheet.logic';

/**
 * Чтение мест кнопок подвала в шторке для `rt-aside-sheet-actions-place.spec.ts`: где стоит кнопка,
 * что в шапке, что в подвале, открыт ли второй экран.
 */

export async function settle(): Promise<void> {
    const app: ApplicationRef = TestBed.inject(ApplicationRef);
    app.tick();
    await new Promise<void>((resolve: () => void): void => {
        requestAnimationFrame((): void => resolve());
    });
    app.tick();
    await app.whenStable();
    app.tick();
}

export function all(id: string): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>(`[qa-dataid="${id}"]`));
}

export function byQa(id: string): HTMLElement | null {
    return all(id).at(-1) ?? null;
}

export function foot(id: string): HTMLButtonElement {
    return byQa(`foot-${id}`) as HTMLButtonElement;
}

/** Где стоит кнопка подвала: шапка, второй экран, подвал шторки или нигде на виду. */
export function placeOf(id: string): string {
    const button: HTMLElement | null = byQa(`foot-${id}`);
    if (button?.closest('[qa-dataid="aside-sheet-icons"]')) {
        return 'header';
    }
    if (button?.closest('[qa-dataid="aside-sheet-more"]')) {
        return 'more';
    }
    if (button?.closest('[qa-dataid="bottom-sheet-footer"]')) {
        return 'footer';
    }

    return 'away';
}

/** Кнопки справа в шапке слева направо: «⋮» кита, значки панели, значки из подвала. */
export function headerRow(): string[] {
    const actions: HTMLElement | null = byQa('aside-actions');
    const buttons: HTMLElement[] = Array.from(actions?.querySelectorAll<HTMLElement>('rt-icon-button, button.rt-button') ?? []);

    return buttons.map((b: HTMLElement): string => (b.getAttribute('qa-dataid') ?? '').replace('foot-', ''));
}

/** Видимые кнопки подвала шторки сверху вниз: спрятанная кнопка выхода в счёт не идёт. */
export function footerOrder(): string[] {
    const footer: HTMLElement | null = byQa('aside-footer');
    const buttons: HTMLElement[] = Array.from(footer?.querySelectorAll<HTMLElement>('button.rt-button') ?? []);

    return buttons
        .filter((b: HTMLElement): boolean => !b.classList.contains('rt-aside-footer__hidden'))
        .map((b: HTMLElement): string => (b.getAttribute('qa-dataid') ?? '').replace('foot-', ''));
}

export function kitMore(): HTMLButtonElement | null {
    return byQa('aside-sheet-more-open')?.querySelector('button') ?? null;
}

/** Второй экран открыт: шторка «Ещё» поднята. */
export function moreOpen(): boolean {
    return byQa('bottom-sheet-more-screen')?.classList.contains('rt-bottom-sheet--open') === true;
}

export async function openMore(): Promise<void> {
    kitMore()?.click();
    await settle();
}

/** В jsdom нет `PointerEvent`: `MouseEvent` с теми же именами доходит до тех же слушателей шторки. */
export function swipe(handle: HTMLElement | null): void {
    const distance: number = DRAG_DISMISS_THRESHOLD_PX + 1;
    handle?.dispatchEvent(new MouseEvent('pointerdown', { clientY: 0, bubbles: true }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientY: distance, bubbles: true }));
    document.dispatchEvent(new MouseEvent('pointerup', { clientY: distance, bubbles: true }));
}
