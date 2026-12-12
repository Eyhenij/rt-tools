import { OverlayContainer } from '@angular/cdk/overlay';
import { ApplicationRef, ChangeDetectionStrategy, Component, Provider, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { createRtFixture, hostClasses, qa } from '../../../testing/rt-kit-testing';
import { BreakpointsService } from '../../platform';
import { RtFieldComponent } from '../field/rt-field.component';
import { RtMultiselectComponent } from '../multiselect/rt-multiselect.component';
import { RtSelectComponent } from './rt-select.component';
import { IRtSelect } from './rt-select.model';
import { rtPreloadPopoverSheet } from '../popover/rt-popover-sheet.helper';

const OPTIONS: ReadonlyArray<IRtSelect.Option<string>> = [
    { label: 'Москва', value: 'msk' },
    { label: 'Минск', value: 'msq' },
    { label: 'Казань', value: 'kzn' },
];

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class BreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = signal<boolean>(true);
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);
}

/** Узкое окно шире телефона: узкий вид кита включён, телефона нет. */
function narrowNotPhone(): Provider[] {
    const stub: BreakpointsStub = new BreakpointsStub();
    stub.phone.set(false);
    return [{ provide: BreakpointsService, useValue: stub }];
}

@Component({
    selector: 'rt-select-sheet-field-host',
    template: `
        <rt-field label="Страна">
            <rt-select [options]="opts" />
        </rt-field>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtFieldComponent, RtSelectComponent],
})
class FieldHostComponent {
    public readonly opts: ReadonlyArray<IRtSelect.Option<string>> = OPTIONS;
}

function providersFor(narrow: boolean): Provider[] {
    const stub: BreakpointsStub = new BreakpointsStub();
    stub.viewportNarrow.set(narrow);
    stub.phone.set(narrow);
    stub.narrow.set(narrow);
    return [{ provide: BreakpointsService, useValue: stub }];
}

/** Шторка, панель у поля и пункты живут в оверлеях CDK — ищем их в документе. */
function all(anchor: string): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>(`[qa-dataid="${anchor}"]`));
}

function sheet(): HTMLElement | null {
    return document.querySelector('rt-popover-sheet');
}

function sheetOpen(): boolean {
    return document.querySelector('[qa-dataid="popover-sheet"]')?.classList.contains('rt-bottom-sheet--open') ?? false;
}

function panelBySide(): HTMLElement | null {
    return all('select-panel').find((panel: HTMLElement): boolean => panel.closest('rt-popover-sheet') === null) ?? null;
}

function clearOverlays(): void {
    TestBed.inject(OverlayContainer).getContainerElement().remove();
}

function settle<T>(fixture: ComponentFixture<T>): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

function press<T>(fixture: ComponentFixture<T>, anchor: string): void {
    (qa(fixture, anchor)?.nativeElement as HTMLElement).click();
    settle(fixture);
}

function pick(anchor: string, index: number): void {
    (document.querySelectorAll(`[qa-dataid="${anchor}"]`)[index] as HTMLElement).click();
}

function setupSelect(narrow: boolean, inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtSelectComponent<string>> {
    return createRtFixture(RtSelectComponent<string>, { options: OPTIONS, ...inputs }, { providers: providersFor(narrow) });
}

function setupMultiselect(chosen: ReadonlyArray<string>): ComponentFixture<RtMultiselectComponent<string>> {
    const fixture: ComponentFixture<RtMultiselectComponent<string>> = createRtFixture(
        RtMultiselectComponent<string>,
        { options: OPTIONS },
        { providers: providersFor(true) }
    );
    fixture.componentInstance.writeValue([...chosen]);
    fixture.detectChanges();
    return fixture;
}

describe('Панель выбора в нижней шторке', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
    });

    afterEach((): void => {
        clearOverlays();
    });

    it('SC-UKV-1608 — на телефоне список открывается в шторке, а у поля панели нет', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true);

        press(fixture, 'select-trigger');

        expect(sheet()).not.toBeNull();
        expect(sheetOpen()).toBe(true);
        expect(document.querySelectorAll('rt-popover-sheet [qa-dataid="select-option"]').length).toBe(3);
        expect(panelBySide()).toBeNull();
    });

    it('SC-UKV-1609 — выключенная шторка оставляет список у поля', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, { sheet: false });

        press(fixture, 'select-trigger');

        expect(sheet()).toBeNull();
        expect(panelBySide()).not.toBeNull();
    });

    it('SC-UKV-1610 — шире телефона список открывается у поля', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(false);

        press(fixture, 'select-trigger');

        expect(sheet()).toBeNull();
        expect(panelBySide()).not.toBeNull();
    });

    it('SC-UKV-1628 — узкое окно шире телефона оставляет список у поля', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = createRtFixture(
            RtSelectComponent<string>,
            { options: OPTIONS },
            { providers: narrowNotPhone() }
        );

        press(fixture, 'select-trigger');

        expect(sheet()).toBeNull();
        expect(panelBySide()).not.toBeNull();
    });

    it('SC-UKV-1672 — заголовок шторки — подпись поля', (): void => {
        const fixture: ComponentFixture<FieldHostComponent> = createRtFixture(FieldHostComponent, {}, { providers: providersFor(true) });

        press(fixture, 'select-trigger');

        expect(document.querySelector('[qa-dataid="popover-sheet-title"]')?.textContent?.trim()).toBe('Страна');
    });

    it('SC-UKV-1606 — заголовок шторки без подписи поля — подпись на рамке, затем доступное имя', (): void => {
        const floating: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, {
            floatingLabel: 'Город',
            ariaLabel: 'Выбор города',
        });
        press(floating, 'select-trigger');
        expect(document.querySelector('[qa-dataid="popover-sheet-title"]')?.textContent?.trim()).toBe('Город');
        clearOverlays();

        const named: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, { ariaLabel: 'Выбор города' });
        press(named, 'select-trigger');
        expect(document.querySelector('[qa-dataid="popover-sheet-title"]')?.textContent?.trim()).toBe('Выбор города');
    });

    it('SC-UKV-1607 — поиск селекта в шторке показан и отбирает пункты по набранному', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, { filter: true });
        press(fixture, 'select-trigger');

        const search: HTMLInputElement | null = document.querySelector<HTMLInputElement>(
            'rt-popover-sheet [qa-dataid="select-filter"] input'
        );
        expect(search).not.toBeNull();
        expect(document.querySelectorAll('rt-popover-sheet [qa-dataid="select-option"]').length).toBe(3);

        (search as HTMLInputElement).value = 'Мин';
        (search as HTMLInputElement).dispatchEvent(new Event('input'));
        settle(fixture);

        const left: NodeListOf<Element> = document.querySelectorAll('rt-popover-sheet [qa-dataid="select-option"]');
        expect(left.length).toBe(1);
        expect(left[0].textContent?.trim()).toBe('Минск');
    });

    it('SC-UKV-1673 — выбор в селекте ставит значение и закрывает шторку', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true);
        let chosen: string | null = null;
        fixture.componentInstance.registerOnChange((value: string | null): void => {
            chosen = value;
        });
        press(fixture, 'select-trigger');

        pick('select-option', 1);
        settle(fixture);
        pick('select-sheet-apply', 0);
        settle(fixture);

        expect(chosen).toBe('msq');
        expect(sheet()).toBeNull();
    });

    it('SC-UKV-1674 — выбор в мультиселекте отмечает и оставляет шторку открытой, «Готово» пишет', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = createRtFixture(
            RtMultiselectComponent<string>,
            { options: OPTIONS },
            { providers: providersFor(true) }
        );
        let chosen: ReadonlyArray<string> = [];
        fixture.componentInstance.registerOnChange((value: ReadonlyArray<string>): void => {
            chosen = value;
        });
        press(fixture, 'multiselect-trigger');

        pick('multiselect-option', 0);
        settle(fixture);
        pick('multiselect-option', 2);
        settle(fixture);

        expect(chosen).toEqual([]);
        expect(sheetOpen()).toBe(true);

        pick('multiselect-sheet-done', 0);
        settle(fixture);

        expect(chosen).toEqual(['msk', 'kzn']);
    });

    it('SC-UKV-1633 — поиск мультиселекта в шторке отбирает пункты, выбранное до поиска остаётся', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = createRtFixture(
            RtMultiselectComponent<string>,
            { options: OPTIONS, filter: true },
            { providers: providersFor(true) }
        );
        let chosen: ReadonlyArray<string> = [];
        fixture.componentInstance.registerOnChange((value: ReadonlyArray<string>): void => {
            chosen = value;
        });
        press(fixture, 'multiselect-trigger');
        pick('multiselect-option', 0);
        settle(fixture);

        const search: HTMLInputElement | null = document.querySelector<HTMLInputElement>(
            'rt-popover-sheet [qa-dataid="multiselect-filter"] input'
        );
        expect(search).not.toBeNull();
        (search as HTMLInputElement).value = 'Каз';
        (search as HTMLInputElement).dispatchEvent(new Event('input'));
        settle(fixture);

        const left: NodeListOf<Element> = document.querySelectorAll('rt-popover-sheet [qa-dataid="multiselect-option"]');
        expect(left.length).toBe(1);
        expect(left[0].textContent?.trim()).toBe('Казань');
        pick('multiselect-option', 0);
        settle(fixture);
        pick('multiselect-sheet-done', 0);
        settle(fixture);

        expect(chosen).toEqual(['msk', 'kzn']);
    });

    it('SC-UKV-1634 — поиск мультиселекта у поля показан по входу и пуст после повторного открытия', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = createRtFixture(
            RtMultiselectComponent<string>,
            { options: OPTIONS, filter: true },
            { providers: providersFor(false) }
        );
        press(fixture, 'multiselect-trigger');
        const search: HTMLInputElement | null = document.querySelector<HTMLInputElement>(
            '[qa-dataid="multiselect-panel"] [qa-dataid="multiselect-filter"] input'
        );
        expect(sheet()).toBeNull();
        expect(search).not.toBeNull();
        (search as HTMLInputElement).value = 'Мин';
        (search as HTMLInputElement).dispatchEvent(new Event('input'));
        settle(fixture);
        expect(document.querySelectorAll('[qa-dataid="multiselect-option"]').length).toBe(1);

        press(fixture, 'multiselect-trigger');
        press(fixture, 'multiselect-trigger');
        expect(document.querySelectorAll('[qa-dataid="multiselect-option"]').length).toBe(3);
    });

    it('SC-UKV-1675 — подложка шторки закрывает список', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true);
        press(fixture, 'select-trigger');

        (document.querySelector('rt-popover-sheet [qa-dataid="bottom-sheet-backdrop"]') as HTMLElement).click();
        settle(fixture);

        expect(sheet()).toBeNull();
        expect(hostClasses(fixture)).not.toContain('rt-select--open');
    });

    it('SC-UKV-1677 — подвал шторки мультиселекта считает выбранное над «Готово», сброс стоит в шапке', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = setupMultiselect(['msk', 'kzn']);

        press(fixture, 'multiselect-trigger');

        expect(document.querySelector('[qa-dataid="bottom-sheet-info"] [qa-dataid="popover-sheet-info"]')?.textContent?.trim()).toBe(
            'Selected: 2'
        );
        expect(document.querySelector('[qa-dataid="bottom-sheet-action"] [qa-dataid="multiselect-sheet-reset"]')).not.toBeNull();
        expect(document.querySelector('[qa-dataid="bottom-sheet-primary"] [qa-dataid="multiselect-sheet-done"]')).not.toBeNull();
        expect(document.querySelector('[qa-dataid="bottom-sheet-action"] [qa-dataid="multiselect-sheet-done"]')).toBeNull();
    });

    it('SC-UKV-1678 — сброс в шапке снимает отметки и оставляет шторку открытой, «Готово» пишет пустой выбор', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = setupMultiselect(['msk', 'kzn']);
        let chosen: ReadonlyArray<string> | null = null;
        fixture.componentInstance.registerOnChange((value: ReadonlyArray<string>): void => {
            chosen = value;
        });
        press(fixture, 'multiselect-trigger');

        (document.querySelector('[qa-dataid="bottom-sheet-action"] [qa-dataid="multiselect-sheet-reset"] button') as HTMLElement).click();
        settle(fixture);

        expect(chosen).toBeNull();
        expect(sheetOpen()).toBe(true);

        pick('multiselect-sheet-done', 0);
        settle(fixture);

        expect(chosen).toEqual([]);
    });

    it('SC-UKV-1679 — «Готово» в подвале закрывает шторку', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = setupMultiselect(['msk']);
        press(fixture, 'multiselect-trigger');

        pick('multiselect-sheet-done', 0);
        settle(fixture);

        expect(sheet()).toBeNull();
        expect((fixture.nativeElement as HTMLElement).querySelectorAll('[qa-dataid="multiselect-chip"]').length).toBe(1);
    });

    it('SC-UKV-1676 — список в шторке не берёт ширину поля', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, { panelWidth: 'trigger' });

        press(fixture, 'select-trigger');

        const container: HTMLElement = TestBed.inject(OverlayContainer).getContainerElement();
        const layers: HTMLElement[] = Array.from(container.querySelectorAll<HTMLElement>('*')).filter((node: HTMLElement): boolean =>
            node.contains(all('select-panel')[0])
        );
        expect(layers).toContain(sheet());
        expect(layers.map((node: HTMLElement): string => node.style.width)).toEqual(layers.map((): string => ''));
    });
});

const DESCRIBED: ReadonlyArray<IRtSelect.Option<string>> = [
    { label: 'Одобрить', value: 'approve', description: 'Правки можно вливать' },
    { label: 'Комментарий', value: 'comment' },
];

describe('Карточки выбора селекта в шторке (вход sheetCards)', (): void => {
    afterEach((): void => {
        clearOverlays();
    });

    it('SC-UKV-1794 — каждая опция — карточка с радиокнопкой кита справа, выбранная отмечена', async (): Promise<void> => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true);
        fixture.componentInstance.writeValue('msq');

        press(fixture, 'select-trigger');
        // Код радиокнопки приходит с первыми карточками: отложенный блок дорисовывается после него.
        await fixture.whenStable();
        fixture.detectChanges();

        expect(document.querySelector('[qa-dataid="select-panel"]')?.classList).toContain('rt-select__panel--cards');
        const marks: HTMLElement[] = all('select-option-mark');
        expect(marks.length).toBe(3);
        expect(
            marks.map((mark: HTMLElement): string | null | undefined => mark.querySelector('[role="radio"]')?.getAttribute('aria-checked'))
        ).toEqual(['false', 'true', 'false']);
        // Отметка стоит после подписи: в строке карточки она справа.
        const option: HTMLElement = all('select-option')[0];
        expect(option.lastElementChild?.getAttribute('qa-dataid')).toBe('select-option-mark');
        // Галочки строки нет и у выбранной карточки: выбор показывает радиокнопка.
        expect(all('select-option')[1].querySelector('rt-icon')).toBeNull();
    });

    it('SC-UKV-1796 — пояснение опции стоит второй строкой карточки, у поля его нет', (): void => {
        const inSheet: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, { options: DESCRIBED });
        press(inSheet, 'select-trigger');

        expect(all('select-option-description').map((node: HTMLElement): string => node.textContent?.trim() ?? '')).toEqual([
            'Правки можно вливать',
        ]);

        clearOverlays();
        TestBed.resetTestingModule();
        const bySide: ComponentFixture<RtSelectComponent<string>> = setupSelect(false, { options: DESCRIBED });
        press(bySide, 'select-trigger');

        expect(all('select-option').length).toBe(2);
        expect(all('select-option-description')).toEqual([]);
    });

    it('SC-UKV-1791 — кнопка закрытия закрывает шторку и возвращает фокус полю', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true);
        press(fixture, 'select-trigger');
        const close: HTMLButtonElement = document.querySelector('[qa-dataid="bottom-sheet-close"] button') as HTMLButtonElement;
        close.focus();

        close.click();
        settle(fixture);

        expect(sheetOpen()).toBe(false);
        expect(document.activeElement).toBe(qa(fixture, 'select-trigger')?.nativeElement);
    });

    describe('SC-UKV-1917 — высота под клавиатуру', (): void => {
        /** Видимая область окна, которую двигает экранная клавиатура. */
        let viewport: EventTarget & { height: number; offsetTop: number; scale: number };

        beforeEach((): void => {
            viewport = Object.assign(new EventTarget(), { height: window.innerHeight, offsetTop: 0, scale: 1 });
            Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
        });

        afterEach((): void => {
            Reflect.deleteProperty(window, 'visualViewport');
        });

        function keyboard(shown: boolean): void {
            viewport.height = shown ? window.innerHeight - 300 : window.innerHeight;
            viewport.dispatchEvent(new Event('resize'));
        }

        it('SC-UKV-1917 — шторка с поиском во всю высоту только пока показана клавиатура', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, { filter: true });
            press(fixture, 'select-trigger');
            const panel: HTMLElement = document.querySelector('[qa-dataid="bottom-sheet-panel"]') as HTMLElement;
            const search: HTMLElement = document.querySelector('[qa-dataid="select-filter"] input') as HTMLElement;

            expect(panel.classList).not.toContain('rt-bottom-sheet__panel--typing');

            // Нажатие в поиск само шторку не поднимает: клавиатуры ещё нет.
            search.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            settle(fixture);
            expect(panel.classList).not.toContain('rt-bottom-sheet__panel--typing');

            keyboard(true);
            settle(fixture);
            expect(panel.classList).toContain('rt-bottom-sheet__panel--typing');
            expect(panel.classList).not.toContain('rt-bottom-sheet__panel--full');

            keyboard(false);
            settle(fixture);
            expect(panel.classList).not.toContain('rt-bottom-sheet__panel--typing');
        });

        it('SC-UKV-1917 — фокус на карточке слежение за клавиатурой не включает: в неё не печатают', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, { filter: true });
            press(fixture, 'select-trigger');
            const panel: HTMLElement = document.querySelector('[qa-dataid="bottom-sheet-panel"]') as HTMLElement;

            all('select-option')[0].dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            settle(fixture);
            keyboard(true);
            settle(fixture);

            expect(panel.classList).not.toContain('rt-bottom-sheet__panel--typing');
        });
    });

    it('SC-UKV-1797 — sheetCards=false возвращает в шторку строки, какими список стоит у поля', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setupSelect(true, { sheetCards: false, options: DESCRIBED });
        fixture.componentInstance.writeValue('approve');

        press(fixture, 'select-trigger');

        expect(sheetOpen()).toBe(true);
        expect(document.querySelector('[qa-dataid="select-panel"]')?.classList).not.toContain('rt-select__panel--cards');
        expect(all('select-option-mark')).toEqual([]);
        expect(all('select-option-description')).toEqual([]);
        expect(all('select-option')[0].querySelector('rt-icon[name="check"]')).not.toBeNull();
    });
});
