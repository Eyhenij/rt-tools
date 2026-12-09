import { ChangeDetectionStrategy, Component, signal, Type, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { createRtFixture } from '../../../../testing/rt-kit-testing';
import { RtButtonDirective } from '../../button/rt-button.directive';
import { RtIconButtonComponent } from '../../icon-button/rt-icon-button.component';
import { RtMenuComponent } from '../../menu/rt-menu.component';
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
            <button rtButton asideActions qa-dataid="print-glyph" type="button" label="Печать" glyph="ico-print"></button>
            <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
            <button rtButton asideActions qa-dataid="print-text" type="button" label="Печать"></button>
            <rt-icon-button asideHeaderContent qa-dataid="row" icon="ico-filter" ariaLabel="Отбор" />
        </rt-aside-header>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtAsideHeaderComponent, RtIconButtonComponent, RtButtonDirective],
})
class SheetLookHostComponent {}

/** Шапка панели с меню кита; опасные значок и кнопки стоят в слоте первыми. */
@Component({
    selector: 'rt-aside-header-sheet-danger-host',
    template: `
        <rt-aside-header title="Анна Смирнова">
            <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
            <button rtButton asideActions qa-dataid="remove-text" type="button" theme="danger" label="Удалить"></button>
            <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
            <button rtButton asideActions qa-dataid="block" type="button" theme="danger" label="Блок" icon="ico-trash"></button>
            <rt-icon-button asideActions qa-dataid="remove" icon="ico-trash" ariaLabel="Удалить" variant="danger" />
            <rt-menu asideActions qa-dataid="kit-menu" triggerSize="sm" ariaLabel="Ещё" />
        </rt-aside-header>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtAsideHeaderComponent, RtIconButtonComponent, RtButtonDirective, RtMenuComponent],
})
class SheetDangerHostComponent {}

/** Шапка, чьи значки панель собирает списком и меняет при открытой шторке. */
@Component({
    selector: 'rt-aside-header-sheet-list-host',
    template: `
        <rt-aside-header title="Анна Смирнова">
            @for (id of ids(); track id) {
                <rt-icon-button
                    asideActions
                    icon="ico-trash"
                    [attr.qa-dataid]="id"
                    [ariaLabel]="id"
                    [variant]="id.startsWith('del') ? 'danger' : 'ghost'" />
            }
        </rt-aside-header>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtAsideHeaderComponent, RtIconButtonComponent],
})
class SheetListHostComponent {
    public readonly ids: WritableSignal<string[]> = signal<string[]>(['edit', 'del', 'print']);
}

type THost = SheetLookHostComponent | SheetDangerHostComponent | SheetListHostComponent;
type TFixture = ComponentFixture<THost>;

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

function setup(active: boolean, host: Type<THost> = SheetLookHostComponent): { fixture: TFixture; sheet: RtAsideSheet } {
    const sheet: RtAsideSheet = new RtAsideSheet();
    sheet.activate(active);
    const fixture: TFixture = createRtFixture(host, {}, { providers: [{ provide: RT_ASIDE_SHEET, useValue: sheet }] });
    fixture.detectChanges();

    return { fixture, sheet };
}

/** Кнопки шапки справа в порядке страницы: им идут и вид, и фокус клавиатуры. */
function actionsOrder(fixture: TFixture): (string | null)[] {
    const row: HTMLElement = fixture.debugElement.query(By.css('[qa-dataid="aside-actions"]')).nativeElement as HTMLElement;

    return Array.from(row.querySelectorAll<HTMLElement>('[asideActions], [data-footer-icon]')).map((node: HTMLElement): string | null =>
        node.getAttribute('qa-dataid')
    );
}

/** Значки подвала в шапке шторки: их туда ставит панель, поэтому здесь — узлами. */
function setFooterIcons(fixture: TFixture, ids: readonly string[]): void {
    const slot: HTMLElement = fixture.debugElement.query(By.css('[qa-dataid="aside-sheet-icons"]')).nativeElement as HTMLElement;
    slot.replaceChildren(
        ...ids.map((id: string): HTMLElement => {
            const node: HTMLElement = document.createElement('button');
            node.setAttribute('data-footer-icon', '');
            node.setAttribute('qa-dataid', id);

            return node;
        })
    );
    fixture.detectChanges();
}

describe('RtAsideHeaderComponent — значки панели в шапке шторки', (): void => {
    it('SC-UKV-2091:в шторке значки слота `[asideActions]` — серый круг 40, как «×», при любом variant и size', (): void => {
        const { fixture } = setup(true);

        for (const id of ['menu', 'remove']) {
            expect(controlClasses(fixture, id)).toEqual(expect.arrayContaining(['rt-icon-button--secondary', 'rt-icon-button--md']));
            expect(radiusOf(fixture, id)).toBe('full');
        }
        expect(controlClasses(fixture, 'remove')).not.toContain('rt-icon-button--danger');
    });

    it('SC-UKV-2091:кнопка со значком в слоте — только значок, кнопка без значка остаётся с подписью', (): void => {
        const { fixture } = setup(true);

        expect(labelShown(fixture, 'print-icon')).toBe(false);
        expect(labelShown(fixture, 'print-glyph')).toBe(false);
        expect(labelShown(fixture, 'print-text')).toBe(true);
    });

    it('SC-UKV-2091:значок в соседнем слоте шапки вид не меняет', (): void => {
        const { fixture } = setup(true);

        expect(controlClasses(fixture, 'row')).toContain('rt-icon-button--ghost');
        expect(radiusOf(fixture, 'row')).toBeNull();
    });

    it('SC-UKV-2091:вид места, который значку вне слота поставил другой хозяин, шапка не снимает', (): void => {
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

    it('SC-UKV-2091:вне шторки значки слота в своём виде, и шторка, ставшая панелью, его возвращает', (): void => {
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

    it('SC-UKV-2151:меню кита в слоте в шторке — серый круг 40, как «×», при любом `triggerSize`', (): void => {
        const { fixture } = setup(true, SheetDangerHostComponent);

        expect(controlClasses(fixture, 'kit-menu')).toEqual(expect.arrayContaining(['rt-icon-button--secondary', 'rt-icon-button--md']));
        expect(radiusOf(fixture, 'menu-trigger')).toBe('full');
    });

    it('SC-UKV-2151:шторка, ставшая панелью, возвращает меню его вид и размер', (): void => {
        const { fixture, sheet } = setup(true, SheetDangerHostComponent);

        sheet.activate(false);
        fixture.detectChanges();

        expect(controlClasses(fixture, 'kit-menu')).toEqual(expect.arrayContaining(['rt-icon-button--ghost', 'rt-icon-button--sm']));
        expect(radiusOf(fixture, 'menu-trigger')).toBeNull();
    });

    it('SC-UKV-2152:опасные значки слота стоят правее меню и значков подвала, кнопка без значка — на месте', (): void => {
        const { fixture } = setup(true, SheetDangerHostComponent);
        setFooterIcons(fixture, ['copy']);

        expect(actionsOrder(fixture)).toEqual(['remove-text', 'kit-menu', 'copy', 'block', 'remove']);
    });

    it('SC-UKV-2152:сменились значки подвала — опасные остаются крайними', (): void => {
        const { fixture } = setup(true, SheetDangerHostComponent);
        setFooterIcons(fixture, ['copy']);
        setFooterIcons(fixture, ['print', 'share']);

        expect(actionsOrder(fixture)).toEqual(['remove-text', 'kit-menu', 'print', 'share', 'block', 'remove']);
    });

    it('SC-UKV-2152:вне шторки слот стоит в порядке панели', (): void => {
        const { fixture, sheet } = setup(true, SheetDangerHostComponent);

        sheet.activate(false);
        fixture.detectChanges();

        expect(actionsOrder(fixture)).toEqual(['remove-text', 'block', 'remove', 'kit-menu']);
    });

    it('список значков меняется при открытой шторке: опасные остаются крайними, порядок панели возвращается', (): void => {
        const { fixture, sheet } = setup(true, SheetListHostComponent);
        const ids: WritableSignal<string[]> = (fixture.componentInstance as SheetListHostComponent).ids;
        const show: (next: string[]) => (string | null)[] = (next: string[]): (string | null)[] => {
            ids.set(next);
            fixture.detectChanges();

            return actionsOrder(fixture);
        };

        expect(show(['edit', 'share', 'del', 'print'])).toEqual(['edit', 'share', 'print', 'del']);
        expect(show(['del-all', 'edit', 'share', 'del', 'print'])).toEqual(['edit', 'share', 'print', 'del-all', 'del']);
        expect(show(['edit', 'copy', 'del', 'print'])).toEqual(['edit', 'copy', 'print', 'del']);
        expect(show(['print', 'mail', 'edit'])).toEqual(['print', 'mail', 'edit']);
        expect(show(['del', 'mail', 'edit', 'copy'])).toEqual(['mail', 'edit', 'copy', 'del']);

        sheet.activate(false);
        fixture.detectChanges();

        expect(actionsOrder(fixture)).toEqual(['del', 'mail', 'edit', 'copy']);
    });

    it.each([
        { was: ['del1', 'b', 'del2'], next: ['x', 'b', 'del2'], sheet: ['x', 'b', 'del2'] },
        { was: ['del1', 'a', 'del2'], next: ['a', 'x'], sheet: ['a', 'x'] },
        { was: ['del1', 'a', 'b', 'del2'], next: ['a', 'b', 'del1', 'del2'], sheet: ['a', 'b', 'del1', 'del2'] },
        { was: ['del1', 'a', 'del2'], next: ['del2', 'a', 'del1'], sheet: ['a', 'del2', 'del1'] },
    ])(
        'две опасных в списке: $was сменились на $next — порядок панели верен в шторке и вне её',
        ({ was, next, sheet: shown }: { was: string[]; next: string[]; sheet: string[] }): void => {
            const { fixture, sheet } = setup(true, SheetListHostComponent);
            const ids: WritableSignal<string[]> = (fixture.componentInstance as SheetListHostComponent).ids;
            ids.set(was);
            fixture.detectChanges();

            ids.set(next);
            fixture.detectChanges();
            expect(actionsOrder(fixture)).toEqual(shown);

            sheet.activate(false);
            fixture.detectChanges();
            expect(actionsOrder(fixture)).toEqual(next);
        }
    );

    it('перестановка значков не отбирает фокус у «Удалить»', (): void => {
        const { fixture } = setup(true, SheetListHostComponent);
        document.body.append(fixture.nativeElement as HTMLElement);
        const remove: HTMLElement = fixture.debugElement.query(By.css('[qa-dataid="del"] button')).nativeElement as HTMLElement;
        remove.focus();

        (fixture.componentInstance as SheetListHostComponent).ids.set(['del-all', 'edit', 'del']);
        fixture.detectChanges();

        expect(document.activeElement).toBe(remove);
    });

    it('значок добавлен перед «Удалить» тем же тактом, что шторка погасла: порядок панели верный', (): void => {
        const { fixture, sheet } = setup(true, SheetListHostComponent);

        (fixture.componentInstance as SheetListHostComponent).ids.set(['edit', 'share', 'del', 'print']);
        sheet.activate(false);
        fixture.detectChanges();

        expect(actionsOrder(fixture)).toEqual(['edit', 'share', 'del', 'print']);
    });
});
