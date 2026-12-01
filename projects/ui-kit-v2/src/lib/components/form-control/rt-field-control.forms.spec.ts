import { ChangeDetectionStrategy, Component, signal, Signal, Type, viewChildren, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import {
    AbstractControl,
    ControlEvent,
    FormControl,
    FormGroup,
    FormsModule,
    NgModel,
    ReactiveFormsModule,
    TouchedChangeEvent,
    ValueChangeEvent,
} from '@angular/forms';
import { FieldTree, form, FormField } from '@angular/forms/signals';

import { createRtFixture, qa, textOf } from '../../../testing/rt-kit-testing';
import { RtCheckboxComponent } from '../checkbox/rt-checkbox.component';
import { RtCounterComponent } from '../counter/rt-counter.component';
import { RtRadioButtonComponent } from '../radio-button/rt-radio-button.component';
import { RtToggleSwitchComponent } from '../toggle-switch/rt-toggle-switch.component';

/**
 * Четыре поля выбора в форме: запись значения, тишина при открытии, порядок вызовов. Тесты написаны до
 * общей основы полей и держат прежнее поведение: основа его не меняет.
 */

type TSaved = Record<'agree' | 'on' | 'count' | 'pick', unknown>;

const CONTROLS: Type<unknown>[] = [RtCheckboxComponent, RtToggleSwitchComponent, RtCounterComponent, RtRadioButtonComponent];
const USUAL: TSaved = { agree: true, on: true, count: 5, pick: 'b' };
const EMPTY: TSaved = { agree: null, on: null, count: null, pick: null };
const OUT_OF_BOUNDS: TSaved = { agree: 'yes', on: 1, count: 99, pick: 'нет такой' };

/** Форма на четырёх полях, какой бы привязкой она ни была собрана. */
interface IFormHost {
    values(): TSaved;
    put(values: TSaved): void;
    untouched(): boolean;
    pristine(): boolean;
}

function controlOf(value: unknown): FormControl<unknown> {
    return new FormControl<unknown>(value);
}

abstract class GroupHost implements IFormHost {
    public readonly group: FormGroup<Record<keyof TSaved, FormControl<unknown>>> = new FormGroup({
        agree: controlOf(false),
        on: controlOf(false),
        count: controlOf(2),
        pick: controlOf('a'),
    });

    public values(): TSaved {
        return this.group.getRawValue();
    }

    public put(values: TSaved): void {
        this.group.setValue(values);
    }

    public untouched(): boolean {
        return this.group.untouched;
    }

    public pristine(): boolean {
        return this.group.pristine;
    }
}

@Component({
    selector: 'rt-choice-control-host',
    template: `
        <rt-checkbox [formControl]="group.controls.agree" />
        <rt-toggle-switch [formControl]="group.controls.on" />
        <rt-counter [min]="1" [max]="9" [formControl]="group.controls.count" />
        <rt-radio-button value="a" [formControl]="group.controls.pick" />
        <rt-radio-button class="second" value="b" [formControl]="group.controls.pick" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CONTROLS, ReactiveFormsModule],
})
class FormControlHostComponent extends GroupHost {}

@Component({
    selector: 'rt-choice-name-host',
    template: `
        <form [formGroup]="group">
            <rt-checkbox formControlName="agree" />
            <rt-toggle-switch formControlName="on" />
            <rt-counter formControlName="count" [min]="1" [max]="9" />
            <rt-radio-button value="a" formControlName="pick" />
            <rt-radio-button class="second" value="b" formControlName="pick" />
        </form>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CONTROLS, ReactiveFormsModule],
})
class FormControlNameHostComponent extends GroupHost {}

@Component({
    selector: 'rt-choice-model-host',
    template: `
        <rt-checkbox [ngModel]="model().agree" (ngModelChange)="set('agree', $event)" />
        <rt-toggle-switch [ngModel]="model().on" (ngModelChange)="set('on', $event)" />
        <rt-counter [min]="1" [max]="9" [ngModel]="model().count" (ngModelChange)="set('count', $event)" />
        <rt-radio-button value="a" [ngModel]="model().pick" (ngModelChange)="set('pick', $event)" />
        <rt-radio-button class="second" value="b" [ngModel]="model().pick" (ngModelChange)="set('pick', $event)" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CONTROLS, FormsModule],
})
class NgModelHostComponent implements IFormHost {
    protected readonly models: Signal<readonly NgModel[]> = viewChildren(NgModel);
    protected readonly model: WritableSignal<TSaved> = signal<TSaved>({ agree: false, on: false, count: 2, pick: 'a' });

    public values(): TSaved {
        return this.model();
    }

    public put(values: TSaved): void {
        this.model.set(values);
    }

    public untouched(): boolean {
        return this.models().every((model: NgModel): boolean => model.control.untouched);
    }

    public pristine(): boolean {
        return this.models().every((model: NgModel): boolean => model.control.pristine);
    }

    protected set(key: keyof TSaved, value: unknown): void {
        this.model.update((model: TSaved): TSaved => ({ ...model, [key]: value }));
    }
}

interface ISignalModel {
    agree: boolean;
    on: boolean;
    count: number;
}

@Component({
    selector: 'rt-choice-signal-host',
    template: `
        <rt-checkbox [formField]="fields.agree" />
        <rt-toggle-switch [formField]="fields.on" />
        <rt-counter [formField]="fields.count" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CONTROLS, FormField],
})
class SignalFormHostComponent {
    public readonly model: WritableSignal<ISignalModel> = signal<ISignalModel>({ agree: false, on: false, count: 2 });
    public readonly fields: FieldTree<ISignalModel> = form(this.model);
}

/** Поля, чьи вызовы записаны по порядку. */
@Component({
    selector: 'rt-choice-order-host',
    template: `
        <rt-checkbox [formControl]="control" (change)="log.push('change')" (checkedChange)="log.push('checkedChange')" />
        <rt-toggle-switch [formControl]="control" (change)="log.push('change')" />
        <rt-counter [formControl]="control" (change)="log.push('change')" />
        <rt-radio-button value="b" [formControl]="control" (change)="log.push('change')" (checkedChange)="log.push('checkedChange')" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CONTROLS, ReactiveFormsModule],
})
class OrderHostComponent {
    public readonly control: FormControl<unknown> = controlOf(null);
    public readonly log: string[] = [];
}

const PRESS: Record<keyof TSaved, string> = {
    agree: '[qa-dataid="checkbox-control"]',
    on: '[qa-dataid="toggle-switch-control"]',
    count: '[qa-dataid="counter-increase"] button',
    pick: 'rt-radio-button.second [role="radio"]',
};

function press<T>(fixture: ComponentFixture<T>, selector: string): void {
    (fixture.nativeElement.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
}

async function settle<T>(fixture: ComponentFixture<T>): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
}

/** Что видно на экране у каждого поля. */
function shown<T>(fixture: ComponentFixture<T>): TSaved {
    const node: HTMLElement = fixture.nativeElement as HTMLElement;
    return {
        agree: node.querySelector(PRESS.agree)?.getAttribute('aria-checked'),
        on: node.querySelector(PRESS.on)?.getAttribute('aria-checked'),
        count: textOf(qa(fixture, 'counter-value')),
        pick: node.querySelector(PRESS.pick)?.getAttribute('aria-checked'),
    };
}

const HOSTS: [string, Type<IFormHost>][] = [
    ['formControl', FormControlHostComponent],
    ['formControlName', FormControlNameHostComponent],
    ['ngModel', NgModelHostComponent],
];

describe('Поля выбора в форме', (): void => {
    it.each(HOSTS)('SC-UKV-2066 — нажатие и запись формы ходят по привязке %s', async (_: string, host: Type<IFormHost>): Promise<void> => {
        const fixture: ComponentFixture<IFormHost> = createRtFixture(host);
        await settle(fixture);

        press(fixture, PRESS.agree);
        press(fixture, PRESS.on);
        press(fixture, PRESS.count);
        press(fixture, PRESS.pick);

        expect(fixture.componentInstance.values()).toEqual({ agree: true, on: true, count: 3, pick: 'b' });
        expect(fixture.componentInstance.untouched()).toBe(false);

        fixture.componentInstance.put({ agree: false, on: false, count: 7, pick: 'a' });
        await settle(fixture);

        expect(shown(fixture)).toEqual({ agree: 'false', on: 'false', count: '7', pick: 'false' });
    });

    it.each(Object.keys(PRESS) as (keyof TSaved)[])('SC-UKV-2066 — поле %s тронуто своим нажатием', (key: keyof TSaved): void => {
        const fixture: ComponentFixture<FormControlHostComponent> = createRtFixture(FormControlHostComponent);

        press(fixture, PRESS[key]);

        expect(fixture.componentInstance.group.controls[key].touched).toBe(true);
    });

    it('SC-UKV-2066 — нажатие и запись формы ходят по сигнальной привязке', (): void => {
        const fixture: ComponentFixture<SignalFormHostComponent> = createRtFixture(SignalFormHostComponent);

        press(fixture, PRESS.agree);
        press(fixture, PRESS.on);
        press(fixture, PRESS.count);

        expect(fixture.componentInstance.model()).toEqual({ agree: true, on: true, count: 3 });
        expect(fixture.componentInstance.fields.agree().touched()).toBe(true);
        expect(fixture.componentInstance.fields.on().touched()).toBe(true);
        expect(fixture.componentInstance.fields.count().touched()).toBe(true);

        fixture.componentInstance.model.set({ agree: false, on: false, count: 7 });
        fixture.detectChanges();

        expect(shown(fixture)).toMatchObject({ agree: 'false', on: 'false', count: '7' });
    });

    describe.each(HOSTS)('открытие сохранённого по привязке %s', (_: string, host: Type<IFormHost>): void => {
        it.each([
            ['обычное', USUAL],
            ['пустое', EMPTY],
            ['вне границ', OUT_OF_BOUNDS],
        ])('SC-UKV-2076 — %s значение форма не меняет', async (__: string, saved: TSaved): Promise<void> => {
            const fixture: ComponentFixture<IFormHost> = createRtFixture(host, {}, { skipInitialDetect: true });
            fixture.componentInstance.put(saved);
            fixture.detectChanges();
            await settle(fixture);

            expect(fixture.componentInstance.values()).toEqual(saved);
            expect(fixture.componentInstance.untouched()).toBe(true);
            expect(fixture.componentInstance.pristine()).toBe(true);
        });
    });

    it('SC-UKV-2076 — сигнальную форму открытие не меняет', (): void => {
        const fixture: ComponentFixture<SignalFormHostComponent> = createRtFixture(
            SignalFormHostComponent,
            {},
            { skipInitialDetect: true }
        );
        fixture.componentInstance.model.set({ agree: true, on: true, count: -4 });
        fixture.detectChanges();

        expect(fixture.componentInstance.model()).toEqual({ agree: true, on: true, count: -4 });
        expect(fixture.componentInstance.fields().touched()).toBe(false);
        expect(fixture.componentInstance.fields().dirty()).toBe(false);
    });

    it.each([
        ['флажок', PRESS.agree, ['value', 'change', 'touched', 'checkedChange']],
        ['переключатель', PRESS.on, ['value', 'change', 'touched']],
        ['счётчик', PRESS.count, ['value', 'touched']],
        ['радиокнопка', 'rt-radio-button [role="radio"]', ['value', 'change', 'checkedChange', 'touched']],
    ])('SC-UKV-2077 — порядок вызовов: %s', (_: string, selector: string, order: string[]): void => {
        const fixture: ComponentFixture<OrderHostComponent> = createRtFixture(OrderHostComponent);
        const { control, log }: OrderHostComponent = fixture.componentInstance;
        (control as AbstractControl).events.subscribe((event: ControlEvent): void => {
            if (event instanceof ValueChangeEvent) {
                log.push('value');
            }
            if (event instanceof TouchedChangeEvent) {
                log.push('touched');
            }
        });

        press(fixture, selector);

        expect(log).toEqual(order);
    });

    it('SC-UKV-2077 — нажатие на выбранную радиокнопку касается, значения не шлёт', (): void => {
        const fixture: ComponentFixture<FormControlHostComponent> = createRtFixture(FormControlHostComponent);
        fixture.componentInstance.group.controls.pick.setValue('b');
        const values: unknown[] = [];
        fixture.componentInstance.group.controls.pick.valueChanges.subscribe((value: unknown): void => void values.push(value));

        press(fixture, PRESS.pick);

        expect(values).toEqual([]);
        expect(fixture.componentInstance.group.controls.pick.touched).toBe(true);
    });
});
