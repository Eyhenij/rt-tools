import { computed, linkedSignal, Signal, WritableSignal } from '@angular/core';

/**
 * Отметка шторки поля до главной кнопки: касание в шторке только отмечает, а записывает «Применить»
 * или «Готово». Пока шторка не открыта, отметки нет — поле показывает своё значение. Отметка заново
 * берёт значение поля с каждым открытием, с каждым значением, записанным снаружи, и с каждым
 * закрытием: неприменённая отметка снимается при любом закрытии.
 */
export class RtSheetPick<T> {
    readonly #value: () => T;
    readonly #active: () => boolean;
    readonly #equal: (a: T, b: T) => boolean;
    readonly #marked: WritableSignal<T>;

    /** Отмеченное в шторке; вне шторки — значение поля. */
    public readonly marked: Signal<T>;

    /** Шторка открыта, и касание в ней отмечает. */
    public readonly active: Signal<boolean>;

    /** Отмечено не то, что записано в поле: закрытие спрашивает. */
    public readonly dirty: Signal<boolean>;

    /**
     * @param value значение поля
     * @param active шторка поля открыта и отмечает касанием
     * @param equal сравнение отметки со значением
     */
    constructor(value: () => T, active: () => boolean, equal: (a: T, b: T) => boolean = Object.is) {
        this.#value = value;
        this.#active = active;
        this.#equal = equal;
        this.#marked = linkedSignal<T>((): T => {
            this.#active();

            return this.#value();
        });
        this.active = computed((): boolean => this.#active());
        this.marked = computed((): T => (this.#active() ? this.#marked() : this.#value()));
        this.dirty = computed((): boolean => this.#active() && !this.#equal(this.#marked(), this.#value()));
    }

    /** Отметить: касание, Enter или пробел на строке шторки. Вне шторки ничего не делает. */
    public mark(value: T): void {
        if (this.#active()) {
            this.#marked.set(value);
        }
    }

    /**
     * Отметка для записи главной кнопкой: отмеченное, если оно отличается от значения поля, иначе
     * пусто — тогда кнопка только закрывает, без события изменения. Вне шторки — тоже пусто: второе
     * касание, пока шторка уезжает, ничего больше не пишет.
     */
    public take(): { value: T } | null {
        if (!this.dirty()) {
            return null;
        }

        return { value: this.#marked() };
    }
}
