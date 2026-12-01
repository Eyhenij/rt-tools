import {
    ChangeDetectionStrategy,
    Component,
    computed,
    Directive,
    forwardRef,
    Signal,
    signal,
    Type,
    viewChild,
    WritableSignal,
} from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import {
    AbstractControl,
    ControlValueAccessor,
    FormControl,
    FormGroup,
    FormsModule,
    NG_VALIDATORS,
    NG_VALUE_ACCESSOR,
    ReactiveFormsModule,
    ValidationErrors,
    Validator,
    Validators,
} from '@angular/forms';
import { FieldTree, form, FormField, min, required } from '@angular/forms/signals';

import { createRtFixture, els, qa } from '../../../testing/rt-kit-testing';
import { RtCheckboxComponent } from '../checkbox/rt-checkbox.component';
import { RtCounterComponent } from '../counter/rt-counter.component';
import { RtFieldComponent } from '../field/rt-field.component';
import { RtInputComponent } from '../input/rt-input.component';
import { RtRadioButtonComponent } from '../radio-button/rt-radio-button.component';
import { RtRadioGroupComponent } from '../radio-button/rt-radio-group.component';
import { RtToggleSwitchComponent } from '../toggle-switch/rt-toggle-switch.component';

/** Границы общей основы: что она не трогает у приложения и что держит на каждой привязке. */

const KIT: Type<unknown>[] = [
    RtFieldComponent,
    RtCheckboxComponent,
    RtToggleSwitchComponent,
    RtCounterComponent,
    RtRadioButtonComponent,
    RtRadioGroupComponent,
    RtInputComponent,
    ReactiveFormsModule,
    FormsModule,
];

function touchedGroup(): FormGroup {
    const group: FormGroup = new FormGroup({ agree: new FormControl<unknown>(false) });
    group.markAllAsTouched();
    return group;
}

/** Валидатор директивы: на контрол он ложится без события и только после привязки. */
@Directive({
    selector: '[rtTestTicked]',
    providers: [{ provide: NG_VALIDATORS, useExisting: TickedDirective, multi: true }],
})
class TickedDirective implements Validator {
    public validate(control: AbstractControl): ValidationErrors | null {
        return control.value === true ? null : { ticked: true };
    }
}

@Component({
    selector: 'rt-bounds-plain-host',
    template: `
        <rt-field required label="Флажок" [choiceState]="shown()"><rt-checkbox [formControl]="control" /></rt-field>
        <rt-radio-group class="fixed" aria-invalid="true" ariaLabel="Свой знак"><rt-radio-button value="a" /></rt-radio-group>
        <rt-field [choiceState]="shown()">
            <rt-radio-group class="held" aria-invalid="true" ariaLabel="Свой знак">
                <rt-radio-button value="a" [formControl]="pick" />
            </rt-radio-group>
        </rt-field>
        <rt-radio-group class="live" ariaLabel="Свой знак" [attr.aria-invalid]="own()"><rt-radio-button value="a" /></rt-radio-group>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: KIT,
})
class PlainHostComponent {
    public readonly shown: WritableSignal<boolean> = signal(false);
    public readonly own: WritableSignal<string | null> = signal<string | null>('true');
    public readonly control: FormControl<unknown> = new FormControl<unknown>(false);
    public readonly pick: FormControl<unknown> = new FormControl<unknown>(null, Validators.required);
}

/** Приложение перепроверяет контрол внутри вычисления: запись сигнала в нём запрещена. */
@Component({
    selector: 'rt-bounds-throw-host',
    template: `
        <rt-field><rt-input [formControl]="control" /></rt-field>
        <rt-checkbox [formControl]="control" />
        {{ checked() }}
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: KIT,
})
class ThrowHostComponent {
    protected readonly checked: Signal<number> = computed((): number => {
        if (this.tick() > 0) {
            this.control.updateValueAndValidity();
        }
        return this.tick();
    });

    public readonly tick: WritableSignal<number> = signal(0);
    public readonly control: FormControl<unknown> = new FormControl<unknown>('', Validators.required);
}

@Component({
    selector: 'rt-bounds-directive-host',
    template: `
        <rt-field choiceState label="Имя">
            <form [formGroup]="group()"><rt-checkbox rtTestTicked formControlName="agree" /></form>
        </rt-field>
        <rt-field choiceState label="Модель"><rt-checkbox rtTestTicked [ngModel]="false" /></rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, TickedDirective],
})
class DirectiveHostComponent {
    public readonly group: WritableSignal<FormGroup> = signal(touchedGroup());
}

/** Обёртка приложения со своей привязкой, отдающая её вызовы флажку внутри: контрол всё равно её. */
@Component({
    selector: 'rt-bounds-wrapper',
    template: `
        <rt-checkbox />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef((): Type<unknown> => WrapperComponent), multi: true }],
    imports: KIT,
})
class WrapperComponent implements ControlValueAccessor {
    protected readonly inner: Signal<RtCheckboxComponent> = viewChild.required(RtCheckboxComponent);

    public writeValue(value: boolean): void {
        this.inner().writeValue(value);
    }

    public registerOnChange(fn: (value: boolean) => void): void {
        this.inner().registerOnChange(fn);
    }

    public registerOnTouched(fn: () => void): void {
        this.inner().registerOnTouched(fn);
    }
}

@Component({
    selector: 'rt-bounds-wrapped-host',
    template: `
        <rt-field choiceState label="Обёртка"><rt-bounds-wrapper [formControl]="control" /></rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, WrapperComponent],
})
class WrappedHostComponent {
    public readonly control: FormControl<unknown> = new FormControl<unknown>(false, Validators.requiredTrue);
}

@Component({
    selector: 'rt-bounds-number-host',
    template: `
        <rt-field choiceState label="Гости"><rt-counter [min]="low()" [formControl]="control" /></rt-field>
        <rt-field choiceState label="Переключатель"><rt-toggle-switch [formControl]="flag" /></rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: KIT,
})
class NumberHostComponent {
    public readonly low: WritableSignal<number> = signal(0);
    public readonly control: FormControl<unknown> = new FormControl<unknown>(null, [Validators.required, Validators.min(6)]);
    public readonly flag: FormControl<unknown> = new FormControl<unknown>(null, Validators.required);
}

@Component({
    selector: 'rt-bounds-signal-host',
    template: `
        <rt-field choiceState label="Переключатель"><rt-toggle-switch [formField]="fields.on" /></rt-field>
        <rt-field choiceState label="Счётчик"><rt-counter [formField]="fields.count" /></rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, FormField],
})
class SignalHostComponent {
    public readonly model: WritableSignal<{ on: boolean; count: number }> = signal({ on: false, count: 5 });
    public readonly fields: FieldTree<{ on: boolean; count: number }> = form(this.model, (path): void => {
        required(path.on);
        min(path.count, 3);
    });
}

/** Контрол вне поля и контрол в поле: слушает его только второе. */
@Component({
    selector: 'rt-bounds-outside-host',
    template: `
        <rt-checkbox [formControl]="free" />
        <rt-toggle-switch [formControl]="free" />
        <rt-counter [formControl]="free" />
        @if (drawn()) {
            <rt-field><rt-counter [formControl]="current()" /></rt-field>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: KIT,
})
class OutsideHostComponent {
    public readonly free: FormControl<unknown> = new FormControl<unknown>(1);
    public readonly held: FormControl<unknown> = new FormControl<unknown>(1);
    public readonly other: FormControl<unknown> = new FormControl<unknown>(1);
    public readonly current: WritableSignal<FormControl<unknown>> = signal(this.held);
    public readonly drawn: WritableSignal<boolean> = signal(true);
}

function errorCount<T>(fixture: ComponentFixture<T>): number {
    return els(fixture, '[qa-dataid="field-error"]').length;
}

function ariaOf<T>(fixture: ComponentFixture<T>, name: string): string | null {
    return (fixture.nativeElement as HTMLElement).querySelector(`rt-radio-group.${name}`)?.getAttribute('aria-invalid') ?? null;
}

function watchers(control: AbstractControl): boolean {
    return Reflect.get(control, '_events').observed;
}

describe('Границы основы полей выбора', (): void => {
    it('SC-UKV-2064 — вход required поля без choiceState звёздочки флажку не даёт', (): void => {
        const fixture: ComponentFixture<PlainHostComponent> = createRtFixture(PlainHostComponent);
        expect(qa(fixture, 'field-required')).toBeNull();

        fixture.componentInstance.shown.set(true);
        fixture.detectChanges();
        expect(qa(fixture, 'field-required')).not.toBeNull();
    });

    it('SC-UKV-2085 — знак негодности, поставленный приложением, группа не снимает', (): void => {
        const fixture: ComponentFixture<PlainHostComponent> = createRtFixture(PlainHostComponent);
        expect([ariaOf(fixture, 'fixed'), ariaOf(fixture, 'live')]).toEqual(['true', 'true']);

        fixture.componentInstance.own.set(null);
        fixture.detectChanges();
        expect([ariaOf(fixture, 'fixed'), ariaOf(fixture, 'live')]).toEqual(['true', null]);
    });

    it('SC-UKV-2085 — знак приложения возвращается, когда ошибка под входом ушла', (): void => {
        const fixture: ComponentFixture<PlainHostComponent> = createRtFixture(PlainHostComponent);
        const { pick, shown }: PlainHostComponent = fixture.componentInstance;
        shown.set(true);
        pick.markAsTouched();
        fixture.detectChanges();
        expect(els(fixture, 'rt-radio-group.held .rt-radio-button--invalid').length).toBe(1);

        pick.setValue('a');
        fixture.detectChanges();
        expect(els(fixture, 'rt-radio-group.held .rt-radio-button--invalid').length).toBe(0);
        expect(ariaOf(fixture, 'held')).toBe('true');
    });

    it('SC-UKV-2086 — исключение при снятии состояния слежения не обрывает', async (): Promise<void> => {
        const fixture: ComponentFixture<ThrowHostComponent> = createRtFixture(ThrowHostComponent);
        const { control, tick }: ThrowHostComponent = fixture.componentInstance;
        jest.useFakeTimers();
        tick.set(1);
        fixture.detectChanges();
        expect((): void => jest.runOnlyPendingTimers()).toThrow(/NG0600|computed/);
        jest.useRealTimers();

        control.markAsTouched();
        fixture.detectChanges();

        expect(errorCount(fixture)).toBe(1);
    });

    it('SC-UKV-2069 — вне поля флажок, переключатель и счётчик контрол не слушают', (): void => {
        const fixture: ComponentFixture<OutsideHostComponent> = createRtFixture(OutsideHostComponent);

        expect(watchers(fixture.componentInstance.free)).toBe(false);
        expect(watchers(fixture.componentInstance.held)).toBe(true);
    });

    it('SC-UKV-2073 — прежний контрол после смены и после ухода поля никто не слушает', (): void => {
        const fixture: ComponentFixture<OutsideHostComponent> = createRtFixture(OutsideHostComponent);
        const { held, other, current, drawn }: OutsideHostComponent = fixture.componentInstance;
        current.set(other);
        fixture.detectChanges();
        expect([watchers(held), watchers(other)]).toEqual([false, true]);

        drawn.set(false);
        fixture.detectChanges();
        expect(watchers(other)).toBe(false);
    });

    it('SC-UKV-2078 — валидатор директивы виден сразу и после смены контрола', async (): Promise<void> => {
        const fixture: ComponentFixture<DirectiveHostComponent> = createRtFixture(DirectiveHostComponent);
        await fixture.whenStable();
        fixture.detectChanges();
        expect(errorCount(fixture)).toBe(1);

        fixture.componentInstance.group.set(new FormGroup({ agree: new FormControl<unknown>(true) }));
        fixture.detectChanges();
        expect(errorCount(fixture)).toBe(0);

        fixture.componentInstance.group.set(touchedGroup());
        fixture.detectChanges();
        expect(errorCount(fixture)).toBe(1);
    });

    it('SC-UKV-2087 — шаблонная форма показывает ошибку после нажатия', async (): Promise<void> => {
        const fixture: ComponentFixture<DirectiveHostComponent> = createRtFixture(DirectiveHostComponent);
        fixture.componentInstance.group.set(new FormGroup({ agree: new FormControl<unknown>(true) }));
        await fixture.whenStable();
        fixture.detectChanges();
        const button: HTMLElement = els(fixture, '[qa-dataid="checkbox-control"]')[1].nativeElement as HTMLElement;

        button.click();
        button.click();
        fixture.detectChanges();

        expect(errorCount(fixture)).toBe(1);
    });

    it('SC-UKV-2088 — правка без касания показывает ошибку', (): void => {
        const fixture: ComponentFixture<NumberHostComponent> = createRtFixture(NumberHostComponent);
        fixture.componentInstance.control.markAsDirty();
        fixture.detectChanges();

        expect(errorCount(fixture)).toBe(1);
    });

    it('SC-UKV-2079 — контрол обёртки приложения флажку внутри не достаётся', (): void => {
        const fixture: ComponentFixture<WrappedHostComponent> = createRtFixture(WrappedHostComponent);
        fixture.componentInstance.control.markAsTouched();
        fixture.detectChanges();

        expect(errorCount(fixture)).toBe(0);
        expect(qa(fixture, 'field-required')).toBeNull();
    });

    it('SC-UKV-2080 — пустой обязательный счётчик говорит об ошибке', (): void => {
        const fixture: ComponentFixture<NumberHostComponent> = createRtFixture(NumberHostComponent, {}, { skipInitialDetect: true });
        const { control, low }: NumberHostComponent = fixture.componentInstance;
        low.set(3);
        fixture.detectChanges();
        control.markAsTouched();
        fixture.detectChanges();
        expect(errorCount(fixture)).toBe(1);

        control.setValue('');
        fixture.detectChanges();
        expect(errorCount(fixture)).toBe(1);

        control.setValue(6);
        fixture.detectChanges();
        expect(errorCount(fixture)).toBe(0);
    });

    it('SC-UKV-2081 — число, сохранённое строкой, счётчик за другое не считает', (): void => {
        const fixture: ComponentFixture<NumberHostComponent> = createRtFixture(NumberHostComponent);
        fixture.componentInstance.control.setValue('5');
        fixture.componentInstance.control.markAsTouched();
        fixture.detectChanges();

        expect(errorCount(fixture)).toBe(1);
    });

    it('SC-UKV-2071 — переключатель обязателен только по requiredTrue', (): void => {
        const fixture: ComponentFixture<NumberHostComponent> = createRtFixture(NumberHostComponent);
        expect(els(fixture, '[qa-dataid="field-required"]').length).toBe(1);

        fixture.componentInstance.flag.setValidators(Validators.requiredTrue);
        fixture.componentInstance.flag.updateValueAndValidity();
        fixture.detectChanges();
        expect(els(fixture, '[qa-dataid="field-required"]').length).toBe(2);
    });

    it('SC-UKV-2074 — состояние сигнальной формы доходит до поля переключателя и счётчика', (): void => {
        const fixture: ComponentFixture<SignalHostComponent> = createRtFixture(SignalHostComponent);
        const { fields, model }: SignalHostComponent = fixture.componentInstance;
        expect(els(fixture, '[qa-dataid="field-required"]').length).toBe(1);

        fields.on().markAsTouched();
        fixture.detectChanges();
        expect(errorCount(fixture)).toBe(1);

        model.set({ on: true, count: 5 });
        fixture.detectChanges();
        expect(errorCount(fixture)).toBe(0);
    });
});
