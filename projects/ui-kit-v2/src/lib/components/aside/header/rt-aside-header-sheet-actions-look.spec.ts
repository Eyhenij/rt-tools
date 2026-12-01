import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { createRtFixture } from '../../../../testing/rt-kit-testing';
import { RtButtonDirective } from '../../button/rt-button.directive';
import { RtIconButtonComponent } from '../../icon-button/rt-icon-button.component';
import { RT_ASIDE_SHEET, RtAsideSheet } from '../rt-aside-sheet';
import { RtAsideHeaderComponent } from './rt-aside-header.component';

/** Шапка панели со значками приложения: в слоте значков, кнопками и в соседнем слоте. */
@Component({
    selector: 'rt-aside-header-sheet-look-host',
    template: `
        <rt-aside-header title="Анна Смирнова">
            <rt-icon-button asideActions qa-dataid="menu" icon="ico-dotted-more-horizontal" ariaLabel="Ещё" />
            <rt-icon-button asideActions qa-dataid="remove" icon="ico-trash" ariaLabel="Удалить" variant="danger" size="sm" />
            <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
            <button rtButton asideActions qa-dataid="print-icon" type="button" label="Печать" icon="ico-print"></button>
            <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
            <button rtButton asideActions qa-dataid="print-text" type="button" label="Печать"></button>
            <rt-icon-button asideHeaderContent qa-dataid="row" icon="ico-filter" ariaLabel="Отбор" />
        </rt-aside-header>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtAsideHeaderComponent, RtIconButtonComponent, RtButtonDirective],
})
class SheetLookHostComponent {}

type TFixture = ComponentFixture<SheetLookHostComponent>;

function controlClasses(fixture: TFixture, id: string): string[] {
    const host: HTMLElement = fixture.debugElement.query(By.css(`[qa-dataid="${id}"]`)).nativeElement as HTMLElement;

    return Array.from((host.querySelector('button') ?? host).classList);
}

function radiusOf(fixture: TFixture, id: string): string | null {
    return (fixture.debugElement.query(By.css(`[qa-dataid="${id}"]`)).nativeElement as HTMLElement).getAttribute('data-rt-radius');
}

function labelShown(fixture: TFixture, id: string): boolean {
    return (
        (fixture.debugElement.query(By.css(`[qa-dataid="${id}"]`)).nativeElement as HTMLElement).querySelector('.rt-button__label') !== null
    );
}

function setup(active: boolean): { fixture: TFixture; sheet: RtAsideSheet } {
    const sheet: RtAsideSheet = new RtAsideSheet();
    sheet.activate(active);
    const fixture: TFixture = createRtFixture(SheetLookHostComponent, {}, { providers: [{ provide: RT_ASIDE_SHEET, useValue: sheet }] });
    fixture.detectChanges();

    return { fixture, sheet };
}

describe('RtAsideHeaderComponent — значки панели в шапке шторки', (): void => {
    it('SC-UKV-2060: в шторке значки слота `[asideActions]` — серый круг 40, как «×», при любом variant и size', (): void => {
        const { fixture } = setup(true);

        for (const id of ['menu', 'remove']) {
            expect(controlClasses(fixture, id)).toEqual(expect.arrayContaining(['rt-icon-button--secondary', 'rt-icon-button--md']));
            expect(radiusOf(fixture, id)).toBe('full');
        }
        expect(controlClasses(fixture, 'remove')).not.toContain('rt-icon-button--danger');
    });

    it('SC-UKV-2060: кнопка со значком в слоте — только значок, кнопка без значка остаётся с подписью', (): void => {
        const { fixture } = setup(true);

        expect(labelShown(fixture, 'print-icon')).toBe(false);
        expect(labelShown(fixture, 'print-text')).toBe(true);
    });

    it('SC-UKV-2060: значок в соседнем слоте шапки вид не меняет', (): void => {
        const { fixture } = setup(true);

        expect(controlClasses(fixture, 'row')).toContain('rt-icon-button--ghost');
        expect(radiusOf(fixture, 'row')).toBeNull();
    });

    it('SC-UKV-2060: вид места, который значку вне слота поставил другой хозяин, шапка не снимает', (): void => {
        const { fixture, sheet } = setup(false);
        const row: RtIconButtonComponent = fixture.debugElement.query(By.css('[qa-dataid="row"]'))
            .componentInstance as RtIconButtonComponent;
        row.setPlaceLook({ variant: 'primary', size: 'lg', radius: 'sm' });
        fixture.detectChanges();

        sheet.activate(true);
        fixture.detectChanges();
        sheet.activate(false);
        fixture.detectChanges();

        expect(controlClasses(fixture, 'row')).toEqual(expect.arrayContaining(['rt-icon-button--primary', 'rt-icon-button--lg']));
        expect(radiusOf(fixture, 'row')).toBe('sm');
    });

    it('SC-UKV-2060: вне шторки значки слота в своём виде, и шторка, ставшая панелью, его возвращает', (): void => {
        const { fixture, sheet } = setup(false);

        expect(controlClasses(fixture, 'menu')).toContain('rt-icon-button--ghost');
        expect(controlClasses(fixture, 'remove')).toEqual(expect.arrayContaining(['rt-icon-button--danger', 'rt-icon-button--sm']));
        expect(labelShown(fixture, 'print-icon')).toBe(true);

        sheet.activate(true);
        fixture.detectChanges();
        expect(controlClasses(fixture, 'menu')).toContain('rt-icon-button--secondary');
        expect(labelShown(fixture, 'print-icon')).toBe(false);

        sheet.activate(false);
        fixture.detectChanges();

        expect(controlClasses(fixture, 'remove')).toEqual(expect.arrayContaining(['rt-icon-button--danger', 'rt-icon-button--sm']));
        expect(radiusOf(fixture, 'remove')).toBeNull();
        expect(controlClasses(fixture, 'menu')).toContain('rt-icon-button--ghost');
        expect(radiusOf(fixture, 'menu')).toBeNull();
        expect(labelShown(fixture, 'print-icon')).toBe(true);
    });
});
