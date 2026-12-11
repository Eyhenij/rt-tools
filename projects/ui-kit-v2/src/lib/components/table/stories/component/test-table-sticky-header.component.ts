import {
    CdkCell,
    CdkCellDef,
    CdkColumnDef,
    CdkHeaderCell,
    CdkHeaderCellDef,
    CdkHeaderRow,
    CdkHeaderRowDef,
    CdkRow,
    CdkRowDef,
} from '@angular/cdk/table';
import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, ViewEncapsulation } from '@angular/core';

import { StoryPresetsComponent } from '../../../../../showcase/story-presets.component';
import { RtTagComponent } from '../../../tag/rt-tag.component';
import { IRtTag } from '../../../tag/rt-tag.model';
import { RtTableStickyHeaderDirective } from '../../rt-table-sticky-header.directive';
import { RtTableComponent } from '../../rt-table.component';

/** Строка витрины: гость, даты, статус брони и сумма — те же, что в макете и у закреплённой колонки. */
interface IStickyRow {
    readonly id: number;
    readonly guest: string;
    readonly dates: string;
    readonly status: string;
    readonly severity: IRtTag.Severity;
    readonly sum: string;
    readonly problem: boolean;
}

/** Кадр половины: светлая или тёмная тема. */
interface IStickyFrame {
    readonly id: string;
    readonly caption: string;
    readonly dark: boolean;
}

/** Три брони макета; строка отменённой брони — проблемная. */
const SAMPLE: readonly Omit<IStickyRow, 'id'>[] = [
    { guest: 'Анна Смирнова', dates: '12–15 окт', status: 'Оплачено', severity: 'success', sum: '48 000 ₽', problem: false },
    { guest: 'Иван Петров', dates: '20–22 окт', status: 'Ожидает', severity: 'warning', sum: '21 500 ₽', problem: false },
    { guest: 'Мария Козлова', dates: '1–7 ноя', status: 'Отменено', severity: 'danger', sum: '—', problem: true },
];

/** Тридцать строк: таблица выше окна и широкого экрана, и страницу есть куда прокручивать. */
const ROWS: readonly IStickyRow[] = Array.from({ length: 30 }, (_: unknown, index: number): IStickyRow => ({
    id: index + 1,
    ...SAMPLE[index % SAMPLE.length],
}));

const COLUMNS: readonly string[] = ['guest', 'dates', 'status', 'sum'];

/** Кадры макета: светлая и тёмная тема; материальный набор даёт вторая половина пары. */
const FRAMES: readonly IStickyFrame[] = [
    { id: 'light', caption: 'Светлая тема · прокрутка вбок на 120', dark: false },
    { id: 'dark', caption: 'Тёмная тема · прокрутка вбок на 120', dark: true },
];

/** Сдвиг вбок, как в макете: под закреплённой колонкой есть прокрученное содержимое, и тень видна. */
const SIDE_SCROLL: number = 120;

/**
 * Липкая шапка `rt-table`: полоса страницы и таблица под ней с закреплённой колонкой, прокрученная
 * вбок на 120. Полоса липнет к верху окна и стоит выше шапки (`z-index: 3`); шапка таблицы при
 * прокрутке страницы встаёт под полосу. Ширины колонок взяты из макета — 150, 140, 140 и 130
 * вместе с отступами ячейки по 20 с боков, поэтому здесь стоит ширина содержимого: ячейки липкой
 * шапки рисуют линии тенью и рамки не имеют, а фиксированная раскладка берёт ширины по первой строке.
 */
@Component({
    selector: 'app-table-sticky-header',
    templateUrl: './test-table-sticky-header.component.html',
    styleUrl: './test-table-sticky-header.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: { class: 'app-table-sticky' },
    imports: [
        // @angular/cdk
        CdkCell,
        CdkCellDef,
        CdkColumnDef,
        CdkHeaderCell,
        CdkHeaderCellDef,
        CdkHeaderRow,
        CdkHeaderRowDef,
        CdkRow,
        CdkRowDef,

        // standalone components
        RtTableComponent,
        RtTagComponent,
        StoryPresetsComponent,

        // directives
        RtTableStickyHeaderDirective,
    ],
})
export class TestRtTableStickyHeaderComponent {
    readonly #host: HTMLElement = inject(ElementRef).nativeElement as HTMLElement;

    protected readonly rows: readonly IStickyRow[] = ROWS;

    protected readonly columns: readonly string[] = COLUMNS;

    protected readonly frames: readonly IStickyFrame[] = FRAMES;

    constructor() {
        afterNextRender((): void => {
            this.#host.querySelectorAll<HTMLElement>('[qa-dataid="table-sticky-scroller"]').forEach((scroller: HTMLElement): void => {
                scroller.scrollLeft = SIDE_SCROLL;
            });
        });
    }
}
