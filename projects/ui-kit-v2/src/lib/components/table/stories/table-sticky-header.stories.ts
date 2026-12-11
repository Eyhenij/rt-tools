import { Meta, StoryObj } from '@storybook/angular';

import { TestRtTableStickyHeaderComponent } from './component/test-table-sticky-header.component';

/** Ширина тени края закреплённой колонки. */
const SHADOW_WIDTH: number = 12;

/** Допуск совпадения линии колонки шапки с линией тела. */
const LINE_TOLERANCE: number = 0.5;

/** Насколько страница уходит под полосу: две строки, как в макете. */
const SCROLL_PAST: number = 100;

/** Два кадра отрисовки: сдвиг шапки ложится в кадр прокрутки. */
async function twoFrames(): Promise<void> {
    for (let frame: number = 0; frame < 2; frame++) {
        await new Promise<void>((resolve: () => void): void => {
            requestAnimationFrame((): void => resolve());
        });
    }
}

/** Отказ с понятной причиной: шаг истории краснеет, и снимок не снимается. */
function demand(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`StickyHeader: ${message}`);
    }
}

/**
 * Меряет одну таблицу, уже ушедшую под свою полосу: шапка стоит под полосой и выше закреплённых
 * ячеек тела, тень края в шапке — 12 точек в высоту ячейки, линия между колонками шапки стоит над
 * линией тела.
 */
function measureTable(table: HTMLElement, strip: HTMLElement, index: number): void {
    const row: HTMLElement = table.querySelector<HTMLElement>('.cdk-header-row') as HTMLElement;
    const pinnedHead: HTMLElement = row.querySelector<HTMLElement>('.cdk-column-guest') as HTMLElement;
    const pinnedBody: HTMLElement = table.querySelector<HTMLElement>('.cdk-row .cdk-column-guest') as HTMLElement;
    const headCell: HTMLElement = row.querySelector<HTMLElement>('.cdk-column-status') as HTMLElement;
    const bodyCell: HTMLElement = table.querySelector<HTMLElement>('.cdk-row .cdk-column-status') as HTMLElement;

    const stuckTop: number = row.getBoundingClientRect().top;
    const stripBottom: number = strip.getBoundingClientRect().bottom;
    demand(
        Math.abs(stuckTop - (stripBottom - 1)) <= LINE_TOLERANCE,
        `таблица ${index}: шапка на ${stuckTop}, низ полосы на ${stripBottom}`
    );

    const after: CSSStyleDeclaration = getComputedStyle(pinnedHead, '::after');
    const cellHeight: number = pinnedHead.getBoundingClientRect().height;
    demand(parseFloat(after.width) === SHADOW_WIDTH, `таблица ${index}: тень шапки ${after.width}, а не ${SHADOW_WIDTH}px`);
    demand(
        Math.abs(parseFloat(after.height) - cellHeight) <= LINE_TOLERANCE,
        `таблица ${index}: тень шапки высотой ${after.height} при ячейке ${cellHeight}`
    );

    const rowZ: number = Number(getComputedStyle(row).zIndex);
    const bodyZ: number = Number(getComputedStyle(pinnedBody).zIndex);
    demand(getComputedStyle(row).position !== 'static', `таблица ${index}: строка шапки не позиционирована`);
    demand(rowZ > bodyZ, `таблица ${index}: шапка на слое ${rowZ}, закреплённая ячейка тела на ${bodyZ}`);

    const headLine: number = headCell.getBoundingClientRect().left;
    const bodyLine: number = bodyCell.getBoundingClientRect().left;
    demand(Math.abs(headLine - bodyLine) <= LINE_TOLERANCE, `таблица ${index}: линия колонки шапки ${headLine}, тела ${bodyLine}`);
    // Рамки ячеек одной колонки совпадают по раскладке при любой линии: меряется и то, чем линия нарисована
    const headShadow: string = getComputedStyle(headCell).boxShadow;
    const bodyBorder: string = getComputedStyle(bodyCell).borderLeftWidth;
    demand(/1px 0px 0px 0px inset/.test(headShadow), `таблица ${index}: у ячейки шапки нет левой линии тенью: ${headShadow}`);
    demand(bodyBorder === '1px', `таблица ${index}: левая линия ячейки тела ${bodyBorder}, а не 1px`);
}

/**
 * Прокручивает страницу под каждую таблицу по очереди — на две строки под её полосу — и меряет её:
 * половины пары в узком окне встают одна под другой, и одной прокруткой все таблицы под полосу не
 * уходят. Потом возвращает страницу наверх: кадр снимается в покое.
 */
async function measureStuck({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
    await document.fonts.ready;
    await twoFrames();

    const frames: HTMLElement[] = Array.from(canvasElement.querySelectorAll<HTMLElement>('.app-table-sticky__frame'));
    demand(frames.length === 4, `кадров с липкой шапкой ${frames.length}, ожидалось 4`);

    try {
        for (const [index, frame] of frames.entries()) {
            const table: HTMLElement | null = frame.querySelector<HTMLElement>('.rt-table--sticky-header');
            const strip: HTMLElement | null = frame.querySelector<HTMLElement>('[qa-dataid="table-sticky-strip"]');
            demand(table !== null && strip !== null, `кадр ${index}: нет таблицы с липкой шапкой или полосы`);

            window.scrollTo(0, 0);
            await twoFrames();
            const head: DOMRect = ((table as HTMLElement).querySelector('.cdk-header-row') as HTMLElement).getBoundingClientRect();
            const stripHeight: number = (strip as HTMLElement).getBoundingClientRect().height;
            window.scrollTo(0, head.top - stripHeight + SCROLL_PAST);
            await twoFrames();
            measureTable(table as HTMLElement, strip as HTMLElement, index);
        }
    } finally {
        window.scrollTo(0, 0);
        await twoFrames();
    }
}

/**
 * Липкая шапка таблицы: атрибут `rtTableStickyHeader` и элемент страницы, под которым шапка стоит,
 * во входе `rtTableStickyHeaderUnder`. Кадр снимается в покое — шапка на своём месте, тень края
 * закреплённой колонки идёт через шапку; шаг истории прокручивает страницу и меряет шапку под
 * полосой. Живая прокрутка видна в витрине: страница прокручивается колесом.
 */
export default {
    title: 'Organisms/Table/Table',
    component: TestRtTableStickyHeaderComponent,
    parameters: {
        controls: { disable: true },
    },
} as Meta<TestRtTableStickyHeaderComponent>;

type TStory = StoryObj<TestRtTableStickyHeaderComponent>;

export const StickyHeader: TStory = { play: measureStuck };
