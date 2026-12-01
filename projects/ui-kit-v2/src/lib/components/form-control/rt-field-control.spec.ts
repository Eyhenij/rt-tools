import { join } from 'node:path';

import { ChangeDetectionStrategy, Component, signal, Type, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { AbstractControl, FormControl, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { FieldTree, form, FormField, required } from '@angular/forms/signals';

import * as sass from 'sass';

import { createRtFixture, els, qa, textOf } from '../../../testing/rt-kit-testing';
import { RtCheckboxComponent } from '../checkbox/rt-checkbox.component';
import { RtCounterComponent } from '../counter/rt-counter.component';
import { RtFieldComponent } from '../field/rt-field.component';
import { RtInputComponent } from '../input/rt-input.component';
import { RtRadioButtonComponent } from '../radio-button/rt-radio-button.component';
import { RtRadioGroupComponent } from '../radio-button/rt-radio-group.component';
import { RtToggleSwitchComponent } from '../toggle-switch/rt-toggle-switch.component';

const KIT: Type<unknown>[] = [
    RtFieldComponent,
    RtCheckboxComponent,
    RtToggleSwitchComponent,
    RtCounterComponent,
    RtRadioButtonComponent,
    RtRadioGroupComponent,
    RtInputComponent,
];

/** Отказ формы под своим именем: по имени видно, чью ошибку показало поле. */
function refuse(name: string): (control: AbstractControl) => ValidationErrors {
    return (): ValidationErrors => ({ [name]: true });
}

/** Галочка согласия — поле, ради которого задача заведена. */
@Component({
    selector: 'rt-choice-consent-host',
    template: `
        <rt-field
            label="Согласие"
            hint="подсказка"
            [choiceState]="shown()"
            [required]="marked()"
            [readonly]="reading()"
            [loading]="loading()"
            [hideRequiredMark]="unmarked()">
            @if (drawn()) {
                <rt-checkbox [formControl]="control()" />
            }
        </rt-field>
        <rt-checkbox class="outside" [formControl]="control()" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, ReactiveFormsModule],
})
class ConsentHostComponent {
    public readonly control: WritableSignal<FormControl<unknown>> = signal(new FormControl<unknown>(false, Validators.requiredTrue));
    public readonly shown: WritableSignal<boolean> = signal(true);
    public readonly drawn: WritableSignal<boolean> = signal(true);
    public readonly marked: WritableSignal<boolean> = signal(false);
    public readonly reading: WritableSignal<boolean> = signal(false);
    public readonly loading: WritableSignal<boolean> = signal(false);
    public readonly unmarked: WritableSignal<boolean> = signal(false);
}

/** Все четыре поля выбора на одном контроле, каждое в своём поле. */
@Component({
    selector: 'rt-choice-all-host',
    template: `
        <rt-field label="Флажок" [choiceState]="shown()"><rt-checkbox [formControl]="control" /></rt-field>
        <rt-field label="Переключатель" [choiceState]="shown()"><rt-toggle-switch [formControl]="control" /></rt-field>
        <rt-field label="Счётчик" [choiceState]="shown()"><rt-counter [formControl]="count" /></rt-field>
        <rt-field label="Радио" [choiceState]="shown()">
            <rt-radio-group ariaLabel="Выбор">
                <rt-radio-button value="a" [formControl]="control" />
                <rt-radio-button value="b" [formControl]="control" />
            </rt-radio-group>
        </rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, ReactiveFormsModule],
})
class AllHostComponent {
    public readonly shown: WritableSignal<boolean> = signal(true);
    public readonly control: FormControl<unknown> = new FormControl<unknown>(null, [Validators.required, Validators.requiredTrue]);
    public readonly count: FormControl<unknown> = new FormControl<unknown>(2, [Validators.required, Validators.min(3)]);
}

/** Несколько полей в одном `rt-field`: два флажка и поле ввода. */
@Component({
    selector: 'rt-choice-several-host',
    template: `
        <rt-field choiceState label="Выбор" [errors]="texts">
            <rt-checkbox class="unbound" />
            @if (firstDrawn()) {
                <rt-checkbox class="first" [formControl]="first" />
            }
            <rt-checkbox class="second" [formControl]="second" />
            @if (inputDrawn()) {
                <rt-input [formControl]="text" />
            }
        </rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, ReactiveFormsModule],
})
class SeveralHostComponent {
    public readonly texts: Record<string, string> = { one: 'первая', two: 'вторая', typed: 'ввод' };
    public readonly firstDrawn: WritableSignal<boolean> = signal(true);
    public readonly inputDrawn: WritableSignal<boolean> = signal(false);
    public readonly first: FormControl<unknown> = new FormControl<unknown>(false, refuse('one'));
    public readonly second: FormControl<unknown> = new FormControl<unknown>(false, refuse('two'));
    public readonly text: FormControl<unknown> = new FormControl<unknown>('', refuse('typed'));
}

/** Обёртка приложения: флажок стоит в её шаблоне. */
@Component({
    selector: 'rt-choice-wrapper',
    template: `
        <rt-checkbox [formControl]="control" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, ReactiveFormsModule],
})
class WrapperComponent {
    public readonly control: FormControl<unknown> = new FormControl<unknown>(false, Validators.requiredTrue);
    constructor() {
        this.control.markAsTouched();
    }
}

@Component({
    selector: 'rt-choice-nested-host',
    template: `
        <rt-field choiceState class="outer" label="Внешнее">
            <rt-field label="Внутреннее"><rt-checkbox [formControl]="inner" /></rt-field>
            @if (wrapped()) {
                <rt-choice-wrapper />
            }
        </rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, WrapperComponent, ReactiveFormsModule],
})
class NestedHostComponent {
    public readonly wrapped: WritableSignal<boolean> = signal(false);
    public readonly inner: FormControl<unknown> = new FormControl<unknown>(false, Validators.requiredTrue);
}

@Component({
    selector: 'rt-choice-signal-state-host',
    template: `
        <rt-field choiceState label="Согласие"><rt-checkbox [formField]="fields.agree" /></rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, FormField],
})
class SignalStateHostComponent {
    public readonly model: WritableSignal<{ agree: boolean }> = signal({ agree: false });
    public readonly fields: FieldTree<{ agree: boolean }> = form(this.model, (path): void => {
        required(path.agree);
    });
}

/** Поле обязательное обычным валидатором: счётчик и вторая радиокнопка из двух. */
@Component({
    selector: 'rt-choice-required-host',
    template: `
        <rt-field choiceState label="Счётчик"><rt-counter [formControl]="strict" /></rt-field>
        <rt-field choiceState label="Радио">
            <rt-radio-button value="a" [formControl]="free" />
            <rt-radio-button value="b" [formControl]="strict" />
        </rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, ReactiveFormsModule],
})
class RequiredHostComponent {
    public readonly free: FormControl<unknown> = new FormControl<unknown>(null);
    public readonly strict: FormControl<unknown> = new FormControl<unknown>(null, Validators.required);
}

@Component({
    selector: 'rt-choice-count-host',
    template: `
        <rt-field choiceState label="Гости"><rt-counter [min]="1" [formControl]="control" /></rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [KIT, ReactiveFormsModule],
})
class CountHostComponent {
    public readonly control: FormControl<unknown> = new FormControl<unknown>(0, Validators.min(3));
}

function touch<T>(fixture: ComponentFixture<T>, ...controls: AbstractControl[]): void {
    controls.forEach((control: AbstractControl): void => control.markAsTouched());
    fixture.detectChanges();
}

function put<T, V>(fixture: ComponentFixture<T>, target: WritableSignal<V>, value: V): void {
    target.set(value);
    fixture.detectChanges();
}

/** Сколько на странице полей с красным видом. */
function reds<T>(fixture: ComponentFixture<T>): number {
    return els(fixture, '[class*="--invalid"]:not(rt-field):not(rt-input):not(.rt-input)').length;
}

function error<T>(fixture: ComponentFixture<T>): string | null {
    return qa(fixture, 'field-error') === null ? null : textOf(qa(fixture, 'field-error'));
}

describe('Состояние поля выбора в rt-field', (): void => {
    it('SC-UKV-2060 — непоставленная галочка согласия даёт звёздочку сразу и ошибку после касания', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);

        expect(qa(fixture, 'field-required')).not.toBeNull();
        expect(error(fixture)).toBeNull();

        touch(fixture, fixture.componentInstance.control());

        expect(error(fixture)).not.toBe('');
        expect(error(fixture)).not.toBeNull();
        expect(qa(fixture, 'field-hint')).toBeNull();
    });

    it('SC-UKV-2061 — нетронутое поле не краснеет', (): void => {
        const fixture: ComponentFixture<AllHostComponent> = createRtFixture(AllHostComponent);

        expect(error(fixture)).toBeNull();
        expect(reds(fixture)).toBe(0);
    });

    it('SC-UKV-2062 — красный вид приходит и уходит у четырёх полей, радиокнопки краснеют вместе', (): void => {
        const fixture: ComponentFixture<AllHostComponent> = createRtFixture(AllHostComponent);
        const { control, count }: AllHostComponent = fixture.componentInstance;
        touch(fixture, control, count);
        expect(reds(fixture)).toBe(5);

        control.setValue(true);
        count.setValue(3);
        fixture.detectChanges();
        expect(reds(fixture)).toBe(0);

        control.setValue(null);
        count.setValue(2);
        fixture.detectChanges();
        expect(reds(fixture)).toBe(5);
    });

    it('SC-UKV-2063 — ошибка поля ввода идёт раньше ошибки флажка', (): void => {
        const fixture: ComponentFixture<SeveralHostComponent> = createRtFixture(SeveralHostComponent);
        const { first, text, inputDrawn }: SeveralHostComponent = fixture.componentInstance;
        put(fixture, inputDrawn, true);
        touch(fixture, first, text);
        expect(error(fixture)).toBe('ввод');

        text.clearValidators();
        text.updateValueAndValidity();
        fixture.detectChanges();
        expect(error(fixture)).toBe('первая');
    });

    it('SC-UKV-2064 — без входа поле молчит', (): void => {
        const fixture: ComponentFixture<AllHostComponent> = createRtFixture(AllHostComponent, {}, { skipInitialDetect: true });
        fixture.componentInstance.shown.set(false);
        touch(fixture, fixture.componentInstance.control, fixture.componentInstance.count);

        expect(error(fixture)).toBeNull();
        expect(qa(fixture, 'field-required')).toBeNull();
        expect(reds(fixture)).toBe(0);
        expect(els(fixture, '[aria-invalid]').length).toBe(0);
        expect(els(fixture, '.rt-field--invalid').length).toBe(0);
    });

    it('SC-UKV-2065 — из нескольких показано первое негодное', (): void => {
        const fixture: ComponentFixture<SeveralHostComponent> = createRtFixture(SeveralHostComponent);
        const { first, second }: SeveralHostComponent = fixture.componentInstance;
        touch(fixture, first, second);
        expect(error(fixture)).toBe('первая');

        first.clearValidators();
        first.updateValueAndValidity();
        fixture.detectChanges();
        expect(error(fixture)).toBe('вторая');
        expect(reds(fixture)).toBe(1);
    });

    it('SC-UKV-2065 — порядок полей — порядок страницы, а не создания', (): void => {
        const fixture: ComponentFixture<SeveralHostComponent> = createRtFixture(SeveralHostComponent, {}, { skipInitialDetect: true });
        const { first, second, firstDrawn }: SeveralHostComponent = fixture.componentInstance;
        firstDrawn.set(false);
        fixture.detectChanges();
        put(fixture, firstDrawn, true);
        touch(fixture, first, second);

        expect(error(fixture)).toBe('первая');
    });

    it('SC-UKV-2067 — подпись поля флажок не нажимает', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);

        (qa(fixture, 'field-label')?.nativeElement as HTMLElement).click();
        fixture.detectChanges();

        expect(fixture.componentInstance.control().value).toBe(false);
    });

    it('SC-UKV-2068 — уход фокуса флажок не трогает', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);
        const button: HTMLElement = qa(fixture, 'checkbox-control')?.nativeElement as HTMLElement;

        button.dispatchEvent(new Event('focus'));
        button.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(error(fixture)).toBeNull();
        expect(fixture.componentInstance.control().touched).toBe(false);
    });

    it('SC-UKV-2069 — вне поля флажок не краснеет', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);
        touch(fixture, fixture.componentInstance.control());

        expect(els(fixture, '.outside [class*="--invalid"]').length).toBe(0);
        expect(els(fixture, '.outside [aria-invalid]').length).toBe(0);
        expect(els(fixture, 'rt-field [aria-invalid]').length).toBe(1);
    });

    it('SC-UKV-2070 — вход required даёт звёздочку и не даёт ошибки', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);
        const { control, marked }: ConsentHostComponent = fixture.componentInstance;
        put(fixture, control, new FormControl<unknown>(false));
        expect(qa(fixture, 'field-required')).toBeNull();

        put(fixture, marked, true);
        touch(fixture, control());

        expect(qa(fixture, 'field-required')).not.toBeNull();
        expect(error(fixture)).toBeNull();
    });

    it('SC-UKV-2071 — валидатор, который принимает снятую галочку, звёздочки не даёт', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);
        put(fixture, fixture.componentInstance.control, new FormControl<unknown>(false, Validators.required));

        expect(qa(fixture, 'field-required')).toBeNull();
    });

    it('SC-UKV-2072 — знак негодности стоит по роли', (): void => {
        const fixture: ComponentFixture<AllHostComponent> = createRtFixture(AllHostComponent);
        touch(fixture, fixture.componentInstance.control, fixture.componentInstance.count);

        const roles: (string | null)[] = els(fixture, '[aria-invalid="true"]').map((it): string | null =>
            (it.nativeElement as HTMLElement).getAttribute('role')
        );
        expect(roles).toEqual(['checkbox', 'switch', 'radiogroup']);
    });

    it('SC-UKV-2073 — прежний контрол после смены и после ухода поля ничего не показывает', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);
        const { control, drawn }: ConsentHostComponent = fixture.componentInstance;
        const old: FormControl<unknown> = control();
        put(fixture, control, new FormControl<unknown>(true, Validators.requiredTrue));
        touch(fixture, old);
        expect(error(fixture)).toBeNull();

        touch(fixture, control());
        control().setValue(false);
        fixture.detectChanges();
        expect(error(fixture)).not.toBeNull();

        put(fixture, drawn, false);
        expect(error(fixture)).toBeNull();
        expect((): void => control().setValue(true)).not.toThrow();
    });

    it('SC-UKV-2074 — состояние сигнальной формы доходит до поля', (): void => {
        const fixture: ComponentFixture<SignalStateHostComponent> = createRtFixture(SignalStateHostComponent);
        expect(qa(fixture, 'field-required')).not.toBeNull();
        expect(error(fixture)).toBeNull();

        fixture.componentInstance.fields.agree().markAsTouched();
        fixture.detectChanges();

        expect(error(fixture)).not.toBeNull();
        expect(reds(fixture)).toBe(1);
    });

    it('SC-UKV-2075 — вход включают и снимают на открытой странице', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);
        const { control, shown }: ConsentHostComponent = fixture.componentInstance;
        put(fixture, shown, false);
        touch(fixture, control());
        expect(error(fixture)).toBeNull();

        put(fixture, shown, true);
        expect(error(fixture)).not.toBeNull();
        expect(reds(fixture)).toBe(1);

        put(fixture, shown, false);
        expect(error(fixture)).toBeNull();
        expect(reds(fixture)).toBe(0);
        expect(control().pristine).toBe(true);
    });

    it('SC-UKV-2076 — переключение входа в форму не пишет', (): void => {
        const fixture: ComponentFixture<AllHostComponent> = createRtFixture(AllHostComponent);
        const { control, count, shown }: AllHostComponent = fixture.componentInstance;
        put(fixture, shown, false);
        put(fixture, shown, true);

        expect([control.value, count.value]).toEqual([null, 2]);
        expect([control, count].every((it: FormControl<unknown>): boolean => it.pristine && it.untouched)).toBe(true);
    });

    it('SC-UKV-2078 — поле, появившееся на тронутом контроле, говорит сразу', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent, {}, { skipInitialDetect: true });
        const { control, drawn }: ConsentHostComponent = fixture.componentInstance;
        drawn.set(false);
        touch(fixture, control());
        expect(error(fixture)).toBeNull();

        put(fixture, drawn, true);
        expect(error(fixture)).not.toBeNull();
    });

    it('SC-UKV-2079 — поле выбора отвечает ближайшему полю, и из обёртки тоже', (): void => {
        const fixture: ComponentFixture<NestedHostComponent> = createRtFixture(NestedHostComponent);
        touch(fixture, fixture.componentInstance.inner);
        expect(error(fixture)).toBeNull();
        expect(reds(fixture)).toBe(0);

        put(fixture, fixture.componentInstance.wrapped, true);
        expect(error(fixture)).not.toBeNull();
        expect(reds(fixture)).toBe(1);
    });

    it('SC-UKV-2080 — счётчик и радиокнопка обязательны обычным валидатором', (): void => {
        const fixture: ComponentFixture<RequiredHostComponent> = createRtFixture(RequiredHostComponent);

        expect(els(fixture, '[qa-dataid="field-required"]').length).toBe(2);
    });

    it('SC-UKV-2081 — счётчик молчит о числе, которого человек не видит', (): void => {
        const fixture: ComponentFixture<CountHostComponent> = createRtFixture(CountHostComponent);
        touch(fixture, fixture.componentInstance.control);
        expect(textOf(qa(fixture, 'counter-value'))).toBe('1');
        expect(error(fixture)).toBeNull();

        (qa(fixture, 'counter-increase')?.nativeElement as HTMLElement).querySelector('button')?.click();
        fixture.detectChanges();
        expect(textOf(qa(fixture, 'counter-value'))).toBe('2');
        expect(error(fixture)).not.toBeNull();
    });

    it('SC-UKV-2082 — поле ввода появилось и ушло', (): void => {
        const fixture: ComponentFixture<SeveralHostComponent> = createRtFixture(SeveralHostComponent);
        const { first, text, inputDrawn }: SeveralHostComponent = fixture.componentInstance;
        touch(fixture, first, text);
        expect(error(fixture)).toBe('первая');

        put(fixture, inputDrawn, true);
        expect(error(fixture)).toBe('ввод');

        put(fixture, inputDrawn, false);
        expect(error(fixture)).toBe('первая');
    });

    it('SC-UKV-2083 — режим чтения, загрузка и скрытая звёздочка прежние', (): void => {
        const fixture: ComponentFixture<ConsentHostComponent> = createRtFixture(ConsentHostComponent);
        const { reading, loading, unmarked }: ConsentHostComponent = fixture.componentInstance;

        put(fixture, reading, true);
        expect(els(fixture, 'rt-field [role="checkbox"]').length).toBe(1);

        put(fixture, loading, true);
        expect(els(fixture, '.rt-field__control-body--hidden [role="checkbox"]').length).toBe(1);

        put(fixture, unmarked, true);
        expect(qa(fixture, 'field-required')).toBeNull();
    });

    it.each([
        ['checkbox', '--checked .rt-checkbox__box', '--invalid .rt-checkbox__box'],
        ['checkbox', '--indeterminate .rt-checkbox__box', '--invalid .rt-checkbox__box'],
        ['checkbox', '--card.rt-checkbox--checked', '--card.rt-checkbox--invalid'],
        ['toggle-switch', '--on .rt-toggle-switch__track', '--invalid .rt-toggle-switch__track'],
        ['radio-button', '--checked .rt-radio-button__indicator', '--invalid .rt-radio-button__indicator'],
        ['radio-button', '--card.rt-radio-button--checked', '--card.rt-radio-button--invalid'],
    ])('SC-UKV-2084 — красный вид %s стоит ниже правила %s', (name: string, look: string, red: string): void => {
        const css: string = sass.compile(join(__dirname, `../${name}/rt-${name}.component.scss`)).css;
        const at: (part: string) => number = (part: string): number => css.lastIndexOf(`rt-${name} .rt-${name}${part}`);

        expect(at(look)).toBeGreaterThan(-1);
        expect(at(red)).toBeGreaterThan(at(look));
    });
});
