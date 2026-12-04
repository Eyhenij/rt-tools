import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa, textOf } from '../../../../testing/rt-kit-testing';
import { RtAiChatComponent } from './rt-ai-chat.component';
import { IRtAiChat } from './rt-ai-chat.model';

const ASKED: IRtAiChat.Message = { id: 'q1', role: 'user', text: 'Сколько броней на неделе?', time: '14:02' };

function failed(failure: IRtAiChat.QuestionFailure): IRtAiChat.Message {
    return { id: 'q2', role: 'user', text: 'Сколько заездов в декабре?', time: '14:06', failure };
}

function setup(messages: readonly IRtAiChat.Message[], sending: boolean = false): ComponentFixture<RtAiChatComponent> {
    return createRtFixture(RtAiChatComponent, { messages, sending });
}

describe('RtAiChatComponent — сбой под вопросом', (): void => {
    it('SC-UKV-2119 — вопрос со сбоем рисует под пузырём причину и «Ask again», до кнопки копирования', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = setup([failed({ message: 'Нет доступа к ассистенту.', retryable: true })]);
        const line: HTMLElement = qa(fixture, 'ai-chat-question-failure')?.nativeElement as HTMLElement;

        expect(textOf(line)).toBe('Нет доступа к ассистенту.Ask again');
        expect(line.previousElementSibling?.classList.contains('rt-ai-chat__bubble')).toBe(true);
        expect(line.nextElementSibling?.getAttribute('qa-dataid')).toBe('ai-chat-question-actions');
        expect(line.querySelector('rt-icon')).not.toBeNull();
        expect((qa(fixture, 'ai-chat-question-retry')?.nativeElement as HTMLElement).textContent?.trim()).toBe('Ask again');
    });

    it('SC-UKV-2119 — нажатие «Ask again» шлёт questionRetry с id вопроса, не retry и не askAgain', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = setup([ASKED, failed({ message: 'Нет доступа.', retryable: true })]);
        const retried: string[] = [];
        const other: string[] = [];
        fixture.componentInstance.questionRetry.subscribe((id: string): number => retried.push(id));
        fixture.componentInstance.askAgain.subscribe((id: string): number => other.push(id));
        fixture.componentInstance.retry.subscribe((): number => other.push('retry'));

        (qa(fixture, 'ai-chat-question-retry')?.nativeElement as HTMLButtonElement).click();

        expect(retried).toEqual(['q2']);
        expect(other).toEqual([]);
    });

    it('SC-UKV-2120 — сбой без retryable рисует только причину', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = setup([failed({ message: 'Ассистент сейчас недоступен.' })]);

        expect(textOf(qa(fixture, 'ai-chat-question-failure'))).toBe('Ассистент сейчас недоступен.');
        expect(qa(fixture, 'ai-chat-question-retry')).toBeNull();
    });

    it('SC-UKV-2120 — вопрос без сбоя строки сбоя не рисует', (): void => {
        expect(qa(setup([ASKED]), 'ai-chat-question-failure')).toBeNull();
    });

    it('SC-UKV-2124 — пока идёт отправка, «Ask again» вопроса недоступна', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = setup([failed({ message: 'Нет доступа.', retryable: true })], true);

        expect((qa(fixture, 'ai-chat-question-retry')?.nativeElement as HTMLButtonElement).disabled).toBe(true);
    });
    it('SC-UKV-2129 — в режиме чтения строка сбоя держит причину и не рисует «Ask again»', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = createRtFixture(RtAiChatComponent, {
            messages: [failed({ message: 'Нет доступа.', retryable: true })],
            readonly: true,
        });

        expect(textOf(qa(fixture, 'ai-chat-question-failure'))).toBe('Нет доступа.');
        expect(qa(fixture, 'ai-chat-question-retry')).toBeNull();
    });
});
