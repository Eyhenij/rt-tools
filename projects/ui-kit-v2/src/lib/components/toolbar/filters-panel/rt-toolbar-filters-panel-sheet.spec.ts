import { ApplicationRef, ChangeDetectionStrategy, Component, signal, Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { BreakpointsService } from '../../../platform';
import { resetMediaQueries, setMediaQueryMatches } from '../../../../testing/match-media-stub';
import { provideRtKitTesting } from '../../../../testing/rt-kit-testing';
import { RtToolbarComponent, RtToolbarFiltersDirective } from '../rt-toolbar.component';

/** Порог телефона в запросе к окну: его спрашивает служба порогов кита. */
const PHONE_QUERY: string = '(max-width: 480px)';

/** Узкое место полосы — отборы уходят в панель; телефон — панель встаёт шторкой. */
function breakpoints(phone: boolean): Partial<BreakpointsService> & { registerPlace: () => () => void } {
    const narrow: Signal<boolean> = signal(true);

    return {
        narrow,
        phone: signal(phone),
        viewportNarrow: narrow,
        belowNarrow: narrow,
        mobile: signal(phone),
        tablet: signal(!phone),
        desktop: signal(false),
        // Место узкого ряда снимается вызовом, который вернула регистрация.
        registerPlace: (): (() => void) => (): void => undefined,
    };
}

@Component({
    selector: 'rt-toolbar-filters-panel-sheet-host',
    template: `
        <rt-toolbar>
            <ng-template rtToolbarFilters><input qa-dataid="slot-filter" /></ng-template>
        </rt-toolbar>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtToolbarComponent, RtToolbarFiltersDirective],
})
class FiltersHostComponent {}

function node(id: string): HTMLElement | null {
    return document.querySelector(`[qa-dataid="${id}"]`);
}

async function openFilters(phone: boolean): Promise<void> {
    setMediaQueryMatches(PHONE_QUERY, phone);
    TestBed.configureTestingModule({
        providers: [...provideRtKitTesting(), { provide: BreakpointsService, useValue: breakpoints(phone) }],
    });
    const host: HTMLElement = TestBed.createComponent(FiltersHostComponent).nativeElement as HTMLElement;
    const app: ApplicationRef = TestBed.inject(ApplicationRef);
    app.tick();
    host.querySelector<HTMLElement>('[qa-dataid="toolbar-filters-trigger"] button')?.click();
    for (let i: number = 0; i < 2; i++) {
        app.tick();
        await new Promise<void>((resolve: () => void): void => {
            requestAnimationFrame((): void => resolve());
        });
    }
    app.tick();
}

describe('Отборы полосы — «Сбросить» в шторке значком', (): void => {
    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((container: Element): void => container.remove());
        resetMediaQueries();
    });

    it('SC-UKV-2012 — в шторке «Сбросить» — круглый значок `ico-reset` в шапке, «Применить» в подвале', async (): Promise<void> => {
        await openFilters(true);
        const reset: HTMLElement | null = node('toolbar-filters-reset');

        expect(reset?.closest('[qa-dataid="aside-sheet-icons"]')).not.toBeNull();
        expect(reset?.classList).toContain('rt-button--place-icon');
        expect(reset?.querySelector('use')?.getAttribute('href')).toBe('#rt-icon-ico-reset');
        expect(reset?.querySelector('.rt-button__label')).toBeNull();
        expect(reset?.getAttribute('aria-label')).toBe('Reset');
        expect(node('toolbar-filters-apply')?.closest('[qa-dataid="bottom-sheet-footer"]')).not.toBeNull();
    });

    it('SC-UKV-2012 — сбоку «Сбросить» — кнопка с подписью и без значка', async (): Promise<void> => {
        await openFilters(false);
        const reset: HTMLElement | null = node('toolbar-filters-reset');

        expect(reset?.querySelector('.rt-button__label')?.textContent).toBe('Reset');
        expect(reset?.querySelector('.rt-button__icon')).toBeNull();
    });
});
