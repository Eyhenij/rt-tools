import { signal } from '@angular/core';
import { applicationConfig, Meta, StoryObj } from '@storybook/angular';

import { openStoryOverlay } from '../../../../showcase/story-overlay';
import { BreakpointsService } from '../../../platform';
import { TestRtDateSheetComponent } from './component/test-rt-date-sheet.component';

/** Служба точек перехода, всегда отвечающая «узкий экран»: шторка нужна узкому окну, а окно историей не задать. */
const NARROW_ANSWERS: Pick<BreakpointsService, 'mobile' | 'tablet' | 'desktop' | 'narrow' | 'viewportNarrow' | 'phone'> = {
    mobile: signal(true),
    tablet: signal(false),
    desktop: signal(false),
    narrow: signal(true),
    viewportNarrow: signal(true),
    phone: signal(true),
};

const NARROW_BREAKPOINTS: BreakpointsService = NARROW_ANSWERS as BreakpointsService;

/** Открытая шторка поля: по ней кадр ждёт, что панель уже показана. */
const OPEN_SHEET: string = '.rt-bottom-sheet--open';

/** Окно телефона из эскиза `Телефон · Дата и время`. */
const PHONE_WINDOW: { readonly width: number; readonly height: number } = { width: 375, height: 812 };

/** Кнопка в конце поля открывает его шторку: первая кнопка поля — очистка, поэтому жест назван явно. */
const OPEN_BUTTON: string = '[qa-dataid$="-open"] button';

/** День, который история даты отмечает касанием до «Применить»: в том же месяце, что значение поля. */
const MARKED_DAY: string = '2026-09-15';

/**
 * Поля даты, времени, даты со временем и периода на узком экране. Кнопка «Готово» или «Применить»
 * стоит на всю ширину подвала шторки, справка — по центру над ней; у даты без времени справка стоит
 * в панели над «Сегодня», дни — квадратами во всю ширину (кадр 9213:1859). Время выбирается
 * барабаном под полосой по центру.
 */
export default {
    title: 'Molecules/Forms/DateSheet',
    component: TestRtDateSheetComponent,
    decorators: [
        applicationConfig({
            providers: [{ provide: BreakpointsService, useValue: NARROW_BREAKPOINTS }],
        }),
    ],
    parameters: {
        controls: { disable: true },
        snapshot: { fullPage: true, overlay: OPEN_SHEET, viewport: PHONE_WINDOW },
    },
} as Meta<TestRtDateSheetComponent>;

type TStory = StoryObj<TestRtDateSheetComponent>;

async function open({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
    await openStoryOverlay(canvasElement, { within: OPEN_BUTTON });
}

/** Открывает шторку даты со временем и переходит на вкладку «Время». */
async function openTime(context: { canvasElement: HTMLElement }): Promise<void> {
    await open(context);
    const tabs: NodeListOf<HTMLElement> = document.querySelectorAll<HTMLElement>('.rt-bottom-sheet--open .rt-date-panel__tabs button');
    tabs[tabs.length - 1]?.click();
}

/** Открывает шторку даты и отмечает касанием день `MARKED_DAY`: поле ещё держит прежнее значение. */
async function openAndMark(context: { canvasElement: HTMLElement }): Promise<void> {
    await open(context);
    document.querySelector<HTMLElement>(`${OPEN_SHEET} [qa-dataid="calendar-day"][data-iso="${MARKED_DAY}"]`)?.click();
}

/**
 * Дата без значения: над «Сегодня» «Дата не выбрана», «Применить» недоступна — шторка той же высоты,
 * что с выбором. Календарь пустого поля открывается текущим месяцем, и кадр менялся бы каждый
 * месяц: снимок не берётся, состояние держит тест SC-UKV-1944.
 */
export const DateEmpty: TStory = {
    args: { kind: 'date-empty' },
    parameters: {
        snapshot: {
            skip: 'календарь пустого поля открывается текущим месяцем: кадр менялся бы каждый месяц, состояние держит SC-UKV-1944',
        },
    },
    play: open,
};

/** Дата с выбором: выбранный день по центру над «Сегодня», в подвале — «Применить» на всю ширину. */
export const DateChosen: TStory = {
    args: { kind: 'date' },
    play: open,
};

/** Дата, день отмечен касанием до «Применить»: справка над «Сегодня» показывает отмеченный день, поле — прежний. */
export const DateMarked: TStory = {
    args: { kind: 'date' },
    play: openAndMark,
};

/** Время: барабан часов и минут, «Готово» на всю ширину подвала, над ней — «Сейчас». */
export const Time: TStory = {
    args: { kind: 'time' },
    play: open,
};

/**
 * Поле времени без значения со входом `timeStart="midnight"`: барабан начинает с 00:00, и над ним
 * видны последние значения круга — 22 и 23, 50 и 55. Старт с текущего времени, умолчание входа,
 * историей не показан: кадр менялся бы каждую минуту; его держат тесты.
 */
export const TimeFromMidnight: TStory = {
    args: { kind: 'midnight' },
    play: open,
};

/** Дата со временем, вкладка «Время»: барабан, над «Применить» в подвале — выбранное значение. */
export const DateTime: TStory = {
    args: { kind: 'datetime-local' },
    play: openTime,
};

/** Период: «Сбросить» значком в шапке, над «Применить» в подвале — выбранный период. */
export const Range: TStory = {
    args: { kind: 'range' },
    play: open,
};
