import { DebugElement, ErrorHandler, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';

import { LOCAL_STORAGE } from '@rt-tools/core';

import { createRtFixture, qa, qaAll } from '../../../../testing/rt-kit-testing';
import { BreakpointsService } from '../../../platform';
import { RtIconButtonComponent } from '../../icon-button/rt-icon-button.component';
import { IRtSideMenuSettingsConfig, provideRtSideMenuSettings } from '../rt-side-menu-settings.service';
import { RtSideMenuComponent } from '../rt-side-menu.component';
import { IRtSideMenu } from '../rt-side-menu.model';

/** Ключ, под которым запись уже лежит у людей. */
const STORAGE_KEY: string = 'rt.side-menu';

const ITEMS: IRtSideMenu.Item[] = [
    {
        id: 'reports',
        icon: 'chart-bar',
        name: 'Отчёты',
        favorites: true,
        submenu: [
            { id: 'all', name: 'Все отчёты', link: '/reports' },
            { id: 'sales', name: 'Продажи', link: '/reports/sales' },
            { id: 'stock', name: 'Склад', link: '/reports/stock' },
            { id: 'never', name: 'Без звезды', link: '/reports/never', favoriteDisabled: true },
        ],
    },
];

type TMenuFixture = ComponentFixture<RtSideMenuComponent>;

interface ISetup {
    readonly fixture: TMenuFixture;
    readonly navigate: jest.SpyInstance;
    readonly handleError: jest.Mock;
    /** Нажатия строк, дошедшие до потребителя меню. */
    readonly pressed: Array<string | number>;
}

function setup(favorites: string[], config: IRtSideMenuSettingsConfig = {}): ISetup {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ main: { favorites } }));
    const handleError: jest.Mock = jest.fn();
    const fixture: TMenuFixture = createRtFixture(
        RtSideMenuComponent,
        { menuId: 'main', menuItems: ITEMS, activeMenuIds: ['reports', 'all'], subMenuMode: 'pinned' },
        {
            providers: [
                provideRouter([{ path: '**', children: [] }]),
                provideRtSideMenuSettings(config),
                { provide: LOCAL_STORAGE, useValue: window.localStorage },
                { provide: ErrorHandler, useValue: { handleError } },
                { provide: BreakpointsService, useValue: { narrow: signal(false), viewportNarrow: signal(false), phone: signal(false) } },
            ],
        }
    );
    const navigate: jest.SpyInstance = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const pressed: Array<string | number> = [];
    fixture.componentInstance.clickSubMenuAction.subscribe(({ item }: { item: IRtSideMenu.Item }): void => {
        pressed.push(item.id);
    });

    return { fixture, navigate, handleError, pressed };
}

function storedFavorites(): string[] | undefined {
    return (JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, { favorites?: string[] }>)['main']?.favorites;
}

function buttons(fixture: TMenuFixture, anchor: string): HTMLButtonElement[] {
    return qaAll(fixture, anchor).map(
        (node: DebugElement): HTMLButtonElement => (node.nativeElement as HTMLElement).querySelector('button') as HTMLButtonElement
    );
}

function rowIds(fixture: TMenuFixture): string[] {
    return qaAll(fixture, 'side-menu-favorite-row').map(
        (row: DebugElement): string => (row.nativeElement as HTMLElement).getAttribute('data-id') ?? ''
    );
}

/** Нажатие кнопки; отвечает, отменён ли переход по ссылке, внутри которой она стоит. */
function press(fixture: TMenuFixture, button: HTMLButtonElement): boolean {
    const event: MouseEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    button.focus();
    button.dispatchEvent(event);
    fixture.detectChanges();
    return event.defaultPrevented;
}

function remove(fixture: TMenuFixture, index: number): boolean {
    return press(fixture, buttons(fixture, 'side-menu-favorite-remove')[index]);
}

/** Значок и имя кнопки звезды в строке списка. */
function starLook(fixture: TMenuFixture, index: number): { icon: unknown; fill: boolean; name: string | null } {
    const star: RtIconButtonComponent = qaAll(fixture, 'side-menu-favorite-star')[index].injector.get(RtIconButtonComponent);
    return {
        icon: star.icon(),
        fill: star.iconFill(),
        name: buttons(fixture, 'side-menu-favorite-star')[index].getAttribute('aria-label'),
    };
}

/** Номер строки блока, в которой стоит фокус. */
function focusedRow(): string | null {
    return document.activeElement?.closest('[qa-dataid="side-menu-favorite-row"]')?.getAttribute('data-id') ?? null;
}

describe('RtSideMenuSubItemComponent', (): void => {
    afterEach((): void => {
        jest.restoreAllMocks();
        window.localStorage.clear();
    });

    it('SC-UKV-2230 — строка значка «убрать» из настроек сильнее имени кита той же кнопки', (): void => {
        const { fixture } = setup(['all'], { icons: { remove: 'trash' }, glyphs: { remove: 'delete' } });
        const button: RtIconButtonComponent = qaAll(fixture, 'side-menu-favorite-remove')[0].injector.get(RtIconButtonComponent);

        expect(button.glyph()).toBe('delete');
        expect(button.icon()).toBeNull();
    });

    it('SC-UKV-2230 — без строки в настройках кнопка «убрать» рисует имя кита, как прежде', (): void => {
        const { fixture } = setup(['all'], { icons: { remove: 'trash' } });
        const button: RtIconButtonComponent = qaAll(fixture, 'side-menu-favorite-remove')[0].injector.get(RtIconButtonComponent);

        expect(button.icon()).toBe('trash');
        expect(button.glyph()).toBeNull();
    });

    it('SC-UKV-2230 — строка значка перетаскивания из настроек сильнее имени кита той же кнопки', (): void => {
        const { fixture } = setup(['all'], { icons: { drag: 'ico-copy' }, glyphs: { drag: 'drag_indicator' } });
        const handle: RtIconButtonComponent = qaAll(fixture, 'side-menu-favorite-handle')[0].injector.get(RtIconButtonComponent);

        expect(handle.glyph()).toBe('drag_indicator');
        expect(handle.icon()).toBeNull();
    });

    it('SC-UKV-2098 — «убрать» снимает строку, и фокус уходит на следующую', (): void => {
        const { fixture, navigate, pressed } = setup(['all', 'sales', 'stock']);

        expect(remove(fixture, 1)).toBe(true);

        expect(rowIds(fixture)).toEqual(['all', 'stock']);
        expect(storedFavorites()).toEqual(['all', 'stock']);
        expect(focusedRow()).toBe('stock');
        expect(document.activeElement).toBe(buttons(fixture, 'side-menu-favorite-remove')[1]);
        expect(navigate).not.toHaveBeenCalled();
        expect(pressed).toEqual([]);
    });

    it('SC-UKV-2098 — у последней строки фокус уходит на предыдущую', (): void => {
        const { fixture } = setup(['all', 'sales', 'stock']);

        remove(fixture, 2);

        expect(rowIds(fixture)).toEqual(['all', 'sales']);
        expect(focusedRow()).toBe('sales');
    });

    it('SC-UKV-2098 — «убрать» единственную строку убирает блок', (): void => {
        const { fixture } = setup(['all']);
        expect(qa(fixture, 'side-menu-favorites-title')).not.toBeNull();

        remove(fixture, 0);

        expect(qa(fixture, 'side-menu-favorites-title')).toBeNull();
        expect(storedFavorites()).toEqual([]);
    });

    it('SC-UKV-2099 — звезда переключает избранное, а перехода и нажатия строки не даёт', (): void => {
        const { fixture, navigate, pressed } = setup([]);
        const star: () => HTMLButtonElement = (): HTMLButtonElement => buttons(fixture, 'side-menu-favorite-star')[1];
        expect(
            qaAll(fixture, 'side-menu-sub-item').map(
                (row: DebugElement): boolean => row.query(By.directive(RtIconButtonComponent)) !== null
            )
        ).toEqual([true, true, true, false]);
        expect(starLook(fixture, 1)).toEqual({ icon: 'star', fill: false, name: 'Add to favourites' });

        expect(press(fixture, star())).toBe(true);
        expect(rowIds(fixture)).toEqual(['sales']);
        expect(storedFavorites()).toEqual(['sales']);
        expect(starLook(fixture, 1)).toEqual({ icon: 'star-fill', fill: true, name: 'Remove from favourites' });

        press(fixture, star());
        expect(rowIds(fixture)).toEqual([]);
        expect(storedFavorites()).toEqual([]);

        expect(navigate).not.toHaveBeenCalled();
        expect(pressed).toEqual([]);

        (qaAll(fixture, 'side-menu-sub-item')[1].nativeElement as HTMLElement).click();
        expect(navigate).toHaveBeenCalledTimes(1);
        expect(pressed).toEqual(['sales']);
    });

    it('SC-UKV-2102 — отказ перехода по строке уходит обработчику ошибок приложения', async (): Promise<void> => {
        const { fixture, navigate, handleError } = setup([]);
        const refusal: Error = new Error('переход отклонён');
        navigate.mockRejectedValue(refusal);

        (qaAll(fixture, 'side-menu-sub-item')[0].nativeElement as HTMLElement).click();
        await fixture.whenStable();

        expect(navigate).toHaveBeenCalledTimes(1);
        expect(handleError).toHaveBeenCalledTimes(1);
        expect(handleError).toHaveBeenCalledWith(refusal);
    });
});
