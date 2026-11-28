import { computed, Signal } from '@angular/core';

import { TRtKitLabelParams, rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { RtSheetPick } from '@rt-tools/ui-kit-v2/popover';
import { IRtSelect } from '@rt-tools/ui-kit-v2/select';

import { IRtMultiselectSummary, rtMultiselectKnownCount } from './rt-multiselect-toggles.logic';
import { RtMultiselectTogglesView } from './rt-multiselect-toggles.view';

/** Что шторка выбора нескольких читает у поля. Функции, а не сигналы: входы поля объявлены позже. */
interface IRtMultiselectSheetSource<TValue> {
    readonly options: () => ReadonlyArray<IRtSelect.Option<TValue>>;
    /** Значение поля. */
    readonly value: () => ReadonlyArray<TValue>;
    /** Шторка поля открыта: нажатия в ней отмечают, а не пишут. */
    readonly active: () => boolean;
}

/** Один и тот же набор значений, в любом порядке: отметка, равная значению, не спрашивает. */
function sameSet<TValue>(a: ReadonlyArray<TValue>, b: ReadonlyArray<TValue>): boolean {
    return a.length === b.length && a.every((value: TValue): boolean => b.includes(value));
}

/**
 * Отметки выбора нескольких в шторке до «Готово»: нажатия по строкам, «Показать все» и «Сбросить»
 * меняют отметки, а значение поля пишет «Готово» или ответ «Применить». Вне шторки отметки — само
 * значение поля, и нажатие пишет сразу. «Показать все», «Сбросить» и «Выбрано: N» считают по
 * отметкам. Создаётся в инициализаторе поля: подписи берёт переводчик кита через `inject`.
 */
export class RtMultiselectSheet<TValue> {
    readonly #pick: RtSheetPick<ReadonlyArray<TValue>>;
    readonly #marks: RtMultiselectTogglesView<TValue>;

    /** Отмеченные значения; вне шторки — значение поля. */
    public readonly marked: Signal<ReadonlyArray<TValue>>;
    /** Шторка открыта, и нажатия в ней отмечают. */
    public readonly active: Signal<boolean>;
    /** Отмечено не то, что записано в поле: закрытие спрашивает. */
    public readonly dirty: Signal<boolean>;
    /** «Выбрано: N» над «Готово»: счёт отметок этой шторки, «Выбрано: 0» тоже; значение вне списка не в счёт. */
    public readonly info: Signal<string>;
    /** Есть ли что сбрасывать в отметках: отключённые и неизвестные значения «Сбросить» не снимает. */
    public readonly canReset: Signal<boolean>;
    /** Сводка отметок: по ней строка «Показать все». */
    public readonly summary: Signal<IRtMultiselectSummary>;

    constructor(source: IRtMultiselectSheetSource<TValue>) {
        this.#pick = new RtSheetPick<ReadonlyArray<TValue>>(source.value, source.active, sameSet);
        this.marked = this.#pick.marked;
        this.active = this.#pick.active;
        this.dirty = this.#pick.dirty;
        this.#marks = new RtMultiselectTogglesView<TValue>({
            options: source.options,
            value: (): ReadonlyArray<TValue> => this.marked(),
            allText: (): string => '',
            placeholder: (): string => '',
        });
        this.canReset = this.#marks.canReset;
        this.summary = this.#marks.summary;
        this.info = rtKitLabel(
            'uiSelectedCount',
            computed((): TRtKitLabelParams => ({ count: rtMultiselectKnownCount(source.options(), this.marked()) }))
        );
    }

    /** Новые отметки шторки. Вне шторки ничего не делает: там нажатие пишет значение. */
    public mark(next: ReadonlyArray<TValue>): void {
        this.#pick.mark([...next]);
    }

    /** Отметки для записи «Готово»: отличные от значения поля, иначе пусто — кнопка только закрывает. */
    public take(): ReadonlyArray<TValue> | null {
        return this.#pick.take()?.value ?? null;
    }

    /** Отметки после «Сбросить»: остаются только отключённые и не входящие в список. */
    public resetNext(): ReadonlyArray<TValue> {
        return this.#marks.resetNext();
    }

    /** Отметки после «Показать все»: включено всё — снимает всё, иначе включает всё, что можно. */
    public toggleAllNext(): ReadonlyArray<TValue> {
        return this.#marks.toggleAllNext();
    }
}
