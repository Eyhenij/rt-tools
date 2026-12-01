import { NumberInput } from '@angular/cdk/coercion';
import {
    ChangeDetectionStrategy,
    Component,
    computed,
    forwardRef,
    input,
    InputSignal,
    InputSignalWithTransform,
    numberAttribute,
    Signal,
    signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { RtFieldControl } from '@rt-tools/ui-kit-v2/form-control';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RT_COUNTER_DECREASE_KEY, RT_COUNTER_INCREASE_KEY } from './rt-counter.const';

const BEM_BLOCK: string = 'rt-counter';

/** Значение всегда внутри границ: и при записи из формы, и при шаге кнопкой. */
function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

/**
 * Счётчик «− N +» для целых величин: количество гостей, мест, единиц.
 * В отличие от `rt-input-number` значение нельзя ввести с клавиатуры — только
 * шагами, поэтому здесь нет ни маски, ни дробной части, ни кнопки очистки.
 *
 * Реализует `ControlValueAccessor` для `number` через
 * `useExisting: forwardRef(...)` — `useClass` на self-reference вызывает
 * NG0200 cycle при boot'е.
 *
 * Отключение складывается из двух независимых источников: входа `disabled` и
 * слова формы (CVA `setDisabledState`). Отключено, если так сказал любой из
 * них. Сводить их в один signal нельзя: форма зовёт `setDisabledState` при
 * связывании контрола, то есть раньше, чем счётчик впервые обновит своё вью,
 * и мирроринг входа затирал бы её слово — контрол, созданный отключённым,
 * оказывался бы рабочим.
 *
 * Хост объявлен группой с `aria-label`, значение помечено `aria-live`, так что
 * скринридер называет назначение счётчика и проговаривает новое число.
 *
 * ViewEncapsulation.None — стили таргетируют имя элемента и BEM-класс блока.
 */
@Component({
    selector: 'rt-counter',
    templateUrl: './rt-counter.component.html',
    styleUrl: './rt-counter.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // rt-tools
        BlockDirective,
        ElemDirective,
        ModDirective,

        // components
        RtIconButtonComponent,
    ],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef((): typeof RtCounterComponent => RtCounterComponent),
            multi: true,
        },
    ],
    host: {
        class: BEM_BLOCK,
        role: 'group',
        '[attr.aria-label]': 'ariaLabel()',
    },
})
export class RtCounterComponent extends RtFieldControl<number> {
    readonly #decreaseFallback: Signal<string> = rtKitLabel(RT_COUNTER_DECREASE_KEY);
    readonly #increaseFallback: Signal<string> = rtKitLabel(RT_COUNTER_INCREASE_KEY);

    /** Число, которое держит форма: показанное бывает поднято до границы без её ведома. */
    readonly #written: WritableSignal<number | null> = signal<number | null>(null);

    protected readonly value: WritableSignal<number> = signal<number>(0);
    /** Своя подпись важнее умолчания: форма знает, что именно считает */
    protected readonly decreaseAriaLabel: Signal<string> = computed((): string => this.decreaseLabel() || this.#decreaseFallback());
    protected readonly increaseAriaLabel: Signal<string> = computed((): string => this.increaseLabel() || this.#increaseFallback());

    protected readonly canDecrease: Signal<boolean> = computed((): boolean => !this.isDisabled() && this.value() > this.min());

    protected readonly canIncrease: Signal<boolean> = computed((): boolean => !this.isDisabled() && this.value() < this.max());

    public readonly ariaLabel: InputSignal<string | null> = input<string | null>(null);

    /**
     * Нижняя граница; значение из формы поднимается до неё. `undefined` пишет сигнальная форма,
     * когда снимает границу, — тогда, как и для не числа, граница по умолчанию.
     */
    public readonly min: InputSignalWithTransform<number, NumberInput> = input<number, NumberInput>(0, {
        transform: (value: NumberInput): number => numberAttribute(value, 0),
    });

    /** Верхняя граница; по умолчанию потолка нет. `undefined` и не число — тоже потолка нет. */
    public readonly max: InputSignalWithTransform<number, NumberInput> = input<number, NumberInput>(Number.MAX_SAFE_INTEGER, {
        transform: (value: NumberInput): number => numberAttribute(value, Number.MAX_SAFE_INTEGER),
    });

    public readonly step: InputSignalWithTransform<number, NumberInput> = input<number, NumberInput>(1, { transform: numberAttribute });

    /** Пусто — берётся переведённая подпись по умолчанию */
    public readonly decreaseLabel: InputSignal<string> = input<string>('');

    public readonly increaseLabel: InputSignal<string> = input<string>('');

    public override writeValue(value: number | null | undefined): void {
        this.#written.set(value ?? null);
        this.value.set(clamp(Number(value ?? this.min()), this.min(), this.max()));
    }

    protected override speaks(): boolean {
        const written: number | null = this.#written();
        // Пустая строка — то же пустое значение: `Validators.required` отвергает и её.
        return written === null || String(written) === '' || Number(written) === this.value();
    }

    protected decrease(): void {
        this.#shift(-this.step());
    }

    protected increase(): void {
        this.#shift(this.step());
    }

    #shift(delta: number): void {
        if (this.isDisabled()) {
            return;
        }
        const next: number = clamp(this.value() + delta, this.min(), this.max());
        if (next === this.value()) {
            return;
        }
        this.value.set(next);
        this.#written.set(next);
        this.emitChange(next);
        this.markTouched();
    }
}
