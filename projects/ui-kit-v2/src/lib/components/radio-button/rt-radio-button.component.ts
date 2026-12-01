import { BooleanInput } from '@angular/cdk/coercion';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    DestroyRef,
    forwardRef,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    output,
    OutputEmitterRef,
    Signal,
    signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NG_VALUE_ACCESSOR } from '@angular/forms';
import { EMPTY, Observable, switchMap } from 'rxjs';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { rtAnnounceChange, rtRegisterControlValue } from '@rt-tools/ui-kit-v2/core';
import { RtFieldControl } from '@rt-tools/ui-kit-v2/form-control';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';

import { IRtRadioGroupHost, RT_RADIO_GROUP } from './rt-radio-group.token';

const BEM_BLOCK: string = 'rt-radio-button';

/** Вход выбранности: не заданный вход — `null`, и тогда выбранность решает форма. */
function checkedAttribute(value: BooleanInput | null | undefined): boolean | null {
    return value === null || value === undefined ? null : booleanAttribute(value);
}

/**
 * Радиокнопка: `role="radio"` с `aria-checked` и `aria-disabled`, выбор нажатием, пробелом и Enter.
 *
 * Выбор приходит двумя путями. Форма пишет модель через `ControlValueAccessor`, и радиокнопка
 * выбрана, когда её значение — сама модель, а не равное ей. Без формы выбранность ставится входом
 * `checked`, а выбор сообщается выходом `checkedChange`: так строку отмечает таблица. Заданный вход
 * решает раньше модели формы.
 *
 * Нажатие на выбранную выбор не снимает — радиокнопку покидают только выбором другой. Каждое
 * нажатие сообщается наружу `clickAction` и дальше обёртки не идёт: строка таблицы под кружком не
 * открывается. Выбор клавишей наружу нажатием не сообщается.
 *
 * Отключение складывается из входа `disabled` и слова формы: форма зовёт `setDisabledState`
 * раньше первого обновления вида, и один общий signal затёр бы её слово.
 *
 * Внутри `rt-radio-group` в порядке обхода по Tab стоит одна радиокнопка группы, а соседей выбирают
 * стрелки; вне группы каждая радиокнопка стоит в порядке обхода сама, как прежде.
 *
 * Каждая радиокнопка — свой `ControlValueAccessor`, и значение, отданное одной, форма соседям на
 * том же контроле не пишет: поэтому модель берётся и у самого контрола.
 */
@Component({
    selector: 'rt-radio-button',
    templateUrl: './rt-radio-button.component.html',
    styleUrl: './rt-radio-button.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone directives
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef((): typeof RtRadioButtonComponent => RtRadioButtonComponent),
            multi: true,
        },
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtRadioButtonComponent extends RtFieldControl<unknown> {
    readonly #destroyRef: DestroyRef = inject(DestroyRef);
    readonly #group: IRtRadioGroupHost | null = inject(RT_RADIO_GROUP, { optional: true });

    /** Модель, записанная формой. */
    readonly #model: WritableSignal<unknown> = signal<unknown>(null);

    protected readonly isChecked: Signal<boolean> = computed((): boolean => this.checked() ?? this.value() === this.#model());

    /** Шаг Tab, отданный группой; до первого слова группы радиокнопка в группе вне обхода. */
    readonly #tabStop: WritableSignal<boolean> = signal<boolean>(false);

    /** Место в порядке обхода: в группе — только у той, на которую указала группа. */
    protected readonly tabIndex: Signal<number> = computed((): number => (this.#group === null || this.#tabStop() ? 0 : -1));

    /** Значение радиокнопки: выбрана та, чьё значение — модель формы. */
    public readonly value: InputSignal<unknown> = input.required<unknown>();

    /** Выбранность без формы; не заданный вход оставляет решение форме. */
    public readonly checked: InputSignalWithTransform<boolean | null, BooleanInput | null | undefined> = input<
        boolean | null,
        BooleanInput | null | undefined
    >(null, { transform: checkedAttribute });

    /** Вид «карточка»: рамка, содержимое слева, кружок справа. */
    public readonly card: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly label: InputSignal<string> = input<string>('');
    public readonly description: InputSignal<string> = input<string>('');

    /** Имя для вспомогательных средств, когда видимой подписи нет — кружок в строке таблицы. */
    public readonly ariaLabel: InputSignal<string | null> = input<string | null>(null);

    /** Выбрана ли радиокнопка — для группы, которая ведёт по ним стрелками. */
    public readonly selected: Signal<boolean> = computed((): boolean => this.isChecked());

    /** Отключена ли радиокнопка — группа её пропускает. */
    public readonly off: Signal<boolean> = computed((): boolean => this.isDisabled());

    /** Негодна ли радиокнопка — группа говорит это за всех. */
    public readonly unfit: Signal<boolean> = this.invalid;

    /** Каждое нажатие указателем, сменило оно выбор или нет. */
    public readonly clickAction: OutputEmitterRef<MouseEvent> = output<MouseEvent>();

    /** Радиокнопка стала выбранной. */
    public readonly checkedChange: OutputEmitterRef<boolean> = output<boolean>();

    constructor() {
        super();
        // Радиокнопка встаёт в группу сама: так группа знает и радиокнопку из шаблона обёртки.
        this.#group?.register(this);
        this.#destroyRef.onDestroy((): void => this.#group?.unregister(this));
        rtRegisterControlValue(this.element, (): boolean => this.isChecked());

        // Значение, отданное соседкой, форма этой радиокнопке не пишет — модель берётся у самого
        // контрола, иначе точка осталась бы у двух сразу. Подписка идёт за сменой контрола и
        // бросает прежний.
        this.control$
            .pipe(
                switchMap((control: AbstractControl | null): Observable<unknown> => control?.valueChanges ?? EMPTY),
                takeUntilDestroyed(this.#destroyRef)
            )
            .subscribe((value: unknown): void => this.#model.set(value));
    }

    public override writeValue(value: unknown): void {
        this.#model.set(value);
    }

    /** Группа отдаёт или забирает шаг Tab. */
    public setTabStop(on: boolean): void {
        this.#tabStop.set(on);
    }

    /** Лежит ли узел внутри радиокнопки — группа так находит, с какой ушла стрелка. */
    public contains(target: EventTarget | null): boolean {
        return target instanceof Node && this.element.contains(target);
    }

    /** Выбор стрелкой из группы: фокус и выбор переходят сюда вместе. */
    public selectFromKeyboard(): void {
        this.element.querySelector<HTMLElement>('[role="radio"]')?.focus();
        this.#select();
    }

    protected onClick(event: MouseEvent): void {
        this.#select();
        this.clickAction.emit(event);
        event.stopPropagation();
        event.preventDefault();
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (event.key !== ' ' && event.key !== 'Enter') {
            return;
        }
        event.preventDefault();
        this.#select();
    }

    #select(): void {
        if (this.isDisabled()) {
            return;
        }
        if (!this.isChecked()) {
            // Правка — значение группы до и после: возврат к прежней радиокнопке читается возвратом.
            const previous: unknown = this.#model();
            this.#model.set(this.value());
            this.emitChange(this.value());
            rtAnnounceChange(this.element, this.value(), previous);
            this.checkedChange.emit(true);
        }
        this.markTouched();
    }
}
