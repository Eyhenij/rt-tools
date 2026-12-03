import { ApplicationRef, Provider, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { rtPreloadSheetConfirm } from '../bottom-sheet/rt-bottom-sheet-confirm.loader';
import { BreakpointsService } from '../../platform';
import { rtPreloadPopoverSheet } from '../popover/rt-popover-sheet.helper';
import { RtAutocompleteComponent } from './rt-autocomplete.component';

const CITIES: ReadonlyArray<string> = ['Грузия', 'Грузино-Имеретинская обл.', 'Груновка'];

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class BreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = signal<boolean>(true);
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);
}

function settle<T>(fixture: ComponentFixture<T>): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

interface IPickFixture {
    fixture: ComponentFixture<RtAutocompleteComponent<string>>;
    changes: Array<string | null>;
    picked: string[];
}

function setup(value: string | null = null, narrow: boolean = true): IPickFixture {
    const breakpoints: BreakpointsStub = new BreakpointsStub();
    breakpoints.viewportNarrow.set(narrow);
    breakpoints.phone.set(narrow);
    breakpoints.narrow.set(narrow);
    const providers: Provider[] = [{ provide: BreakpointsService, useValue: breakpoints }];
    const fixture: ComponentFixture<RtAutocompleteComponent<string>> = createRtFixture(
        RtAutocompleteComponent<string>,
        { suggestions: CITIES, ariaLabel: 'Регион' },
        { providers }
    );
    const changes: Array<string | null> = [];
    const picked: string[] = [];
    fixture.componentInstance.writeValue(value);
    fixture.componentInstance.registerOnChange((next: string | null): void => {
        changes.push(next);
    });
    fixture.componentInstance.itemSelect.subscribe((item: string): void => {
        picked.push(item);
    });
    settle(fixture);
    return { fixture, changes, picked };
}

function field<T>(fixture: ComponentFixture<T>): HTMLInputElement {
    return (fixture.nativeElement as HTMLElement).querySelector('[qa-dataid="autocomplete-input"]') as HTMLInputElement;
}

function openSheet<T>(fixture: ComponentFixture<T>): void {
    field(fixture).dispatchEvent(new FocusEvent('focus'));
    settle(fixture);
}

function tapHint<T>(fixture: ComponentFixture<T>, index: number): void {
    document.querySelectorAll<HTMLElement>('.rt-popover-sheet [qa-dataid="autocomplete-option"]')[index].click();
    settle(fixture);
}

function search(): HTMLInputElement {
    return document.querySelector('[qa-dataid="autocomplete-sheet-search"] input') as HTMLInputElement;
}

function keyInSearch<T>(fixture: ComponentFixture<T>, name: string): void {
    search().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
    settle(fixture);
}

/** Подписи подсказок, отмеченных радиокнопкой. */
function marked(): string[] {
    return Array.from(document.querySelectorAll('.rt-popover-sheet [qa-dataid="autocomplete-option"][aria-selected="true"]')).map(
        (hint: Element): string => hint.textContent?.trim() ?? ''
    );
}

function applyButton(): HTMLButtonElement | null {
    return document.querySelector<HTMLButtonElement>('.rt-popover-sheet [qa-dataid="autocomplete-sheet-apply"]');
}

function sheetShown(): boolean {
    return document.querySelector('.rt-popover-sheet .rt-bottom-sheet--open') !== null;
}

describe('Отметка в шторке автодополнения', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
        await rtPreloadSheetConfirm();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((overlay: Element): void => overlay.remove());
    });

    it('SC-UKV-1951 — касание подсказки в шторке только отмечает, «Применить» пишет', (): void => {
        const { fixture, changes, picked }: IPickFixture = setup();
        openSheet(fixture);

        tapHint(fixture, 2);

        expect(marked()).toEqual(['Груновка']);
        expect(sheetShown()).toBe(true);
        expect(changes).toEqual([]);
        expect(picked).toEqual([]);

        applyButton()?.click();
        settle(fixture);

        expect(changes).toEqual(['Груновка']);
        expect(picked).toEqual(['Груновка']);
        expect(sheetShown()).toBe(false);
    });

    it('SC-UKV-1974 — Enter в поиске шторки отмечает подсвеченную подсказку', (): void => {
        const { fixture, changes, picked }: IPickFixture = setup();
        openSheet(fixture);

        keyInSearch(fixture, 'ArrowDown');
        keyInSearch(fixture, 'ArrowDown');
        keyInSearch(fixture, 'Enter');

        expect(marked()).toEqual(['Грузино-Имеретинская обл.']);
        expect(sheetShown()).toBe(true);
        expect(changes).toEqual([]);
        expect(picked).toEqual([]);
    });

    it('SC-UKV-1977 — закрытие без записи возвращает полю подпись его значения', (): void => {
        const { fixture, changes }: IPickFixture = setup('Грузия');
        openSheet(fixture);
        search().value = 'Грун';
        search().dispatchEvent(new Event('input'));
        settle(fixture);
        tapHint(fixture, 2);

        document.querySelector<HTMLElement>('[qa-dataid="bottom-sheet-backdrop"]')?.click();
        settle(fixture);
        document.querySelector<HTMLElement>('[qa-dataid="bottom-sheet-confirm-discard"]')?.click();
        settle(fixture);

        expect(sheetShown()).toBe(false);
        expect(changes).toEqual([]);
        expect(field(fixture).value).toBe('Грузия');
    });

    it('SC-UKV-1980 — «Применить» выключена, пока подсказки грузятся и после ошибки', (): void => {
        const { fixture }: IPickFixture = setup();
        openSheet(fixture);
        tapHint(fixture, 0);

        expect(applyButton()?.disabled).toBe(false);

        fixture.componentRef.setInput('loading', true);
        settle(fixture);

        expect(applyButton()?.disabled).toBe(true);

        fixture.componentRef.setInput('loading', false);
        fixture.componentRef.setInput('error', 'Нет связи');
        settle(fixture);

        expect(applyButton()?.disabled).toBe(true);
    });

    it('SC-UKV-1980 — пустой список во время первой загрузки держит «Применить» выключенной, а не убирает её', (): void => {
        const { fixture }: IPickFixture = setup();
        fixture.componentRef.setInput('suggestions', []);
        fixture.componentRef.setInput('loading', true);
        openSheet(fixture);

        expect(applyButton()).not.toBeNull();
        expect(applyButton()?.disabled).toBe(true);

        fixture.componentRef.setInput('loading', false);
        fixture.componentRef.setInput('error', 'Нет связи');
        settle(fixture);

        expect(applyButton()?.disabled).toBe(true);
    });

    it('SC-UKV-1992 — Escape, пока подсказки грузятся, тоже спрашивает о неприменённой отметке', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        openSheet(fixture);
        tapHint(fixture, 1);
        fixture.componentRef.setInput('loading', true);
        settle(fixture);

        keyInSearch(fixture, 'Escape');

        expect(document.querySelector('[qa-dataid="bottom-sheet-confirm"]')).not.toBeNull();
        expect(sheetShown()).toBe(true);
        expect(changes).toEqual([]);
    });

    it('SC-UKV-1992 — Escape в поиске шторки с неприменённой отметкой спрашивает, а не закрывает', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        openSheet(fixture);
        tapHint(fixture, 1);

        keyInSearch(fixture, 'Escape');

        expect(document.querySelector('[qa-dataid="bottom-sheet-confirm"]')).not.toBeNull();
        expect(sheetShown()).toBe(true);
        expect(changes).toEqual([]);
    });

    it('SC-UKV-1978 — отметка подсказки, ушедшей из списка, снимается, «Применить» выключена', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        openSheet(fixture);
        tapHint(fixture, 2);

        expect(marked()).toEqual(['Груновка']);

        fixture.componentRef.setInput('suggestions', ['Берлин']);
        settle(fixture);

        expect(marked()).toEqual([]);
        expect(applyButton()?.disabled).toBe(true);
        expect(changes).toEqual([]);
    });

    it('SC-UKV-1994 — в шторке строками касание отмечает подсказку фоном и галочкой', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        fixture.componentRef.setInput('sheetCards', false);
        openSheet(fixture);
        tapHint(fixture, 1);
        const hints: NodeListOf<HTMLElement> = document.querySelectorAll<HTMLElement>(
            '.rt-popover-sheet [qa-dataid="autocomplete-option"]'
        );

        expect(marked()).toEqual(['Грузино-Имеретинская обл.']);
        expect(hints[1].classList).toContain('rt-autocomplete__option--marked');
        expect(hints[1].querySelector('[qa-dataid="autocomplete-option-check"]')).not.toBeNull();
        expect(hints[0].querySelector('[qa-dataid="autocomplete-option-check"]')).toBeNull();
        expect(sheetShown()).toBe(true);
        expect(changes).toEqual([]);
    });

    it('SC-UKV-1994 — у поля подсказка, равная значению, без фона отметки и галочки', (): void => {
        const { fixture }: IPickFixture = setup('Груновка', false);
        fixture.componentRef.setInput('sheetCards', false);
        field(fixture).value = 'Гру';
        field(fixture).dispatchEvent(new Event('input'));
        settle(fixture);
        const hints: HTMLElement[] = Array.from(document.querySelectorAll<HTMLElement>('[qa-dataid="autocomplete-option"]'));

        expect(sheetShown()).toBe(false);
        expect(hints.length).toBe(CITIES.length);
        expect(hints.some((hint: HTMLElement): boolean => hint.classList.contains('rt-autocomplete__option--marked'))).toBe(false);
        expect(document.querySelector('[qa-dataid="autocomplete-option-check"]')).toBeNull();
    });

    it('SC-UKV-2117 — поле, выключенное при открытой шторке, по «Применить» не пишет', (): void => {
        const { fixture, changes }: IPickFixture = setup();
        openSheet(fixture);
        tapHint(fixture, 2);
        fixture.componentRef.setInput('disabled', true);
        settle(fixture);

        applyButton()?.click();
        settle(fixture);

        expect(changes).toEqual([]);
    });

    it('SC-UKV-2117 — выключенное поле не пишет и по нажатию на подсказку у поля', (): void => {
        const { fixture, changes }: IPickFixture = setup(null, false);
        field(fixture).focus();
        field(fixture).value = 'а';
        field(fixture).dispatchEvent(new Event('input', { bubbles: true }));
        settle(fixture);
        const hints: NodeListOf<HTMLElement> = document.querySelectorAll<HTMLElement>('[qa-dataid="autocomplete-option"]');
        changes.length = 0;
        fixture.componentRef.setInput('disabled', true);
        settle(fixture);

        hints[0].click();

        expect(changes).toEqual([]);
    });

    it('SC-UKV-1979 — без подсказок и значения «Применить» не рисуется', (): void => {
        const { fixture }: IPickFixture = setup();
        fixture.componentRef.setInput('suggestions', []);
        openSheet(fixture);

        expect(sheetShown()).toBe(true);
        expect(applyButton()).toBeNull();
    });
});
