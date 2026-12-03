import { TRtKitLabelMap } from '@rt-tools/ui-kit-v2/core';

import { IRtSheetConfirmLabels } from './rt-bottom-sheet.model';

export const DRAG_DISMISS_THRESHOLD_PX: number = 80;

/** Слова вопроса перед закрытием: свои из входа, без них — вопрос кита о неприменённом выборе. */
export function sheetConfirmText(own: IRtSheetConfirmLabels | null, t: TRtKitLabelMap): IRtSheetConfirmLabels {
    return (
        own ?? {
            title: t.bottomSheetUnsavedTitle,
            message: t.bottomSheetUnsavedMessage,
            apply: t.uiApply,
            discard: t.bottomSheetUnsavedDiscard,
            stay: t.uiCancel,
        }
    );
}

export function clampDragDelta(deltaY: number): number {
    return Math.max(0, deltaY);
}

export function shouldDismissDrag(deltaY: number): boolean {
    return deltaY > DRAG_DISMISS_THRESHOLD_PX;
}

/** Виды `<input>`, в которые не печатают: фокус в них клавиатуру телефона не открывает. */
const NOT_TYPED_INPUT_TYPES: ReadonlySet<string> = new Set<string>([
    'button',
    'checkbox',
    'color',
    'file',
    'hidden',
    'image',
    'radio',
    'range',
    'reset',
    'submit',
]);

/**
 * В узел печатают: поле ввода текста, многострочное поле или редактируемый узел. Фокус в таком узле
 * на телефоне открывает клавиатуру, и шторка на это время встаёт во всю высоту.
 */
export function isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
        return false;
    }
    if (target instanceof HTMLInputElement) {
        return !NOT_TYPED_INPUT_TYPES.has(target.type) && !target.readOnly;
    }

    // Сравнение со значением, а не само свойство: там, где редактируемость узла не считается, оно пустое.
    return target instanceof HTMLTextAreaElement || target.isContentEditable === true;
}

/** Узел умеет брать фокус. По свойству, а не по классу: на сервере класса узла страницы нет. */
function canFocus(node: Element): node is HTMLElement {
    return typeof Reflect.get(node, 'focus') === 'function';
}

/** Узел в фокусе, если его можно вернуть в фокус; страница без фокуса и сам `body` — не узел. */
function focusedNode(doc: Document): HTMLElement | null {
    const active: Element | null = doc.activeElement;

    return active !== null && active !== doc.body && canFocus(active) ? active : null;
}

/** Узел в фокусе вне шторки: с него шторку открыли, ему фокус и вернётся. */
export function outerFocus(doc: Document, host: HTMLElement): HTMLElement | null {
    const active: HTMLElement | null = focusedNode(doc);

    return active !== null && !host.contains(active) ? active : null;
}

/** Узел в фокусе внутри шторки: с него шторку просили закрыть. */
export function innerFocus(doc: Document, host: HTMLElement): HTMLElement | null {
    const active: HTMLElement | null = focusedNode(doc);

    return active !== null && host.contains(active) ? active : null;
}

/**
 * Фокус закрытой шторке вернёт другой: мост панели выбора знает, какой узел триггера его берёт. Второй
 * экран «⋮» стоит внутри самой шторки и возвращает фокус сам.
 */
export function focusReturnedByBridge(host: HTMLElement): boolean {
    return host.closest('rt-popover-sheet') !== null && !host.parentElement?.closest('rt-bottom-sheet');
}

/**
 * Значок шапки, выключившийся под фокусом, — «Сбросить» после сброса — отдаёт фокус панели шторки:
 * браузер снял бы его на страницу, и Tab пошёл бы с её начала.
 */
export function holdActionFocus(host: HTMLElement): void {
    if (typeof MutationObserver === 'undefined') {
        return;
    }
    const observer: MutationObserver = new MutationObserver((records: MutationRecord[]): void => {
        for (const { target } of records) {
            const button: HTMLElement = target as HTMLElement;
            const panel: HTMLElement | null = button.closest<HTMLElement>('.rt-bottom-sheet__panel');
            const left: boolean = button === button.ownerDocument.activeElement && button.hasAttribute('disabled');
            if (left && button.closest('.rt-bottom-sheet__action') !== null) {
                panel?.focus({ preventScroll: true });
            }
        }
    });
    observer.observe(host, { attributes: true, attributeFilter: ['disabled'], subtree: true });
}

/** Фокус остался в шторке или упал с неё на страницу. Фокус, который уже увели в другое место, не трогают. */
export function focusLeftBehind(doc: Document, host: HTMLElement): boolean {
    const active: Element | null = doc.activeElement;

    return active === null || active === doc.body || host.contains(active);
}
