import { BooleanInput } from '@angular/cdk/coercion';
import {
    afterNextRender,
    booleanAttribute,
    computed,
    DestroyRef,
    Directive,
    ElementRef,
    inject,
    InjectionToken,
    Injector,
    input,
    InputSignalWithTransform,
    Signal,
    signal,
    WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, ControlValueAccessor, NgControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { distinctUntilChanged, EMPTY, Observable, Subject, switchMap } from 'rxjs';

import { RtControlState } from './rt-form-control.state';

/** Что поле знает о поле выбора, которое в нём стоит. */
export interface IRtFieldChoiceMember {
    /** Узел поля выбора: по нему поле ставит их в порядок страницы. */
    readonly element: HTMLElement;
    readonly invalid: () => boolean;
    readonly errors: () => ValidationErrors | null;
    readonly required: () => boolean;
}

/**
 * Что поле выбора знает об `rt-field`, в котором стоит. Оно встаёт в ближайшее поле само, через
 * внедрение: так отвечает и поле выбора из шаблона обёртки, а внешнее поле чужого не забирает.
 */
export interface IRtFieldChoice {
    /** Показывает ли поле состояние полей выбора — вход `choiceState`. */
    readonly choiceState: () => boolean;
    readonly registerChoice: (member: IRtFieldChoiceMember) => void;
    readonly unregisterChoice: (member: IRtFieldChoiceMember) => void;
}

export const RT_FIELD_CHOICE: InjectionToken<IRtFieldChoice> = new InjectionToken<IRtFieldChoice>('RT_FIELD_CHOICE');

/**
 * Основа поля выбора — флажка, переключателя, счётчика и радиокнопки: отключение, касание, передача
 * значения в форму и состояние формы для `rt-field`.
 *
 * Значение идёт через `NG_VALUE_ACCESSOR` самого поля. Директиву формы в конструкторе спросить нельзя:
 * она берёт поле своим accessor, и это круговая зависимость. Поэтому контрол узнаётся в
 * `registerOnChange` — его зовут обе привязки, и первой привязкой, и после смены контрола.
 */
@Directive()
export abstract class RtFieldControl<TValue> implements ControlValueAccessor {
    readonly #injector: Injector = inject(Injector);
    readonly #destroyRef: DestroyRef = inject(DestroyRef);
    readonly #field: IRtFieldChoice | null = inject(RT_FIELD_CHOICE, { optional: true });
    readonly #state: RtControlState = new RtControlState(this.requiredValidator());

    #onChange: (value: TValue) => void = (): void => undefined;
    #onTouched: () => void = (): void => undefined;

    readonly #controlSource: Subject<AbstractControl | null> = new Subject<AbstractControl | null>();

    /** Отключение, назначенное формой через `setDisabledState`. */
    readonly #disabledByForm: WritableSignal<boolean> = signal<boolean>(false);

    readonly #shown: Signal<boolean> = computed((): boolean => this.#field?.choiceState() ?? false);

    /**
     * Контрол, к которому поле привязано сейчас. Директива формы меняет его, не пересоздавая себя:
     * слушать надо только нынешний, прежний после смены принадлежит другой форме.
     */
    protected readonly control$: Observable<AbstractControl | null> = this.#controlSource.pipe(distinctUntilChanged());

    /**
     * Отключение: вход и форма — два независимых источника, отключено, если так сказал любой из них.
     * Сводить их в один сигнал нельзя: форма зовёт `setDisabledState` при связывании контрола, то
     * есть раньше, чем поле впервые обновит своё вью, и вход затирал бы её слово.
     */
    protected readonly isDisabled: Signal<boolean> = computed((): boolean => this.disabled() || this.#disabledByForm());

    public readonly disabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Узел поля выбора. */
    public readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    /** Негоден и показывает это: форма отвергла значение, его касались, и поле состояние показывает. */
    public readonly invalid: Signal<boolean> = computed((): boolean => this.#shown() && this.#state.invalid() && this.speaks());

    public readonly errors: Signal<ValidationErrors | null> = computed((): ValidationErrors | null =>
        this.invalid() ? this.#state.errors() : null
    );

    public readonly required: Signal<boolean> = computed((): boolean => this.#shown() && this.#state.required());

    constructor() {
        this.#field?.registerChoice(this);
        this.#destroyRef.onDestroy((): void => this.#field?.unregisterChoice(this));
        this.control$
            .pipe(
                switchMap((control: AbstractControl | null): Observable<unknown> => this.#follow(control)),
                takeUntilDestroyed(this.#destroyRef)
            )
            .subscribe((): void => this.#state.refresh());
    }

    public registerOnChange(fn: (value: TValue) => void): void {
        this.#onChange = fn;
        this.#controlSource.next(this.#injector.get(NgControl, null, { self: true, optional: true })?.control ?? null);
    }

    public registerOnTouched(fn: () => void): void {
        this.#onTouched = fn;
    }

    public setDisabledState(disabled: boolean): void {
        this.#disabledByForm.set(disabled);
    }

    public abstract writeValue(value: TValue | null | undefined): void;

    protected emitChange(value: TValue): void {
        this.#onChange(value);
    }

    protected markTouched(): void {
        this.#onTouched();
    }

    /** Валидатор, по которому поле обязательно. */
    protected requiredValidator(): ValidatorFn {
        return Validators.required;
    }

    /** Показывает ли поле то значение, о котором говорит форма. */
    protected speaks(): boolean {
        return true;
    }

    /** Вне `rt-field` состояние никто не показывает, и слушать контрол незачем. */
    #follow(control: AbstractControl | null): Observable<unknown> {
        if (this.#field === null) {
            return EMPTY;
        }
        // Валидатор директивы ложится на контрол после привязки и события не шлёт.
        afterNextRender({ write: (): void => this.#state.refresh() }, { injector: this.#injector });
        return this.#state.follow(control);
    }
}
