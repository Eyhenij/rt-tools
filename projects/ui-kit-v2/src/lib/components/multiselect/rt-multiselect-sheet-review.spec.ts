import { ApplicationRef, Provider, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../testing/rt-kit-testing';
import { rtPreloadSheetConfirm } from '../bottom-sheet/rt-bottom-sheet-confirm.loader';
import { BreakpointsService } from '../../platform';
import { IRtSelect } from '../select/rt-select.model';
import { RtMultiselectComponent } from './rt-multiselect.component';
import { rtMultiselectKnownCount } from './rt-multiselect-toggles.logic';
import { rtPreloadPopoverSheet } from '../popover/rt-popover-sheet.helper';

const OPTIONS: ReadonlyArray<IRtSelect.Option<string>> = [
    { label: 'Москва', value: 'msk' },
    { label: 'Минск', value: 'msq', disabled: true },
    { label: 'Казань', value: 'kzn' },
];

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class BreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = signal<boolean>(true);
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);
}

let stub: BreakpointsStub;

function setup(narrow: boolean, chosen: ReadonlyArray<string>): ComponentFixture<RtMultiselectComponent<string>> {
    stub = new BreakpointsStub();
    stub.phone.set(narrow);
    stub.viewportNarrow.set(narrow);
    stub.narrow.set(narrow);
    const providers: Provider[] = [{ provide: BreakpointsService, useValue: stub }];
    const fixture: ComponentFixture<RtMultiselectComponent<string>> = createRtFixture(
        RtMultiselectComponent<string>,
        { options: OPTIONS },
        { providers }
    );
    fixture.componentInstance.writeValue([...chosen]);
    fixture.detectChanges();
    return fixture;
}

function settle<T>(fixture: ComponentFixture<T>): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

function openPanel(fixture: ComponentFixture<RtMultiselectComponent<string>>): void {
    (qa(fixture, 'multiselect-trigger')?.nativeElement as HTMLElement).click();
    settle(fixture);
}

describe('Мультиселект в нижней шторке — замечания ревью', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((node: Element): void => node.remove());
    });

    it('SC-UKV-1618 — порог ширины, пересечённый при открытой шторке, не убирает из неё «Готово»', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = setup(true, ['msk']);
        openPanel(fixture);
        expect(document.querySelector('[qa-dataid="multiselect-sheet-done"]')).not.toBeNull();

        stub.phone.set(false);
        settle(fixture);

        expect(document.querySelector('[qa-dataid="multiselect-sheet-done"]')).not.toBeNull();
    });

    it('SC-UKV-1618 — порог ширины, пересечённый при открытой панели у поля, не добавляет в неё «Готово» шторки', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = setup(false, ['msk']);
        openPanel(fixture);
        expect(document.querySelector('[qa-dataid="multiselect-sheet-done"]')).toBeNull();

        stub.phone.set(true);
        settle(fixture);

        expect(document.querySelector('[qa-dataid="multiselect-sheet-done"]')).toBeNull();
    });

    it('SC-UKV-1626 — «Выбрано: N» считает только значения среди опций, отключённые тоже', (): void => {
        const fixture: ComponentFixture<RtMultiselectComponent<string>> = setup(true, ['msk', 'msq', 'нет-такого']);

        openPanel(fixture);

        expect(document.querySelector('.rt-popover-sheet [qa-dataid="popover-sheet-info"]')?.textContent?.trim()).toBe('Selected: 2');
        expect(rtMultiselectKnownCount(OPTIONS, ['msk', 'msq', 'нет-такого'])).toBe(2);
        expect(rtMultiselectKnownCount(OPTIONS, [])).toBe(0);
    });
});

const PLAIN: ReadonlyArray<IRtSelect.Option<string>> = [
    { label: 'Москва', value: 'msk' },
    { label: 'Минск', value: 'msq' },
    { label: 'Казань', value: 'kzn' },
];

interface IMarksFixture {
    fixture: ComponentFixture<RtMultiselectComponent<string>>;
    changes: Array<ReadonlyArray<string>>;
}

function openWithMarks(look: 'list' | 'toggles', chosen: ReadonlyArray<string>): IMarksFixture {
    const providers: Provider[] = [{ provide: BreakpointsService, useValue: new BreakpointsStub() }];
    const fixture: ComponentFixture<RtMultiselectComponent<string>> = createRtFixture(
        RtMultiselectComponent<string>,
        { options: PLAIN, look },
        { providers }
    );
    const changes: Array<ReadonlyArray<string>> = [];
    fixture.componentInstance.writeValue([...chosen]);
    fixture.componentInstance.registerOnChange((next: ReadonlyArray<string>): void => {
        changes.push(next);
    });
    settle(fixture);
    openPanel(fixture);
    return { fixture, changes };
}

function inSheet(anchor: string): HTMLElement | null {
    return document.querySelector<HTMLElement>(`.rt-popover-sheet [qa-dataid="${anchor}"]`);
}

function press<T>(fixture: ComponentFixture<T>, selector: string): void {
    document.querySelector<HTMLElement>(selector)?.click();
    settle(fixture);
}

function rowsOf(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>('.rt-popover-sheet [qa-dataid="multiselect-option"]'));
}

function markedLabels(): string[] {
    return rowsOf()
        .filter((row: HTMLElement): boolean => row.getAttribute('aria-selected') === 'true')
        .map((row: HTMLElement): string => row.querySelector('[qa-dataid="multiselect-option-label"]')?.textContent?.trim() ?? '');
}

function sheetShown(): boolean {
    return document.querySelector('.rt-popover-sheet .rt-bottom-sheet--open') !== null;
}

describe('Выбор нескольких в шторке по новой раскладке', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
        await rtPreloadSheetConfirm();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((node: Element): void => node.remove());
    });

    it('SC-UKV-1947 — «Готово» на всю ширину подвала, «Выбрано: 2» над ней, сброс — значок шапки', (): void => {
        openWithMarks('list', ['msk', 'kzn']);

        expect(inSheet('multiselect-sheet-done')?.closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
        expect(inSheet('popover-sheet-info')?.textContent?.trim()).toBe('Selected: 2');
        expect(inSheet('popover-sheet-info')?.closest('[qa-dataid="bottom-sheet-info"]')).not.toBeNull();
        expect(inSheet('multiselect-sheet-reset')?.closest('[qa-dataid="bottom-sheet-action"]')).not.toBeNull();
        expect(inSheet('multiselect-panel')?.querySelector('button[rtButton], [rtbutton]')).toBeNull();
    });

    it('SC-UKV-1963 — вид переключателей оставляет только «Готово»', (): void => {
        openWithMarks('toggles', ['msk', 'kzn']);

        expect(document.querySelectorAll('.rt-popover-sheet [qa-dataid="multiselect-option-switch"]').length).toBe(3);
        expect(inSheet('multiselect-sheet-done')?.closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
        expect(inSheet('popover-sheet-info')).toBeNull();
        expect(inSheet('multiselect-sheet-reset')).toBeNull();
    });

    it('SC-UKV-1967 — выбор нескольких отмечает до «Готово»', (): void => {
        const { fixture, changes }: IMarksFixture = openWithMarks('list', ['msk']);

        rowsOf()[1].click();
        settle(fixture);

        expect(changes).toEqual([]);
        expect(markedLabels()).toEqual(['Москва', 'Минск']);

        press(fixture, '.rt-popover-sheet [qa-dataid="bottom-sheet-close"] button');

        expect(inSheet('bottom-sheet-confirm') ?? document.querySelector('[qa-dataid="bottom-sheet-confirm"]')).not.toBeNull();

        press(fixture, '[qa-dataid="bottom-sheet-confirm-cancel"]');
        press(fixture, '.rt-popover-sheet [qa-dataid="multiselect-sheet-done"]');

        expect(changes).toEqual([['msk', 'msq']]);
        expect(sheetShown()).toBe(false);
    });

    it('SC-UKV-1968 — «Сбросить» снимает отметки, «Готово» пишет пустой выбор', (): void => {
        const { fixture, changes }: IMarksFixture = openWithMarks('list', ['msk', 'msq']);

        press(fixture, '.rt-popover-sheet [qa-dataid="multiselect-sheet-reset"] button');

        expect(markedLabels()).toEqual([]);
        expect(inSheet('popover-sheet-info')?.textContent?.trim()).toBe('Selected: 0');
        expect(changes).toEqual([]);
        expect(sheetShown()).toBe(true);

        press(fixture, '.rt-popover-sheet [qa-dataid="multiselect-sheet-done"]');

        expect(changes).toEqual([[]]);
    });

    it('SC-UKV-1969 — вид переключателей тоже отмечает до «Готово»', (): void => {
        const { fixture, changes }: IMarksFixture = openWithMarks('toggles', []);

        rowsOf()[2].click();
        settle(fixture);

        expect(changes).toEqual([]);

        press(fixture, '.rt-popover-sheet [qa-dataid="multiselect-sheet-done"]');

        expect(changes).toEqual([['kzn']]);
    });

    it('SC-UKV-2111 — Escape на кнопке поля спрашивает о неприменённых отметках', (): void => {
        const { fixture, changes }: IMarksFixture = openWithMarks('list', ['msk']);
        rowsOf()[1].click();
        settle(fixture);

        const around: jest.Mock = jest.fn();
        document.addEventListener('keydown', around);

        const trigger: HTMLElement = qa(fixture, 'multiselect-trigger')?.nativeElement as HTMLElement;
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        settle(fixture);
        document.removeEventListener('keydown', around);

        expect(around).not.toHaveBeenCalled();
        expect(document.querySelector('[qa-dataid="bottom-sheet-confirm"]')).not.toBeNull();
        expect(sheetShown()).toBe(true);
        expect(changes).toEqual([]);
    });

    it('SC-UKV-2117 — поле, выключенное при открытой шторке, по «Готово» не пишет', (): void => {
        const { fixture, changes }: IMarksFixture = openWithMarks('list', ['msk']);
        rowsOf()[1].click();
        fixture.componentRef.setInput('disabled', true);
        settle(fixture);

        press(fixture, '.rt-popover-sheet [qa-dataid="multiselect-sheet-done"]');

        expect(changes).toEqual([]);
    });

    it('SC-UKV-1985 — «Выбрано: 0» стоит с открытия, смена объявляется вежливо, высота не меняется', (): void => {
        const { fixture }: IMarksFixture = openWithMarks('list', []);
        const info: HTMLElement | null = inSheet('popover-sheet-info');

        expect(info?.textContent?.trim()).toBe('Selected: 0');
        expect(info?.getAttribute('aria-live')).toBe('polite');

        rowsOf()[0].click();
        settle(fixture);

        expect(inSheet('popover-sheet-info')).toBe(info);
        expect(info?.textContent?.trim()).toBe('Selected: 1');
    });
});
