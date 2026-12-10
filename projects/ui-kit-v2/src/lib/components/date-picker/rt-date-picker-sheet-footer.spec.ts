import { signal, Provider, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RT_KIT_LOCALE } from '../../i18n';
import { BreakpointsService } from '../../platform';
import { createRtFixture, el, qa, textOf } from '../../../testing/rt-kit-testing';
import { RtDatePanelComponent } from './panel/rt-date-panel.component';
import { RtDatePickerComponent } from './rt-date-picker.component';
import { IRtDatePicker } from './rt-date-picker.model';

const RU_LOCALE: Provider = { provide: RT_KIT_LOCALE, useValue: signal('ru') };

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class NarrowBreakpointsService {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = signal<boolean>(true);
}

type TFixture = ComponentFixture<RtDatePickerComponent>;

function settle(fixture: TFixture): void {
    fixture.detectChanges();
    fixture.detectChanges();
}

function field(type: IRtDatePicker.Type, value: string): TFixture {
    const fixture: TFixture = createRtFixture(
        RtDatePickerComponent,
        { type },
        { providers: [RU_LOCALE, { provide: BreakpointsService, useClass: NarrowBreakpointsService }] }
    );
    fixture.componentInstance.writeValue(value);
    settle(fixture);
    return fixture;
}

function openSheet(fixture: TFixture): void {
    (el(fixture, '[qa-dataid="date-picker-open"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
    settle(fixture);
}

function node(fixture: TFixture, id: string): HTMLElement | null {
    return (qa(fixture, id)?.nativeElement as HTMLElement | undefined) ?? null;
}

function press(fixture: TFixture, id: string): void {
    const found: HTMLElement = node(fixture, id) as HTMLElement;
    (found.querySelector('button') ?? found).click();
    settle(fixture);
}

function tapDay(fixture: TFixture, iso: string): void {
    (el(fixture, `[qa-dataid="calendar-day"][data-iso="${iso}"]`)?.nativeElement as HTMLElement).click();
    settle(fixture);
}

function apply(fixture: TFixture): HTMLButtonElement {
    return node(fixture, 'date-picker-sheet-apply') as HTMLButtonElement;
}

/** Справка шторки: у даты без времени она стоит в панели над «Сегодня», у остальных — в подвале. */
function info(fixture: TFixture): string {
    return textOf(qa(fixture, 'date-panel-info') ?? qa(fixture, 'date-picker-sheet-info'));
}

/** Значение поля, каким его видит человек: текст в поле. */
function written(fixture: TFixture): string {
    return (node(fixture, 'date-picker-control') as HTMLInputElement).value;
}

function sheetOpen(fixture: TFixture): boolean {
    return (node(fixture, 'date-picker-sheet') as HTMLElement).classList.contains('rt-bottom-sheet--open');
}

describe('RtDatePickerComponent — подвал шторки: главная кнопка, справка, отметка дня', (): void => {
    beforeEach((): void => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date(2026, 8, 15, 10, 0));
    });

    afterEach((): void => {
        jest.useRealTimers();
    });

    it('SC-UKV-1944 — у даты со временем «Применить» в подвале и день со временем над ней, у времени «Готово» и время над ней', (): void => {
        const withTime: TFixture = field('datetime-local', '2026-09-27T09:30');
        openSheet(withTime);

        expect(textOf(qa(withTime, 'date-picker-sheet-apply'))).toBe('Apply');
        expect(apply(withTime).closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
        expect(node(withTime, 'date-picker-sheet-info')?.closest('[qa-dataid="bottom-sheet-info"]')).not.toBeNull();
        expect(info(withTime)).toBe('27.09.2026, 09:30');
        expect(el(withTime, '[qa-dataid="bottom-sheet-action"] [rtButton]')).toBeNull();

        const time: TFixture = field('time', '09:30');
        openSheet(time);

        expect(textOf(qa(time, 'date-picker-sheet-apply'))).toBe('Done');
        expect(apply(time).closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
        const timeInfo: HTMLElement | null = node(time, 'date-picker-sheet-info');
        expect(timeInfo).not.toBeNull();
        expect(timeInfo?.closest('[qa-dataid="bottom-sheet-info"]')).not.toBeNull();
        expect(info(time)).toBe('09:30');
        expect(el(time, '[qa-dataid="bottom-sheet-action"] [rtButton]')).toBeNull();
    });

    it('SC-UKV-1945 — дата без времени: «Дата не выбрана» и выключенная «Применить», касание дня отмечает его в той же строке', (): void => {
        const fixture: TFixture = field('date', '');
        openSheet(fixture);
        const line: HTMLElement | null = node(fixture, 'date-panel-info');

        expect(node(fixture, 'date-picker-sheet-info')).toBeNull();
        expect(info(fixture)).toBe('No date chosen');
        expect(apply(fixture).disabled).toBe(true);

        tapDay(fixture, '2026-09-20');

        expect(node(fixture, 'date-panel-info')).toBe(line);
        expect(info(fixture)).toBe('20.09.2026');
        expect(apply(fixture).disabled).toBe(false);
        expect(sheetOpen(fixture)).toBe(true);
        expect(written(fixture)).toBe('');
    });

    it('SC-UKV-1946 — отмеченный день перед закрытием спрашивает, «не применять» оставляет прежнее, «Применить» пишет новый', (): void => {
        const fixture: TFixture = field('date', '2026-09-10');
        openSheet(fixture);
        tapDay(fixture, '2026-09-20');

        press(fixture, 'bottom-sheet-close');
        expect(node(fixture, 'bottom-sheet-confirm')).not.toBeNull();
        press(fixture, 'bottom-sheet-confirm-discard');

        expect(sheetOpen(fixture)).toBe(false);
        expect(written(fixture)).toBe('10.09.2026');

        openSheet(fixture);
        expect(el(fixture, '[qa-dataid="calendar-day"][data-iso="2026-09-10"]')?.nativeElement.getAttribute('aria-pressed')).toBe('true');
        tapDay(fixture, '2026-09-22');
        press(fixture, 'date-picker-sheet-apply');

        expect(written(fixture)).toBe('22.09.2026');
        expect(sheetOpen(fixture)).toBe(false);
    });

    it('SC-UKV-1993 — «Применить» на дне, равном значению поля, закрывает шторку без изменения', (): void => {
        const fixture: TFixture = field('date', '2026-09-10');
        const changes: string[] = [];
        fixture.componentInstance.registerOnChange((next: string): void => {
            changes.push(next);
        });
        openSheet(fixture);

        expect(apply(fixture).disabled).toBe(false);
        press(fixture, 'date-picker-sheet-apply');

        expect(sheetOpen(fixture)).toBe(false);
        expect(changes).toEqual([]);
        expect(written(fixture)).toBe('10.09.2026');

        const withTime: TFixture = field('datetime-local', '2026-09-10T10:00');
        const timeChanges: string[] = [];
        withTime.componentInstance.registerOnChange((next: string): void => {
            timeChanges.push(next);
        });
        openSheet(withTime);
        press(withTime, 'date-picker-sheet-apply');

        expect(timeChanges).toEqual([]);
    });

    it('SC-UKV-1993 — «Применить» на прежнем значении возвращает полю его текст после ошибки набора', (): void => {
        const fixture: TFixture = field('date', '2026-09-10');
        const changes: string[] = [];
        fixture.componentInstance.registerOnChange((next: string): void => {
            changes.push(next);
        });
        const control: HTMLInputElement = node(fixture, 'date-picker-control') as HTMLInputElement;
        control.value = '10.09.20x6';
        control.dispatchEvent(new Event('input'));
        control.dispatchEvent(new Event('blur'));
        settle(fixture);

        openSheet(fixture);
        press(fixture, 'date-picker-sheet-apply');

        expect(written(fixture)).toBe('10.09.2026');
        expect(control.getAttribute('aria-invalid')).toBeNull();
        expect(changes).toEqual([]);
    });

    it('SC-UKV-1962 — «Сегодня» и «Сейчас» стоят в панели над подвалом, в подвале только справка и главная кнопка', (): void => {
        const date: TFixture = field('date', '');
        openSheet(date);

        expect(node(date, 'date-panel-today')?.closest('[qa-dataid="bottom-sheet-body"]')).not.toBeNull();
        expect(Array.from(el(date, '[qa-dataid="bottom-sheet-footer"]')?.nativeElement.querySelectorAll('button') ?? [])).toEqual([
            apply(date),
        ]);

        const time: TFixture = field('time', '09:30');
        openSheet(time);

        expect(node(time, 'date-panel-now')?.closest('[qa-dataid="bottom-sheet-body"]')).not.toBeNull();
        expect(el(time, '[qa-dataid="bottom-sheet-header"] [qa-dataid="date-panel-now"]')).toBeNull();
    });

    it('SC-UKV-2159 — окно стало шире и снова уже: шторка даты сама не открывается', (): void => {
        const fixture: TFixture = field('date', '2026-09-10');
        const width: NarrowBreakpointsService = TestBed.inject(BreakpointsService) as unknown as NarrowBreakpointsService;
        openSheet(fixture);
        expect(sheetOpen(fixture)).toBe(true);

        width.phone.set(false);
        settle(fixture);
        width.phone.set(true);
        settle(fixture);

        expect(sheetOpen(fixture)).toBe(false);
    });

    it('SC-UKV-2160 — поле, выключенное при открытой шторке, по «Применить» не пишет', (): void => {
        const fixture: TFixture = field('date', '2026-09-10');
        openSheet(fixture);
        tapDay(fixture, '2026-09-14');
        fixture.componentRef.setInput('disabled', true);
        settle(fixture);

        press(fixture, 'date-picker-sheet-apply');

        expect(written(fixture)).toBe('10.09.2026');
    });

    it('SC-UKV-2248 — у даты без времени выбранная дата стоит в панели над «Сегодня», подвал держит только «Применить»', (): void => {
        const fixture: TFixture = field('date', '2026-09-27');
        openSheet(fixture);
        const line: HTMLElement = node(fixture, 'date-panel-info') as HTMLElement;

        expect(textOf(qa(fixture, 'date-panel-info'))).toBe('27.09.2026');
        expect(line.nextElementSibling?.contains(node(fixture, 'date-panel-today'))).toBe(true);
        expect(line.closest('[qa-dataid="bottom-sheet-footer"]')).toBeNull();
        expect(node(fixture, 'date-picker-sheet-info')).toBeNull();
    });

    it('SC-UKV-2248 — справка панели пуста, пока строку рисует сама панель; у даты со временем справка в подвале', (): void => {
        const panelInfo: (fixture: TFixture) => string | null = (fixture: TFixture): string | null =>
            (el(fixture, 'rt-date-panel')?.componentInstance as RtDatePanelComponent).sheetInfo();
        const date: TFixture = field('date', '2026-09-27');
        openSheet(date);
        expect(panelInfo(date)).toBeNull();

        const dateTime: TFixture = field('datetime-local', '2026-09-27T09:30');
        openSheet(dateTime);
        expect(panelInfo(dateTime)).toBe('27.09.2026, 09:30');
        expect(textOf(qa(dateTime, 'date-picker-sheet-info'))).toBe('27.09.2026, 09:30');
    });

    it('SC-UKV-1984 — «Сегодня» отмечает сегодняшний день, «Применить» его пишет', (): void => {
        const fixture: TFixture = field('date', '');
        openSheet(fixture);

        press(fixture, 'date-panel-today');

        expect(info(fixture)).toBe('15.09.2026');
        expect(el(fixture, '[qa-dataid="calendar-day"][data-iso="2026-09-15"]')?.nativeElement.getAttribute('aria-pressed')).toBe('true');
        expect(written(fixture)).toBe('');

        press(fixture, 'date-picker-sheet-apply');

        expect(written(fixture)).toBe('15.09.2026');
        expect(sheetOpen(fixture)).toBe(false);
    });
});
