import { CdkTableModule } from '@angular/cdk/table';
import { ChangeDetectionStrategy, Component, Provider, Type } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { RtActionBarComponent } from '../action-bar/rt-action-bar.component';
import { RtAsideComponent } from '../aside/rt-aside.component';
import { RtAutocompleteComponent } from '../autocomplete/rt-autocomplete.component';
import { RtButtonDirective } from '../button/rt-button.directive';
import { RtDraggableTreeComponent } from '../draggable-tree/rt-draggable-tree.component';
import { RtDynamicInputComponent } from '../dynamic-selector/dynamic-input/rt-dynamic-input.component';
import { RtDynamicSelectorComponent } from '../dynamic-selector/rt-dynamic-selector.component';
import { RtEmptyStateComponent } from '../empty-state/rt-empty-state.component';
import { RtIconButtonComponent } from '../icon-button/rt-icon-button.component';
import { RtImageUploadComponent } from '../image-upload/rt-image-upload.component';
import { RtInlineEditComponent } from '../inline-edit/rt-inline-edit.component';
import { RtInputNumberComponent } from '../input-number/rt-input-number.component';
import { RtMenuComponent } from '../menu/rt-menu.component';
import { RtMessageComponent } from '../message/rt-message.component';
import { RtMultiselectComponent } from '../multiselect/rt-multiselect.component';
import { RtNotificationsBellComponent } from '../notifications-bell/rt-notifications-bell.component';
import { RtPaginationComponent } from '../pagination/rt-pagination.component';
import { RtSpeedMenuComponent } from '../speed-menu/rt-speed-menu.component';
import { RtTableComponent } from '../table/rt-table.component';
import { RtTabDirective } from '../tabs/rt-tab.directive';
import { RtTabsComponent } from '../tabs/rt-tabs.component';
import { RtTagComponent } from '../tag/rt-tag.component';
import { RtThreadListComponent } from '../thread-list/rt-thread-list.component';
import { RtToggleSwitchComponent } from '../toggle-switch/rt-toggle-switch.component';
import { RtTreeSelectorComponent } from '../tree-selector/rt-tree-selector.component';
import { RtTreeComponent } from '../tree/rt-tree.component';
import { RtInputComponent } from '../input/rt-input.component';
import { RtSelectComponent } from '../select/rt-select.component';
import { RT_ICON_GLYPH_STRATEGY } from './rt-icon-font.service';
import { RtIconComponent } from './rt-icon.component';
import { RT_ICON_SPRITE_ID } from './rt-icon.const';

const FONT: Provider[] = [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: 'font' }];
const MAP_FIRST: Provider[] = [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: 'map-first' }];

/** Что нарисовал первый значок узла: символ кита по ссылке или лигатуру шрифта. */
interface IDrawn {
    readonly kit: string | null;
    readonly ligature: string | null;
}

function drawn(fixture: ComponentFixture<unknown>): IDrawn {
    const icon: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector('rt-icon');
    const href: string | null = icon?.querySelector('use')?.getAttribute('href') ?? null;
    const glyph: string | null = icon?.querySelector('.rt-icon__glyph')?.textContent?.trim() ?? null;
    return { kit: href ? href.replace('#rt-icon-', '') : null, ligature: glyph || null };
}

/** Место иконки: компонент в состоянии, где место видно; `%` в разметке — входы значка. */
interface IPlaceCase {
    readonly place: string;
    readonly imports: Type<unknown>[];
    readonly template: string;
    readonly glyph: string;
    /** Элемент места у компонента с парой значков: проверка смотрит только в него. */
    readonly within?: string;
    /** Старый вход того же места, если новый вход добавлен этой работой. */
    readonly old: string | null;
}

const PAGE: string = '[pageModel]="{ pageNumber: 2, pageSize: 10, totalCount: 50 }"';
const TABLE: string = `<table rt-table ariaLabel="a" [dataSource]="[]" [columns]="['t']" [cards]="false" %>
    <ng-container cdkColumnDef="t"><th *cdkHeaderCellDef cdk-header-cell>t</th><td *cdkCellDef="let row" cdk-cell>t</td></ng-container>
    <tr *cdkHeaderRowDef="['t']" cdk-header-row></tr>
    <tr *cdkRowDef="let row; columns: ['t']" cdk-row></tr>
</table>`;
const BAR: string = '[config]="{ selected: 1, total: 2, actions: [] }"';

const PLACES: readonly IPlaceCase[] = [
    { place: 'rt-icon', imports: [RtIconComponent], template: '<rt-icon % />', glyph: 'glyph', old: null },
    {
        place: 'rt-icon-button',
        imports: [RtIconButtonComponent],
        template: '<rt-icon-button ariaLabel="a" % />',
        glyph: 'glyph',
        old: null,
    },
    { place: 'rt-empty-state', imports: [RtEmptyStateComponent], template: '<rt-empty-state title="a" % />', glyph: 'glyph', old: null },
    {
        place: 'rt-tab',
        imports: [RtTabsComponent, RtTabDirective],
        template: '<rt-tabs><ng-template rtTab label="a" %>a</ng-template></rt-tabs>',
        glyph: 'glyph',
        old: null,
    },
    { place: 'rt-menu', imports: [RtMenuComponent], template: '<rt-menu ariaLabel="a" % />', glyph: 'glyph', old: 'icon' },
    {
        place: 'rt-tag',
        imports: [RtTagComponent],
        template: '<rt-tag value="a" % />',
        glyph: 'glyph',
        within: '.rt-tag__icon',
        old: 'icon',
    },
    {
        place: 'rt-tag конец',
        imports: [RtTagComponent],
        template: '<rt-tag value="a" % />',
        glyph: 'endGlyph',
        within: '.rt-tag__icon-end',
        old: 'iconEnd',
    },
    { place: 'rt-message', imports: [RtMessageComponent], template: '<rt-message %>a</rt-message>', glyph: 'glyph', old: 'icon' },
    {
        place: 'rt-notifications-bell',
        imports: [RtNotificationsBellComponent],
        template: '<rt-notifications-bell % />',
        glyph: 'glyph',
        old: 'icon',
    },
    { place: 'rtButton', imports: [RtButtonDirective], template: '<button rtButton %>a</button>', glyph: 'glyph', old: 'icon' },
    {
        place: 'rtButton загрузка',
        imports: [RtButtonDirective],
        template: '<button rtButton loading %>a</button>',
        glyph: 'loadingGlyph',
        old: 'loadingIcon',
    },
    {
        place: 'rt-speed-menu',
        imports: [RtSpeedMenuComponent],
        template: '<rt-speed-menu [actions]="[]" % />',
        glyph: 'glyph',
        old: 'icon',
    },
    {
        place: 'rt-image-upload',
        imports: [RtImageUploadComponent],
        template: '<rt-image-upload % />',
        glyph: 'chooseGlyph',
        old: 'chooseIcon',
    },
    {
        place: 'rt-input',
        imports: [RtInputComponent],
        template: '<rt-input % />',
        glyph: 'startGlyph',
        within: '.rt-input__icon-left',
        old: 'iconLeft',
    },
    {
        place: 'rt-input конец',
        imports: [RtInputComponent],
        template: '<rt-input % />',
        glyph: 'endGlyph',
        within: '.rt-input__icon-right',
        old: 'iconRight',
    },
    { place: 'rt-select', imports: [RtSelectComponent], template: '<rt-select [options]="[]" % />', glyph: 'startGlyph', old: 'iconLeft' },
    {
        place: 'rt-multiselect',
        imports: [RtMultiselectComponent],
        template: '<rt-multiselect [options]="[]" % />',
        glyph: 'startGlyph',
        old: 'iconLeft',
    },
    {
        place: 'rt-autocomplete',
        imports: [RtAutocompleteComponent],
        template: '<rt-autocomplete % />',
        glyph: 'startGlyph',
        old: 'iconLeft',
    },
    {
        place: 'rt-input-number',
        imports: [RtInputNumberComponent],
        template: '<rt-input-number % />',
        glyph: 'startGlyph',
        old: 'iconLeft',
    },
    {
        place: 'rt-pagination назад',
        imports: [RtPaginationComponent],
        template: `<rt-pagination ${PAGE} % />`,
        glyph: 'prevGlyph',
        within: '[qa-dataid="pagination-compact-prev"]',
        old: 'prevIcon',
    },
    {
        place: 'rt-pagination вперёд',
        imports: [RtPaginationComponent],
        template: `<rt-pagination ${PAGE} % />`,
        glyph: 'nextGlyph',
        within: '[qa-dataid="pagination-compact-next"]',
        old: 'nextIcon',
    },
    {
        place: 'rt-toggle-switch вкл',
        imports: [RtToggleSwitchComponent],
        template: '<rt-toggle-switch % />',
        glyph: 'onGlyph',
        within: '.rt-toggle-switch__icon-on',
        old: 'iconOn',
    },
    {
        place: 'rt-toggle-switch выкл',
        imports: [RtToggleSwitchComponent],
        template: '<rt-toggle-switch % />',
        glyph: 'offGlyph',
        within: '.rt-toggle-switch__icon-off',
        old: 'iconOff',
    },
    {
        place: 'rt-inline-edit',
        imports: [RtInlineEditComponent],
        template: '<rt-inline-edit value="a" look="chip-field" % />',
        glyph: 'fieldGlyph',
        old: 'fieldIcon',
    },
    { place: 'rt-table', imports: [RtTableComponent, CdkTableModule], template: TABLE, glyph: 'emptyGlyph', old: 'emptyIcon' },
    { place: 'rt-tree', imports: [RtTreeComponent], template: '<rt-tree [nodes]="[]" % />', glyph: 'emptyGlyph', old: 'emptyIcon' },
    {
        place: 'rt-draggable-tree',
        imports: [RtDraggableTreeComponent],
        template: '<rt-draggable-tree [nodes]="[]" % />',
        glyph: 'emptyGlyph',
        old: 'emptyIcon',
    },
    {
        place: 'rt-tree-selector',
        imports: [RtTreeSelectorComponent],
        template: '<rt-tree-selector [nodes]="[]" % />',
        glyph: 'emptyGlyph',
        old: 'emptyIcon',
    },
    { place: 'rt-aside', imports: [RtAsideComponent], template: '<rt-aside empty % />', glyph: 'emptyGlyph', old: 'emptyIcon' },
    {
        place: 'rt-tab пусто',
        imports: [RtTabsComponent, RtTabDirective],
        template: '<rt-tabs><ng-template rtTab label="a" empty %></ng-template></rt-tabs>',
        glyph: 'emptyGlyph',
        old: 'emptyIcon',
    },
    {
        place: 'rt-action-bar',
        imports: [RtActionBarComponent],
        template: `<rt-action-bar ${BAR} % />`,
        glyph: 'closeGlyph',
        old: 'closeIcon',
    },
    {
        place: 'rt-dynamic-selector приглашение',
        imports: [RtDynamicSelectorComponent],
        template: '<rt-dynamic-selector keyExp="id" displayExp="name" invitation [entities]="people" % />',
        glyph: 'invitationGlyph',
        old: null,
    },
    {
        place: 'rt-dynamic-selector кнопка',
        imports: [RtDynamicSelectorComponent],
        template: '<rt-dynamic-selector keyExp="id" displayExp="name" invitation [entities]="people" % />',
        glyph: 'invitationButtonGlyph',
        old: 'invitationButtonIcon',
    },
    {
        place: 'rt-dynamic-selector очистка',
        imports: [RtDynamicSelectorComponent],
        template: '<rt-dynamic-selector keyExp="id" displayExp="name" [entities]="people" [chosenEntities]="people" % />',
        glyph: 'clearGlyph',
        old: 'clearIcon',
    },
    {
        place: 'rt-dynamic-input кнопка',
        imports: [RtDynamicInputComponent],
        template: '<rt-dynamic-input invitation % />',
        glyph: 'invitationButtonGlyph',
        old: 'invitationButtonIcon',
    },
    {
        place: 'rt-thread-list',
        imports: [RtThreadListComponent],
        template: '<rt-thread-list [rows]="[]" % />',
        glyph: 'emptyPreviewGlyphs',
        old: 'emptyPreviewIcons',
    },
];

/** Старые входы таблицы договорённости: файл от каталога компонентов, старый вход, новый вход. */
const OLD_INPUTS: readonly (readonly [string, string, string])[] = [
    ['icon/rt-icon.component.ts', 'name', 'glyph'],
    ['icon-button/rt-icon-button.component.ts', 'icon', 'glyph'],
    ['empty-state/rt-empty-state.component.ts', 'icon', 'glyph'],
    ['tabs/rt-tab.directive.ts', 'icon', 'glyph'],
    ['menu/rt-menu-item.component.ts', 'icon', 'glyph'],
    ['menu/rt-menu.component.ts', 'icon', 'glyph'],
    ['tag/rt-tag.component.ts', 'icon', 'glyph'],
    ['tag/rt-tag.component.ts', 'iconEnd', 'endGlyph'],
    ['message/rt-message.component.ts', 'icon', 'glyph'],
    ['notifications-bell/rt-notifications-bell.component.ts', 'icon', 'glyph'],
    ['button/rt-button.directive.ts', 'icon', 'glyph'],
    ['button/rt-button.directive.ts', 'loadingIcon', 'loadingGlyph'],
    ['speed-menu/rt-speed-menu.component.ts', 'icon', 'glyph'],
    ['image-upload/rt-image-upload.component.ts', 'chooseIcon', 'chooseGlyph'],
    ['input/rt-input.component.ts', 'iconLeft', 'startGlyph'],
    ['input/rt-input.component.ts', 'iconRight', 'endGlyph'],
    ['select/rt-select.component.ts', 'iconLeft', 'startGlyph'],
    ['multiselect/rt-multiselect.component.ts', 'iconLeft', 'startGlyph'],
    ['autocomplete/rt-autocomplete.component.ts', 'iconLeft', 'startGlyph'],
    ['input-number/rt-input-number.component.ts', 'iconLeft', 'startGlyph'],
    ['pagination/rt-pagination.component.ts', 'prevIcon', 'prevGlyph'],
    ['pagination/rt-pagination.component.ts', 'nextIcon', 'nextGlyph'],
    ['toggle-switch/rt-toggle-switch.component.ts', 'iconOn', 'onGlyph'],
    ['toggle-switch/rt-toggle-switch.component.ts', 'iconOff', 'offGlyph'],
    ['inline-edit/rt-inline-edit.component.ts', 'fieldIcon', 'fieldGlyph'],
    ['tabs/rt-tab.directive.ts', 'emptyIcon', 'emptyGlyph'],
    ['table/rt-table.component.ts', 'emptyIcon', 'emptyGlyph'],
    ['tree/rt-tree.component.ts', 'emptyIcon', 'emptyGlyph'],
    ['draggable-tree/rt-draggable-tree.component.ts', 'emptyIcon', 'emptyGlyph'],
    ['tree-selector/rt-tree-selector.component.ts', 'emptyIcon', 'emptyGlyph'],
    ['aside/rt-aside.component.ts', 'emptyIcon', 'emptyGlyph'],
    ['action-bar/rt-action-bar.component.ts', 'closeIcon', 'closeGlyph'],
    ['action-bar/rt-action-bar-holder.component.ts', 'closeIcon', 'closeGlyph'],
    ['dynamic-selector/rt-dynamic-selector-icons.base.ts', 'invitationIcon', 'invitationGlyph'],
    ['dynamic-selector/rt-dynamic-selector-icons.base.ts', 'invitationButtonIcon', 'invitationButtonGlyph'],
    ['dynamic-selector/rt-dynamic-selector-icons.base.ts', 'clearIcon', 'clearGlyph'],
    ['thread-list/rt-thread-list.component.ts', 'emptyPreviewIcons', 'emptyPreviewGlyphs'],
    ['../../rich-editor/lib/components/ai-chat/rt-ai-chat.component.ts', 'emptyPreviewIcons', 'emptyPreviewGlyphs'],
    ['../../rich-editor/lib/components/chat/rt-chat.component.ts', 'emptyIcon', 'emptyGlyph'],
];

/** Описание, которое стоит прямо над объявлением входа, или пустая строка. */
function docOf(file: string, input: string): string {
    const source: string = readFileSync(join(__dirname, '..', file), 'utf8');
    const at: number = source.search(new RegExp(`\\n    public readonly ${input}: `));
    const before: string = source.slice(0, at);
    const end: number = before.lastIndexOf('*/');
    return end >= 0 && before.slice(end + 2).trim() === '' ? before.slice(before.lastIndexOf('/**'), end) : '';
}

function bind(input: string, name: string): string {
    return input.endsWith('Glyphs') || input.endsWith('Icons') ? `[${input}]="['${name}']"` : `${input}="${name}"`;
}

function hostOf(entry: IPlaceCase, inputs: string): Type<unknown> {
    @Component({
        selector: 'rt-icon-place-host',
        template: entry.template.replace('%', inputs),
        changeDetection: ChangeDetectionStrategy.OnPush,
        imports: entry.imports,
    })
    class PlaceHostComponent {
        public readonly people: readonly { id: number; name: string }[] = [{ id: 1, name: 'Anna' }];
    }
    return PlaceHostComponent;
}

/** Где искать значок места: элемент места у пары значков, иначе узел и оверлей страницы. */
function rootsOf(fixture: ComponentFixture<unknown>, within?: string): Element[] {
    const host: HTMLElement = fixture.nativeElement as HTMLElement;
    return within ? [...host.querySelectorAll(within)] : [host, document.body];
}

/** Лигатуры, которые нарисовало место: значок и глиф кнопки `rtButton`. */
function ligatures(fixture: ComponentFixture<unknown>, within?: string): string[] {
    return rootsOf(fixture, within).flatMap((root: Element): string[] =>
        [...root.querySelectorAll('.rt-icon__glyph, .rt-button__glyph')].map((node: Element): string => node.textContent?.trim() ?? '')
    );
}

/** Рисунки кита, которые нарисовало место, по ссылке на символ. */
function kitDrawings(fixture: ComponentFixture<unknown>, within?: string): string[] {
    return rootsOf(fixture, within).flatMap((root: Element): string[] =>
        [...root.querySelectorAll('use')].map((node: Element): string => node.getAttribute('href') ?? '')
    );
}

function mountPlace(entry: IPlaceCase, inputs: string, strategy: Provider[] = MAP_FIRST): ComponentFixture<unknown> {
    return createRtFixture(hostOf(entry, inputs), {}, { providers: [...strategy, provideRouter([])] });
}

function mount<T>(component: Type<T>, inputs: Readonly<Record<string, unknown>>, providers: Provider[] = []): ComponentFixture<T> {
    return createRtFixture(component, inputs, { providers });
}

describe('Места иконки — один вход', (): void => {
    afterEach((): void => {
        document.getElementById(RT_ICON_SPRITE_ID)?.remove();
    });

    it('SC-UKV-2105 — старый вход под стратегией font рисует рисунок кита', (): void => {
        const select: ComponentFixture<RtSelectComponent<string>> = mount(
            RtSelectComponent<string>,
            { options: [], iconLeft: 'search' },
            FONT
        );

        expect(drawn(select)).toEqual({ kit: 'search', ligature: null });
    });

    it('SC-UKV-2115 — строчное имя кита со знаком в шрифте под font рисуется лигатурой', (): void => {
        const button: ComponentFixture<RtIconButtonComponent> = mount(RtIconButtonComponent, { glyph: 'info', ariaLabel: 'i' }, FONT);

        expect(drawn(button)).toEqual({ kit: null, ligature: 'info' });
    });

    it('SC-UKV-2119 — у прежнего входа-глифа имя кита по-прежнему побеждает', (): void => {
        const button: ComponentFixture<RtIconButtonComponent> = mount(RtIconButtonComponent, {
            icon: 'search',
            glyph: 'pets',
            ariaLabel: 'i',
        });

        expect(drawn(button)).toEqual({ kit: 'search', ligature: null });
    });

    it('SC-UKV-2120 — имя кита без знака в шрифте под font рисуется рисунком кита', (): void => {
        const button: ComponentFixture<RtIconButtonComponent> = mount(RtIconButtonComponent, { glyph: 'users', ariaLabel: 'i' }, FONT);

        expect(drawn(button)).toEqual({ kit: 'users', ligature: null });
    });

    it('SC-UKV-2103 — значок начала выбора и кнопка-значок с history рисуют один рисунок по map-first', (): void => {
        const select: ComponentFixture<RtSelectComponent<string>> = mount(
            RtSelectComponent<string>,
            { options: [], startGlyph: 'history' },
            MAP_FIRST
        );
        const button: ComponentFixture<RtIconButtonComponent> = mount(
            RtIconButtonComponent,
            { glyph: 'history', ariaLabel: 'i' },
            MAP_FIRST
        );

        expect(drawn(select)).toEqual(drawn(button));
        expect(drawn(select).kit).not.toBeNull();
    });

    it('SC-UKV-2104 — значок начала выбора и кнопка-значок с history рисуют одну лигатуру по font', (): void => {
        const select: ComponentFixture<RtSelectComponent<string>> = mount(
            RtSelectComponent<string>,
            { options: [], startGlyph: 'history' },
            FONT
        );
        const button: ComponentFixture<RtIconButtonComponent> = mount(RtIconButtonComponent, { glyph: 'history', ariaLabel: 'i' }, FONT);

        expect(drawn(select)).toEqual({ kit: null, ligature: 'history' });
        expect(drawn(button)).toEqual({ kit: null, ligature: 'history' });
    });

    it('SC-UKV-2114 — имя кита с дефисом без пары под font у поля остаётся рисунком', (): void => {
        const field: ComponentFixture<RtInputComponent> = mount(RtInputComponent, { startGlyph: 'calendar-2' }, FONT);

        expect(drawn(field)).toEqual({ kit: 'calendar-2', ligature: null });
    });

    it('SC-UKV-2121 — выбор только со значком начала строкой несёт метку поля со значком', (): void => {
        const select: ComponentFixture<RtSelectComponent<string>> = mount(RtSelectComponent<string>, {
            options: [],
            floatingLabel: 'Город',
            startGlyph: 'history',
        });
        const host: HTMLElement = select.nativeElement as HTMLElement;

        expect(host.classList.contains('rt-select--with-icon-left')).toBe(true);
        expect(host.querySelector('.rt-select__icon-left')).not.toBeNull();
    });

    it.each(PLACES)('SC-UKV-2106 — новый вход места $place рисует по стратегии', (entry: IPlaceCase): void => {
        expect(ligatures(mountPlace(entry, bind(entry.glyph, 'pets')), entry.within)).toContain('pets');
    });

    it.each(PLACES.filter((entry: IPlaceCase): boolean => entry.old !== null))(
        'SC-UKV-2107 — у места $place новый вход побеждает старый',
        (entry: IPlaceCase): void => {
            const inputs: string = `${bind(entry.old ?? '', 'star')} ${bind(entry.glyph, 'pets')}`;
            const fixture: ComponentFixture<unknown> = mountPlace(entry, inputs);

            expect(ligatures(fixture, entry.within)).toContain('pets');
            expect(kitDrawings(fixture, entry.within)).not.toContain('#rt-icon-star');
        }
    );

    it('SC-UKV-2108 — пустая таблица без нового входа рисует значок кита inbox', (): void => {
        const table: IPlaceCase = PLACES.find((entry: IPlaceCase): boolean => entry.place === 'rt-table') as IPlaceCase;
        const empty: HTMLElement | null = (mountPlace(table, '', FONT).nativeElement as HTMLElement).querySelector('rt-empty-state');

        expect(empty?.querySelector('use')?.getAttribute('href')).toBe('#rt-icon-inbox');
        expect(empty?.querySelector('.rt-icon__glyph')).toBeNull();
    });

    it.each(OLD_INPUTS)('SC-UKV-2109 — старый вход %s · %s помечен устаревшим', (file: string, old: string, glyph: string): void => {
        const doc: string = docOf(file, old);

        expect(doc).toContain('@deprecated');
        expect(doc).toContain(`\`${glyph}\``);
        expect(doc).toContain('RT-3836');
    });
});
