import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../testing/rt-kit-testing';
import { RtSelectComponent } from './rt-select.component';
import { IRtSelect } from './rt-select.model';

/**
 * Дерево опций в панели `rt-select`. Отдельно от спеки семьи: та стоит у предела длины файла.
 * Расчёт строк проверяет спека общего модуля, здесь — что панель рисует и как отвечает на клик и
 * клавиши.
 */
const TREE: ReadonlyArray<IRtSelect.Option<string>> = [
    {
        label: 'Россия',
        value: 'ru',
        children: [
            { label: 'Москва', value: 'msk' },
            { label: 'Тверь', value: 'tvr' },
        ],
    },
    { label: 'Минск', value: 'msq' },
];

function rows(): HTMLElement[] {
    return Array.from(document.querySelectorAll('[qa-dataid="select-option"]'));
}

function values(): string[] {
    return rows().map((row: HTMLElement): string => row.getAttribute('data-value') ?? '');
}

function toggles(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll('[qa-dataid="select-option-toggle"]'));
}

function setup(inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtSelectComponent<string>> {
    return createRtFixture(RtSelectComponent<string>, { options: TREE, ...inputs });
}

function trigger<T>(fixture: ComponentFixture<T>): HTMLButtonElement {
    return qa(fixture, 'select-trigger')?.nativeElement as HTMLButtonElement;
}

function open<T>(fixture: ComponentFixture<T>): void {
    trigger(fixture).click();
    fixture.detectChanges();
}

function key<T>(fixture: ComponentFixture<T>, name: string): void {
    trigger(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
    fixture.detectChanges();
}

/** Что семья отдала форме — тем же путём, каким его видит `formControl`. */
function changesOf<T>(fixture: ComponentFixture<RtSelectComponent<T>>): unknown[] {
    const changes: unknown[] = [];
    fixture.componentInstance.registerOnChange((value: unknown): void => {
        changes.push(value);
    });
    return changes;
}

/** Подсвеченную строку называет указатель; вид подсветки несёт она одна. */
function activeValue<T>(fixture: ComponentFixture<T>): string | null {
    const active: HTMLElement | null = document.getElementById(trigger(fixture).getAttribute('aria-activedescendant') ?? '');

    expect(rows().map((row: HTMLElement): boolean => row.classList.contains('rt-select__option--active'))).toEqual(
        rows().map((row: HTMLElement): boolean => row === active)
    );

    return active?.getAttribute('data-value') ?? null;
}

describe('RtSelectComponent — дерево опций', (): void => {
    it('SC-UKV-408 — у плоского списка нет ни стрелок, ни места под них', (): void => {
        open(setup());
        expect(rows()[1].querySelector('[qa-dataid="select-toggle-space"]')).not.toBeNull();

        const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ options: [{ label: 'Минск', value: 'msq' }] });

        open(fixture);

        expect(toggles().length).toBe(0);
        expect(document.querySelector('[qa-dataid="select-toggle-space"]')).toBeNull();
        expect(rows()[0].getAttribute('aria-level')).toBeNull();
    });

    it('SC-UKV-410 — клик по стрелке раскрывает и сворачивает ветку, ничего не выбирая', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
        const changes: unknown[] = changesOf(fixture);
        open(fixture);
        expect(values()).toEqual(['ru', 'msq']);

        toggles()[0].click();
        fixture.detectChanges();

        expect(values()).toEqual(['ru', 'msk', 'tvr', 'msq']);
        expect(changes).toEqual([]);
        expect(document.querySelector('[qa-dataid="select-panel"]')).not.toBeNull();
        expect(rows()[1].getAttribute('aria-level')).toBe('2');

        toggles()[0].click();
        fixture.detectChanges();

        expect(values()).toEqual(['ru', 'msq']);
    });

    it('SC-UKV-411 — клик по подписи ветки выбирает саму ветку', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
        const changes: unknown[] = changesOf(fixture);
        open(fixture);

        rows()[0].click();
        fixture.detectChanges();

        expect(changes).toEqual(['ru']);
        expect(fixture.componentInstance.displayText()).toBe('Россия');
    });

    it('выбранный лист виден сразу: ветка над ним раскрыта при открытии', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
        fixture.componentInstance.writeValue('tvr');
        fixture.detectChanges();

        expect(fixture.componentInstance.displayText()).toBe('Тверь');
        open(fixture);

        expect(values()).toEqual(['ru', 'msk', 'tvr', 'msq']);
    });

    it('SC-UKV-415 — поиск показывает лист в свёрнутой ветке вместе с путём к нему', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ filter: true });
        open(fixture);
        const search: HTMLInputElement = document.querySelector('[qa-dataid="select-filter"] input') as HTMLInputElement;

        search.value = 'твер';
        search.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(values()).toEqual(['ru', 'tvr']);
    });

    it('SC-UKV-416 — боковые стрелки раскрывают ветку, спускаются к ребёнку, поднимаются и сворачивают', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
        key(fixture, 'ArrowDown');
        expect(activeValue(fixture)).toBe('ru');

        key(fixture, 'ArrowRight');
        expect(values()).toEqual(['ru', 'msk', 'tvr', 'msq']);
        expect(activeValue(fixture)).toBe('ru');

        key(fixture, 'ArrowRight');
        expect(activeValue(fixture)).toBe('msk');

        key(fixture, 'ArrowLeft');
        expect(activeValue(fixture)).toBe('ru');

        key(fixture, 'ArrowLeft');
        expect(values()).toEqual(['ru', 'msq']);
    });
});
