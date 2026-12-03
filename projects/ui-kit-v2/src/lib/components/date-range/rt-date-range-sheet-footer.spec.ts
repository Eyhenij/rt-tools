import { signal, Provider } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { BehaviorSubject } from 'rxjs';

import { RT_KIT_LOCALE } from '../../i18n';
import { createRtFixture, el, qa, rtViewportOf, textOf } from '../../../testing/rt-kit-testing';
import { RtDateRangeComponent } from './rt-date-range.component';
import { IRtDateRange } from './rt-date-range.model';

const RU_LOCALE: Provider = { provide: RT_KIT_LOCALE, useValue: signal('ru') };

type TFixture = ComponentFixture<RtDateRangeComponent>;

interface ISheet {
    readonly fixture: TFixture;
    readonly changes: Array<IRtDateRange.Value | null>;
}

function openWith(value: IRtDateRange.Value | null, width: number | BehaviorSubject<number> = 375): ISheet {
    const fixture: TFixture = createRtFixture(RtDateRangeComponent, {}, { providers: [RU_LOCALE, rtViewportOf(width)] });
    const changes: Array<IRtDateRange.Value | null> = [];
    fixture.componentInstance.writeValue(value);
    fixture.componentInstance.registerOnChange((next: IRtDateRange.Value | null): void => {
        changes.push(next);
    });
    fixture.detectChanges();
    (el(fixture, '[qa-dataid="date-range-open"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
    fixture.detectChanges();
    fixture.detectChanges();
    return { fixture, changes };
}

function node(fixture: TFixture, id: string): HTMLElement | null {
    return (qa(fixture, id)?.nativeElement as HTMLElement | undefined) ?? null;
}

function press(fixture: TFixture, id: string): void {
    const found: HTMLElement = node(fixture, id) as HTMLElement;
    (found.querySelector('button') ?? found).click();
    fixture.detectChanges();
    fixture.detectChanges();
}

function tapDay(fixture: TFixture, iso: string): void {
    (el(fixture, `[qa-dataid="calendar-day"][data-iso="${iso}"]`)?.nativeElement as HTMLElement).click();
    fixture.detectChanges();
}

function sheetShown(fixture: TFixture): boolean {
    return (node(fixture, 'date-range-sheet') as HTMLElement).classList.contains('rt-bottom-sheet--open');
}

function markedDays(fixture: TFixture): number {
    return (node(fixture, 'date-range-sheet') as HTMLElement).querySelectorAll(
        '[qa-dataid="calendar-day"]:is([data-state="start"], [data-state="end"], [data-state="in-range"])'
    ).length;
}

describe('RtDateRangeComponent — подвал шторки: «Применить», период над ней, сброс значком шапки', (): void => {
    beforeEach((): void => {
        jest.useFakeTimers({ now: new Date(2026, 8, 30, 10, 37), doNotFake: ['queueMicrotask', 'requestAnimationFrame'] });
    });

    afterEach((): void => {
        jest.useRealTimers();
    });

    it('SC-UKV-1943 — «Применить» на всю ширину подвала, период над ней, «Сбросить» — значок шапки, подвал панели пуст', (): void => {
        const { fixture }: ISheet = openWith({ start: '2026-09-10', end: '2026-09-14' });

        expect(node(fixture, 'date-range-sheet-apply')?.closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
        expect(node(fixture, 'date-range-sheet-info')?.closest('[qa-dataid="bottom-sheet-info"]')).not.toBeNull();
        expect(textOf(qa(fixture, 'date-range-sheet-info'))).toContain('5');
        expect(textOf(qa(fixture, 'date-range-sheet-info'))).toMatch(/10.*14/);
        const reset: HTMLElement | null = node(fixture, 'date-range-sheet-reset');
        expect(reset?.closest('[qa-dataid="bottom-sheet-action"]')).not.toBeNull();
        expect(reset?.querySelector('button')?.getAttribute('aria-label')).toBe('Reset');
        expect(node(fixture, 'date-range-summary')).toBeNull();
        expect(node(fixture, 'date-range-reset')).toBeNull();
    });

    it('SC-UKV-1972 — «Сбросить» снимает отметки, поле держит период; «Применить» пишет пустой период и закрывает', (): void => {
        const { fixture, changes }: ISheet = openWith({ start: '2026-09-10', end: '2026-09-14' });
        expect(markedDays(fixture)).toBeGreaterThan(0);

        press(fixture, 'date-range-sheet-reset');

        expect(markedDays(fixture)).toBe(0);
        expect(changes).toEqual([]);
        expect((node(fixture, 'date-range-sheet-apply') as HTMLButtonElement).disabled).toBe(false);

        press(fixture, 'date-range-sheet-apply');

        expect(changes).toEqual([null]);
        expect((node(fixture, 'date-range-sheet') as HTMLElement).classList).not.toContain('rt-bottom-sheet--open');
    });

    it('SC-UKV-1972 — пустое поле: после «Сбросить» писать нечего, «Применить» выключена', (): void => {
        const { fixture }: ISheet = openWith(null);

        expect((node(fixture, 'date-range-sheet-apply') as HTMLButtonElement).disabled).toBe(true);
        expect((node(fixture, 'date-range-sheet-reset')?.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    });

    it('SC-UKV-2115 — «Применить» с теми же днями закрывает шторку и об изменении не сообщает', (): void => {
        const { fixture, changes }: ISheet = openWith({ start: '2026-09-10', end: '2026-09-14' });
        const events: unknown[] = [];
        fixture.componentInstance.selectionChange.subscribe((value: unknown): number => events.push(value));

        tapDay(fixture, '2026-09-10');
        tapDay(fixture, '2026-09-14');
        press(fixture, 'date-range-sheet-apply');

        expect(sheetShown(fixture)).toBe(false);
        expect(changes).toEqual([]);
        expect(events).toEqual([]);
    });

    it('SC-UKV-2116 — окно стало шире и снова уже: шторка сама не открывается', (): void => {
        const width: BehaviorSubject<number> = new BehaviorSubject<number>(375);
        const { fixture }: ISheet = openWith(null, width);
        expect(sheetShown(fixture)).toBe(true);

        width.next(1200);
        fixture.detectChanges();
        width.next(375);
        fixture.detectChanges();

        expect(sheetShown(fixture)).toBe(false);
    });

    it('SC-UKV-2117 — поле, выключенное при открытой шторке, по «Применить» не пишет', (): void => {
        const { fixture, changes }: ISheet = openWith({ start: '2026-09-10', end: '2026-09-14' });
        tapDay(fixture, '2026-09-11');
        tapDay(fixture, '2026-09-12');
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        press(fixture, 'date-range-sheet-apply');

        expect(changes).toEqual([]);
    });
});
