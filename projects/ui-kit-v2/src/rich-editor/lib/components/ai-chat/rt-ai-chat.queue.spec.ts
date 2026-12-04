import { ComponentFixture } from '@angular/core/testing';

import { IRtAiChat } from './rt-ai-chat.model';
import { IRtAiPromptInput } from '../../../../lib/components/ai-prompt-input/rt-ai-prompt-input.model';
import { createRtFixture, qa, qaAll, textOf } from '../../../../testing/rt-kit-testing';
import { RtAiChatComponent } from './rt-ai-chat.component';

const QUEUE: readonly IRtAiPromptInput.QueueItem[] = [
    { id: 'a', text: 'Сколько заездов в декабре?' },
    { id: 'b', text: 'А выезды на этой неделе?' },
];

function setup(inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtAiChatComponent> {
    return createRtFixture(RtAiChatComponent, { queue: QUEUE, queueLabel: 'В очереди · 2', ...inputs });
}

function press(fixture: ComponentFixture<RtAiChatComponent>, anchor: string, index: number = 0): void {
    (qaAll(fixture, anchor)[index].nativeElement as HTMLElement).querySelector('button')?.click();
    fixture.detectChanges();
}

describe('RtAiChatComponent — очередь вопросов', (): void => {
    it('SC-UKV-2118 — чат передаёт очередь и подпись своему полю ввода', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = setup();

        expect(textOf(qa(fixture, 'ai-prompt-queue-label'))).toBe('В очереди · 2');
        expect(qaAll(fixture, 'ai-prompt-queue-text').map(textOf)).toEqual(['Сколько заездов в декабре?', 'А выезды на этой неделе?']);
    });

    it('SC-UKV-2118 — снятие и правка вопроса выходят из чата', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = setup();
        const removed: string[] = [];
        const edited: IRtAiPromptInput.QueueEdit[] = [];
        fixture.componentInstance.queueRemove.subscribe((id: string): number => removed.push(id));
        fixture.componentInstance.queueEdit.subscribe((edit: IRtAiPromptInput.QueueEdit): number => edited.push(edit));

        press(fixture, 'ai-prompt-queue-remove', 1);
        press(fixture, 'ai-prompt-queue-edit-button', 0);
        const field: HTMLTextAreaElement = (qa(fixture, 'ai-prompt-queue-field')?.nativeElement as HTMLElement).querySelector(
            'textarea'
        ) as HTMLTextAreaElement;
        field.value = 'Сколько заездов в январе?';
        field.dispatchEvent(new Event('input'));
        field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        fixture.detectChanges();

        expect(removed).toEqual(['b']);
        expect(edited).toEqual([{ id: 'a', text: 'Сколько заездов в январе?' }]);
    });

    it('SC-UKV-2118 — во время ответа Enter в поле чата шлёт send, а очередь кладёт приложение', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = setup({ sending: true });
        const sent: string[] = [];
        fixture.componentInstance.send.subscribe((text: string): number => sent.push(text));
        const field: HTMLTextAreaElement = qa(fixture, 'ai-prompt-input-field')?.nativeElement as HTMLTextAreaElement;

        field.value = 'Покажи свободные даты';
        field.dispatchEvent(new Event('input'));
        field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        fixture.detectChanges();

        expect(sent).toEqual(['Покажи свободные даты']);
        expect(qaAll(fixture, 'ai-prompt-queue-row').length).toBe(2);
    });
    it('SC-UKV-2128 — вопрос во время ответа не тянет прокрученную вверх ленту вниз', (): void => {
        const asked: IRtAiChat.Message = { id: 'q1', role: 'user', text: 'Сколько броней на неделе?', time: '14:02' };
        const fixture: ComponentFixture<RtAiChatComponent> = setup({ sending: true, messages: [asked] });
        const feed: HTMLElement = qa(fixture, 'ai-chat-feed')?.nativeElement as HTMLElement;
        Object.defineProperty(feed, 'scrollHeight', { configurable: true, value: 1000 });
        Object.defineProperty(feed, 'clientHeight', { configurable: true, value: 300 });
        feed.scrollTop = 600;
        feed.dispatchEvent(new Event('scroll'));
        feed.scrollTop = 100;
        feed.dispatchEvent(new Event('scroll'));
        const field: HTMLTextAreaElement = qa(fixture, 'ai-prompt-input-field')?.nativeElement as HTMLTextAreaElement;

        field.value = 'Покажи свободные даты';
        field.dispatchEvent(new Event('input'));
        field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        fixture.componentRef.setInput('messages', [asked, { ...asked, id: 'q0', text: 'А выезды?' }]);
        fixture.detectChanges();

        expect(feed.scrollTop).toBe(100);
    });
});
