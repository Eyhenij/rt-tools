import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { signal, DebugElement } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { RT_KIT_LOCALE } from '../../../i18n';
import { createRtFixture, el, qa, qaAll, textOf } from '../../../../testing/rt-kit-testing';
import { RtDatePanelComponent } from './rt-date-panel.component';
import { RtDatePanelComponent as RtDatePanelFromEntry } from '../index';

interface IPanel {
    fixture: ComponentFixture<RtDatePanelComponent>;
    picked: string[];
    closed: jest.Mock;
}

function setup(inputs: Readonly<Record<string, unknown>>): IPanel {
    const fixture: ComponentFixture<RtDatePanelComponent> = createRtFixture(RtDatePanelComponent, inputs, {
        providers: [{ provide: RT_KIT_LOCALE, useValue: signal('ru') }],
    });
    const picked: string[] = [];
    const closed: jest.Mock = jest.fn();
    fixture.componentInstance.picked.subscribe((value: string): void => {
        picked.push(value);
    });
    fixture.componentInstance.closed.subscribe(closed);
    return { fixture, picked, closed };
}

function press(fixture: ComponentFixture<RtDatePanelComponent>, target: DebugElement | null): void {
    (target?.nativeElement as HTMLElement).click();
    fixture.detectChanges();
}

function day(fixture: ComponentFixture<RtDatePanelComponent>, iso: string): DebugElement | null {
    return el(fixture, `[qa-dataid="calendar-day"][data-iso="${iso}"]`);
}

function iconButton(fixture: ComponentFixture<RtDatePanelComponent>, id: string): DebugElement | null {
    return el(fixture, `[qa-dataid="${id}"] [qa-dataid="icon-button-control"]`);
}

function cell(fixture: ComponentFixture<RtDatePanelComponent>, id: string, label: string): DebugElement | undefined {
    return qaAll(fixture, id).find((node: DebugElement): boolean => textOf(node) === label);
}

function pressedLabels(fixture: ComponentFixture<RtDatePanelComponent>, id: string): string[] {
    return qaAll(fixture, id)
        .filter((node: DebugElement): boolean => node.nativeElement.getAttribute('aria-pressed') === 'true')
        .map((node: DebugElement): string => textOf(node));
}

describe('RtDatePanelComponent', (): void => {
    beforeEach((): void => {
        jest.useFakeTimers({ now: new Date(2026, 8, 29, 10, 37), doNotFake: ['queueMicrotask', 'requestAnimationFrame'] });
    });

    afterEach((): void => {
        jest.useRealTimers();
    });

    it('SC-UKV-1171 — the entry point gives out the panel the field draws', (): void => {
        expect(RtDatePanelFromEntry).toBe(RtDatePanelComponent);
    });

    it('SC-UKV-421 — the month pages, and its title opens a choice of month and year', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15' });
        expect(textOf(qa(fixture, 'calendar-month-title'))).toBe('Сентябрь 2026');

        press(fixture, iconButton(fixture, 'calendar-next-month'));
        expect(textOf(qa(fixture, 'calendar-month-title'))).toBe('Октябрь 2026');

        press(fixture, qa(fixture, 'calendar-month-title'));
        expect(qa(fixture, 'date-panel-calendar')).toBeNull();
        expect(textOf(qa(fixture, 'date-panel-year'))).toBe('2026');
        expect(qaAll(fixture, 'date-panel-month').length).toBe(12);

        press(fixture, iconButton(fixture, 'date-panel-next-year'));
        expect(textOf(qa(fixture, 'date-panel-year'))).toBe('2027');
        press(fixture, el(fixture, '[qa-dataid="date-panel-month"][data-key="2027-03"]'));

        expect(textOf(qa(fixture, 'calendar-month-title'))).toBe('Март 2027');
    });

    it('SC-UKV-423 — a day click chooses and closes; «Today» chooses today', (): void => {
        const { fixture, picked, closed }: IPanel = setup({ type: 'date', value: '2026-09-15' });

        press(fixture, day(fixture, '2026-09-20'));
        expect(picked).toEqual(['2026-09-20']);
        expect(closed).toHaveBeenCalledTimes(1);

        press(fixture, qa(fixture, 'date-panel-today'));
        expect(picked).toEqual(['2026-09-20', '2026-09-29']);
        expect(qa(fixture, 'date-panel-now')).toBeNull();
    });

    it('SC-UKV-1172 — a date panel without «Today» draws no footer, and a day still chooses', (): void => {
        const { fixture, picked }: IPanel = setup({ type: 'date', value: '2026-03-15', isTodayButtonShown: false });

        expect(day(fixture, '2026-03-20')).not.toBeNull();
        expect(qa(fixture, 'date-panel-today')).toBeNull();
        expect(el(fixture, '.rt-date-panel__footer')).toBeNull();

        press(fixture, day(fixture, '2026-03-20'));
        expect(picked).toEqual(['2026-03-20']);
    });

    it('SC-UKV-1172 — the input touches only the date: other types keep their footer', (): void => {
        const { fixture }: IPanel = setup({ type: 'datetime-local', value: '2026-03-15T09:30', isTodayButtonShown: false });

        expect(qa(fixture, 'date-panel-apply')).not.toBeNull();
    });

    it('SC-UKV-423 — «Today» is switched off when today lies outside the bounds', (): void => {
        const { fixture, picked }: IPanel = setup({ type: 'date', value: '', max: '2026-09-01' });
        const today: HTMLButtonElement = qa(fixture, 'date-panel-today')?.nativeElement as HTMLButtonElement;

        expect(today.disabled).toBe(true);
        today.click();
        expect(picked).toEqual([]);
    });

    it('SC-UKV-424 — the time columns follow the step, and the value changes only at «Done»', (): void => {
        const { fixture, picked, closed }: IPanel = setup({ type: 'time', value: '', minuteStep: 15 });
        expect(qa(fixture, 'date-panel-calendar')).toBeNull();
        expect(qaAll(fixture, 'date-panel-minute').map((node: DebugElement): string => textOf(node))).toEqual(['00', '15', '30', '45']);
        expect((qa(fixture, 'date-panel-done')?.nativeElement as HTMLButtonElement).disabled).toBe(true);

        press(fixture, cell(fixture, 'date-panel-hour', '14') ?? null);
        press(fixture, cell(fixture, 'date-panel-minute', '45') ?? null);
        expect(picked).toEqual([]);
        expect(pressedLabels(fixture, 'date-panel-hour')).toEqual(['14']);

        press(fixture, qa(fixture, 'date-panel-done'));
        expect(picked).toEqual(['14:45']);
        expect(closed).toHaveBeenCalledTimes(1);
    });

    it('SC-UKV-424 — «Now» sets the current time rounded down to the step', (): void => {
        const { fixture, picked }: IPanel = setup({ type: 'time', value: '08:00', minuteStep: 15 });

        press(fixture, qa(fixture, 'date-panel-now'));

        expect(pressedLabels(fixture, 'date-panel-hour')).toEqual(['10']);
        expect(pressedLabels(fixture, 'date-panel-minute')).toEqual(['30']);
        expect(picked).toEqual([]);
    });

    it('SC-UKV-425 — a date with time applies only by «Apply»', (): void => {
        const { fixture, picked }: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00' });
        expect(qa(fixture, 'date-panel-calendar')).not.toBeNull();
        expect(qa(fixture, 'date-panel-time')).not.toBeNull();
        expect(qa(fixture, 'date-panel-tabs')).toBeNull();

        press(fixture, day(fixture, '2026-09-20'));
        press(fixture, cell(fixture, 'date-panel-hour', '14') ?? null);
        expect(picked).toEqual([]);
        expect(day(fixture, '2026-09-20')?.nativeElement.getAttribute('data-state')).toBe('chosen');

        press(fixture, qa(fixture, 'date-panel-apply'));
        expect(picked).toEqual(['2026-09-20T14:00']);
    });

    it('SC-UKV-425 — a new panel starts from the value, not from the dropped draft', (): void => {
        const first: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00' });
        press(first.fixture, day(first.fixture, '2026-09-20'));
        first.fixture.destroy();

        const second: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00' });

        expect(day(second.fixture, '2026-09-15')?.nativeElement.getAttribute('data-state')).toBe('chosen');
        expect(day(second.fixture, '2026-09-20')?.nativeElement.getAttribute('data-state')).toBe('free');
    });

    it('SC-UKV-426 — a draft past the bounds cannot be applied', (): void => {
        const { fixture, picked }: IPanel = setup({ type: 'time', value: '', min: '09:00', max: '18:00', minuteStep: 30 });

        expect((cell(fixture, 'date-panel-hour', '08')?.nativeElement as HTMLButtonElement).disabled).toBe(true);
        press(fixture, cell(fixture, 'date-panel-hour', '17') ?? null);
        press(fixture, cell(fixture, 'date-panel-minute', '30') ?? null);
        expect((qa(fixture, 'date-panel-done')?.nativeElement as HTMLButtonElement).disabled).toBe(false);

        // Час 18 оставляет минуту 30: черновик 18:30 лежит за границей.
        press(fixture, cell(fixture, 'date-panel-hour', '18') ?? null);
        expect((cell(fixture, 'date-panel-minute', '30')?.nativeElement as HTMLButtonElement).disabled).toBe(true);
        expect((qa(fixture, 'date-panel-done')?.nativeElement as HTMLButtonElement).disabled).toBe(true);
        expect(picked).toEqual([]);
    });

    it('SC-UKV-427 — a grid key moves the focus day across months', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-29' });

        (day(fixture, '2026-09-29')?.nativeElement as HTMLElement).dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true })
        );
        fixture.detectChanges();

        expect(textOf(qa(fixture, 'calendar-month-title'))).toBe('Октябрь 2026');
        expect(day(fixture, '2026-10-06')?.nativeElement.getAttribute('tabindex')).toBe('0');
    });

    it('SC-UKV-428 — the sheet layout switches a date with time between the month and the columns', (): void => {
        const { fixture }: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00', sheet: true });
        expect(fixture.nativeElement.classList).toContain('rt-date-panel--sheet');
        const away: (id: string) => boolean = (id: string): boolean =>
            (qa(fixture, id)?.nativeElement as HTMLElement).hasAttribute('data-away');
        expect(away('date-panel-calendar')).toBe(false);
        expect(away('date-panel-time')).toBe(true);
        expect((qa(fixture, 'date-panel-time')?.nativeElement as HTMLElement).hasAttribute('inert')).toBe(true);

        press(fixture, qaAll(fixture, 'toggle-button-group-option')[1]);

        expect(away('date-panel-calendar')).toBe(true);
        expect(away('date-panel-time')).toBe(false);
        expect(fixture.nativeElement.classList).toContain('rt-date-panel--split');
    });

    it('SC-UKV-1800 — the month and year grids also step aside on the «Time» tab', (): void => {
        const { fixture }: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00', sheet: true });
        const hidden: (id: string) => boolean = (id: string): boolean => {
            const node: HTMLElement = qa(fixture, id)?.nativeElement as HTMLElement;

            return node.hasAttribute('data-away') && node.hasAttribute('inert');
        };
        press(fixture, qa(fixture, 'calendar-month-title'));
        press(fixture, qaAll(fixture, 'toggle-button-group-option')[1]);
        expect(hidden('date-panel-months')).toBe(true);

        press(fixture, qaAll(fixture, 'toggle-button-group-option')[0]);
        press(fixture, qa(fixture, 'date-panel-year'));
        press(fixture, qaAll(fixture, 'toggle-button-group-option')[1]);
        expect(hidden('date-panel-years')).toBe(true);
    });

    it('SC-UKV-422 — the input now sets today and the moment of «Now»', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-03-15', now: new Date(2026, 2, 10, 18, 44) });

        expect(el(fixture, '[qa-dataid="calendar-day"][data-today]')?.nativeElement.getAttribute('data-iso')).toBe('2026-03-10');
    });

    it('SC-UKV-429 — the weekday names follow the locale of the application and start with a capital', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15' });

        expect(textOf(qaAll(fixture, 'calendar-weekday')[0])).toBe('Пн');
    });

    it('SC-UKV-1173 — days of the neighbouring months fill the weeks, pale and not pressable', (): void => {
        // Сентябрь 2026 начинается во вторник и кончается в среду: один день августа, четыре октября.
        const { fixture, picked }: IPanel = setup({ type: 'date', value: '2026-09-15', min: '2026-09-01' });
        const outside: DebugElement[] = qaAll(fixture, 'calendar-outside-day');

        expect(outside.map((node: DebugElement): string => node.nativeElement.getAttribute('data-iso'))).toEqual([
            '2026-08-31',
            '2026-10-01',
            '2026-10-02',
            '2026-10-03',
            '2026-10-04',
        ]);
        expect(outside[0].nativeElement.tagName).toBe('SPAN');
        expect(outside[0].nativeElement.hasAttribute('data-crossed')).toBe(true);
        expect(outside[1].nativeElement.hasAttribute('data-crossed')).toBe(false);

        press(fixture, outside[1]);
        expect(picked).toEqual([]);
    });

    it('SC-UKV-1174 — a day of the month outside the bounds is crossed out and switched off', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15', min: '2026-09-10' });

        expect(day(fixture, '2026-09-09')?.nativeElement.getAttribute('data-state')).toBe('busy');
        expect((day(fixture, '2026-09-09')?.nativeElement as HTMLButtonElement).disabled).toBe(true);
        expect(day(fixture, '2026-09-10')?.nativeElement.getAttribute('data-state')).toBe('free');
    });

    it('SC-UKV-1175 — each time column carries its title above it', (): void => {
        const { fixture }: IPanel = setup({ type: 'time', value: '09:00' });

        expect(textOf(qa(fixture, 'date-panel-hours-title'))).toBe(
            qa(fixture, 'date-panel-hours')?.nativeElement.getAttribute('aria-label')
        );
        expect(textOf(qa(fixture, 'date-panel-minutes-title'))).toBe(
            qa(fixture, 'date-panel-minutes')?.nativeElement.getAttribute('aria-label')
        );
        expect(textOf(qa(fixture, 'date-panel-hours-title'))).not.toBe('');
    });

    it('SC-UKV-1176 — the popover of a date with time has «Now» and «Reset» in the footer', (): void => {
        const { fixture, picked, closed }: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00' });

        press(fixture, qa(fixture, 'date-panel-now'));
        expect(day(fixture, '2026-09-29')?.nativeElement.getAttribute('data-state')).toBe('chosen');
        expect(pressedLabels(fixture, 'date-panel-hour')).toEqual(['10']);
        expect(picked).toEqual([]);

        press(fixture, qa(fixture, 'date-panel-reset'));
        expect(picked).toEqual(['']);
        expect(closed).toHaveBeenCalledTimes(1);
    });

    it('SC-UKV-1177 — the sheet of a date with time shows the chosen value in the footer', (): void => {
        const { fixture }: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00', sheet: true });

        expect(qa(fixture, 'date-panel-value')).not.toBeNull();
        expect(textOf(qa(fixture, 'date-panel-value'))).toBe('15.09.2026, 09:00');
        expect(qa(fixture, 'date-panel-now')).toBeNull();
        expect(qa(fixture, 'date-panel-reset')).toBeNull();
    });

    it('SC-UKV-1178 — «Now» and «Reset» of the popover are text buttons in the action colour', (): void => {
        const { fixture }: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00' });

        for (const id of ['date-panel-now', 'date-panel-reset']) {
            const classes: DOMTokenList = (qa(fixture, id)?.nativeElement as HTMLElement).classList;
            expect(classes).toContain('rt-button--text');
            expect(classes).not.toContain('rt-button--secondary');
        }
    });

    it('SC-UKV-1179 — the switch «Date | Time» of the sheet is of the middle size and not stretched', (): void => {
        const { fixture }: IPanel = setup({ type: 'datetime-local', value: '2026-09-15T09:00', sheet: true });
        const classes: DOMTokenList = (qa(fixture, 'date-panel-tabs')?.nativeElement as HTMLElement).classList;

        expect(classes).toContain('rt-toggle-button-group--md');
        expect(classes).not.toContain('rt-toggle-button-group--full-width');
    });

    it('SC-UKV-1180 — the month arrows have no backing', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15' });
        const control: HTMLElement = iconButton(fixture, 'calendar-prev-month')?.nativeElement as HTMLElement;

        expect(control).toBeTruthy();
        expect(control.className).toMatch(/--ghost\b/);
        expect(control.className).not.toMatch(/--secondary\b/);

        press(fixture, qa(fixture, 'calendar-month-title'));
        const yearArrow: HTMLElement = iconButton(fixture, 'date-panel-prev-year')?.nativeElement as HTMLElement;

        expect(yearArrow).toBeTruthy();
        expect(yearArrow.className).toMatch(/--ghost\b/);
        expect(yearArrow.className).not.toMatch(/--secondary\b/);
    });

    /* Раскладку и цвета среда спеков не считает, поэтому проверяются правила в стилях панели; вид на
       экране закрывают кадры историй DatePanelOpening. */
    it('SC-UKV-1181 — a time cell is a strip of the column with the number at its left edge, set off by a line', (): void => {
        const styles: string = readFileSync(join(__dirname, 'rt-date-panel.component.scss'), 'utf8');
        const start: number = styles.indexOf('&__column &__cell {');
        const cellRule: string = styles.slice(start, styles.indexOf('&__footer', start));

        expect(start).toBeGreaterThan(-1);
        expect(cellRule).toContain('text-align: start;');
        expect(cellRule).toContain('background: var(--rt-color-action-primary-subtle);');
        expect(styles).toContain('&__time:not(:first-child) {');
        expect(styles).toContain('border-inline-start: var(--rt-date-panel-divider-width) solid var(--rt-color-border-subtle);');
    });

    it('SC-UKV-1182 — the number of today is in the action colour and semibold until the day is chosen', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15' });
        const styles: string = readFileSync(join(__dirname, '../../calendar/rt-calendar.component.scss'), 'utf8');

        expect(el(fixture, '[qa-dataid="calendar-day"][data-today]')).not.toBeNull();
        expect(styles).toContain(
            "&[data-today]:not([data-state='start'], [data-state='end'], [data-state='chosen'], [data-state='in-range']) {"
        );
        expect(styles).toContain('&__day[data-today] &__day-num {');
    });

    /** Открыть сетку годов из сетки месяцев значения. */
    function openYears(fixture: ComponentFixture<RtDatePanelComponent>): void {
        press(fixture, qa(fixture, 'calendar-month-title'));
        press(fixture, qa(fixture, 'date-panel-year'));
    }

    function yearKeys(fixture: ComponentFixture<RtDatePanelComponent>): string[] {
        return qaAll(fixture, 'date-panel-year-cell').map((node: DebugElement): string => textOf(node));
    }

    it('SC-UKV-1146 — the year in the month grid header opens the year grid', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15' });
        openYears(fixture);

        expect(qa(fixture, 'date-panel-months')).toBeNull();
        expect(textOf(qa(fixture, 'date-panel-span'))).toBe('2024 – 2035');
        expect(yearKeys(fixture)).toEqual(['2024', '2025', '2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033', '2034', '2035']);
    });

    it('SC-UKV-1147 — the arrows page the span by twelve years', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15' });
        openYears(fixture);

        press(fixture, iconButton(fixture, 'date-panel-next-years'));
        expect(textOf(qa(fixture, 'date-panel-span'))).toBe('2036 – 2047');
        press(fixture, iconButton(fixture, 'date-panel-prev-years'));
        press(fixture, iconButton(fixture, 'date-panel-prev-years'));
        expect(textOf(qa(fixture, 'date-panel-span'))).toBe('2012 – 2023');
    });

    it('SC-UKV-1148 — a year outside the bounds is unavailable, and the back arrow is off', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15', min: '2026-01-01' });
        openYears(fixture);

        expect(cell(fixture, 'date-panel-year-cell', '2025')?.nativeElement.disabled).toBe(true);
        expect(cell(fixture, 'date-panel-year-cell', '2026')?.nativeElement.disabled).toBe(false);
        expect(iconButton(fixture, 'date-panel-prev-years')?.nativeElement.disabled).toBe(true);
    });

    it('SC-UKV-1149 — the chosen year is filled and the current year is outlined', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2027-03-15' });
        openYears(fixture);

        expect(pressedLabels(fixture, 'date-panel-year-cell')).toEqual(['2027']);
        expect(el(fixture, '[qa-dataid="date-panel-year-cell"][data-current]')?.nativeElement.getAttribute('data-key')).toBe('2026');
    });

    it('SC-UKV-1149 — the current month is outlined in the month grid', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-03-15' });
        press(fixture, qa(fixture, 'calendar-month-title'));

        expect(el(fixture, '[qa-dataid="date-panel-month"][data-current]')?.nativeElement.getAttribute('data-key')).toBe('2026-09');
    });

    it('SC-UKV-1150 — a picked year opens the month grid of that year', (): void => {
        const { fixture }: IPanel = setup({ type: 'date', value: '2026-09-15' });
        openYears(fixture);

        press(fixture, cell(fixture, 'date-panel-year-cell', '2030') ?? null);
        expect(qa(fixture, 'date-panel-years')).toBeNull();
        expect(textOf(qa(fixture, 'date-panel-year'))).toBe('2030');
        expect(qa(fixture, 'date-panel-month')?.nativeElement.getAttribute('data-key')).toBe('2030-01');
    });

    it('SC-UKV-1154 — Escape in a grid returns one view back, in the days it closes', (): void => {
        const { fixture, closed }: IPanel = setup({ type: 'date', value: '2026-09-15' });
        openYears(fixture);
        const escape: () => void = (): void => {
            fixture.nativeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
            fixture.detectChanges();
        };

        escape();
        expect(qa(fixture, 'date-panel-months')).not.toBeNull();
        escape();
        expect(qa(fixture, 'date-panel-calendar')).not.toBeNull();
        expect(closed).not.toHaveBeenCalled();
        escape();
        expect(closed).toHaveBeenCalledTimes(1);
    });

    /* Раскладку среда спеков не считает, поэтому проверяется правило шторки в стилях панели;
       сам отступ на экране закрывает кадр истории Sheet. */
    it('SC-UKV-1155 — в шторке панель держит боковой отступ шапки и подвала шторки', () => {
        const styles: string = readFileSync(join(__dirname, 'rt-date-panel.component.scss'), 'utf8');
        const start: number = styles.indexOf('&--sheet {');
        const sheet: string = styles.slice(start, styles.indexOf('}', start));

        expect(start).toBeGreaterThan(-1);
        expect(sheet).toContain('padding-inline: var(--rt-space-5);');
    });

    // Шторка с отложенным применением; сегодня по часам спеков — 29.09.2026.
    function sheetPanel(value: string, extra: Readonly<Record<string, unknown>> = {}): IPanel {
        return setup({ type: 'date', value, sheet: true, applyOutside: true, ...extra });
    }

    function todayOf(panel: IPanel): HTMLButtonElement {
        return qa(panel.fixture, 'date-panel-today')?.nativeElement as HTMLButtonElement;
    }
    it.each<[string, string, number]>([
        ['SC-UKV-2263 — без выбранного дня', '', 3],
        ['SC-UKV-2263 — с выбранным сегодняшним днём', '2026-09-29', 2],
        ['SC-UKV-2263 — с другим днём текущего месяца', '2026-09-10', 1],
        ['SC-UKV-2263 — из сетки месяцев другого года', '2026-09-29', 0],
    ])('%s «Сегодня» показывает дни текущего месяца и отмечает сегодня', (_: string, value: string, pages: number): void => {
        const { fixture, picked }: IPanel = sheetPanel(value);
        const away: string[] = pages > 0 ? Array(pages).fill('calendar-next-month') : ['calendar-month-title', 'date-panel-next-year'];
        away.forEach((id: string): void => press(fixture, iconButton(fixture, id) ?? qa(fixture, id)));
        press(fixture, qa(fixture, 'date-panel-today'));

        expect(textOf(qa(fixture, 'calendar-month-title'))).toBe('Сентябрь 2026');
        expect(pressedLabels(fixture, 'calendar-day')).toEqual(['29']);
        expect(picked).toEqual([]);
    });

    it('SC-UKV-2263 — сегодня за границами: «Сегодня» в шторке выключено', (): void => {
        expect(todayOf(sheetPanel('', { min: '2026-10-01' })).disabled).toBe(true);
    });

    it('SC-UKV-2264 — в шторке «Сегодня» — outlined-кнопка среднего размера на всю ширину, в поповере — малая текстовая, без кнопки снаружи строки даты нет', (): void => {
        const look: (panel: IPanel) => string = (panel: IPanel): string =>
            Array.from(todayOf(panel).classList)
                .filter((name: string): boolean => /--(outlined|text|sm)$/.test(name))
                .join(' ');
        const styles: string = readFileSync(join(__dirname, 'rt-date-panel.component.scss'), 'utf8');
        expect(qa(setup({ type: 'date', value: '', sheet: true }).fixture, 'date-panel-info')).toBeNull();
        expect(look(sheetPanel(''))).toBe('rt-button--outlined');
        expect(look(setup({ type: 'date', value: '' }))).toMatch(/^(rt-button--text rt-button--sm|rt-button--sm rt-button--text)$/);
        expect(styles).toMatch(/&--sheet &__today \{[^}]*inline-size: 100%;/);
    });
});
