import { Meta, StoryObj } from '@storybook/angular';

import { storyWidthAtMost } from '../../../../showcase';
import { openStoryOverlay } from '../../../../showcase/story-overlay';
import { TestRtPageHeaderVerticalComponent } from './component/test-page-header-vertical.component';

/**
 * Вертикальный вид `rt-page-header` с теми же разделами, вкладками и таблицей, что в кадрах: рейка 50
 * и панель раздела 220 поверх страницы, компактная шапка страницы, вкладки и ассистент. Телефон
 * показан окном кадра 375 × 812: порог рейки — запрос по ширине окна.
 */
export default {
    title: 'Molecules/Navigation/PageHeaderVertical',
    component: TestRtPageHeaderVerticalComponent,
    parameters: { controls: { disable: true }, layout: 'fullscreen', snapshot: { widths: [storyWidthAtMost(768)] } },
} as Meta<TestRtPageHeaderVerticalComponent>;

type TStory = StoryObj<TestRtPageHeaderVerticalComponent>;

type TPlay = (context: { canvasElement: HTMLElement }) => Promise<void>;

const LONG_TITLE: string = 'Брони по всем объектам и партнёрам';

const PHONE: { readonly viewport: { readonly value: string } } = { viewport: { value: 'phone' } };

const DARK_PHONE: { readonly viewport: { readonly value: string }; readonly theme: string } = { ...PHONE, theme: 'dark' };

const DARK: { readonly theme: string } = { theme: 'dark' };

/** Сколько вкладок в кадрах телефона с меню «Ещё». */
const PHONE_TABS: number = 10;

/** Сколько вкладок в широких кадрах, где они не встают. */
const MANY_TABS: number = 14;

/** Окно кадра, где разделы не встают в рейку. */
const SHORT_SCREEN: number = 560;

const BURGER: string = '[qa-dataid="rail-burger"]';

interface IShotSize {
    readonly width: number;
    readonly height: number;
}

interface IShot {
    readonly snapshot: { readonly fullPage?: boolean; readonly overlay?: string; readonly viewport?: IShotSize };
}

/** Окно кадра телефона. Съёмка не читает окно витрины, без размера телефон снялся бы в 1280. */
const PHONE_VIEW: IShotSize = { width: 375, height: 812 };

/** Панель открывается жестом: в общем слое перекрытий, где съёмка ищет её сама. */
const OPENED: IShot = { snapshot: { fullPage: true } };

const PHONE_SHOT: IShot = { snapshot: { viewport: PHONE_VIEW } };

const PHONE_OPENED: IShot = { snapshot: { fullPage: true, viewport: PHONE_VIEW } };

/**
 * Панель стоит вне общего слоя перекрытий: панель раздела, меню телефона, шторка и меню действий.
 * Съёмка сверяет названный узел, иначе она ждала бы панель в слое, где её нет.
 */
function openedAt(overlay: string, viewport?: IShotSize): IShot {
    return { snapshot: { fullPage: true, overlay, viewport } };
}

const PANEL: string = '[qa-dataid="rail-panel"]';

const PHONE_MENU: string = 'rt-page-phone-menu';

const TABS_MORE: string = '[qa-dataid="tabs-more"]';

const FILTERS: string = '[qa-dataid="page-bar-filters"]';

function openOn(selector: string): TPlay {
    return async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
        await openStoryOverlay(canvasElement, { within: selector, wait: 200 });
        // Жест витрины оставляет кнопку в фокусе, у нажатия мышью кольца нет: кадр без кольца.
        canvasElement.ownerDocument.querySelector<HTMLElement>(`${selector}:focus`)?.blur();
    };
}

const openPanel: TPlay = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
    await openStoryOverlay(canvasElement, { event: 'mouseenter', within: '[qa-dataid="rail-item"][data-id="finance"]', wait: 200 });
};

/** Меню открывается на текущем разделе «Брони»; к списку разделов ведёт «Назад». */
const openPhoneSections: TPlay = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
    await openStoryOverlay(canvasElement, { within: BURGER, wait: 200 });
    await openStoryOverlay(canvasElement, { within: '[qa-dataid="phone-menu-back"]', wait: 200 });
    // Нажатие витрины не касание: фокус на строке раздела снимается, кадр без кольца.
    (canvasElement.ownerDocument.activeElement as HTMLElement | null)?.blur();
};

export const Rail: TStory = { args: { bar: true } };

export const RailDisabled: TStory = { args: { bar: true, disabledSection: true } };

export const RailShort: TStory = { args: { bar: true, manySections: true, screenHeight: SHORT_SCREEN } };

export const PanelOpen: TStory = {
    parameters: openedAt(PANEL),
    args: { bar: true, overlay: true },
    play: openPanel,
};

export const ProfileOpen: TStory = {
    parameters: OPENED,
    args: { bar: true, overlay: true },
    play: openOn('[qa-dataid="page-user"]'),
};

export const BarOneRow: TStory = { args: { bar: true } };

export const BarTwoRows: TStory = { args: { bar: true, pageTitle: LONG_TITLE, filterCount: 5 } };

export const BarMoreFilters: TStory = { args: { bar: true, pageTitle: LONG_TITLE, filterCount: 7 } };

/** Панель «Ещё отборы» открыта над таблицей: у неё своя подложка, таблица под ней не просвечивает. */
export const BarMoreFiltersOpen: TStory = {
    parameters: openedAt('[qa-dataid="page-bar-more-panel"]'),
    args: { bar: true, overlay: true, pageTitle: LONG_TITLE, filterCount: 7 },
    play: openOn('[qa-dataid="page-bar-more-filters"]'),
};

export const Tabs: TStory = { args: { bar: true, tabs: 5 } };

/** Меню выбранной вкладки по правой кнопке. */
export const TabMenuOpen: TStory = {
    parameters: { snapshot: { fullPage: true, overlay: '[qa-dataid="tabs-context-menu"]' } },
    args: { bar: true, tabs: 5 },
    play: async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
        await document.fonts.ready;
        const tab: Element | null = canvasElement.querySelector('[data-tabitem="tab-2"]');
        tab?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 240, clientY: 30 }));
    },
};

export const TabsMore: TStory = { args: { bar: true, tabs: MANY_TABS } };

export const TabsMoreOpen: TStory = {
    parameters: OPENED,
    args: { bar: true, tabs: MANY_TABS, overlay: true },
    play: openOn(TABS_MORE),
};

export const TabsScroll: TStory = { args: { bar: true, tabs: MANY_TABS, overflow: 'scroll' } };

export const SingleTab: TStory = { args: { bar: true, tabs: 1 } };

export const Assistant: TStory = { args: { bar: true, assistant: true } };

export const TabsAssistant: TStory = { args: { bar: true, tabs: MANY_TABS, assistant: true } };

export const TabsAssistantScroll: TStory = { args: { bar: true, tabs: MANY_TABS, assistant: true, overflow: 'scroll' } };

export const TabsAssistantMoreOpenDark: TStory = {
    globals: DARK,
    parameters: OPENED,
    args: { bar: true, tabs: MANY_TABS, assistant: true, overlay: true },
    play: openOn(TABS_MORE),
};

export const AssistantDark: TStory = { globals: DARK, args: { bar: true, assistant: true } };

export const TabsDark: TStory = { globals: DARK, args: { bar: true, tabs: 5 } };

/** Точка на кнопке отборов видна только на телефоне: на широкой шапке отборы стоят в ряду. */
export const FiltersApplied: TStory = { globals: PHONE, parameters: PHONE_SHOT, args: { bar: true, filtersActive: true } };

export const TabsPanelOpen: TStory = {
    parameters: openedAt(PANEL),
    args: { bar: true, tabs: 5, overlay: true },
    play: openPanel,
};

/** Страница на телефоне целиком: бургер открывает меню, пункты переходят, отборы и действия работают. */
/** Всё прочитано: у кнопки меню точки нет — пара к `PhoneMenuUnread`. */
export const PhonePage: TStory = { globals: PHONE, parameters: PHONE_SHOT, args: { bar: true, tabs: 5, allRead: true } };

/** В свёрнутом меню непрочитанный раздел «Гости»: у кнопки меню точка 4, как у колокольчика. */
export const PhoneMenuUnread: TStory = { globals: PHONE, parameters: PHONE_SHOT, args: { bar: true, tabs: 5 } };

export const PhoneWithoutTabs: TStory = { globals: PHONE, parameters: PHONE_SHOT, args: { bar: true } };

export const PhoneMenu: TStory = {
    globals: PHONE,
    parameters: openedAt(PHONE_MENU, PHONE_VIEW),
    args: { bar: true, tabs: 5, overlay: true },
    play: openPhoneSections,
};

export const PhoneMenuDisabled: TStory = {
    globals: PHONE,
    parameters: openedAt(PHONE_MENU, PHONE_VIEW),
    args: { bar: true, tabs: 5, disabledSection: true, overlay: true },
    play: openPhoneSections,
};

/** Бургер открывает текущий раздел «Брони» на месте списка: «Назад» и группы со значком. */
export const PhoneMenuNested: TStory = {
    globals: PHONE,
    parameters: openedAt(PHONE_MENU, PHONE_VIEW),
    args: { bar: true, tabs: 5, overlay: true },
    play: openOn(BURGER),
};

export const PhoneTabsMore: TStory = {
    globals: PHONE,
    parameters: PHONE_OPENED,
    args: { bar: true, tabs: PHONE_TABS, overlay: true },
    play: openOn(TABS_MORE),
};

export const PhoneFilters: TStory = {
    globals: PHONE,
    parameters: openedAt('[qa-dataid="page-bar-sheet"]', PHONE_VIEW),
    args: { bar: true, tabs: 5, overlay: true },
    play: openOn(FILTERS),
};

/** Отборы с отбором второго экрана: в шапке шторки «⋮» левее значка «Сбросить», «Применить» в подвале. */
export const PhoneFiltersMore: TStory = {
    globals: PHONE,
    // Кадра 768 нет: шире телефона шторки отборов нет, и «⋮» показывать нечем.
    parameters: { snapshot: { ...openedAt('[qa-dataid="page-bar-sheet"]', PHONE_VIEW).snapshot, widths: [] } },
    args: { bar: true, tabs: 5, overlay: true, secondFilter: true },
    play: openOn(FILTERS),
};

/** Второй экран отборов: «Назад» в шапке, переключатель «Свободные»; «Применить» пишет оба экрана. */
export const PhoneFiltersSecond: TStory = {
    globals: PHONE,
    // Кадра 768 нет: шире телефона шторки отборов нет, и второго экрана тоже.
    parameters: { snapshot: { ...openedAt('[qa-dataid="page-bar-sheet-more"]', PHONE_VIEW).snapshot, widths: [] } },
    args: { bar: true, tabs: 5, overlay: true, secondFilter: true },
    play: async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
        await openStoryOverlay(canvasElement, { within: FILTERS, wait: 200 });
        // «⋮» стоит в шапке шторки, а шторка — в оверлее вне корня истории: жест истории её не достаёт.
        document.querySelector<HTMLElement>('.rt-bottom-sheet--open [qa-dataid="bottom-sheet-more"] button')?.click();
        await new Promise<void>((done: () => void): void => {
            setTimeout(done, 400);
        });
    },
};

/** Окно кадра планшета: узкий вид шапки, но шире телефона. */
const TABLET_VIEW: IShotSize = { width: 768, height: 720 };

/** Узкий вид шире телефона: отборы открываются панелью у кнопки, а не шторкой. */
export const NarrowFiltersPanel: TStory = {
    globals: { viewport: { value: 'tablet' } },
    parameters: openedAt('[qa-dataid="page-bar-filters-panel"]', TABLET_VIEW),
    args: { bar: true, tabs: 5, overlay: true },
    play: openOn(FILTERS),
};

/** Селект в шторке отборов открывает свой список шторкой вместо неё; закрытие вернёт отборы. */
export const PhoneFilterSelect: TStory = {
    globals: PHONE,
    // Кадра 768 нет: шире телефона шторки отборов нет, и шаг истории открыть было бы нечего.
    parameters: { snapshot: { ...openedAt('.rt-popover-sheet .rt-bottom-sheet--open', PHONE_VIEW).snapshot, widths: [] } },
    args: { bar: true, tabs: 5, overlay: true },
    play: async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
        await openStoryOverlay(canvasElement, { within: FILTERS, wait: 200 });
        await openStoryOverlay(canvasElement, { within: '[qa-dataid="page-bar-sheet"] [qa-dataid="select-trigger"]', wait: 400 });
    },
};

/**
 * Меню действий и точка на кнопке отборов: отборы применены. На телефоне меню стоит в шторке, и съёмке
 * называется её открытый лист: коробка оверлея шторки нулевой ширины.
 */
export const PhoneActions: TStory = {
    globals: PHONE,
    parameters: openedAt('.rt-popover-sheet .rt-bottom-sheet--open', PHONE_VIEW),
    args: { bar: true, tabs: 5, filtersActive: true, overlay: true },
    play: openOn('[qa-dataid="page-bar-actions-menu"] button'),
};

export const PhoneAssistant: TStory = { globals: PHONE, parameters: PHONE_SHOT, args: { bar: true, tabs: 5, assistant: true } };

export const PhoneDark: TStory = { globals: DARK_PHONE, parameters: PHONE_SHOT, args: { bar: true, tabs: 5 } };
