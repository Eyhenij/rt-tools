import { readFileSync } from 'node:fs';
import { join } from 'node:path';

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
import { ChangeDetectionStrategy, Component, DebugElement, WritableSignal, signal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { BreakpointsService } from '../../platform';
import { classesOf, createRtFixture, el, qa, qaAll, textOf } from '../../../testing/rt-kit-testing';
import { EFilterOperatorType, IFilterModel } from '@rt-tools/utils';

import { TRtRadius } from '../../models';
import { IRtTable } from './rt-table.model';
import { RtTableComponent } from './rt-table.component';

interface ITourRow {
    readonly id: number;
    readonly title: string;
    readonly city: string;
}

const ROWS: ReadonlyArray<ITourRow> = [
    { id: 1, title: 'Тур в Сочи', city: 'Сочи' },
    { id: 2, title: 'Тур в Казань', city: 'Казань' },
];

const COLUMNS: ReadonlyArray<string> = ['title', 'city'];

/** Колонки объявляются директивами CDK — таблицу без host-обёртки не поднять. */
@Component({
    selector: 'rt-table-host',
    template: `
        <table
            rt-table
            ariaLabel="Туры"
            [dataSource]="rows()"
            [columns]="columns"
            [density]="density()"
            [cards]="cards()"
            [radius]="radius()"
            [loading]="loading()"
            [fetching]="fetching()"
            [emptyMessage]="emptyMessage()"
            [emptyGlyph]="emptyGlyph()">
            <ng-container cdkColumnDef="title">
                <th *cdkHeaderCellDef cdk-header-cell>Название</th>
                <td *cdkCellDef="let row" cdk-cell qa-dataid="cell-title">{{ row.title }}</td>
            </ng-container>
            <ng-container cdkColumnDef="city">
                <th *cdkHeaderCellDef cdk-header-cell>Город</th>
                <td *cdkCellDef="let row" cdk-cell qa-dataid="cell-city">{{ row.city }}</td>
            </ng-container>
            <tr *cdkHeaderRowDef="columns" cdk-header-row></tr>
            <tr *cdkRowDef="let row; columns: columns" cdk-row qa-dataid="table-row"></tr>
        </table>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RtTableComponent,
        CdkColumnDef,
        CdkHeaderCellDef,
        CdkHeaderCell,
        CdkCellDef,
        CdkCell,
        CdkHeaderRowDef,
        CdkHeaderRow,
        CdkRowDef,
        CdkRow,
    ],
})
class TableHostComponent {
    public readonly columns: ReadonlyArray<string> = COLUMNS;
    public readonly rows: WritableSignal<ReadonlyArray<ITourRow>> = signal<ReadonlyArray<ITourRow>>(ROWS);
    public readonly density: WritableSignal<IRtTable.Density> = signal<IRtTable.Density>('default');
    public readonly cards: WritableSignal<boolean> = signal<boolean>(true);
    public readonly radius: WritableSignal<TRtRadius | null> = signal<TRtRadius | null>(null);
    public readonly loading: WritableSignal<boolean> = signal<boolean>(false);
    public readonly fetching: WritableSignal<boolean> = signal<boolean>(false);
    public readonly emptyMessage: WritableSignal<string> = signal<string>('');
    public readonly emptyGlyph: WritableSignal<string | null> = signal<string | null>(null);
}

/**
 * Та же таблица своим тегом. Форма законная — на ней рисуются оверлей чтения и карточки узкого
 * экрана, — и роль таблицы кит на ней ставит сам: у своего тега её нет.
 */
@Component({
    selector: 'rt-table-element-host',
    template: `
        <rt-table ariaLabel="Туры" [dataSource]="rows" [columns]="columns">
            <ng-container cdkColumnDef="title">
                <th *cdkHeaderCellDef cdk-header-cell>Название</th>
                <td *cdkCellDef="let row" cdk-cell qa-dataid="cell-title">{{ row.title }}</td>
            </ng-container>
            <ng-container cdkColumnDef="city">
                <th *cdkHeaderCellDef cdk-header-cell>Город</th>
                <td *cdkCellDef="let row" cdk-cell qa-dataid="cell-city">{{ row.city }}</td>
            </ng-container>
            <tr *cdkHeaderRowDef="columns" cdk-header-row></tr>
            <tr *cdkRowDef="let row; columns: columns" cdk-row qa-dataid="table-row"></tr>
        </rt-table>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RtTableComponent,
        CdkColumnDef,
        CdkHeaderCellDef,
        CdkHeaderCell,
        CdkCellDef,
        CdkCell,
        CdkHeaderRowDef,
        CdkHeaderRow,
        CdkRowDef,
        CdkRow,
    ],
})
class ElementTableHostComponent {
    public readonly columns: ReadonlyArray<string> = COLUMNS;
    public readonly rows: ReadonlyArray<ITourRow> = ROWS;
}

/** Подмена наблюдателя ширины: в тестовой среде он ничего не измеряет. */
class NarrowBreakpointsService {
    public readonly narrow: () => boolean = (): boolean => true;
}

function setup(): ComponentFixture<TableHostComponent> {
    return createRtFixture(TableHostComponent, {}, { skipInitialDetect: true });
}

/** Карточки рисуются только на узком экране — ширину подменяем. */
function setupNarrow(): ComponentFixture<TableHostComponent> {
    return createRtFixture(
        TableHostComponent,
        {},
        { skipInitialDetect: true, providers: [{ provide: BreakpointsService, useClass: NarrowBreakpointsService }] }
    );
}

function render(fixture: ComponentFixture<TableHostComponent>): ComponentFixture<TableHostComponent> {
    fixture.detectChanges();
    return fixture;
}

function table(fixture: ComponentFixture<TableHostComponent>): HTMLElement {
    return el(fixture, 'table')?.nativeElement as HTMLElement;
}

const FILTER_COLUMNS: ReadonlyArray<string> = ['title', 'city', 'price'];

/** Настройка колонок с отбором на двух из трёх: третья держит пустую ячейку своего места. */
const FILTER_CONFIG: ReadonlyArray<IRtTable.ColumnConfig> = [
    { key: 'title', label: 'Название', filter: { kind: 'text' } },
    { key: 'city', label: 'Город', filter: { kind: 'text' } },
    { key: 'price', label: 'Цена' },
];

/** Таблица со строкой отбора: набор условий держит хост, как его держит потребитель. */
@Component({
    selector: 'rt-table-filter-host',
    template: `
        <table
            rt-table
            ariaLabel="Туры"
            [dataSource]="rows"
            [columns]="columns"
            [columnsConfig]="config"
            [showRowActions]="showRowActions()"
            [showFilters]="showFilters()"
            [filters]="filters()"
            (filtersChange)="onFilters($event)">
            <ng-container cdkColumnDef="title">
                <th *cdkHeaderCellDef cdk-header-cell>Название</th>
                <td *cdkCellDef="let row" cdk-cell>{{ row.title }}</td>
            </ng-container>
            <ng-container cdkColumnDef="city">
                <th *cdkHeaderCellDef cdk-header-cell>Город</th>
                <td *cdkCellDef="let row" cdk-cell>{{ row.city }}</td>
            </ng-container>
            <ng-container cdkColumnDef="price">
                <th *cdkHeaderCellDef cdk-header-cell>Цена</th>
                <td *cdkCellDef="let row" cdk-cell>{{ row.id }}</td>
            </ng-container>
            <tr *cdkHeaderRowDef="columns" cdk-header-row></tr>
            <tr *cdkRowDef="let row; columns: columns" cdk-row></tr>
        </table>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RtTableComponent,
        CdkColumnDef,
        CdkHeaderCellDef,
        CdkHeaderCell,
        CdkCellDef,
        CdkCell,
        CdkHeaderRowDef,
        CdkHeaderRow,
        CdkRowDef,
        CdkRow,
    ],
})
class TableFilterHostComponent {
    public readonly columns: ReadonlyArray<string> = FILTER_COLUMNS;
    public readonly config: ReadonlyArray<IRtTable.ColumnConfig> = FILTER_CONFIG;
    public readonly rows: ReadonlyArray<ITourRow> = ROWS;
    public readonly showFilters: WritableSignal<boolean> = signal<boolean>(true);
    public readonly showRowActions: WritableSignal<boolean> = signal<boolean>(false);
    public readonly filters: WritableSignal<ReadonlyArray<IFilterModel<string>>> = signal<ReadonlyArray<IFilterModel<string>>>([]);

    public reported: ReadonlyArray<IFilterModel<string>> | null = null;

    public onFilters(next: ReadonlyArray<IFilterModel<string>>): void {
        this.reported = next;
    }
}

describe('RtTableComponent', (): void => {
    it('рисует строки по переданному источнику', (): void => {
        const fixture: ComponentFixture<TableHostComponent> = render(setup());

        expect(qaAll(fixture, 'cell-title').map((node: DebugElement): string => textOf(node))).toEqual(['Тур в Сочи', 'Тур в Казань']);
    });

    it('несёт свой BEM-блок на самом теге таблицы', (): void => {
        expect(classesOf(table(render(setup())))).toContain('rt-table');
    });

    it('подпись для скринридера уезжает на таблицу', (): void => {
        expect(table(render(setup())).getAttribute('aria-label')).toBe('Туры');
    });

    describe('роль хоста', (): void => {
        it('на своём теге роль ставится сама: без неё строки читаются вне таблицы', (): void => {
            const fixture: ComponentFixture<ElementTableHostComponent> = createRtFixture(ElementTableHostComponent, {}, {});
            fixture.detectChanges();

            const host: HTMLElement = el(fixture, 'rt-table')?.nativeElement as HTMLElement;

            expect(host).not.toBeNull();
            expect(host.getAttribute('role')).toBe('table');
        });

        it('на нативной таблице роль не дублируется — её несёт сам тег', (): void => {
            expect(table(render(setup())).getAttribute('role')).toBeNull();
        });
    });

    describe('состояния', (): void => {
        it('первая загрузка рисует заглушки строк вместо данных', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = setup();
            fixture.componentInstance.rows.set([]);
            fixture.componentInstance.loading.set(true);
            render(fixture);

            expect(qaAll(fixture, 'table-skeleton-row').length).toBeGreaterThan(0);
            expect(qa(fixture, 'table-empty-row')).toBeNull();
        });

        it('пустой ответ рисует заглушку с переведённым текстом', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = setup();
            fixture.componentInstance.rows.set([]);
            render(fixture);

            expect(qa(fixture, 'table-empty-row')).not.toBeNull();
            expect(textOf(qa(fixture, 'empty-state-title'))).toBe('No data');
        });

        it('свой текст пустоты перебивает переведённый', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = setup();
            fixture.componentInstance.rows.set([]);
            fixture.componentInstance.emptyMessage.set('Туров пока нет');
            render(fixture);

            expect(textOf(qa(fixture, 'empty-state-title'))).toBe('Туров пока нет');
        });

        it('SC-UKV-2116 — пустая таблица с emptyGlyph="" не рисует значка', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = setup();
            fixture.componentInstance.rows.set([]);
            fixture.componentInstance.emptyGlyph.set('');
            render(fixture);

            expect(qa(fixture, 'table-empty-row')).not.toBeNull();
            expect(table(fixture).querySelector('rt-empty-state rt-icon')).toBeNull();
        });

        it('догрузка поверх готовых строк заглушками их не подменяет', (): void => {
            // Иначе таблица мигала бы при каждой смене страницы.
            const fixture: ComponentFixture<TableHostComponent> = setup();
            fixture.componentInstance.fetching.set(true);
            render(fixture);

            expect(qaAll(fixture, 'table-skeleton-row').length).toBe(0);
            expect(qaAll(fixture, 'cell-title').length).toBe(2);
        });
    });

    describe('карточки для узкого экрана', (): void => {
        it('на широком экране карточек нет — строки таблицы помещаются', (): void => {
            expect(qa(render(setup()), 'table-cards')).toBeNull();
        });

        it('на узком экране те же строки рисуются карточками', (): void => {
            // Таблица не перестраивается стилями: узкая разметка — это другая
            // разметка, и решает про неё сам компонент по ширине вьюпорта.
            const fixture: ComponentFixture<TableHostComponent> = render(setupNarrow());

            expect(qa(fixture, 'table-cards')).not.toBeNull();
            expect(qaAll(fixture, 'table-card').length).toBe(2);
        });

        it('в карточке подписью служит имя колонки — заголовок таблицы туда не переносится', (): void => {
            // Заголовки живут в шаблонах ячеек CDK, до которых карточка не
            // дотягивается: подписью становится ключ колонки. Осмысленную
            // подпись даёт описание колонок (`columnsConfig`).
            const fixture: ComponentFixture<TableHostComponent> = render(setupNarrow());

            expect(qaAll(fixture, 'table-card-label').map((node: DebugElement): string => textOf(node))).toEqual([
                'title',
                'city',
                'title',
                'city',
            ]);
        });

        it('SC-UKV-489 — шаг скругления стоит на хосте узкого показа', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = setupNarrow();
            fixture.componentInstance.radius.set('lg');
            render(fixture);

            expect(qa(fixture, 'table-cards')).not.toBeNull();
            expect(table(fixture).getAttribute('data-rt-radius')).toBe('lg');
        });

        it('SC-UKV-489 — шаг скругления стоит на хосте широкого показа', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = setup();
            fixture.componentInstance.radius.set('lg');
            render(fixture);

            expect(qa(fixture, 'table-cards')).toBeNull();
            expect(table(fixture).getAttribute('data-rt-radius')).toBe('lg');
        });

        it('SC-UKV-489 — шаг достаётся только карточке узкого показа: у широкого показа углов нет', (): void => {
            const css: string = readFileSync(join(__dirname, 'rt-table.component.scss'), 'utf8');
            const users: string[] = css.split('\n').filter((line: string): boolean => line.includes('var(--rt-table-card-radius)'));

            // положительная половина: свойство карточки вообще читается, и читает его одна рамка карточки
            expect(users).toEqual(['            border-radius: var(--rt-table-card-radius);']);
            expect(css).toMatch(/&__card \{[^}]*border-radius: var\(--rt-table-card-radius\)/);
            expect(css).toContain("@include kv.radius-steps('--rt-table-card-radius');");
            // хост карточного вида без фона, кроме пустой таблицы: угол карточки не стоит на белом квадрате
            expect(css).toMatch(/&:not\(\.rt-table--empty\) \{\s*background: transparent;/);
        });

        it('карточки выключаются входом даже на узком экране', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = setupNarrow();
            fixture.componentInstance.cards.set(false);
            render(fixture);

            expect(qa(fixture, 'table-cards')).toBeNull();
        });
    });

    describe('плотность', (): void => {
        it('обычный режим класса не выводит — он и есть умолчание', (): void => {
            expect(classesOf(table(render(setup())))).not.toContain('rt-table--density--compact');
        });

        it('плотный режим помечает таблицу', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = setup();
            fixture.componentInstance.density.set('compact');
            render(fixture);

            expect(classesOf(table(fixture))).toContain('rt-table--density--compact');
        });
    });

    describe('настройка колонок', (): void => {
        it('без описания колонок и идентификатора таблицы настройка недоступна', (): void => {
            // Настройки надо где-то хранить: без идентификатора таблицы их
            // некуда положить, поэтому кнопка не показывается.
            const fixture: ComponentFixture<TableHostComponent> = render(setup());
            const instance: RtTableComponent<ITourRow> = el(fixture, 'table')?.componentInstance as RtTableComponent<ITourRow>;

            expect(instance.canConfigure()).toBe(false);
        });

        it('видимые колонки по умолчанию совпадают с переданными', (): void => {
            const fixture: ComponentFixture<TableHostComponent> = render(setup());
            const instance: RtTableComponent<ITourRow> = el(fixture, 'table')?.componentInstance as RtTableComponent<ITourRow>;

            expect(instance.displayedColumns()).toEqual(COLUMNS);
        });
    });

    describe('строка отбора', (): void => {
        function renderFilters(): ComponentFixture<TableFilterHostComponent> {
            const fixture: ComponentFixture<TableFilterHostComponent> = createRtFixture(TableFilterHostComponent);
            fixture.detectChanges();

            return fixture;
        }

        it('SC-UKV-230 — рисует строку отбора по настройке колонок: ячейка на колонку, пустая там, где отбора нет', (): void => {
            const fixture: ComponentFixture<TableFilterHostComponent> = renderFilters();

            expect(qa(fixture, 'table-filter-row')).not.toBeNull();
            expect(qaAll(fixture, 'table-filter-cell').length).toBe(FILTER_COLUMNS.length);
            expect(qaAll(fixture, 'table-filter-text').length).toBe(2);
        });

        it('SC-UKV-231 — без просьбы показать отбор строки нет в разметке вовсе', (): void => {
            const fixture: ComponentFixture<TableFilterHostComponent> = renderFilters();

            fixture.componentInstance.showFilters.set(false);
            fixture.detectChanges();

            expect(qa(fixture, 'table-filter-row')).toBeNull();
            expect(qaAll(fixture, 'table-filter-cell').length).toBe(0);
        });

        it('SC-UKV-232 — наружу уходит весь набор условий, а строки таблица не сужает', (): void => {
            const fixture: ComponentFixture<TableFilterHostComponent> = renderFilters();
            const rowsBefore: number = qaAll(fixture, 'table-row').length;
            const instance: RtTableComponent<ITourRow> = el(fixture, 'table')?.componentInstance as RtTableComponent<ITourRow>;

            // Сперва положительное: поле отбора на экране есть, и сообщать есть чему.
            expect(qaAll(fixture, 'table-filter-text').length).toBe(2);

            instance.reportFilters([{ propertyName: 'city', operatorType: EFilterOperatorType.CONTAINS, value: 'Сочи' }]);
            fixture.detectChanges();

            expect(fixture.componentInstance.reported?.length).toBe(1);
            expect(fixture.componentInstance.reported?.[0]?.propertyName).toBe('city');
            expect(qaAll(fixture, 'table-row').length).toBe(rowsBefore);
        });

        it('SC-UKV-233 — колонка действий строки держит своё место и в строке отбора', (): void => {
            const fixture: ComponentFixture<TableFilterHostComponent> = renderFilters();

            fixture.componentInstance.showRowActions.set(true);
            fixture.detectChanges();

            expect(qaAll(fixture, 'table-filter-cell').length).toBe(FILTER_COLUMNS.length + 1);
            expect(qaAll(fixture, 'table-filter-text').length).toBe(2);
        });
    });

    it('ячейка колонки действий в строке отбора нулевая, как её шапка, а у прочих ячеек этой пометки нет', (): void => {
        const fixture: ComponentFixture<TableFilterHostComponent> = createRtFixture(TableFilterHostComponent);

        fixture.detectChanges();
        fixture.componentInstance.showRowActions.set(true);
        fixture.detectChanges();

        const cells: DebugElement[] = qaAll(fixture, 'table-filter-cell');
        const last: HTMLElement = cells[cells.length - 1].nativeElement;

        expect(last.classList).toContain('rt-table__filter-cell--actions');
        expect(last.getAttribute('aria-hidden')).toBe('true');
        expect(
            cells
                .slice(0, -1)
                .filter((cell: DebugElement): boolean => cell.nativeElement.classList.contains('rt-table__filter-cell--actions'))
        ).toHaveLength(0);
    });

    it('смена источника перерисовывает и строки, и карточки', (): void => {
        const fixture: ComponentFixture<TableHostComponent> = render(setupNarrow());

        fixture.componentInstance.rows.set([{ id: 3, title: 'Тур в Москву', city: 'Москва' }]);
        fixture.detectChanges();

        // Шаблон ячейки один на обе разметки, поэтому на узком экране он
        // отрисован дважды: в строке таблицы и в карточке.
        expect(qaAll(fixture, 'table-card-value').map((node: DebugElement): string => textOf(node))).toEqual(['Тур в Москву', 'Москва']);
        expect(qaAll(fixture, 'table-card').length).toBe(1);
    });
});
