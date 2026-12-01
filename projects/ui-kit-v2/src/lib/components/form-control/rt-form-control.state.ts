import { computed, signal, Signal, WritableSignal } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { EMPTY, Observable } from 'rxjs';

/**
 * Состояние формы, каким его видит поле: негодность, ошибки и обязательность.
 *
 * Собрано одной записью затем, что источников у него два и говорят они по-разному. Прежняя
 * привязка рассылает состояние событиями контрола, сигнальная — не рассылает вовсе и отдаёт
 * его чтениями своего переходника. Порознь эти два пути дали бы полю два набора сигналов, и
 * обёртке пришлось бы знать, какой из них живой.
 */
interface IControlState {
    invalid: boolean;
    errors: ValidationErrors | null;
    required: boolean;
    /** Касались ли контрола или правили его: до этого пустое обязательное поле не краснеет. */
    interacted: boolean;
}

/** Состояние поля, которому форма ещё ничего не сказала. */
const PRISTINE_STATE: IControlState = { invalid: false, errors: null, required: false, interacted: false };

/** Рассылает ли контрол своё состояние. Переходник сигнальной формы — не рассылает. */
function emitsEvents(control: AbstractControl): boolean {
    return typeof (control.events as { pipe?: unknown } | undefined)?.pipe === 'function';
}

/** Состояние формы, снятое с контрола любого рода. */
function stateOf(control: AbstractControl, requiredValidator: ValidatorFn): IControlState {
    return {
        invalid: !!control.invalid && (control.touched || control.dirty),
        errors: control.errors,
        required: control.hasValidator(requiredValidator),
        interacted: control.touched || control.dirty,
    };
}

/** Читает состояние контрола формы, какой бы привязкой он ни был связан с полем. */
export class RtControlState {
    readonly #requiredValidator: ValidatorFn;

    /** Контрол прежней привязки: его состояние снимается по событиям. */
    #emitting: AbstractControl | null = null;

    /** Состояние, разосланное прежней привязкой: её контрол сигналами не читается. */
    readonly #pushed: WritableSignal<IControlState> = signal<IControlState>(PRISTINE_STATE);

    /**
     * Контрол сигнальной привязки. Его состояние не рассылается, а читается геттерами, и внутри
     * геттеров стоят вызовы сигналов формы — то есть из `computed` оно реактивно.
     */
    readonly #signalControl: WritableSignal<AbstractControl | null> = signal<AbstractControl | null>(null);

    /** У сигнальной привязки читается, у прежней берётся разосланное. */
    readonly #state: Signal<IControlState> = computed((): IControlState => {
        const control: AbstractControl | null = this.#signalControl();
        // Переходник сигнальной формы знает обязательность только под именем `Validators.required`.
        return control === null ? this.#pushed() : stateOf(control, Validators.required);
    });

    public readonly invalid: Signal<boolean> = computed((): boolean => this.#state().invalid);
    public readonly errors: Signal<ValidationErrors | null> = computed((): ValidationErrors | null => this.#state().errors);
    public readonly required: Signal<boolean> = computed((): boolean => this.#state().required);
    public readonly interacted: Signal<boolean> = computed((): boolean => this.#state().interacted);

    constructor(requiredValidator: ValidatorFn = Validators.required) {
        this.#requiredValidator = requiredValidator;
    }

    /**
     * Взять состояние у контрола и отдать его события: подписчик зовёт на каждое `refresh`. Снимать
     * состояние внутри потока нельзя — исключение при снятии оборвало бы подписку навсегда.
     *
     * Контрол, который состояния не рассылает, — переходник сигнальной формы: событий у него нет
     * вовсе, и подписка на них роняла поле из запуска вместе со всем поддеревом разметки.
     */
    public follow(control: AbstractControl | null): Observable<unknown> {
        const emits: boolean = control !== null && emitsEvents(control);
        this.#emitting = emits ? control : null;
        this.#signalControl.set(emits ? null : control);
        this.#pushed.set(PRISTINE_STATE);
        this.refresh();
        return this.#emitting?.events ?? EMPTY;
    }

    /** Снять состояние заново: валидатор директивы ложится на контрол без события. */
    public refresh(): void {
        if (this.#emitting !== null) {
            this.#pushed.set(stateOf(this.#emitting, this.#requiredValidator));
        }
    }
}
