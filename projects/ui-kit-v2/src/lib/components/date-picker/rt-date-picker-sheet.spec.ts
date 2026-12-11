import { signal, Provider } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { RT_KIT_LOCALE } from '../../i18n';
import { BreakpointsService } from '../../platform';
import { createRtFixture, el, qa, textOf } from '../../../testing/rt-kit-testing';
import { RtDatePickerComponent } from './rt-date-picker.component';
import { IRtDatePicker } from './rt-date-picker.model';

const RU_LOCALE: Provider = { provide: RT_KIT_LOCALE, useValue: signal('ru') };

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class NarrowBreakpointsService {
    public readonly viewportNarrow: () => boolean = (): boolean => true;
    public readonly phone: () => boolean = (): boolean => true;
}

type TFixture = ComponentFixture<RtDatePickerComponent>;

/** Сколько барабан ждёт без прокрутки, прежде чем счесть значение выбранным, — с запасом. */
const WHEEL_WAIT_MS: number = 200;
/** Высота строки барабана в окружении без раскладки. */
const ROW_PX: number = 40;
const HOURS: number = 24;

function settle(fixture: TFixture): void {
    fixture.detectChanges();
    fixture.detectChanges();
}

/** Поле на узком экране с открытой шторкой. */
function openSheet(type: IRtDatePicker.Type, value: string): TFixture {
    const fixture: TFixture = createRtFixture(
        RtDatePickerComponent,
        { type },
        { providers: [RU_LOCALE, { provide: BreakpointsService, useClass: NarrowBreakpointsService }] }
    );
    fixture.componentInstance.writeValue(value);
    (el(fixture, '[qa-dataid="date-picker-open"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
    settle(fixture);

    return fixture;
}

function node(fixture: TFixture, id: string): HTMLElement | null {
    return (qa(fixture, id)?.nativeElement as HTMLElement | undefined) ?? null;
}

function press(fixture: TFixture, id: string): void {
    const found: HTMLElement = node(fixture, id) as HTMLElement;
    (found.querySelector('button') ?? found).click();
    settle(fixture);
}

/** Прокручивает барабан к значению с этим номером и ждёт, пока он остановится. */
function spin(fixture: TFixture, id: string, index: number): void {
    const column: HTMLElement = node(fixture, id) as HTMLElement;
    column.scrollTop = index * ROW_PX;
    column.dispatchEvent(new Event('scroll'));
    jest.advanceTimersByTime(WHEEL_WAIT_MS);
    settle(fixture);
}

/** Значение поля, каким его видит человек: текст в поле. */
function written(fixture: TFixture): string {
    return (node(fixture, 'date-picker-control') as HTMLInputElement).value;
}

function sheetOpen(fixture: TFixture): boolean {
    return (node(fixture, 'date-picker-sheet') as HTMLElement).classList.contains('rt-bottom-sheet--open');
}

describe('RtDatePickerComponent — шторка: действие в подвале, барабан времени, вопрос перед закрытием', (): void => {
    beforeEach((): void => {
        jest.useFakeTimers();
    });

    afterEach((): void => {
        jest.useRealTimers();
    });

    it('SC-UKV-1760 — у времени «Готово» стоит в подвале шторки, в подвале панели остаётся «Сейчас»', (): void => {
        const fixture: TFixture = openSheet('time', '09:30');

        expect(textOf(qa(fixture, 'date-picker-sheet-apply'))).toBe('Done');
        expect(node(fixture, 'date-picker-sheet-apply')?.closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
        expect(node(fixture, 'date-panel-done')).toBeNull();
        expect(node(fixture, 'date-panel-now')).not.toBeNull();
    });

    it('SC-UKV-1760 — у даты со временем и у даты без времени «Применить» стоит в подвале шторки', (): void => {
        const withTime: TFixture = openSheet('datetime-local', '2026-09-27T09:30');
        expect(textOf(qa(withTime, 'date-picker-sheet-apply'))).toBe('Apply');
        expect(node(withTime, 'date-panel-apply')).toBeNull();

        const dateOnly: TFixture = openSheet('date', '2026-09-27');
        expect(textOf(qa(dateOnly, 'date-picker-sheet-apply'))).toBe('Apply');
        expect(node(dateOnly, 'date-picker-sheet-apply')?.closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
    });

    it('SC-UKV-1762 — выбран час, остановившийся под полосой барабана; кнопка в подвале пишет значение и закрывает', (): void => {
        const fixture: TFixture = openSheet('time', '09:30');

        spin(fixture, 'date-panel-hours', 11);
        press(fixture, 'date-picker-sheet-apply');

        expect(written(fixture)).toBe('11:30');
        expect(sheetOpen(fixture)).toBe(false);
    });

    it('SC-UKV-1762 — час за границей барабан не принимает: значение остаётся прежним', (): void => {
        const fixture: TFixture = createRtFixture(
            RtDatePickerComponent,
            { type: 'time', max: '10:00' },
            { providers: [RU_LOCALE, { provide: BreakpointsService, useClass: NarrowBreakpointsService }] }
        );
        fixture.componentInstance.writeValue('09:30');
        (el(fixture, '[qa-dataid="date-picker-open"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
        settle(fixture);

        spin(fixture, 'date-panel-hours', 15);
        press(fixture, 'date-picker-sheet-apply');

        expect(written(fixture)).toBe('09:30');
    });

    it('SC-UKV-1761 — шторка с изменённым и не применённым временем перед закрытием спрашивает; «Применить» пишет значение', (): void => {
        const fixture: TFixture = openSheet('time', '09:30');
        spin(fixture, 'date-panel-minutes', 0);

        press(fixture, 'bottom-sheet-close');

        expect(node(fixture, 'bottom-sheet-confirm')).not.toBeNull();
        expect(sheetOpen(fixture)).toBe(true);

        press(fixture, 'bottom-sheet-confirm-apply');

        expect(written(fixture)).toBe('09:00');
        expect(sheetOpen(fixture)).toBe(false);
    });

    it('SC-UKV-1761 — «Не применять» закрывает шторку и значения не меняет; без изменений шторка закрывается сразу', (): void => {
        const changed: TFixture = openSheet('time', '09:30');
        spin(changed, 'date-panel-minutes', 0);
        press(changed, 'bottom-sheet-close');
        press(changed, 'bottom-sheet-confirm-discard');

        expect(written(changed)).toBe('09:30');
        expect(sheetOpen(changed)).toBe(false);

        const untouched: TFixture = openSheet('time', '09:30');
        press(untouched, 'bottom-sheet-close');

        expect(node(untouched, 'bottom-sheet-confirm')).toBeNull();
        expect(sheetOpen(untouched)).toBe(false);
    });

    it('SC-UKV-1761 — Escape внутри панели шторку мимо вопроса не закрывает', (): void => {
        const fixture: TFixture = openSheet('time', '09:30');
        spin(fixture, 'date-panel-minutes', 0);

        (node(fixture, 'date-panel-hours') as HTMLElement).dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
        );
        settle(fixture);

        expect(node(fixture, 'bottom-sheet-confirm')).not.toBeNull();
        expect(sheetOpen(fixture)).toBe(true);
        expect(written(fixture)).toBe('09:30');
    });

    it('SC-UKV-1770 — минута не по шагу стоит в барабане своей строкой под полосой', (): void => {
        const fixture: TFixture = openSheet('time', '09:37');
        const minutes: HTMLElement = node(fixture, 'date-panel-minutes') as HTMLElement;
        const labels: string[] = Array.from(minutes.querySelectorAll('[qa-dataid="date-panel-minute"]')).map(
            (cell: Element): string => cell.textContent?.trim() ?? ''
        );

        expect(minutes.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('37');
        expect(labels.slice(7, 10)).toEqual(['35', '37', '40']);
    });

    it('SC-UKV-1771 — Tab в барабане стоит только на выбранном значении, стрелки сдвигают выбор по кругу', (): void => {
        const fixture: TFixture = openSheet('time', '00:30');
        const hours: HTMLElement = node(fixture, 'date-panel-hours') as HTMLElement;
        const key: (name: string) => void = (name: string): void => {
            hours.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
            settle(fixture);
        };
        const chosen: () => string = (): string => hours.querySelector('[aria-pressed="true"]')?.textContent?.trim() ?? '';

        expect(hours.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
        expect(hours.querySelector('[tabindex="0"]')?.getAttribute('aria-pressed')).toBe('true');

        key('ArrowUp');
        expect(chosen()).toBe('23');

        key('ArrowDown');
        key('ArrowDown');
        expect(chosen()).toBe('01');
    });

    it('SC-UKV-1769 — у даты со временем стартовое время считается по границам выбранного дня', (): void => {
        jest.setSystemTime(new Date(2026, 8, 27, 14, 37));
        const fixture: TFixture = createRtFixture(
            RtDatePickerComponent,
            { type: 'datetime-local', min: '2026-09-27T14:40' },
            { providers: [RU_LOCALE, { provide: BreakpointsService, useClass: NarrowBreakpointsService }] }
        );
        (el(fixture, '[qa-dataid="date-picker-open"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
        settle(fixture);

        (el(fixture, '[qa-dataid="calendar-day"]:not([disabled])')?.nativeElement as HTMLElement).click();
        settle(fixture);
        press(fixture, 'date-picker-sheet-apply');

        expect(written(fixture)).toContain('14:40');
    });

    it('SC-UKV-1768 — барабан крутится по кругу: за 23 идёт 00, и остановившись, колонка встаёт в домашний круг', (): void => {
        const fixture: TFixture = openSheet('time', '23:30');
        const column: HTMLElement = node(fixture, 'date-panel-hours') as HTMLElement;
        const home: number = column.children.length / 2 - HOURS / 2;

        expect(column.children.length).toBeGreaterThan(HOURS);

        spin(fixture, 'date-panel-hours', home + HOURS);

        expect(column.scrollTop).toBe(home * ROW_PX);
        expect(column.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('00');
        expect(column.querySelectorAll('[qa-dataid="date-panel-hour"]')).toHaveLength(HOURS);

        press(fixture, 'date-picker-sheet-apply');
        expect(written(fixture)).toBe('00:30');
    });

    it('SC-UKV-1769 — у поля без значения барабан начинает с текущего времени; оно одно вопроса не вызывает, «Готово» его пишет', (): void => {
        jest.setSystemTime(new Date(2026, 8, 27, 14, 37));
        const fixture: TFixture = openSheet('time', '');

        expect(node(fixture, 'date-panel-hours')?.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('14');
        expect(node(fixture, 'date-panel-minutes')?.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('35');

        press(fixture, 'bottom-sheet-close');
        expect(node(fixture, 'bottom-sheet-confirm')).toBeNull();
        expect(written(fixture)).toBe('');

        const again: TFixture = openSheet('time', '');
        press(again, 'date-picker-sheet-apply');
        expect(written(again)).toBe('14:35');
    });

    it('SC-UKV-1769 — со входом `timeStart="midnight"` барабан начинает с 00:00', (): void => {
        jest.setSystemTime(new Date(2026, 8, 27, 14, 37));
        const fixture: TFixture = createRtFixture(
            RtDatePickerComponent,
            { type: 'time', timeStart: 'midnight' },
            { providers: [RU_LOCALE, { provide: BreakpointsService, useClass: NarrowBreakpointsService }] }
        );
        (el(fixture, '[qa-dataid="date-picker-open"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
        settle(fixture);

        expect(node(fixture, 'date-panel-hours')?.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('00');
        expect(node(fixture, 'date-panel-minutes')?.querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('00');
    });
});

/** Подмена наблюдателя ширины для экрана шире телефона. */
class WideBreakpointsService {
    public readonly viewportNarrow: () => boolean = (): boolean => false;
    public readonly phone: () => boolean = (): boolean => false;
}

function field(type: IRtDatePicker.Type, wide: boolean, inputs: Record<string, unknown> = {}): TFixture {
    const fixture: TFixture = createRtFixture(
        RtDatePickerComponent,
        { type, ...inputs },
        { providers: [RU_LOCALE, { provide: BreakpointsService, useClass: wide ? WideBreakpointsService : NarrowBreakpointsService }] }
    );
    settle(fixture);

    return fixture;
}

function control(fixture: TFixture): HTMLInputElement {
    return node(fixture, 'date-picker-control') as HTMLInputElement;
}

function tapField(fixture: TFixture): void {
    control(fixture).click();
    settle(fixture);
}

function typeInto(fixture: TFixture, text: string): void {
    const input: HTMLInputElement = control(fixture);
    input.value = text;
    input.dispatchEvent(new Event('input'));
    settle(fixture);
}

describe('RtDatePickerComponent — касание поля открывает шторку', (): void => {
    it.each<IRtDatePicker.Type>(['date', 'time', 'datetime-local'])(
        'SC-UKV-2252 — у типа %s касание поля открывает шторку, поле только для чтения и без клавиатуры',
        (type: IRtDatePicker.Type): void => {
            const fixture: TFixture = field(type, false);

            expect(control(fixture).readOnly).toBe(true);
            expect(control(fixture).getAttribute('inputmode')).toBe('none');
            expect(control(fixture).getAttribute('aria-haspopup')).toBe('dialog');

            tapField(fixture);

            expect(sheetOpen(fixture)).toBe(true);
        }
    );

    it('SC-UKV-2252 — значок открывает шторку, крестик очищает поле, шторку не открывая', (): void => {
        const byIcon: TFixture = field('date', false);
        (el(byIcon, '[qa-dataid="date-picker-open"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
        settle(byIcon);
        expect(sheetOpen(byIcon)).toBe(true);

        const byCross: TFixture = field('date', false, { clearable: true });
        byCross.componentInstance.writeValue('2026-09-27');
        settle(byCross);
        (el(byCross, '[qa-dataid="date-picker-clear"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
        settle(byCross);

        expect(written(byCross)).toBe('');
        expect(sheetOpen(byCross)).toBe(false);
    });

    it('SC-UKV-2252 — выключенное поле касанием шторку не открывает', (): void => {
        const fixture: TFixture = field('date', false);
        fixture.componentInstance.setDisabledState(true);
        settle(fixture);

        control(fixture).dispatchEvent(new MouseEvent('click', { bubbles: true }));
        settle(fixture);

        expect(sheetOpen(fixture)).toBe(false);
    });

    it('SC-UKV-2252 — на телефоне со входом `sheet="false"` поле принимает набор, касание шторку не открывает', (): void => {
        const fixture: TFixture = field('date', false, { sheet: false });

        expect(control(fixture).readOnly).toBe(false);
        expect(control(fixture).getAttribute('inputmode')).toBe('numeric');
        expect(node(fixture, 'date-picker-sheet')).toBeNull();

        const changes: jest.Mock = jest.fn();
        fixture.componentInstance.registerOnChange(changes);
        typeInto(fixture, '27.09.2026');

        expect(changes).toHaveBeenLastCalledWith('2026-09-27');
    });

    it('SC-UKV-2252 — шире телефона поле принимает набор, как раньше', (): void => {
        const fixture: TFixture = field('date', true);

        expect(control(fixture).readOnly).toBe(false);
        expect(control(fixture).getAttribute('aria-haspopup')).toBeNull();
        expect(control(fixture).getAttribute('inputmode')).toBe('numeric');

        tapField(fixture);
        expect(node(fixture, 'date-picker-sheet')).toBeNull();

        const changes: jest.Mock = jest.fn();
        fixture.componentInstance.registerOnChange(changes);
        typeInto(fixture, '27.09.2026');
        expect(changes).toHaveBeenLastCalledWith('2026-09-27');
    });
});
