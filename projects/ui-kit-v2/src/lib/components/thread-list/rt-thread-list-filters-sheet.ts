import { computed, Signal, signal, WritableSignal } from '@angular/core';

import { rtFieldValues, rtSameFieldValues } from '@rt-tools/ui-kit-v2/core';

/**
 * Отметки шторки отборов списка переписок: касание в шторке только отмечает, «Применить» пишет.
 *
 * Отметка — значения полей шторки, отличные от точки отсчёта. Точка отсчёта берётся при открытии,
 * после сброса и после смены применённых отборов снаружи: значения полей кита и браузера читаются
 * по узлу (`rtFieldValues`), и правка, возвращённая к точке отсчёта, отметкой не считается. Правку,
 * которой в полях не видно, потребитель называет словом `consumerChanged` — тот же приём, что у
 * отборов страницы. Класс не знает ни списка, ни шторки: узел полей приходит аргументом.
 */
export class RtThreadListFiltersSheet {
    readonly #consumerChanged: () => boolean;
    readonly #touched: WritableSignal<boolean> = signal<boolean>(false);
    readonly #open: WritableSignal<boolean> = signal<boolean>(false);

    #opening: readonly unknown[] | null = null;
    /** Значения полей, какими их видела шторка в последний раз: по ним запись снаружи отличается от правки. */
    #seen: readonly unknown[] | null = null;
    #written: boolean = false;

    /** В открытой шторке стоит отметка: закрытие спрашивает, применить ли её. */
    public readonly marked: Signal<boolean>;

    /**
     * @param consumerChanged слово потребителя: отметка стоит, хотя в полях шторки её не видно
     */
    constructor(consumerChanged: () => boolean) {
        this.#consumerChanged = consumerChanged;
        this.marked = computed((): boolean => this.#open() && (this.#touched() || this.#consumerChanged()));
    }

    /** Шторка открыта и ведёт отметки. */
    public isOpen(): boolean {
        return this.#open();
    }

    /** Шторка открылась: нынешние значения полей — точка отсчёта, отметки нет, записи ещё не было. */
    public open(fields: Element | null): void {
        this.#open.set(true);
        this.#written = false;
        this.rebase(fields);
    }

    /**
     * Новая точка отсчёта — нынешние значения полей: после сброса и после смены применённых отборов
     * снаружи. Отметки после неё нет.
     */
    public rebase(fields: Element | null): void {
        this.#opening = fields === null ? null : rtFieldValues(fields);
        this.#seen = this.#opening;
        this.#touched.set(false);
    }

    /** Правка в шторке: отметка — отличаются ли значения полей от точки отсчёта. */
    public edit(fields: Element | null): void {
        const opening: readonly unknown[] | null = this.#opening;
        const now: readonly unknown[] | null = fields === null ? null : rtFieldValues(fields);
        this.#seen = now;
        this.#touched.set(this.#open() && now !== null && opening !== null && !rtSameFieldValues(opening, now));
    }

    /**
     * Значения полей сменились без правки человека — их записал потребитель снаружи: они становятся
     * новой точкой отсчёта, и отметки нет. Правка человека приходит раньше событием и сюда не
     * доходит: шторка уже видела эти значения.
     */
    public sync(fields: Element, values: readonly unknown[]): void {
        if (this.#open() && this.#seen !== null && !rtSameFieldValues(this.#seen, values)) {
            this.rebase(fields);
        }
    }

    /**
     * Запись «Применить»: `true` один раз за открытие. Второе нажатие, пока шторка уезжает, и ответ
     * вопроса после записи ничего больше не пишут.
     */
    public take(): boolean {
        if (!this.#open() || this.#written) {
            return false;
        }
        this.#written = true;

        return true;
    }

    /**
     * Шторка закрылась: `true`, если закрыта без записи — потребитель возвращает полям применённые
     * отборы. Повторное закрытие без открытия ничего не сообщает.
     */
    public close(): boolean {
        if (!this.#open()) {
            return false;
        }
        const dropped: boolean = !this.#written;
        this.#open.set(false);
        this.#touched.set(false);
        this.#opening = null;
        this.#seen = null;

        return dropped;
    }
}
