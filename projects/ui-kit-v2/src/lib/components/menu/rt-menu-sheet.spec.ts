import { ApplicationRef, ChangeDetectionStrategy, Component, Provider, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Observable, Subject } from 'rxjs';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { BreakpointsService } from '../../platform';
import { RtDialogService } from '../dialog/rt-dialog.service';
import { RT_POPOVER_SHEET } from '../popover/rt-popover-sheet.token';
import { forgetConfirmDialogCode } from './rt-menu-confirm.code';
import { RtMenuContentDirective } from './rt-menu-content.directive';
import { RtMenuItemComponent, rtPreloadMenuConfirmDialog } from './rt-menu-item.component';
import { RtMenuComponent } from './rt-menu.component';
import { rtPreloadPopoverSheet } from '../popover/rt-popover-sheet.helper';

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class BreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = this.viewportNarrow;
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);
}

/** Окно подтверждения, ответ которого тест даёт сам. */
class DialogStub {
    public readonly answer: Subject<boolean | undefined> = new Subject<boolean | undefined>();
    public opened: number = 0;

    public open(): { afterClosed: () => Observable<boolean | undefined> } {
        this.opened++;
        return { afterClosed: (): Observable<boolean | undefined> => this.answer };
    }
}

@Component({
    selector: 'rt-menu-sheet-host',
    template: `
        <rt-menu ariaLabel="Действия" [sheet]="sheet()" (openedChange)="opened.push($event)">
            <ng-template rtMenuContent>
                <rt-menu-item label="Открыть" icon="ico-eye" (selected)="picked = picked + 1" />
                <rt-menu-item label="Удалить" icon="ico-trash" confirmMessage="Удалить запись?" (selected)="removed = removed + 1" />
            </ng-template>
        </rt-menu>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtMenuComponent, RtMenuContentDirective, RtMenuItemComponent],
})
class MenuSheetHostComponent {
    public readonly sheet: WritableSignal<boolean> = signal<boolean>(true);
    public readonly opened: boolean[] = [];
    public picked: number = 0;
    public removed: number = 0;
}

let lastStub: BreakpointsStub;
let dialog: DialogStub;

function setup(narrow: boolean, sheet: boolean = true, extra: Provider[] = []): ComponentFixture<MenuSheetHostComponent> {
    const stub: BreakpointsStub = new BreakpointsStub();
    stub.viewportNarrow.set(narrow);
    lastStub = stub;
    dialog = new DialogStub();
    const providers: Provider[] = [
        { provide: BreakpointsService, useValue: stub },
        { provide: RtDialogService, useValue: dialog },
        ...extra,
    ];
    const fixture: ComponentFixture<MenuSheetHostComponent> = createRtFixture(MenuSheetHostComponent, {}, { providers });
    fixture.componentInstance.sheet.set(sheet);
    fixture.detectChanges();
    return fixture;
}

function settle(fixture: ComponentFixture<MenuSheetHostComponent>): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

function openMenu(fixture: ComponentFixture<MenuSheetHostComponent>): void {
    ((fixture.nativeElement as HTMLElement).querySelector('[qa-dataid="menu-trigger"] button') as HTMLButtonElement).click();
    settle(fixture);
}

function sheetPanel(): HTMLElement | null {
    return document.querySelector('.rt-popover-sheet [qa-dataid="menu-panel"]');
}

/** Нажатие пункта «Удалить» — того, что спрашивает подтверждения. */
function pressConfirmItem(fixture: ComponentFixture<MenuSheetHostComponent>): void {
    (document.querySelectorAll('.rt-popover-sheet rt-menu-item[role="menuitem"]')[1] as HTMLElement).click();
    settle(fixture);
}

/** Окно отвечает и закрывается. */
function answer(fixture: ComponentFixture<MenuSheetHostComponent>, confirmed: boolean | undefined): void {
    dialog.answer.next(confirmed);
    dialog.answer.complete();
    settle(fixture);
}

/** Шторка меню стоит на экране: не уехала вниз. */
function sheetShown(): boolean {
    return document.querySelector('.rt-popover-sheet .rt-bottom-sheet--open') !== null;
}

function triggerButton(fixture: ComponentFixture<MenuSheetHostComponent>): HTMLElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector('[qa-dataid="menu-trigger"] button');
}

describe('RtMenuComponent — нижняя шторка', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
        await rtPreloadMenuConfirmDialog();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((node: Element): void => node.remove());
    });

    it('SC-UKV-1687 — на телефоне меню открывается в нижней шторке с подписью кнопки в заголовке', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);

        openMenu(fixture);

        expect(sheetPanel()).not.toBeNull();
        expect(document.querySelectorAll('.rt-popover-sheet rt-menu-item').length).toBe(2);
        expect(document.querySelector('[qa-dataid="popover-sheet-title"]')?.textContent?.trim()).toBe('Действия');
        expect(document.querySelectorAll('[qa-dataid="menu-panel"]').length).toBe(1);
    });

    it('SC-UKV-1688 — пункт в шторке делает своё и закрывает шторку', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);

        (document.querySelector('.rt-popover-sheet rt-menu-item[role="menuitem"]') as HTMLElement).click();
        settle(fixture);

        expect(fixture.componentInstance.picked).toBe(1);
        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
        expect(fixture.componentInstance.opened).toEqual([true, false]);
    });

    it('SC-UKV-1689 — подложка шторки закрывает меню', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);

        (document.querySelector('.rt-popover-sheet [qa-dataid="bottom-sheet-backdrop"]') as HTMLElement).click();
        settle(fixture);

        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
        expect(fixture.componentInstance.opened).toEqual([true, false]);
    });

    it('SC-UKV-1690 — выключенная шторка и широкий экран оставляют меню у кнопки', (): void => {
        openMenu(setup(true, false));
        expect(sheetPanel()).toBeNull();
        expect(document.querySelector('[qa-dataid="menu-panel"]')).not.toBeNull();

        document.querySelectorAll('.cdk-overlay-container').forEach((node: Element): void => node.remove());
        openMenu(setup(false));
        expect(sheetPanel()).toBeNull();
        expect(document.querySelector('[qa-dataid="menu-panel"]')).not.toBeNull();
    });
    it('SC-UKV-1586: токен RT_POPOVER_SHEET со значением false оставляет меню у кнопки на телефоне', (): void => {
        openMenu(setup(true, true, [{ provide: RT_POPOVER_SHEET, useValue: false }]));

        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
        expect(document.querySelector('[qa-dataid="menu-panel"]')).not.toBeNull();
    });

    it('SC-UKV-1587: в шторке фокус встаёт на первый пункт, стрелки ходят по пунктам, Escape закрывает и возвращает фокус кнопке', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);
        const items: NodeListOf<HTMLElement> = document.querySelectorAll<HTMLElement>('.rt-popover-sheet [role="menuitem"]');
        expect(document.activeElement).toBe(items[0]);

        document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', keyCode: 40, bubbles: true }));
        expect(document.activeElement).toBe(items[1]);

        document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        settle(fixture);

        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
        expect(document.activeElement).toBe((fixture.nativeElement as HTMLElement).querySelector('[qa-dataid="menu-trigger"] button'));
    });

    it('SC-UKV-1587: закрытие подложкой возвращает фокус кнопке меню', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);

        (document.querySelector('.rt-popover-sheet [qa-dataid="bottom-sheet-backdrop"]') as HTMLElement).click();
        settle(fixture);

        expect(document.activeElement).toBe((fixture.nativeElement as HTMLElement).querySelector('[qa-dataid="menu-trigger"] button'));
    });

    it('SC-UKV-1589: порог ширины, пересечённый при открытом в шторке меню, не рисует вторую панель у кнопки', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);

        lastStub.viewportNarrow.set(false);
        settle(fixture);

        expect(document.querySelectorAll('[qa-dataid="menu-panel"]').length).toBe(1);
        expect(document.querySelector('.rt-popover-sheet [qa-dataid="menu-panel"]')).not.toBeNull();
    });

    it('SC-UKV-1589: порог ширины, пересечённый при открытом у кнопки меню, не открывает шторку поверх него', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(false);
        openMenu(fixture);

        lastStub.viewportNarrow.set(true);
        settle(fixture);

        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
        expect(document.querySelectorAll('[qa-dataid="menu-panel"]').length).toBe(1);
    });

    it('SC-UKV-1747: шторка уезжает, когда встаёт окно, и «Подтвердить» даёт выбор один раз', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);

        pressConfirmItem(fixture);
        const whileAsked: [number, boolean, boolean, boolean, number] = [
            dialog.opened,
            document.querySelector('.rt-popover-sheet') !== null,
            sheetShown(),
            // Уехавшая шторка не берёт ни фокуса, ни нажатий.
            document.querySelector('.rt-popover-sheet rt-bottom-sheet')?.hasAttribute('inert') ?? false,
            document.querySelectorAll('[qa-dataid="menu-panel"]:not(.rt-popover-sheet *)').length,
        ];
        answer(fixture, true);

        expect(whileAsked).toEqual([1, true, false, true, 0]);
        expect(fixture.componentInstance.opened).toEqual([true, false]);
        expect(fixture.componentInstance.removed).toBe(1);
        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
        expect(document.activeElement).toBe(triggerButton(fixture));
    });

    it('SC-UKV-1747: шторка уезжает и после «Отмена» не возвращается, выбора нет', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);

        pressConfirmItem(fixture);
        answer(fixture, false);

        expect(fixture.componentInstance.removed).toBe(0);
        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
        expect(document.querySelector('[qa-dataid="menu-panel"]')).toBeNull();
        expect(document.activeElement).toBe(triggerButton(fixture));
    });

    it('SC-UKV-1747: шторка уезжает только с окном — пока код окна не пришёл, она стоит', async (): Promise<void> => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);
        forgetConfirmDialogCode();

        pressConfirmItem(fixture);
        const beforeCode: [number, boolean] = [dialog.opened, sheetShown()];
        for (let pass: number = 0; pass < 10; pass += 1) {
            await Promise.resolve();
        }
        settle(fixture);
        const afterCode: [number, boolean] = [dialog.opened, sheetShown()];
        answer(fixture, true);

        expect(beforeCode).toEqual([0, true]);
        expect(afterCode).toEqual([1, false]);
        expect(fixture.componentInstance.removed).toBe(1);
    });

    it('SC-UKV-1747: закрытое без ответа окно считается отменой и снимает уехавшую шторку', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);

        pressConfirmItem(fixture);
        // Окно, закрытое подложкой или Escape, отдаёт пустой ответ — так делает `RtDialogRef`.
        answer(fixture, undefined);

        expect(fixture.componentInstance.removed).toBe(0);
        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
    });

    it('SC-UKV-1747: меню, открытое снова до ответа окна, возвращает ту же шторку, а не строит вторую', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(true);
        openMenu(fixture);

        pressConfirmItem(fixture);
        openMenu(fixture);
        const reopened: [number, boolean, number] = [
            document.querySelectorAll('.rt-popover-sheet').length,
            sheetShown(),
            document.querySelectorAll('.rt-popover-sheet rt-menu-item').length,
        ];
        answer(fixture, true);

        expect(reopened).toEqual([1, true, 2]);
        expect(fixture.componentInstance.removed).toBe(1);
        expect(document.querySelector('.rt-popover-sheet')).toBeNull();
    });

    it('SC-UKV-1747: на широком экране панель у кнопки остаётся под окном до ответа', (): void => {
        const fixture: ComponentFixture<MenuSheetHostComponent> = setup(false);
        openMenu(fixture);

        (document.querySelectorAll('[qa-dataid="menu-panel"] rt-menu-item[role="menuitem"]')[1] as HTMLElement).click();
        settle(fixture);
        const whileAsked: [number, number] = [dialog.opened, document.querySelectorAll('[qa-dataid="menu-panel"]').length];
        answer(fixture, false);

        expect(whileAsked).toEqual([1, 1]);
        expect(fixture.componentInstance.opened).toEqual([true]);
        expect(document.querySelectorAll('[qa-dataid="menu-panel"]').length).toBe(1);
    });
});
