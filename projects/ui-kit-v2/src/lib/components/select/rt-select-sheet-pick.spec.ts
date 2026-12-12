import { OverlayContainer } from '@angular/cdk/overlay';
import { ApplicationRef, ChangeDetectionStrategy, Component, Provider, Signal, signal, viewChild, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { rtPreloadSheetConfirm } from '../bottom-sheet/rt-bottom-sheet-confirm.loader';
import { RtSheetMoreDirective } from '../bottom-sheet/rt-sheet-more.directive';
import { BreakpointsService } from '../../platform';
import { rtPreloadPopoverSheet } from '../popover/rt-popover-sheet.helper';
import { RtSelectComponent } from './rt-select.component';
import { IRtSelect } from './rt-select.model';

const OPTIONS: ReadonlyArray<IRtSelect.Option<string>> = [
    { label: 'Москва', value: 'msk' },
    { label: 'Минск', value: 'msq' },
    { label: 'Казань', value: 'kzn' },
];

/** Кнопка «×» шапки шторки: нажатие принимает кнопка внутри обёртки. */
const CLOSE: string = 'rt-popover-sheet [qa-dataid="bottom-sheet-close"] button';

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class BreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = signal<boolean>(true);
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);

    public setNarrow(narrow: boolean): void {
        this.viewportNarrow.set(narrow);
        this.phone.set(narrow);
        this.narrow.set(narrow);
    }
}

function settle<T>(fixture: ComponentFixture<T>): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

interface IPickFixture {
    fixture: ComponentFixture<RtSelectComponent<string>>;
    changes: Array<string | null>;
    touched: { count: number };
    width: BreakpointsStub;
}

function setup(inputs: Readonly<Record<string, unknown>> = {}, value: string | null = 'msk', narrow: boolean = true): IPickFixture {
    const width: BreakpointsStub = new BreakpointsStub();
    width.setNarrow(narrow);
    const providers: Provider[] = [{ provide: BreakpointsService, useValue: width }];
    const fixture: ComponentFixture<RtSelectComponent<string>> = createRtFixture(
        RtSelectComponent<string>,
        { options: OPTIONS, ...inputs },
        { providers }
    );
    const changes: Array<string | null> = [];
    const touched: { count: number } = { count: 0 };
    fixture.componentInstance.writeValue(value);
    fixture.componentInstance.registerOnChange((next: string | null): void => {
        changes.push(next);
    });
    fixture.componentInstance.registerOnTouched((): void => {
        touched.count += 1;
    });
    settle(fixture);
    return { fixture, changes, touched, width };
}

function node(selector: string): HTMLElement | null {
    return document.querySelector<HTMLElement>(selector);
}

function click<T>(fixture: ComponentFixture<T>, selector: string): void {
    const target: HTMLElement | null = node(selector);
    if (target === null) {
        throw new Error(`нет узла ${selector}`);
    }
    target.click();
    settle(fixture);
}

function open<T>(fixture: ComponentFixture<T>): void {
    click(fixture, '[qa-dataid="select-trigger"]');
}

function tapCard<T>(fixture: ComponentFixture<T>, index: number): void {
    const cards: NodeListOf<HTMLElement> = document.querySelectorAll<HTMLElement>('[qa-dataid="select-option"]');
    cards[index].click();
    settle(fixture);
}

function key<T>(fixture: ComponentFixture<T>, name: string): void {
    node('[qa-dataid="select-trigger"]')?.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
    settle(fixture);
}

/** Подписи отмеченных карточек шторки. */
function marked(): string[] {
    return Array.from(document.querySelectorAll('rt-popover-sheet [qa-dataid="select-option"][aria-selected="true"]')).map(
        (card: Element): string => card.querySelector('[qa-dataid="select-option-label"]')?.textContent?.trim() ?? ''
    );
}

function sheetShown(): boolean {
    return document.querySelector('[qa-dataid="popover-sheet"]')?.classList.contains('rt-bottom-sheet--open') ?? false;
}

function applyButton(): HTMLButtonElement | null {
    return document.querySelector<HTMLButtonElement>('rt-popover-sheet [qa-dataid="select-sheet-apply"]');
}

function question(): HTMLElement | null {
    return node('[qa-dataid="bottom-sheet-confirm"]');
}

/** Поле со своим шаблоном второго экрана «⋮», переданным входом `sheetMoreTemplate`. */
@Component({
    selector: 'rt-select-sheet-more-host',
    template: `
        <rt-select [options]="options" [sheetMoreTemplate]="more() ?? null" />
        <ng-template rtSheetMore><p qa-dataid="select-more-body">Дополнительное</p></ng-template>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtSelectComponent, RtSheetMoreDirective],
})
class SelectSheetMoreHostComponent {
    protected readonly options: ReadonlyArray<IRtSelect.Option<string>> = OPTIONS;

    public readonly more: Signal<RtSheetMoreDirective | undefined> = viewChild(RtSheetMoreDirective);
}

describe('Отметка в шторке выбора', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
        await rtPreloadSheetConfirm();
    });

    afterEach((): void => {
        TestBed.inject(OverlayContainer).getContainerElement().remove();
    });

    it('SC-UKV-1949 — касание в селекте только отмечает, «Применить» записывает', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        open(fixture);

        expect(marked()).toEqual(['Москва']);
        expect(applyButton()?.disabled).toBe(false);

        tapCard(fixture, 1);

        expect(sheetShown()).toBe(true);
        expect(marked()).toEqual(['Минск']);
        expect(changes).toEqual([]);

        click(fixture, 'rt-popover-sheet [qa-dataid="select-sheet-apply"]');

        expect(changes).toEqual(['msq']);
        expect(sheetShown()).toBe(false);
    });

    it('SC-UKV-1950 — неприменённая отметка спрашивает перед закрытием', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        open(fixture);
        tapCard(fixture, 1);

        click(fixture, '[qa-dataid="bottom-sheet-backdrop"]');

        expect(question()).not.toBeNull();
        expect(sheetShown()).toBe(true);

        click(fixture, '[qa-dataid="bottom-sheet-confirm-discard"]');

        expect(sheetShown()).toBe(false);
        expect(changes).toEqual([]);
        expect(fixture.componentInstance.displayText()).toBe('Москва');
    });

    it('SC-UKV-1966 — без новой отметки шторка закрывается сразу', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        open(fixture);

        click(fixture, CLOSE);

        expect(question()).toBeNull();
        expect(sheetShown()).toBe(false);
        expect(changes).toEqual([]);
    });

    it('SC-UKV-1970 — со входом касания, которое пишет, касание пишет и закрывает', (): void => {
        const { fixture, changes }: IPickFixture = setup({ sheetTapApplies: true });
        open(fixture);

        expect(applyButton()).toBeNull();

        tapCard(fixture, 2);

        expect(changes).toEqual(['kzn']);
        expect(sheetShown()).toBe(false);
    });

    it('SC-UKV-1973 — Enter и пробел на строке отмечают, как касание', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        open(fixture);

        key(fixture, 'ArrowDown');
        key(fixture, 'Enter');

        expect(marked()).toEqual(['Минск']);

        key(fixture, 'ArrowDown');
        key(fixture, ' ');

        expect(marked()).toEqual(['Казань']);
        expect(sheetShown()).toBe(true);
        expect(changes).toEqual([]);
    });

    it('SC-UKV-1975 — значение, записанное снаружи, заменяет отметку', (): void => {
        const { fixture }: IPickFixture = setup();
        open(fixture);
        tapCard(fixture, 1);

        fixture.componentInstance.writeValue('kzn');
        settle(fixture);

        expect(marked()).toEqual(['Казань']);
        expect(sheetShown()).toBe(true);
    });

    it('SC-UKV-1976 — закрытие по просьбе формы снимает отметку без вопроса', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        open(fixture);
        tapCard(fixture, 1);

        fixture.componentInstance.setDisabledState(true);
        settle(fixture);

        expect(question()).toBeNull();
        expect(sheetShown()).toBe(false);
        expect(changes).toEqual([]);
        expect(fixture.componentInstance.displayText()).toBe('Москва');
    });

    it('SC-UKV-1978 — отметка переживает поиск, а с ушедшим вариантом снимается', (): void => {
        const { fixture }: IPickFixture = setup({ filter: true });
        open(fixture);
        tapCard(fixture, 1);
        const search: HTMLInputElement | null = document.querySelector<HTMLInputElement>(
            'rt-popover-sheet [qa-dataid="select-filter"] input'
        );
        if (search === null) {
            throw new Error('нет поиска');
        }

        search.value = 'Каз';
        search.dispatchEvent(new Event('input'));
        settle(fixture);
        search.value = '';
        search.dispatchEvent(new Event('input'));
        settle(fixture);

        expect(marked()).toEqual(['Минск']);

        fixture.componentRef.setInput(
            'options',
            OPTIONS.filter((option: IRtSelect.Option<string>): boolean => option.value !== 'msq')
        );
        settle(fixture);

        expect(marked()).toEqual([]);
        expect(applyButton()?.disabled).toBe(true);
    });

    it('SC-UKV-1979 — без вариантов и значения главного действия нет', (): void => {
        const { fixture }: IPickFixture = setup({ options: [] }, null);
        open(fixture);

        expect(sheetShown()).toBe(true);
        expect(applyButton()).toBeNull();
    });

    it('SC-UKV-1983 — закрытие трогает поле, а значение меняет только записанная отметка', (): void => {
        const { fixture, changes, touched }: IPickFixture = setup();
        open(fixture);

        click(fixture, CLOSE);

        expect(touched.count).toBeGreaterThan(0);
        expect(changes).toEqual([]);

        open(fixture);
        click(fixture, 'rt-popover-sheet [qa-dataid="select-sheet-apply"]');

        expect(sheetShown()).toBe(false);
        expect(changes).toEqual([]);
    });

    it('SC-UKV-1990 — второе нажатие «Применить», пока шторка уезжает, ничего не пишет', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        open(fixture);
        tapCard(fixture, 1);
        const apply: HTMLButtonElement | null = applyButton();

        apply?.click();
        settle(fixture);
        apply?.click();
        settle(fixture);

        expect(changes).toEqual(['msq']);
    });

    it('SC-UKV-1981 — поведение следует месту, где открылась панель', (): void => {
        const beside: IPickFixture = setup({ sheet: false });
        open(beside.fixture);
        tapCard(beside.fixture, 1);

        expect(beside.changes).toEqual(['msq']);

        TestBed.inject(OverlayContainer).getContainerElement().remove();
        const inSheet: IPickFixture = setup();
        open(inSheet.fixture);
        inSheet.width.setNarrow(false);
        settle(inSheet.fixture);
        tapCard(inSheet.fixture, 2);

        expect(inSheet.changes).toEqual([]);
        expect(marked()).toEqual(['Казань']);
    });

    it('SC-UKV-2154 — Escape на кнопке поля спрашивает о неприменённой отметке, без неё закрывает', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        open(fixture);
        tapCard(fixture, 2);
        // Панель вокруг поля слушает Escape на странице: до неё клавиша не доходит, иначе закроется она.
        const around: jest.Mock = jest.fn();
        document.addEventListener('keydown', around);

        key(fixture, 'Escape');

        expect(question()).not.toBeNull();
        expect(sheetShown()).toBe(true);
        expect(changes).toEqual([]);

        click(fixture, '[qa-dataid="bottom-sheet-confirm-cancel"]');
        tapCard(fixture, 0);
        key(fixture, 'Escape');

        expect(sheetShown()).toBe(false);
        expect(around).not.toHaveBeenCalled();
        document.removeEventListener('keydown', around);
    });

    it('SC-UKV-2160 — выключенное поле не пишет и там, где нажатие по карточке применяет сразу', (): void => {
        const { fixture, changes }: IPickFixture = setup({ sheetTapApplies: true });
        open(fixture);
        fixture.componentRef.setInput('disabled', true);
        settle(fixture);

        tapCard(fixture, 2);

        expect(changes).toEqual([]);
    });

    it('SC-UKV-2160 — поле, выключенное при открытой шторке, по «Применить» не пишет', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        open(fixture);
        tapCard(fixture, 2);
        fixture.componentRef.setInput('disabled', true);
        settle(fixture);

        applyButton()?.click();
        settle(fixture);

        expect(changes).toEqual([]);
    });

    it('SC-UKV-1954 — на широком экране выбор пишет сразу, как прежде', (): void => {
        const { fixture, changes }: IPickFixture = setup({}, 'msk', false);
        open(fixture);
        tapCard(fixture, 2);

        expect(changes).toEqual(['kzn']);
    });

    it('SC-UKV-1959 — свой шаблон поля `sheetMoreTemplate` дошёл до шторки: «⋮» открывает второй экран с ним', (): void => {
        const providers: Provider[] = [{ provide: BreakpointsService, useValue: new BreakpointsStub() }];
        const fixture: ComponentFixture<SelectSheetMoreHostComponent> = createRtFixture(SelectSheetMoreHostComponent, {}, { providers });
        settle(fixture);
        open(fixture);

        expect(sheetShown()).toBe(true);
        expect(node('rt-popover-sheet [qa-dataid="bottom-sheet-more"]')).not.toBeNull();

        click(fixture, 'rt-popover-sheet [qa-dataid="bottom-sheet-more"] button');

        const more: Element | null = document.querySelector('[qa-dataid="bottom-sheet-more-screen"]');
        expect(more?.classList).toContain('rt-bottom-sheet--open');
        expect(more?.querySelector('[qa-dataid="select-more-body"]')).not.toBeNull();
    });
});
