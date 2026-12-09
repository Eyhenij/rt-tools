/** Столько прокрутка ряда молчит, и ряд считается вставшим, если браузер не сообщил конец прокрутки. */
const RT_SCROLL_QUIET_MS: number = 200;

/**
 * Зовёт владельца, когда ряд прокрутки встал: палец с него снят и прокрутка кончилась — по событию конца
 * прокрутки или по тишине. Пока палец ведёт ряд или ряд катится по инерции, владелец не зовётся: запись
 * прокрутки в эти мгновения Safari на iOS продолжает инерцию с записанного места, и ряд крутится дальше.
 */
export class RtScrollRest {
    #row: HTMLElement | null = null;
    #held: boolean = false;
    #moved: boolean = false;
    #quiet: number | null = null;

    readonly #listeners: readonly (readonly [string, () => void])[] = [
        ['scroll', (): void => this.#onScroll()],
        ['scrollend', (): void => this.#settle()],
        ['touchstart', (): void => this.#hold(true)],
        ['touchend', (): void => this.#hold(false)],
        ['touchcancel', (): void => this.#hold(false)],
    ];

    /** Кого звать, когда ряд встал. */
    #onRest: () => void = (): void => undefined;

    /** Следит за рядом и зовёт `onRest`, когда ряд встал; другой ряд — бросает прежний. */
    public attach(row: HTMLElement, onRest: () => void): void {
        this.#onRest = onRest;
        if (row === this.#row) {
            return;
        }
        this.detach();
        this.#row = row;
        this.#listeners.forEach(([name, listener]: readonly [string, () => void]): void =>
            row.addEventListener(name, listener, { passive: true })
        );
    }

    public detach(): void {
        this.#disarm();
        this.#listeners.forEach(([name, listener]: readonly [string, () => void]): void => this.#row?.removeEventListener(name, listener));
        this.#row = null;
        this.#held = false;
        this.#moved = false;
    }

    #onScroll(): void {
        this.#moved = true;
        this.#disarm();
        const view: Window | null | undefined = this.#row?.ownerDocument.defaultView;
        this.#quiet = view ? view.setTimeout((): void => this.#settle(), RT_SCROLL_QUIET_MS) : null;
    }

    /** Палец снят, а ряд уже молчит — ряд встал; катится дальше — зов ждёт конца прокрутки. */
    #hold(down: boolean): void {
        this.#held = down;
        if (!down && this.#quiet === null) {
            this.#settle();
        }
    }

    #settle(): void {
        this.#disarm();
        if (this.#held || !this.#moved) {
            return;
        }
        this.#moved = false;
        this.#onRest();
    }

    #disarm(): void {
        if (this.#quiet !== null) {
            this.#row?.ownerDocument.defaultView?.clearTimeout(this.#quiet);
            this.#quiet = null;
        }
    }
}
