import { InteractivityChecker } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, Signal, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakpointsService } from '../../platform';
import { provideRtKitTesting, qa, textOf } from '../../../testing/rt-kit-testing';
import { RtToolbarComponent, RtToolbarFiltersDirective, RtToolbarRightDirective } from './rt-toolbar.component';

/** Ширина места подменяется: отборы решают по признаку узкого места службы кита. */
class StubBreakpointsService {
    public readonly narrow: WritableSignal<boolean> = signal(true);
    public readonly phone: WritableSignal<boolean> = signal(false);
    public readonly viewportNarrow: Signal<boolean> = this.narrow;
    public readonly belowNarrow: Signal<boolean> = this.narrow;
    public readonly mobile: Signal<boolean> = this.phone;
    public readonly tablet: Signal<boolean> = signal(false);
    public readonly desktop: Signal<boolean> = signal(false);

    public registerPlace(): void {
        return;
    }
}

@Component({
    selector: 'rt-toolbar-filters-host',
    template: `
        <rt-toolbar [filtersActive]="active()" (filtersApply)="applied = applied + 1" (filtersReset)="resets = resets + 1">
            <ng-template rtToolbarFilters let-place>
                <span qa-dataid="slot-filter" tabindex="0" [attr.data-place]="place">Статус</span>
            </ng-template>
            <ng-template rtToolbarRight><button type="button" qa-dataid="slot-right">Ещё</button></ng-template>
        </rt-toolbar>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtToolbarComponent, RtToolbarFiltersDirective, RtToolbarRightDirective],
})
class ToolbarFiltersHostComponent {
    public readonly active: WritableSignal<boolean> = signal(false);
    public applied: number = 0;
    public resets: number = 0;
}

function setup(narrow: boolean): { fixture: ComponentFixture<ToolbarFiltersHostComponent>; breakpoints: StubBreakpointsService } {
    const breakpoints: StubBreakpointsService = new StubBreakpointsService();
    // Узкое место шире телефона — от 481 точки: здесь отборы открываются панелью сбоку. На телефоне
    // та же панель встаёт шторкой, это проверяет спека шторки отборов.
    breakpoints.narrow.set(narrow);
    TestBed.configureTestingModule({
        providers: [
            ...provideRtKitTesting(),
            { provide: BreakpointsService, useValue: breakpoints },
            // jsdom не раскладывает страницу, и ловушка фокуса без подмены не видит ни одной кнопки
            {
                provide: InteractivityChecker,
                useValue: {
                    isDisabled: (): boolean => false,
                    isVisible: (): boolean => true,
                    isFocusable: (element: HTMLElement): boolean => element.tabIndex >= -1,
                    isTabbable: (element: HTMLElement): boolean => element.tabIndex >= 0,
                },
            },
        ],
    });
    const fixture: ComponentFixture<ToolbarFiltersHostComponent> = TestBed.createComponent(ToolbarFiltersHostComponent);
    fixture.detectChanges();

    return { fixture, breakpoints };
}

function root(fixture: ComponentFixture<unknown>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
}

function trigger(fixture: ComponentFixture<unknown>): HTMLElement | null {
    return root(fixture).querySelector('[qa-dataid="toolbar-filters-trigger"]');
}

function panel(): HTMLElement | null {
    return document.querySelector('.rt-toolbar-filters-aside');
}

function press(target: Element | null): void {
    (target?.querySelector('button') ?? (target as HTMLElement | null))?.click();
}

async function settle(fixture: ComponentFixture<unknown>, ms: number = 0): Promise<void> {
    fixture.detectChanges();
    await new Promise<void>((resolve: () => void): void => {
        setTimeout(resolve, ms);
    });
    await fixture.whenStable();
    fixture.detectChanges();
}

async function openPanel(fixture: ComponentFixture<unknown>): Promise<void> {
    press(trigger(fixture));
    await settle(fixture);
}

describe('RtToolbarComponent — отборы за кнопкой', (): void => {
    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((node: Element): void => node.remove());
    });

    it('SC-UKV-1086 — на узком месте отборы стоят за одной кнопкой, последней в ряду кнопок', (): void => {
        const { fixture } = setup(true);
        const right: HTMLElement | null = root(fixture).querySelector('[data-slot="right"]');

        expect(root(fixture).querySelector('[qa-dataid="slot-filter"]')).toBeNull();
        expect(right?.lastElementChild?.getAttribute('qa-dataid')).toBe('toolbar-filters-trigger');
        expect(root(fixture).querySelector('rt-toolbar')?.classList).toContain('rt-toolbar--filters-collapsed');
    });

    it('SC-UKV-1087 — на широком месте отборы стоят в левой секции, кнопки нет', (): void => {
        const { fixture } = setup(false);
        const filter: HTMLElement | null = root(fixture).querySelector('[data-slot="left"] [qa-dataid="slot-filter"]');

        expect(filter?.getAttribute('data-place')).toBe('bar');
        expect(trigger(fixture)).toBeNull();
    });

    it('SC-UKV-1087 — смена ширины переносит отборы между полосой и кнопкой', (): void => {
        const { fixture, breakpoints } = setup(false);
        breakpoints.narrow.set(true);
        fixture.detectChanges();

        expect(root(fixture).querySelector('[qa-dataid="slot-filter"]')).toBeNull();
        expect(trigger(fixture)).not.toBeNull();
    });

    it('SC-UKV-1088 — включённый отбор ставит точку на кнопку фильтров', (): void => {
        const { fixture } = setup(true);
        expect(trigger(fixture)?.querySelector('.rt-icon-button__indicator')).toBeNull();

        fixture.componentInstance.active.set(true);
        fixture.detectChanges();

        expect(trigger(fixture)?.querySelector('.rt-icon-button__indicator')).not.toBeNull();
    });

    it('SC-UKV-1089 — кнопка открывает панель «Фильтры» со слотом отборов в ней', async (): Promise<void> => {
        const { fixture } = setup(true);
        await openPanel(fixture);

        expect(textOf(panel()?.querySelector('[qa-dataid="aside-title"]') ?? null)).toBe('Filters');
        expect(panel()?.querySelector('[qa-dataid="aside-back"]')).not.toBeNull();
        expect(panel()?.querySelector('[qa-dataid="aside-overline"]')).toBeNull();
        expect(panel()?.querySelector('[qa-dataid="slot-filter"]')?.getAttribute('data-place')).toBe('panel');
        expect(textOf(panel()?.querySelector('[qa-dataid="toolbar-filters-reset"]') ?? null)).toBe('Reset');
        expect(textOf(panel()?.querySelector('[qa-dataid="toolbar-filters-apply"]') ?? null)).toBe('Apply');
    });

    it('SC-UKV-1090 — «Сбросить» сообщает и оставляет панель, «Применить» сообщает и закрывает', async (): Promise<void> => {
        const { fixture } = setup(true);
        await openPanel(fixture);

        press(panel()?.querySelector('[qa-dataid="toolbar-filters-reset"]') ?? null);
        fixture.detectChanges();
        expect(fixture.componentInstance.resets).toBe(1);
        expect(panel()).not.toBeNull();

        press(panel()?.querySelector('[qa-dataid="toolbar-filters-apply"]') ?? null);
        await settle(fixture, 300);
        expect(fixture.componentInstance.applied).toBe(1);
        expect(panel()).toBeNull();
    });

    it('SC-UKV-1090 — стрелка возврата закрывает панель молча', async (): Promise<void> => {
        const { fixture } = setup(true);
        await openPanel(fixture);

        press(panel()?.querySelector('[qa-dataid="aside-back"]') ?? null);
        await settle(fixture, 300);

        expect(panel()).toBeNull();
        expect(fixture.componentInstance.applied).toBe(0);
        expect(fixture.componentInstance.resets).toBe(0);
    });

    it('SC-UKV-1092 — «Сбросить» панели на телефоне так и называется, а не «Закрыть»', async (): Promise<void> => {
        const { fixture } = setup(true);
        await openPanel(fixture);
        const reset: HTMLElement | null = panel()?.querySelector('[qa-dataid="toolbar-filters-reset"]') ?? null;

        // В шторке «Сбросить» — значок без подписи: имя для скринридера то же.
        expect(reset?.getAttribute('aria-label') ?? textOf(reset)).toBe('Reset');
    });

    it('SC-UKV-1093 — расширение места закрывает открытую панель: поля не живут в двух местах', async (): Promise<void> => {
        const { fixture, breakpoints } = setup(true);
        await openPanel(fixture);
        expect(panel()).not.toBeNull();

        breakpoints.narrow.set(false);
        await settle(fixture, 300);

        expect(panel()).toBeNull();
        expect(root(fixture).querySelectorAll('[qa-dataid="slot-filter"]').length).toBe(1);
    });

    it('SC-UKV-1093 — уничтожение полосы закрывает открытую панель', async (): Promise<void> => {
        const { fixture } = setup(true);
        await openPanel(fixture);
        expect(panel()).not.toBeNull();

        fixture.destroy();
        await new Promise<void>((resolve: () => void): void => {
            setTimeout(resolve, 300);
        });

        expect(panel()).toBeNull();
    });

    it('SC-UKV-1094 — панель отборов держит фокус внутри себя', async (): Promise<void> => {
        const { fixture } = setup(true);
        await openPanel(fixture);
        await settle(fixture, 50);

        expect(panel()?.contains(document.activeElement)).toBe(true);
        // Начальный фокус — на блоке полей, а не на стрелке «Назад»: она тоже внутри панели
        expect(document.activeElement?.getAttribute('qa-dataid')).toBe('toolbar-filters-fields');
    });

    it('SC-UKV-1096 — двойное нажатие открывает одну панель, и расширение места её закрывает', async (): Promise<void> => {
        const { fixture, breakpoints } = setup(true);
        press(trigger(fixture));
        press(trigger(fixture));
        await settle(fixture);
        expect(document.querySelectorAll('.rt-toolbar-filters-aside').length).toBe(1);

        breakpoints.narrow.set(false);
        await settle(fixture, 300);

        expect(panel()).toBeNull();
    });

    it('SC-UKV-1096 — закрытая панель открывается снова', async (): Promise<void> => {
        const { fixture } = setup(true);
        await openPanel(fixture);
        press(panel()?.querySelector('[qa-dataid="aside-back"]') ?? null);
        await settle(fixture, 300);
        expect(panel()).toBeNull();

        await openPanel(fixture);

        expect(panel()).not.toBeNull();
    });

    it('SC-UKV-1097 — расширение места переводит фокус из панели в поле полосы', async (): Promise<void> => {
        const { fixture, breakpoints } = setup(true);
        await openPanel(fixture);
        await settle(fixture, 50);
        expect(panel()?.contains(document.activeElement)).toBe(true);

        breakpoints.narrow.set(false);
        await settle(fixture, 300);

        const field: HTMLElement | null = root(fixture).querySelector('[data-slot="left"] [qa-dataid="slot-filter"]');
        expect(field).not.toBeNull();
        expect(document.activeElement).toBe(field);
    });

    it('SC-UKV-1098 — рамка панели объявлена модальным диалогом с именем', async (): Promise<void> => {
        const { fixture } = setup(true);
        await openPanel(fixture);
        const frame: HTMLElement | null = panel()?.querySelector('[qa-dataid="aside"]') ?? null;

        expect(frame?.getAttribute('role')).toBe('dialog');
        expect(frame?.getAttribute('aria-modal')).toBe('true');
        expect(frame?.getAttribute('aria-label')).toBe('Filters');
    });

    it('SC-UKV-1095 — включённый отбор назван скринридеру словами', (): void => {
        const { fixture } = setup(true);
        const name: () => string | null | undefined = (): string | null | undefined =>
            trigger(fixture)?.querySelector('button')?.getAttribute('aria-label');
        expect(name()).toBe('Filters');

        fixture.componentInstance.active.set(true);
        fixture.detectChanges();

        expect(name()).toBe('Filters, applied');
    });

    it('без слота отборов кнопки фильтров нет', (): void => {
        TestBed.configureTestingModule({ providers: [...provideRtKitTesting()] });
        const fixture: ComponentFixture<RtToolbarComponent> = TestBed.createComponent(RtToolbarComponent);
        fixture.detectChanges();

        expect(qa(fixture, 'toolbar-filters-trigger')).toBeNull();
    });
});
