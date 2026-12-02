import { signal, Provider } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { of, Observable } from 'rxjs';

import { RT_KIT_LOCALE } from '../../i18n';
import { createRtFixture, el, qa, textOf } from '../../../testing/rt-kit-testing';
import { RtDateRangeComponent } from './rt-date-range.component';
import { IRtDateRange } from './rt-date-range.model';

const RU_LOCALE: Provider = { provide: RT_KIT_LOCALE, useValue: signal('ru') };

/** Окно телефона 375: наблюдатель ширины в тестовой среде ничего не измеряет, запросы `max-width` отвечают по ней. */
function phoneViewport(): Provider {
    const matches: (query: string) => boolean = (query: string): boolean => 375 <= Number(/max-width:\s*([\d.]+)px/.exec(query)?.[1] ?? 0);
    return {
        provide: BreakpointObserver,
        useValue: {
            isMatched: matches,
            observe: (query: string): Observable<BreakpointState> => of({ matches: matches(query), breakpoints: {} }),
        },
    };
}

type TFixture = ComponentFixture<RtDateRangeComponent>;

interface ISheet {
    readonly fixture: TFixture;
    readonly changes: Array<IRtDateRange.Value | null>;
}

function openWith(value: IRtDateRange.Value | null): ISheet {
    const fixture: TFixture = createRtFixture(RtDateRangeComponent, {}, { providers: [RU_LOCALE, phoneViewport()] });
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
});
