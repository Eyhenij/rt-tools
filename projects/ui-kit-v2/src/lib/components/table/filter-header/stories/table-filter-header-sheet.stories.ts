import { signal } from '@angular/core';
import { applicationConfig, Meta, StoryObj } from '@storybook/angular';

import { openStoryOverlay } from '../../../../../showcase/story-overlay';
import { BreakpointsService } from '../../../../platform';
import { TestRtTableFilterHeaderSheetComponent } from './component/test-table-filter-header-sheet.component';

/**
 * Служба брейкпоинтов, всегда отвечающая «узкий экран». Шторка нужна узкому окну, а окно историей
 * не задать; узел, который служба рисует после смены окна, не получил бы состояния витрины. Поэтому
 * подменяется источник ответа: «узкий» с первой отрисовки.
 */
const NARROW_ANSWERS: Pick<BreakpointsService, 'mobile' | 'tablet' | 'desktop' | 'narrow' | 'viewportNarrow' | 'phone'> = {
    mobile: signal(true),
    tablet: signal(false),
    desktop: signal(false),
    narrow: signal(true),
    viewportNarrow: signal(true),
    phone: signal(true),
};

const NARROW_BREAKPOINTS: BreakpointsService = NARROW_ANSWERS as BreakpointsService;

/** Окно телефона из эскиза `Телефон · Table Filter Header, условие`. */
const PHONE_WINDOW: { readonly width: number; readonly height: number } = { width: 375, height: 812 };

/**
 * Ячейка отбора на узком экране. Заголовок шторки — имя кнопки условия («Фильтры: <вид>»). Список
 * видов открывает `play` щелчком по этой кнопке, и он стоит в оверлее, поэтому кадр снимает всю
 * страницу.
 */
export default {
    title: 'Organisms/Table/TableFilterHeaderSheet',
    component: TestRtTableFilterHeaderSheetComponent,
    decorators: [
        applicationConfig({
            providers: [{ provide: BreakpointsService, useValue: NARROW_BREAKPOINTS }],
        }),
    ],
    parameters: {
        controls: { disable: true },
    },
} as Meta<TestRtTableFilterHeaderSheetComponent>;

type TStory = StoryObj<TestRtTableFilterHeaderSheetComponent>;

/** Триггер — кнопка условия: в ячейке есть и другие кнопки (очистка), поэтому он назван явно. */
async function open({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
    await openStoryOverlay(canvasElement, { within: '[qa-dataid="table-filter-operator"]' });
}

/** Узкий экран: список видов сравнения в нижней шторке с заголовком «Фильтры: …». */
export const Sheet: TStory = {
    args: { sheet: true },
    parameters: { snapshot: { fullPage: true, overlay: '.rt-popover-sheet .rt-bottom-sheet--open', viewport: PHONE_WINDOW } },
    play: open,
};

/** Узкий экран с `[sheetCards]="false"`: виды сравнения в шторке строками; касание второй строки её отмечает. */
export const SheetRows: TStory = {
    args: { sheet: true, sheetCards: false },
    parameters: { snapshot: { fullPage: true, overlay: '.rt-popover-sheet .rt-bottom-sheet--open', viewport: PHONE_WINDOW } },
    play: async (context: { canvasElement: HTMLElement }): Promise<void> => {
        await open(context);
        document.querySelectorAll<HTMLElement>('.rt-bottom-sheet--open [qa-dataid="table-filter-operator-item"]')[1]?.click();
    },
};

/** Узкий экран с `[sheet]="false"`: шторки нет, список стоит рядом с кнопкой. */
export const SheetOff: TStory = {
    args: { sheet: false },
    parameters: { snapshot: { fullPage: true, overlay: '.rt-popover-panel', viewport: PHONE_WINDOW } },
    play: open,
};
