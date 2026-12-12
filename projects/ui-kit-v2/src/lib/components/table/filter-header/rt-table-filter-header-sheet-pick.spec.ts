import { ApplicationRef, Provider, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EFilterOperatorType, IFilterModel } from '@rt-tools/utils';

import { createRtFixture, qa } from '../../../../testing/rt-kit-testing';
import { BreakpointsService } from '../../../platform';
import { rtPreloadPopoverSheet } from '../../popover/rt-popover-sheet.helper';
import { RtTableFilterHeaderComponent } from './rt-table-filter-header.component';

const OWN: IFilterModel<string> = { propertyName: 'title', operatorType: EFilterOperatorType.EQUALS, value: 'Сочи' };

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class BreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = signal<boolean>(true);
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);
}

function settle<T>(fixture: ComponentFixture<T>): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

/** Радиокнопки карточек видов сравнения в шторке. */
function radios(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>('.rt-popover-sheet [qa-dataid="table-filter-operator-item"] [role="radio"]'));
}

function checkedIndex(): number {
    return radios().findIndex((radio: HTMLElement): boolean => radio.getAttribute('aria-checked') === 'true');
}

function sheetShown(): boolean {
    return document.querySelector('.rt-popover-sheet .rt-bottom-sheet--open') !== null;
}

describe('Отметка вида сравнения в шторке фильтра колонки', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((overlay: Element): void => overlay.remove());
    });

    it('SC-UKV-1952 — касание вида сравнения в шторке только отмечает, «Применить» пишет', (): void => {
        const providers: Provider[] = [{ provide: BreakpointsService, useValue: new BreakpointsStub() }];
        const fixture: ComponentFixture<RtTableFilterHeaderComponent> = createRtFixture(
            RtTableFilterHeaderComponent,
            { propertyName: 'title', filter: { kind: 'text' }, filters: [OWN] },
            { providers }
        );
        const reported: Array<readonly IFilterModel<string>[]> = [];
        fixture.componentInstance.filtersChange.subscribe((next: readonly IFilterModel<string>[]): void => {
            reported.push(next);
        });
        const button: HTMLElement = qa(fixture, 'table-filter-operator')?.nativeElement as HTMLElement;
        const before: string = button.textContent?.trim() ?? '';
        button.click();
        settle(fixture);
        const apply: HTMLButtonElement | null = document.querySelector('.rt-popover-sheet [qa-dataid="table-filter-apply"]');

        expect(radios().length).toBeGreaterThan(1);
        expect(apply?.disabled).toBe(false);

        const next: number = checkedIndex() === 0 ? 1 : 0;
        radios()[next].click();
        settle(fixture);

        expect(checkedIndex()).toBe(next);
        expect(sheetShown()).toBe(true);
        expect(reported).toEqual([]);
        expect(button.textContent?.trim()).toBe(before);

        apply?.click();
        settle(fixture);

        expect(reported).toHaveLength(1);
        expect(reported[0][0].operatorType).not.toBe(EFilterOperatorType.EQUALS);
        expect(button.textContent?.trim()).not.toBe(before);
        expect(sheetShown()).toBe(false);
    });

    it('SC-UKV-1994 — в шторке строками касание отмечает строку фоном и галочкой, «Применить» пишет', (): void => {
        const providers: Provider[] = [{ provide: BreakpointsService, useValue: new BreakpointsStub() }];
        const fixture: ComponentFixture<RtTableFilterHeaderComponent> = createRtFixture(
            RtTableFilterHeaderComponent,
            { propertyName: 'title', filter: { kind: 'text' }, filters: [OWN], sheetCards: false },
            { providers }
        );
        const reported: Array<readonly IFilterModel<string>[]> = [];
        fixture.componentInstance.filtersChange.subscribe((next: readonly IFilterModel<string>[]): void => {
            reported.push(next);
        });
        (qa(fixture, 'table-filter-operator')?.nativeElement as HTMLElement).click();
        settle(fixture);
        const rows: HTMLElement[] = Array.from(
            document.querySelectorAll<HTMLElement>('.rt-popover-sheet [qa-dataid="table-filter-operator-item"]')
        );

        expect(rows.length).toBeGreaterThan(1);
        expect(rows[0].getAttribute('aria-checked')).toBe('true');
        expect(rows[0].classList).toContain('rt-table-filter-header__row--marked');
        expect(rows[0].querySelector('rt-icon')).not.toBeNull();

        rows[1].click();
        settle(fixture);

        expect(rows[1].getAttribute('aria-checked')).toBe('true');
        expect(rows[1].classList).toContain('rt-table-filter-header__row--marked');
        expect(rows[1].querySelector('rt-icon')).not.toBeNull();
        expect(rows[0].querySelector('rt-icon')).toBeNull();
        expect(sheetShown()).toBe(true);
        expect(reported).toEqual([]);

        document.querySelector<HTMLButtonElement>('.rt-popover-sheet [qa-dataid="table-filter-apply"]')?.click();
        settle(fixture);

        expect(reported).toHaveLength(1);
        expect(reported[0][0].operatorType).not.toBe(EFilterOperatorType.EQUALS);
    });
});
