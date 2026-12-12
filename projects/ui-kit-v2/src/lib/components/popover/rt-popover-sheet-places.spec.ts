import { ApplicationRef, ChangeDetectionStrategy, Component, Provider, Signal, signal, viewChild, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { BreakpointsService } from '../../platform';
import { RtSheetMoreDirective } from '../bottom-sheet/rt-sheet-more.directive';
import { rtPreloadPopoverSheet } from './rt-popover-sheet.helper';
import { RtPopoverDirective } from './rt-popover.directive';

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class BreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = this.viewportNarrow;
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);
}

/** Панель выбора с главным действием, справкой, значком шапки и шаблоном «Ещё»; вторая — без них. */
@Component({
    selector: 'rt-popover-sheet-places-host',
    template: `
        <button
            type="button"
            qa-dataid="places-trigger"
            rtPopoverSheet
            rtPopoverSheetTitle="Выбор"
            [rtPopover]="panelTpl"
            [rtPopoverSheetPrimary]="primaryTpl"
            [rtPopoverSheetInfo]="info()"
            [rtPopoverSheetAction]="actionTpl"
            [rtPopoverSheetMore]="withMore() ? (more() ?? null) : null">
            Открыть
        </button>
        <button type="button" qa-dataid="plain-trigger" rtPopoverSheet rtPopoverSheetTitle="Меню" [rtPopover]="panelTpl">Меню</button>
        <ng-template #panelTpl><p qa-dataid="places-panel">Панель</p></ng-template>
        <ng-template #primaryTpl><button type="button" qa-dataid="places-apply">Применить</button></ng-template>
        <ng-template #actionTpl><button type="button" qa-dataid="places-reset">Сбросить</button></ng-template>
        <ng-template rtSheetMore><p qa-dataid="places-more-body">Дополнительное</p></ng-template>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtPopoverDirective, RtSheetMoreDirective],
})
class PlacesHostComponent {
    public readonly info: WritableSignal<string | null> = signal<string | null>('Выбрано: 2');
    public readonly withMore: WritableSignal<boolean> = signal<boolean>(true);
    public readonly more: Signal<RtSheetMoreDirective | undefined> = viewChild(RtSheetMoreDirective);
}

type TFixture = ComponentFixture<PlacesHostComponent>;

function setup(): TFixture {
    const providers: Provider[] = [{ provide: BreakpointsService, useValue: new BreakpointsStub() }];

    return createRtFixture(PlacesHostComponent, {}, { providers });
}

function settle(fixture: TFixture): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

function press(fixture: TFixture, anchor: string): void {
    ((fixture.nativeElement as HTMLElement).querySelector(`[qa-dataid="${anchor}"]`) as HTMLElement).click();
    settle(fixture);
}

function inSheet(anchor: string): HTMLElement | null {
    return document.querySelector(`.rt-popover-sheet [qa-dataid="${anchor}"]`);
}

function openSheet(): Element | null {
    return document.querySelector('.rt-popover-sheet > .rt-bottom-sheet--open');
}

/** «⋮» шапки — `rt-icon-button`: нажимается кнопка внутри него. */
function openMore(fixture: TFixture): void {
    inSheet('bottom-sheet-more')?.querySelector<HTMLButtonElement>('button')?.click();
    settle(fixture);
}

function moreScreenOpen(): boolean {
    return document.querySelector('.rt-popover-sheet [qa-dataid="bottom-sheet-more-screen"].rt-bottom-sheet--open') !== null;
}

describe('Шторка панели выбора — места подвала, значки шапки и «Ещё»', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((node: Element): void => node.remove());
    });

    it('SC-UKV-1959 — главное действие стоит в подвале на всю ширину, справка над ним', (): void => {
        const fixture: TFixture = setup();

        press(fixture, 'places-trigger');

        const primary: HTMLElement | null = inSheet('places-apply');
        const info: HTMLElement | null = inSheet('popover-sheet-info');
        expect(primary?.closest('.rt-bottom-sheet__primary')).not.toBeNull();
        expect(info?.closest('.rt-bottom-sheet__info')).not.toBeNull();
        expect(info?.textContent?.trim()).toBe('Выбрано: 2');
        expect(info?.getAttribute('aria-live')).toBe('polite');
    });

    it('SC-UKV-1959 — «⋮» открывает второй экран с шаблоном приложения; без шаблона «⋮» нет', (): void => {
        const fixture: TFixture = setup();
        press(fixture, 'places-trigger');

        openMore(fixture);

        expect(moreScreenOpen()).toBe(true);
        expect(inSheet('places-more-body')).not.toBeNull();

        fixture.componentInstance.withMore.set(false);
        settle(fixture);

        expect(inSheet('bottom-sheet-more')).toBeNull();
    });

    it('SC-UKV-1988 — шаблон действия стоит справа в шапке среди значков, главное действие — в подвале', (): void => {
        const fixture: TFixture = setup();

        press(fixture, 'places-trigger');

        expect(inSheet('places-reset')?.closest('.rt-bottom-sheet__header')).not.toBeNull();
        expect(inSheet('places-reset')?.closest('.rt-bottom-sheet__footer')).toBeNull();
        expect(inSheet('places-apply')?.closest('.rt-bottom-sheet__footer')).not.toBeNull();
    });

    it('SC-UKV-1958 — Escape на втором экране возвращает к первому, шторка остаётся открытой', (): void => {
        const fixture: TFixture = setup();
        press(fixture, 'places-trigger');
        openMore(fixture);

        (inSheet('places-more-body') as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        settle(fixture);

        expect(moreScreenOpen()).toBe(false);
        expect(openSheet()).not.toBeNull();
    });

    it('SC-UKV-1958 — Escape на первом экране закрывает шторку, как раньше', (): void => {
        const fixture: TFixture = setup();
        press(fixture, 'places-trigger');

        (inSheet('places-panel') as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        settle(fixture);

        expect(openSheet()).toBeNull();
    });

    it('SC-UKV-1960 — шторка без главного действия и справки: подвал пуст, «⋮» нет', (): void => {
        const fixture: TFixture = setup();

        press(fixture, 'plain-trigger');

        expect(inSheet('places-panel')).not.toBeNull();
        expect(inSheet('popover-sheet-primary')).toBeNull();
        expect(inSheet('popover-sheet-info')).toBeNull();
        expect(inSheet('bottom-sheet-more')).toBeNull();
    });
});
