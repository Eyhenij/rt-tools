import { signal } from '@angular/core';
import { applicationConfig, Decorator, Meta, StoryObj } from '@storybook/angular';

import { openStoryOverlay } from '../../../../showcase/story-overlay';
import { BreakpointsService } from '../../../platform';
import { TestRtAsideSheetComponent } from './component/test-rt-aside-sheet.component';

/**
 * Служба брейкпоинтов с ответами окна заданной ширины. Вид шторки выбирается в миг открытия панели,
 * а окно историей не задать: узел, который служба перерисовала бы после смены окна, не получил бы
 * состояния витрины. Поэтому подменяется источник ответа — с первой отрисовки.
 */
function windowOf(width: number): BreakpointsService {
    const phone: boolean = width <= 480;
    const answers: Pick<
        BreakpointsService,
        'mobile' | 'tablet' | 'desktop' | 'narrow' | 'viewportNarrow' | 'belowNarrow' | 'phone' | 'placeWidth' | 'registerPlace'
    > = {
        mobile: signal(phone),
        tablet: signal(!phone),
        desktop: signal(false),
        narrow: signal(true),
        viewportNarrow: signal(true),
        belowNarrow: signal(true),
        phone: signal(phone),
        placeWidth: signal(width),
        registerPlace: (): (() => void) => (): void => undefined,
    };

    return answers as BreakpointsService;
}

/** Окно телефона из макета асайда-шторки. */
const PHONE_WINDOW: { readonly width: number; readonly height: number } = { width: 375, height: 812 };

/** Узкое окно шире телефона: панель выезжает сбоку, как прежде. */
const SIDE_WINDOW: { readonly width: number; readonly height: number } = { width: 600, height: 812 };

/** Сколько ждать список, открытый из шторки: он встаёт без выезда, ждать нужно только отрисовку. */
const LIST_OPEN_MS: number = 300;

/** Поднятая шторка панели: по ней кадр ждёт, что шторка встала на место. */
const OPEN_SHEET: string = '.rt-aside-overlay .rt-bottom-sheet--open';

const PHONE: Decorator = applicationConfig({ providers: [{ provide: BreakpointsService, useValue: windowOf(PHONE_WINDOW.width) }] });
const SIDE: Decorator = applicationConfig({ providers: [{ provide: BreakpointsService, useValue: windowOf(SIDE_WINDOW.width) }] });

/** Кадр шторки телефона: вся страница, оверлей шторки, окно 375×812. */
const PHONE_SHOT: { snapshot: { fullPage: boolean; overlay: string; viewport: typeof PHONE_WINDOW } } = {
    snapshot: { fullPage: true, overlay: OPEN_SHEET, viewport: PHONE_WINDOW },
};

/**
 * Асайд на телефоне — шторка во всю высоту. Каждая история — кадр одобренного макета: панель
 * записи, вопрос о правках внизу, отборы полосы, сведения рабочего стола, настройки колонок, вид
 * списка, панель приложения, вкладки каруселью, длинный ряд вкладок, значки из подвала в шапке,
 * «⋮» и второй экран, переполненная шапка, своё «Ещё», кнопка приложения в подвале; последняя —
 * окно 600 точек, где панель сбоку.
 * Панели стоят в оверлее, поэтому кадр снимает всю страницу.
 */
export default {
    title: 'Organisms/Aside/AsideSheet',
    component: TestRtAsideSheetComponent,
    parameters: {
        controls: { disable: true },
        // Без полей витрины: страница ровно в окно, и полоса прокрутки не съедает ширину кадра.
        layout: 'fullscreen',
    },
} as Meta<TestRtAsideSheetComponent>;

type TStory = StoryObj<TestRtAsideSheetComponent>;

async function open({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
    await openStoryOverlay(canvasElement);
}

/** Отборы полосы открывает кнопка фильтров, как человек. */
async function openFilters({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
    await openStoryOverlay(canvasElement, { within: '[qa-dataid="toolbar-filters-trigger"] button' });
}

/** Запись с несохранёнными правками: «×» шторки задаёт вопрос внизу экрана. */
async function ask(context: { canvasElement: HTMLElement }): Promise<void> {
    await open(context);
    document.querySelector<HTMLElement>('.rt-aside-overlay [qa-dataid="aside-sheet-close"] button')?.click();
    await openStoryOverlay(context.canvasElement);
}

/**
 * Панель записи (кадр 8736:1944): «×», заголовок и справа значок меню панели; надзаголовок и
 * бэйджи под шапкой, сведения списком и раздел «Контакты»; «Сохранить» в подвале на всю ширину.
 */
export const Record: TStory = {
    args: { frame: 'record' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/** Вопрос о несохранённых правках внизу экрана над шторкой записи: первый ответ залит. */
export const UnsavedQuestion: TStory = {
    args: { frame: 'question' },
    decorators: [PHONE],
    parameters: { snapshot: { fullPage: true, overlay: '[qa-dataid="bottom-sheet-confirm"]', viewport: PHONE_WINDOW } },
    play: ask,
};

/** Отборы полосы: «Сбросить» значком сброса в шапке, «Применить» в подвале, поля «Статус» и «Оплата». */
export const ToolbarFilters: TStory = {
    args: { frame: 'filters' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: openFilters,
};

/** Отборы и список «Статуса», открытый из них: второй экран той же шторки. */
async function openStatus(context: { canvasElement: HTMLElement }): Promise<void> {
    await openFilters(context);
    // Поле стоит в оверлее шторки, вне холста истории: его нажимают прямо, и кадр ждёт открытый список.
    context.canvasElement.ownerDocument
        .querySelector<HTMLElement>('.rt-aside-overlay [qa-dataid="story-filter-status"] [qa-dataid="select-trigger"]')
        ?.click();
    await new Promise<void>((resolve: () => void): void => {
        setTimeout(resolve, LIST_OPEN_MS);
    });
}

/**
 * Шторка из шторки: список «Статуса», открытый из отборов, встаёт в той же шторке вторым экраном —
 * на её месте и высоте, с заголовком поля и шевроном «назад» слева вместо «×».
 */
export const SheetInSheet: TStory = {
    args: { frame: 'filters' },
    decorators: [PHONE],
    parameters: { snapshot: { fullPage: true, overlay: '.rt-popover-sheet .rt-bottom-sheet--open', viewport: PHONE_WINDOW } },
    play: openStatus,
};

/** Сведения рабочего стола: надзаголовок «Сведения», заголовок из входа, без главной кнопки. */
export const WorkspaceDetails: TStory = {
    args: { frame: 'workspace' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/** Настройка колонок таблицы в правой панели рамки: значок отмены в шапке, «Сохранить» в подвале. */
export const ColumnSettings: TStory = {
    args: { frame: 'columns' },
    decorators: [PHONE],
    parameters: { snapshot: { fullPage: true, overlay: '.rt-bottom-sheet--open', viewport: PHONE_WINDOW } },
    play: open,
};

/** Вид списка: переключатели вида, «Сохранить» в подвале; «Отмена» в шторке не видна — её роль у «×». */
export const ListView: TStory = {
    args: { frame: 'list' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/** Панель приложения «Новый тур»: поля контактов, «Сохранить» в подвале, «Удалить» без значка за «⋮». */
export const AppAside: TStory = {
    args: { frame: 'app' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/** Вкладки записи каруселью: одна строка с затенёнными краями, «Бронирования» по центру. */
export const TabsCarousel: TStory = {
    args: { frame: 'tabs' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/**
 * Вкладки: карточка тура с семью вкладками — ряд шире окна и листается вбок, выбранная «Оплаты»
 * стоит по центру; под шапкой черта, как над подвалом.
 */
export const Tabs: TStory = {
    args: { frame: 'long-tabs' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/**
 * Подвал (кадр 8736:1990): «Дублировать» и «Удалить» значками в шапке, «Удалить» крайняя справа;
 * «Сохранить» в подвале на всю ширину под чертой.
 */
export const Footer: TStory = {
    args: { frame: 'footer' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/** Открывает панель и нажимает «⋮» кита в её шапке: второй экран той же шторки. */
async function openMore(context: { canvasElement: HTMLElement }): Promise<void> {
    await open(context);
    document.querySelector<HTMLElement>('.rt-aside-overlay [qa-dataid="aside-sheet-more-open"] button')?.click();
    await openStoryOverlay(context.canvasElement);
}

/**
 * «⋮» кита (кадр 8805:584): «Дублировать» и «Удалить» значками в шапке, «Удалить» крайняя справа;
 * «Архивировать» и «Отправить письмо» без значка стоят за «⋮».
 */
export const MoreButtons: TStory = {
    args: { frame: 'more' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/** Второй экран (кадр 8805:657): «⋮» нажат, кнопки без значка в рамке на всю ширину с подписями. */
export const SecondScreen: TStory = {
    args: { frame: 'more' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: openMore,
};

/** Переполненная шапка (кадр 8805:617): из пяти значков в шапке три, остальные за «⋮». */
export const OverfullHeader: TStory = {
    args: { frame: 'overfull' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/** Своё «Ещё» панели входом `sheetMoreTemplate`: на втором экране шаблон, под ним «Архивировать». */
export const OwnMoreTemplate: TStory = {
    args: { frame: 'own-more' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: openMore,
};

/** Кнопка приложения в подвале (кадр 8811:460): `asideSheetPlace="footer"` — в рамке над «Сохранить». */
export const FooterPlace: TStory = {
    args: { frame: 'footer-place' },
    decorators: [PHONE],
    parameters: PHONE_SHOT,
    play: open,
};

/** Окно 600 точек: та же панель записи выезжает сбоку со стрелкой и подвалом, как прежде. */
export const SidePanelAt600: TStory = {
    args: { frame: 'record' },
    decorators: [SIDE],
    parameters: { snapshot: { fullPage: true, overlay: '.rt-aside-overlay', viewport: SIDE_WINDOW } },
    play: open,
};
