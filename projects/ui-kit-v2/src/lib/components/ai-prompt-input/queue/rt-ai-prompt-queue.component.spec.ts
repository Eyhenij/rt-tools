import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { createRtFixture, qa, qaAll, textOf } from '../../../../testing/rt-kit-testing';
import { IRtAiPromptInput } from '../rt-ai-prompt-input.model';
import { rtQueueDraft, RtAiPromptQueueComponent } from './rt-ai-prompt-queue.component';

const ITEMS: readonly IRtAiPromptInput.QueueItem[] = [
    { id: 'a', text: 'Сколько заездов в декабре?' },
    { id: 'b', text: 'А выезды на этой неделе?' },
    { id: 'c', text: 'Покажи свободные даты виллы в январе' },
];

function setup(inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtAiPromptQueueComponent> {
    return createRtFixture(RtAiPromptQueueComponent, { items: ITEMS, ...inputs });
}

function click(fixture: ComponentFixture<RtAiPromptQueueComponent>, anchor: string, index: number = 0): void {
    const host: HTMLElement = qaAll(fixture, anchor)[index].nativeElement as HTMLElement;
    (host.tagName === 'BUTTON' ? host : (host.querySelector('button') as HTMLButtonElement)).click();
    fixture.detectChanges();
}

function editField(fixture: ComponentFixture<RtAiPromptQueueComponent>): HTMLTextAreaElement {
    return (qa(fixture, 'ai-prompt-queue-field')?.nativeElement as HTMLElement).querySelector('textarea') as HTMLTextAreaElement;
}

function typeEdit(fixture: ComponentFixture<RtAiPromptQueueComponent>, text: string): void {
    const node: HTMLTextAreaElement = editField(fixture);
    node.value = text;
    node.dispatchEvent(new Event('input'));
    fixture.detectChanges();
}

function key(fixture: ComponentFixture<RtAiPromptQueueComponent>, name: string, shiftKey: boolean = false): KeyboardEvent {
    const event: KeyboardEvent = new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, cancelable: true });
    editField(fixture).dispatchEvent(event);
    fixture.detectChanges();
    return event;
}

function edits(fixture: ComponentFixture<RtAiPromptQueueComponent>): IRtAiPromptInput.QueueEdit[] {
    const got: IRtAiPromptInput.QueueEdit[] = [];
    fixture.componentInstance.edited.subscribe((edit: IRtAiPromptInput.QueueEdit): number => got.push(edit));
    return got;
}

describe('RtAiPromptQueueComponent', (): void => {
    it('SC-UKV-2109 — шапка показывает подпись приложения, строки — вопросы по порядку', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup({ label: 'В очереди · 3' });

        expect(textOf(qa(fixture, 'ai-prompt-queue-label'))).toBe('В очереди · 3');
        expect(qaAll(fixture, 'ai-prompt-queue-text').map(textOf)).toEqual(
            ITEMS.map((item: IRtAiPromptInput.QueueItem): string => item.text)
        );
        expect(
            qaAll(fixture, 'ai-prompt-queue-row').map((row: { nativeElement: HTMLElement }): string | null =>
                row.nativeElement.getAttribute('data-queue-id')
            )
        ).toEqual(['a', 'b', 'c']);
    });

    it('SC-UKV-2110 — без подписи приложения шапка берёт подпись кита со счётом', (): void => {
        expect(textOf(qa(setup(), 'ai-prompt-queue-label'))).toBe('Queued · 3');
    });

    it('SC-UKV-2111 — корзина шлёт идентификатор своей строки и строку не убирает', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        const removed: string[] = [];
        fixture.componentInstance.removed.subscribe((id: string): number => removed.push(id));

        click(fixture, 'ai-prompt-queue-remove', 1);

        expect(removed).toEqual(['b']);
        expect(qaAll(fixture, 'ai-prompt-queue-row').length).toBe(3);
    });

    it('SC-UKV-2112 — карандаш превращает строку в поле с её текстом на её месте', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();

        click(fixture, 'ai-prompt-queue-edit-button', 0);

        const list: HTMLElement = fixture.nativeElement.querySelector('.rt-ai-prompt-queue__list');
        expect(list.firstElementChild?.getAttribute('qa-dataid')).toBe('ai-prompt-queue-edit');
        expect(editField(fixture).value).toBe('Сколько заездов в декабре?');
        expect(qaAll(fixture, 'ai-prompt-queue-row').length).toBe(2);
        expect(fixture.nativeElement.querySelector('.rt-ai-prompt-queue__edit-hint')).toBeNull();
    });

    it('SC-UKV-2130 — «Cancel» и «Save» правки заливные, со знаками Esc и Enter и с сочетанием для читалки', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        click(fixture, 'ai-prompt-queue-edit-button', 0);
        const cancel: HTMLButtonElement = qa(fixture, 'ai-prompt-queue-cancel')?.nativeElement as HTMLButtonElement;
        const save: HTMLButtonElement = qa(fixture, 'ai-prompt-queue-save')?.nativeElement as HTMLButtonElement;

        expect(cancel.className).toContain('rt-button--secondary');
        expect(cancel.className).not.toContain('rt-button--text');
        expect(save.className).not.toMatch(/rt-button--(secondary|text|outlined)/);
        expect(textOf(qa(fixture, 'ai-prompt-queue-cancel-key'))).toBe('Esc');
        expect(qa(fixture, 'ai-prompt-queue-save-key')?.nativeElement.querySelector('rt-icon')).not.toBeNull();
        expect(cancel.getAttribute('aria-keyshortcuts')).toBe('Escape');
        expect(save.getAttribute('aria-keyshortcuts')).toBe('Enter');
        expect(cancel.getAttribute('aria-label')).toBe('Cancel');
    });

    it('SC-UKV-2113 — Enter сохраняет текст без пробелов по краям и закрывает правку', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        const got: IRtAiPromptInput.QueueEdit[] = edits(fixture);
        click(fixture, 'ai-prompt-queue-edit-button', 1);
        typeEdit(fixture, '  А заезды на этой неделе?  ');

        const event: KeyboardEvent = key(fixture, 'Enter');

        expect(event.defaultPrevented).toBe(true);
        expect(got).toEqual([{ id: 'b', text: 'А заезды на этой неделе?' }]);
        expect(qa(fixture, 'ai-prompt-queue-edit')).toBeNull();
    });

    it('SC-UKV-2113 — «Save» сохраняет так же, как Enter', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        const got: IRtAiPromptInput.QueueEdit[] = edits(fixture);
        click(fixture, 'ai-prompt-queue-edit-button', 2);
        typeEdit(fixture, 'Покажи даты');

        click(fixture, 'ai-prompt-queue-save');

        expect(got).toEqual([{ id: 'c', text: 'Покажи даты' }]);
    });

    it('SC-UKV-2114 — Shift+Enter не сохраняет и правку не закрывает', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        const got: IRtAiPromptInput.QueueEdit[] = edits(fixture);
        click(fixture, 'ai-prompt-queue-edit-button', 0);

        const event: KeyboardEvent = key(fixture, 'Enter', true);

        expect(event.defaultPrevented).toBe(false);
        expect(got).toEqual([]);
        expect(qa(fixture, 'ai-prompt-queue-edit')).not.toBeNull();
    });

    it('SC-UKV-2115 — Esc и «Cancel» закрывают правку и ничего не шлют', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        const got: IRtAiPromptInput.QueueEdit[] = edits(fixture);
        click(fixture, 'ai-prompt-queue-edit-button', 0);
        typeEdit(fixture, 'другое');

        key(fixture, 'Escape');
        expect(qa(fixture, 'ai-prompt-queue-edit')).toBeNull();

        click(fixture, 'ai-prompt-queue-edit-button', 0);
        click(fixture, 'ai-prompt-queue-cancel');

        expect(qa(fixture, 'ai-prompt-queue-edit')).toBeNull();
        expect(got).toEqual([]);
    });

    it('SC-UKV-2116 — текст из одних пробелов не сохраняется: «Save» недоступна, Enter ничего не шлёт', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        const got: IRtAiPromptInput.QueueEdit[] = edits(fixture);
        click(fixture, 'ai-prompt-queue-edit-button', 0);
        typeEdit(fixture, '   ');

        key(fixture, 'Enter');

        expect((qa(fixture, 'ai-prompt-queue-save')?.nativeElement as HTMLButtonElement).disabled).toBe(true);
        expect(got).toEqual([]);
        expect(qa(fixture, 'ai-prompt-queue-edit')).not.toBeNull();
        expect(rtQueueDraft(' \n ')).toBeNull();
    });

    it('SC-UKV-2112 — правится одна строка: второй карандаш переносит правку', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        click(fixture, 'ai-prompt-queue-edit-button', 0);

        click(fixture, 'ai-prompt-queue-edit-button', 1);

        expect(qaAll(fixture, 'ai-prompt-queue-edit').length).toBe(1);
        expect(editField(fixture).value).toBe('Покажи свободные даты виллы в январе');
    });
    it('SC-UKV-2125 — сохранение и отмена возвращают фокус карандашу той же строки', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        click(fixture, 'ai-prompt-queue-edit-button', 1);
        key(fixture, 'Escape');
        TestBed.inject(ApplicationRef).tick();

        const pencil: HTMLElement = qaAll(fixture, 'ai-prompt-queue-edit-button')[1].nativeElement as HTMLElement;
        expect(document.activeElement).toBe(pencil.querySelector('button'));
    });

    it('SC-UKV-2126 — отключённая полоса не даёт нажать ни карандаш, ни корзину', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup({ disabled: true });
        const buttons: HTMLButtonElement[] = [
            ...qaAll(fixture, 'ai-prompt-queue-edit-button'),
            ...qaAll(fixture, 'ai-prompt-queue-remove'),
        ].map((node: { nativeElement: HTMLElement }): HTMLButtonElement => node.nativeElement.querySelector('button') as HTMLButtonElement);

        expect(buttons.every((button: HTMLButtonElement): boolean => button.disabled)).toBe(true);
    });

    it('SC-UKV-2127 — вопрос, пропавший из очереди, закрывает свою правку и не открывает её снова', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        click(fixture, 'ai-prompt-queue-edit-button', 0);

        fixture.componentRef.setInput('items', ITEMS.slice(1));
        fixture.detectChanges();
        fixture.componentRef.setInput('items', ITEMS);
        fixture.detectChanges();

        expect(qa(fixture, 'ai-prompt-queue-edit')).toBeNull();
        expect(qaAll(fixture, 'ai-prompt-queue-row').length).toBe(3);
    });
    it('SC-UKV-2125 — после сохранения фокус встаёт на карандаш той же строки', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        click(fixture, 'ai-prompt-queue-edit-button', 2);
        typeEdit(fixture, 'Покажи свободные даты в феврале');
        key(fixture, 'Enter');
        TestBed.inject(ApplicationRef).tick();

        const pencil: HTMLElement = qaAll(fixture, 'ai-prompt-queue-edit-button')[2].nativeElement as HTMLElement;
        expect(document.activeElement).toBe(pencil.querySelector('button'));
    });

    it('SC-UKV-2126 — открытая правка отключённой полосы Enter не сохраняет', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        const got: IRtAiPromptInput.QueueEdit[] = edits(fixture);
        click(fixture, 'ai-prompt-queue-edit-button', 0);
        typeEdit(fixture, 'Другое');
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        key(fixture, 'Enter');

        expect(got).toEqual([]);
    });
    it('SC-UKV-2127 — правимый вопрос ушёл из очереди: фокус встаёт на первый карандаш, а не на страницу', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        click(fixture, 'ai-prompt-queue-edit-button', 1);
        TestBed.inject(ApplicationRef).tick();

        fixture.componentRef.setInput('items', [ITEMS[0], ITEMS[2]]);
        fixture.detectChanges();
        TestBed.inject(ApplicationRef).tick();

        const pencil: HTMLElement = qaAll(fixture, 'ai-prompt-queue-edit-button')[0].nativeElement as HTMLElement;
        expect(document.activeElement).toBe(pencil.querySelector('button'));
    });

    it('SC-UKV-2126 — у отключённой полосы поле открытой правки отключено', (): void => {
        const fixture: ComponentFixture<RtAiPromptQueueComponent> = setup();
        click(fixture, 'ai-prompt-queue-edit-button', 0);

        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        expect(editField(fixture).disabled).toBe(true);
    });
});
