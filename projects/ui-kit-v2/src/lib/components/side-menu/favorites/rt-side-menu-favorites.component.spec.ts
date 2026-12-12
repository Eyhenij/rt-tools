import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import { DebugElement, EnvironmentProviders, Provider, signal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LOCAL_STORAGE } from '@rt-tools/core';

import { createRtFixture, qa, qaAll, textOf } from '../../../../testing/rt-kit-testing';
import { BreakpointsService } from '../../../platform';
import { provideRtSideMenuSettings } from '../rt-side-menu-settings.service';
import { RtSideMenuComponent } from '../rt-side-menu.component';
import { IRtSideMenu } from '../rt-side-menu.model';

/** Ключ, под которым запись уже лежит у людей: смена ключа потеряла бы их избранное. */
const STORAGE_KEY: string = 'rt.side-menu';

const ITEMS: IRtSideMenu.Item[] = [
    { id: 'home', icon: 'users', name: 'Главная', link: '/home' },
    {
        id: 'reports',
        icon: 'chart-bar',
        name: 'Отчёты',
        favorites: true,
        submenu: [
            { id: 'all', name: 'Все отчёты', link: '/reports' },
            { id: 'sales', name: 'Продажи', link: '/reports/sales' },
            { id: 'stock', name: 'Склад', link: '/reports/stock' },
        ],
    },
];

type TMenuFixture = ComponentFixture<RtSideMenuComponent>;

/** Запись меню в том виде, в каком она лежит в хранилище. */
interface IStored {
    readonly favorites?: string[];
    readonly favoritesCollapsed?: string[];
}

function stored(): IStored {
    return (JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, IStored>)['main'] ?? {};
}

function hover(fixture: TMenuFixture, index: number): void {
    (qaAll(fixture, 'side-menu-item')[index].nativeElement as HTMLElement).dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
}

function menu(favorites: string[], inputs: Readonly<Record<string, unknown>> = {}, withSettings: boolean = true): TMenuFixture {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ main: { favorites } }));
    const providers: Array<Provider | EnvironmentProviders> = [
        provideRouter([{ path: '**', children: [] }]),
        { provide: LOCAL_STORAGE, useValue: window.localStorage },
        { provide: BreakpointsService, useValue: { narrow: signal(false), viewportNarrow: signal(false), phone: signal(false) } },
        ...(withSettings ? [provideRtSideMenuSettings()] : []),
    ];
    const fixture: TMenuFixture = createRtFixture(
        RtSideMenuComponent,
        { menuId: 'main', menuItems: ITEMS, activeMenuIds: [], ...inputs },
        { providers }
    );
    hover(fixture, 1);
    return fixture;
}

function leavePanel(fixture: TMenuFixture): void {
    (qa(fixture, 'side-menu-panel')?.nativeElement as HTMLElement).dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
}

function search(fixture: TMenuFixture, query: string): void {
    const field: HTMLInputElement = (qa(fixture, 'side-menu-search')?.nativeElement as HTMLElement).querySelector(
        'input'
    ) as HTMLInputElement;
    field.value = query;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
}

function title(fixture: TMenuFixture): string {
    return textOf(qa(fixture, 'side-menu-favorites-title')).replace(/\s+/g, ' ');
}

/** Кнопка заголовка блока: раскрывающаяся панель кита. */
function header(fixture: TMenuFixture): HTMLButtonElement {
    return (fixture.nativeElement as HTMLElement).querySelector('rt-side-menu-favorites button[aria-expanded]') as HTMLButtonElement;
}

function pressHeader(fixture: TMenuFixture): void {
    header(fixture).click();
    fixture.detectChanges();
}

function rowIds(fixture: TMenuFixture): string[] {
    return qaAll(fixture, 'side-menu-favorite-row').map(
        (row: DebugElement): string => (row.nativeElement as HTMLElement).getAttribute('data-id') ?? ''
    );
}

/** Событие на ручке; отвечает, дошло ли оно до меню и отменено ли его умолчание. */
function onHandle(fixture: TMenuFixture, index: number, event: Event): { passed: boolean; prevented: boolean } {
    const seen: jest.Mock = jest.fn();
    const handle: HTMLElement = qaAll(fixture, 'side-menu-favorite-handle')[index].nativeElement as HTMLElement;
    (fixture.nativeElement as HTMLElement).addEventListener(event.type, seen);
    handle.querySelector('button')?.dispatchEvent(event);
    fixture.detectChanges();
    return { passed: seen.mock.calls.length > 0, prevented: event.defaultPrevented };
}

function pressArrow(fixture: TMenuFixture, index: number, key: 'ArrowUp' | 'ArrowDown'): { passed: boolean; prevented: boolean } {
    return onHandle(fixture, index, new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

/** Бросок первой строки на другое место: так о нём сообщает CDK. */
function drop(fixture: TMenuFixture, isPointerOverContainer: boolean, currentIndex: number = 1): void {
    const list: CdkDropList = (qa(fixture, 'side-menu-favorites') as DebugElement).injector.get(CdkDropList);
    list.dropped.emit({ isPointerOverContainer, previousIndex: 0, currentIndex } as never);
    fixture.detectChanges();
}

function drag(fixture: TMenuFixture): CdkDrag {
    return qaAll(fixture, 'side-menu-favorite-row')[0].injector.get(CdkDrag);
}

describe('RtSideMenuFavoritesComponent', (): void => {
    afterEach((): void => {
        jest.restoreAllMocks();
        window.localStorage.clear();
    });

    it('SC-UKV-2095 — нажатие заголовка сворачивает блок и пишет это под прежним ключом', (): void => {
        const fixture: TMenuFixture = menu(['all', 'sales']);
        expect(rowIds(fixture)).toEqual(['all', 'sales']);

        pressHeader(fixture);

        expect(header(fixture).getAttribute('aria-expanded')).toBe('false');
        expect(stored()).toEqual({ favorites: ['all', 'sales'], favoritesCollapsed: ['reports'] });

        pressHeader(fixture);

        expect(header(fixture).getAttribute('aria-expanded')).toBe('true');
        expect(stored().favoritesCollapsed).toEqual([]);
    });

    it('SC-UKV-2095 — во время поиска нажатие заголовка сворачивает блок, но не пишется', (): void => {
        const fixture: TMenuFixture = menu(['all', 'sales']);
        search(fixture, 'прод');
        expect(rowIds(fixture)).toEqual(['sales']);

        pressHeader(fixture);

        expect(header(fixture).getAttribute('aria-expanded')).toBe('false');
        expect(stored()).toEqual({ favorites: ['all', 'sales'] });
    });

    it('SC-UKV-2096 — число строк в заголовке стоит по входу меню', (): void => {
        const always: TMenuFixture = menu(['all', 'sales'], { favoritesCount: 'always' });
        expect(title(always)).toBe('Favourites (2)');

        const collapsed: TMenuFixture = menu(['all', 'sales'], { favoritesCount: 'collapsed' });
        expect(title(collapsed)).toBe('Favourites');
        pressHeader(collapsed);
        expect(title(collapsed)).toBe('Favourites (2)');

        const never: TMenuFixture = menu(['all', 'sales'], { favoritesCount: 'never' });
        pressHeader(never);
        expect(title(never)).toBe('Favourites');
    });

    it('SC-UKV-2097 — без настроек меню блока нет', (): void => {
        expect(title(menu(['all']))).toBe('Favourites');

        const without: TMenuFixture = menu(['all'], {}, false);

        expect(qaAll(without, 'side-menu-sub-item')).toHaveLength(3);
        expect(qa(without, 'side-menu-favorites-title')).toBeNull();
    });

    it('SC-UKV-2097 — в поиске с выключенным показом блока нет, с включённым он держит совпавшее', (): void => {
        const shown: TMenuFixture = menu(['all', 'sales']);
        search(shown, 'прод');
        expect(rowIds(shown)).toEqual(['sales']);

        const hidden: TMenuFixture = menu(['all', 'sales'], { isFavoritesSearchShown: false });
        expect(rowIds(hidden)).toEqual(['all', 'sales']);
        search(hidden, 'прод');

        expect(qaAll(hidden, 'side-menu-sub-item')).toHaveLength(1);
        expect(qa(hidden, 'side-menu-favorites-title')).toBeNull();
    });

    it('SC-UKV-2100 — пока строку тянут, уход указателя подменю не закрывает, после тяги закрывает', (): void => {
        const fixture: TMenuFixture = menu(['all', 'sales']);

        drag(fixture).started.emit({} as never);
        leavePanel(fixture);
        expect(qa(fixture, 'side-menu-panel')).not.toBeNull();

        // Прямоугольник панели в среде без раскладки — точка ноль: бросок в неё лежит внутри панели.
        drag(fixture).ended.emit({ dropPoint: { x: 0, y: 0 } } as never);
        fixture.detectChanges();
        expect(qa(fixture, 'side-menu-panel')).not.toBeNull();

        leavePanel(fixture);
        expect(qa(fixture, 'side-menu-panel')).toBeNull();
    });

    it('SC-UKV-2100 — бросок за панелью закрывает подменю сразу', (): void => {
        const fixture: TMenuFixture = menu(['all', 'sales']);
        drag(fixture).started.emit({} as never);

        drag(fixture).ended.emit({ dropPoint: { x: 500, y: 500 } } as never);
        fixture.detectChanges();

        expect(qa(fixture, 'side-menu-panel')).toBeNull();
    });

    it('SC-UKV-2100 — блок, уничтоженный посреди тяги, подменю отпускает', (): void => {
        const fixture: TMenuFixture = menu(['all', 'sales']);
        drag(fixture).started.emit({} as never);

        hover(fixture, 0);
        expect(qa(fixture, 'side-menu-favorites')).toBeNull();

        hover(fixture, 1);
        expect(qa(fixture, 'side-menu-favorites')).not.toBeNull();
        leavePanel(fixture);

        expect(qa(fixture, 'side-menu-panel')).toBeNull();
    });

    it('SC-UKV-2101 — бросок внутри блока пишет новый порядок, номер без пункта остаётся на месте', (): void => {
        const fixture: TMenuFixture = menu(['all', 'ghost', 'sales', 'stock']);
        expect(rowIds(fixture)).toEqual(['all', 'sales', 'stock']);

        // Через место: у двух соседних строк перенос вперёд и назад даёт одно и то же.
        drop(fixture, true, 2);

        expect(rowIds(fixture)).toEqual(['sales', 'stock', 'all']);
        expect(stored().favorites).toEqual(['sales', 'ghost', 'stock', 'all']);
    });

    it('SC-UKV-2101 — стрелка на ручке пишет новый порядок, номер без пункта остаётся на месте', (): void => {
        const fixture: TMenuFixture = menu(['all', 'ghost', 'sales', 'stock']);

        // Стрелка не уходит в меню, нажатие ручки — не нажатие ссылки, внутри которой она стоит.
        expect(pressArrow(fixture, 0, 'ArrowDown')).toEqual({ passed: false, prevented: true });
        expect(onHandle(fixture, 0, new MouseEvent('click', { bubbles: true, cancelable: true }))).toEqual({
            passed: false,
            prevented: true,
        });

        expect(rowIds(fixture)).toEqual(['sales', 'all', 'stock']);
        expect(stored().favorites).toEqual(['sales', 'ghost', 'all', 'stock']);
    });

    it('SC-UKV-2101 — стрелка у края и бросок за блоком ничего не пишут', (): void => {
        const fixture: TMenuFixture = menu(['all', 'sales']);
        const write: jest.SpyInstance = jest.spyOn(Storage.prototype, 'setItem');

        pressArrow(fixture, 0, 'ArrowUp');
        pressArrow(fixture, 1, 'ArrowDown');
        drop(fixture, false);

        expect(write).not.toHaveBeenCalled();
        expect(rowIds(fixture)).toEqual(['all', 'sales']);
        expect(stored().favorites).toEqual(['all', 'sales']);

        drop(fixture, true);
        expect(write).toHaveBeenCalledWith(STORAGE_KEY, expect.any(String));
    });
});
