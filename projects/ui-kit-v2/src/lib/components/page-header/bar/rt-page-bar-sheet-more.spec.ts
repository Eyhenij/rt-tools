import { signal, ChangeDetectionStrategy, Component, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { WINDOW } from '@rt-tools/core';

import { createRtFixture } from '../../../../testing/rt-kit-testing';
import { BreakpointsService } from '../../../platform';
import { rtPreloadSheetConfirm } from '../../bottom-sheet/rt-bottom-sheet-confirm.loader';
import { RtCheckboxComponent } from '../../checkbox/rt-checkbox.component';
import { rtPreloadPopoverSheet } from '../../popover/rt-popover-sheet.helper';
import { RtSelectComponent } from '../../select/rt-select.component';
import { IRtSelect } from '../../select/rt-select.model';
import { RtPageBarFilterDirective } from './rt-page-bar-slots.directive';
import { RtPageBarComponent } from './rt-page-bar.component';

let resize: (() => void) | null = null;
let hostWidth: number = 375;

class ResizeDouble {
    constructor(callback: () => void) {
        resize = callback;
    }

    public observe(): void {}

    public disconnect(): void {}
}

function windowDouble(): Window & typeof globalThis {
    return { ResizeObserver: ResizeDouble } as unknown as Window & typeof globalThis;
}

const CITIES: ReadonlyArray<IRtSelect.Option<string>> = [
    { label: 'Москва', value: 'msk' },
    { label: 'Минск', value: 'msq' },
];

/** Шапка с отбором первого экрана, полем выбора и отбором второго экрана — по входу `second`. */
@Component({
    selector: 'rt-page-bar-more-host',
    template: `
        <rt-page-bar pageTitle="Все брони" [sheetInfo]="info()" (filtersReset)="resets = resets + 1" (filtersApply)="applied = applied + 1">
            <ng-template rtPageBarFilter><input qa-dataid="demo-first" /></ng-template>
            <ng-template rtPageBarFilter>
                <rt-select qa-dataid="demo-city" [options]="cities" (selectionChange)="city = $event" />
            </ng-template>
            <ng-template rtPageBarFilter [rtPageBarFilterSecond]="second()">
                <rt-checkbox qa-dataid="demo-second" label="Только свободные" />
            </ng-template>
        </rt-page-bar>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtPageBarComponent, RtPageBarFilterDirective, RtCheckboxComponent, RtSelectComponent],
})
class MoreHostComponent {
    public readonly cities: ReadonlyArray<IRtSelect.Option<string>> = CITIES;
    public readonly second: WritableSignal<boolean> = signal<boolean>(true);
    public readonly info: WritableSignal<string | null> = signal<string | null>(null);
    public resets: number = 0;
    public applied: number = 0;
    public city: string | null = null;
}

type TFixture = ComponentFixture<MoreHostComponent>;

function setup(width: number, phone: boolean, second: boolean = true): TFixture {
    hostWidth = width;
    const fixture: TFixture = createRtFixture(
        MoreHostComponent,
        {},
        {
            providers: [
                { provide: WINDOW, useFactory: windowDouble },
                { provide: BreakpointsService, useValue: { phone: signal(phone), viewportNarrow: signal(phone), narrow: signal(phone) } },
            ],
            skipInitialDetect: true,
        }
    );
    fixture.componentInstance.second.set(second);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement.querySelector('rt-page-bar');
    jest.spyOn(host, 'getBoundingClientRect').mockImplementation((): DOMRect => ({ width: hostWidth }) as DOMRect);
    resize?.();
    fixture.detectChanges();
    return fixture;
}

function find(selector: string): HTMLElement | null {
    return document.querySelector<HTMLElement>(selector);
}

function click(fixture: TFixture, selector: string): void {
    const node: HTMLElement = find(selector) as HTMLElement;
    (node.tagName === 'BUTTON' ? node : (node.querySelector('button') ?? node)).click();
    fixture.detectChanges();
    fixture.detectChanges();
}

function openFilters(fixture: TFixture): void {
    click(fixture, '[qa-dataid="page-bar-filters"]');
}

function firstScreen(): HTMLElement {
    return find('[qa-dataid="page-bar-sheet"]') as HTMLElement;
}

function moreScreen(): HTMLElement | null {
    return find('[qa-dataid="bottom-sheet-more-screen"]');
}

describe('rt-page-bar — шторка отборов: «Применить» в подвале, сброс значком, отборы второго экрана за «⋮»', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
        await rtPreloadSheetConfirm();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((node: Element): void => node.remove());
    });

    it('SC-UKV-1955 — «Применить» на всю ширину подвала, «⋮» левее сброса, отбор второго экрана — за «⋮»', (): void => {
        const fixture: TFixture = setup(375, true);
        openFilters(fixture);

        expect(find('[qa-dataid="page-bar-apply"]')?.closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
        const reset: HTMLElement = find('[qa-dataid="page-bar-reset"]') as HTMLElement;
        const more: HTMLElement = find('[qa-dataid="page-bar-bottom-sheet"] [qa-dataid="bottom-sheet-more"]') as HTMLElement;
        expect(reset.closest('[qa-dataid="bottom-sheet-action"]')).not.toBeNull();
        expect(more).not.toBeNull();
        const order: HTMLElement[] = Array.from(
            document.querySelectorAll<HTMLElement>(
                '[qa-dataid="page-bar-bottom-sheet"] :is([qa-dataid="bottom-sheet-more"], [qa-dataid="page-bar-reset"])'
            )
        );
        expect(order).toEqual([more, reset]);
        expect(firstScreen().querySelector('[qa-dataid="demo-second"]')).toBeNull();
        expect(firstScreen().querySelector('[qa-dataid="demo-first"]')).not.toBeNull();

        click(fixture, '[qa-dataid="page-bar-bottom-sheet"] [qa-dataid="bottom-sheet-more"]');

        expect(moreScreen()?.classList).toContain('rt-bottom-sheet--open');
        expect(moreScreen()?.querySelector('[qa-dataid="bottom-sheet-header"]')?.textContent).toContain('More');
        expect(moreScreen()?.querySelector('[qa-dataid="demo-second"]')).not.toBeNull();
    });

    it('SC-UKV-1956 — отбор, изменённый на втором экране, считается изменённым: закрытие спрашивает, сброс доходит до приложения', (): void => {
        const fixture: TFixture = setup(375, true);
        openFilters(fixture);
        click(fixture, '[qa-dataid="page-bar-bottom-sheet"] [qa-dataid="bottom-sheet-more"]');

        click(fixture, '[qa-dataid="bottom-sheet-more-screen"] [qa-dataid="demo-second"] [role="checkbox"]');
        click(fixture, '[qa-dataid="bottom-sheet-more-screen"] [qa-dataid="bottom-sheet-back"]');
        click(fixture, '[qa-dataid="page-bar-bottom-sheet"] [qa-dataid="bottom-sheet-close"]');

        expect(find('[qa-dataid="bottom-sheet-confirm"]')).not.toBeNull();

        click(fixture, '[qa-dataid="bottom-sheet-confirm-cancel"]');
        click(fixture, '[qa-dataid="page-bar-reset"]');

        expect(fixture.componentInstance.resets).toBe(1);
    });

    it('SC-UKV-1991 — справка приложения стоит в подвале над «Применить», без неё строки справки нет', (): void => {
        const fixture: TFixture = setup(375, true);
        openFilters(fixture);

        expect(find('[qa-dataid="page-bar-sheet-info"]')).toBeNull();

        fixture.componentInstance.info.set('Найдено: 12');
        fixture.detectChanges();

        const info: HTMLElement | null = find('[qa-dataid="page-bar-sheet-info"]');
        expect(info).not.toBeNull();
        expect(info?.closest('[qa-dataid="bottom-sheet-info"]')).not.toBeNull();
        expect(info?.textContent?.trim()).toBe('Найдено: 12');
    });

    it('SC-UKV-1957 — без отбора второго экрана в шапке сброс и нет «⋮»', (): void => {
        const fixture: TFixture = setup(375, true, false);
        openFilters(fixture);

        expect(find('[qa-dataid="page-bar-reset"]')).not.toBeNull();
        expect(find('[qa-dataid="page-bar-bottom-sheet"] [qa-dataid="bottom-sheet-more"]')).toBeNull();
        expect(firstScreen().querySelector('[qa-dataid="demo-second"]')).not.toBeNull();
    });

    it('SC-UKV-1965 — шире телефона отбор второго экрана — обычный отбор, «⋮» нет', (): void => {
        const fixture: TFixture = setup(1390, false);

        expect(fixture.nativeElement.querySelector('[qa-dataid="demo-second"]')).not.toBeNull();
        expect(find('[qa-dataid="bottom-sheet-more"]')).toBeNull();
    });

    it('SC-UKV-1986 — поле в шторке отборов пишет в свой отбор, Escape закрывает только верхнюю шторку', (): void => {
        const fixture: TFixture = setup(375, true);
        openFilters(fixture);

        click(fixture, '[qa-dataid="page-bar-sheet"] [qa-dataid="select-trigger"]');
        click(fixture, '.rt-popover-sheet [qa-dataid="select-option"]');
        click(fixture, '.rt-popover-sheet [qa-dataid="select-sheet-apply"]');

        expect(fixture.componentInstance.city).toBe('msk');
        expect(fixture.componentInstance.applied).toBe(0);
        expect(find('[qa-dataid="page-bar-bottom-sheet"]')?.classList).toContain('rt-bottom-sheet--open');

        click(fixture, '[qa-dataid="page-bar-sheet"] [qa-dataid="select-trigger"]');
        const inner: HTMLElement = find('.rt-popover-sheet [qa-dataid="select-option"]') as HTMLElement;
        inner.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        fixture.detectChanges();

        expect(find('.rt-popover-sheet .rt-bottom-sheet--open')).toBeNull();
        expect(find('[qa-dataid="page-bar-bottom-sheet"]')?.classList).toContain('rt-bottom-sheet--open');
        expect(fixture.debugElement.query(By.directive(RtPageBarComponent))).not.toBeNull();
    });
});
