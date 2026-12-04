import { ChangeDetectionStrategy, Component, DebugElement, signal, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa, qaAll, textOf } from '../../../../testing/rt-kit-testing';
import { RtAiChatComponent } from './rt-ai-chat.component';
import { IRtAiChat } from './rt-ai-chat.model';

const REASON: string = 'No access to the assistant.';

const QUESTION: IRtAiChat.Message = { id: 'q1', role: 'user', text: 'How did occupancy change?', time: '14:02' };

const FAILED: IRtAiChat.Message = {
    id: 'q2',
    role: 'user',
    text: 'And in December?',
    time: '14:06',
    failure: { message: 'No access to the assistant.', retryable: true },
};

const ANSWER: IRtAiChat.AssistantMessage = {
    id: 'a1',
    role: 'assistant',
    blocks: [{ type: 'markdown', text: 'Occupancy grew by **4 points**.' }],
};

const THREADS: readonly IRtAiChat.Thread[] = [{ id: 't1', title: 'Occupancy last week', time: '14:02' }];

@Component({
    selector: 'rt-ai-chat-unavailable-host',
    template: `
        <rt-ai-chat
            model="Opus"
            disclaimer="The assistant may be wrong."
            [unavailableNotice]="reason()"
            [readonly]="readonly()"
            [messages]="messages()"
            [threads]="threads()"
            [fullScreenable]="true"
            [fullScreen]="fullScreen()"
            [(draft)]="draft" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtAiChatComponent],
})
class UnavailableHostComponent {
    public readonly reason: WritableSignal<string> = signal<string>(REASON);
    public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
    public readonly messages: WritableSignal<readonly IRtAiChat.Message[]> = signal<readonly IRtAiChat.Message[]>([]);
    public readonly threads: WritableSignal<readonly IRtAiChat.Thread[] | null> = signal<readonly IRtAiChat.Thread[] | null>(THREADS);
    public readonly fullScreen: WritableSignal<boolean> = signal<boolean>(false);
    public readonly draft: WritableSignal<string> = signal<string>('');
}

function setup(state: Partial<Record<keyof UnavailableHostComponent, unknown>> = {}): ComponentFixture<UnavailableHostComponent> {
    const fixture: ComponentFixture<UnavailableHostComponent> = createRtFixture(UnavailableHostComponent, {}, { skipInitialDetect: true });
    const host: UnavailableHostComponent = fixture.componentInstance;

    for (const [key, value] of Object.entries(state)) {
        (host[key as keyof UnavailableHostComponent] as WritableSignal<unknown>).set(value);
    }
    fixture.detectChanges();

    return fixture;
}

/** Какие из названных узлов есть на странице. */
function present<T>(fixture: ComponentFixture<T>, ids: readonly string[]): string[] {
    return ids.filter((id: string): boolean => qaAll(fixture, id).length > 0);
}

/** Плашка на месте поля: текст и вид `rt-message` по его `data-severity`; `null` — плашки нет. */
function notice<T>(fixture: ComponentFixture<T>): { text: string; severity: string | null } | null {
    const node: DebugElement | null = qa(fixture, 'ai-chat-unavailable-notice');
    if (node === null) {
        return null;
    }
    const alert: Element | null = (node.nativeElement as HTMLElement).querySelector('[qa-dataid="message-alert"]');

    return { text: textOf(node), severity: alert?.getAttribute('data-severity') ?? null };
}

describe('RtAiChatComponent — нет доступа', (): void => {
    it('SC-UKV-2162 — на месте поля плашка причины; без поля, «новой беседы», метки и подписи', (): void => {
        const fixture: ComponentFixture<UnavailableHostComponent> = setup({ messages: [QUESTION, ANSWER] });
        const gone: readonly string[] = [
            'ai-chat-composer',
            'ai-chat-new-thread',
            'ai-chat-readonly-tag',
            'ai-chat-readonly-notice',
            'ai-chat-disclaimer',
        ];
        const kept: readonly string[] = ['ai-chat-full-screen', 'ai-chat-threads', 'ai-chat-close'];

        expect(present(fixture, gone)).toEqual([]);
        expect(present(fixture, kept)).toEqual(kept);
        expect(notice(fixture)).toEqual({ text: REASON, severity: 'warning' });

        fixture.componentInstance.fullScreen.set(true);
        fixture.detectChanges();

        expect(qa(fixture, 'ai-chat-thread-column')).not.toBeNull();
        expect(present(fixture, gone)).toEqual([]);
        expect(notice(fixture)?.text).toBe(REASON);
    });

    it('SC-UKV-2163 — лента держит копирование и оценку, строки сбоя под вопросом нет', (): void => {
        const fixture: ComponentFixture<UnavailableHostComponent> = setup({ messages: [QUESTION, ANSWER, FAILED] });
        const feed: readonly string[] = ['ai-chat-copy', 'ai-chat-like', 'ai-chat-dislike'];

        expect(qaAll(fixture, 'ai-chat-question-actions')).toHaveLength(2);
        expect(present(fixture, feed)).toEqual(feed);
        expect(present(fixture, ['ai-chat-question-failure', 'ai-chat-question-retry'])).toEqual([]);

        fixture.componentInstance.reason.set('');
        fixture.detectChanges();

        expect(qa(fixture, 'ai-chat-question-failure')).not.toBeNull();
    });

    it('SC-UKV-2164 — причина из пробелов ничего не включает, черновик переживает состояние', (): void => {
        const fixture: ComponentFixture<UnavailableHostComponent> = setup({ reason: '   ', draft: 'Draft question' });
        const host: UnavailableHostComponent = fixture.componentInstance;

        expect(qa(fixture, 'ai-chat-composer')).not.toBeNull();
        expect(notice(fixture)).toBeNull();

        host.reason.set(REASON);
        fixture.detectChanges();

        expect(qa(fixture, 'ai-chat-composer')).toBeNull();
        expect(notice(fixture)?.text).toBe(REASON);

        host.reason.set('');
        fixture.detectChanges();

        expect(qa(fixture, 'ai-chat-composer')).not.toBeNull();
        expect(notice(fixture)).toBeNull();
        expect(host.draft()).toBe('Draft question');
    });

    it('SC-UKV-2166 — выбор беседы без доступа ставит фокус на «Conversations», не в поле', async (): Promise<void> => {
        const fixture: ComponentFixture<UnavailableHostComponent> = setup({ messages: [QUESTION, ANSWER] });
        const documentRef: Document = (fixture.nativeElement as HTMLElement).ownerDocument;
        const press: (id: string) => void = (id: string): void => {
            const node: HTMLElement = qa(fixture, id)?.nativeElement as HTMLElement;
            (node.tagName === 'BUTTON' ? node : (node.querySelector('button') as HTMLElement)).click();
            fixture.detectChanges();
        };

        documentRef.body.appendChild(fixture.nativeElement as HTMLElement);
        press('ai-chat-threads');
        await fixture.whenStable();
        press('thread-list-row');
        await fixture.whenStable();

        expect(qa(fixture, 'ai-prompt-input-field')).toBeNull();
        expect(documentRef.activeElement).toBe((qa(fixture, 'ai-chat-threads')?.nativeElement as HTMLElement).querySelector('button'));

        (fixture.nativeElement as HTMLElement).remove();
    });

    it('SC-UKV-2165 — режим чтения без доступа: метки нет, плашка одна — причина, оценка ответа остаётся', (): void => {
        const fixture: ComponentFixture<UnavailableHostComponent> = setup({ readonly: true, messages: [QUESTION, ANSWER] });

        expect(present(fixture, ['ai-chat-readonly-tag', 'ai-chat-readonly-notice', 'ai-chat-composer'])).toEqual([]);
        expect(notice(fixture)).toEqual({ text: REASON, severity: 'warning' });
        expect(present(fixture, ['ai-chat-like', 'ai-chat-dislike'])).toEqual(['ai-chat-like', 'ai-chat-dislike']);

        fixture.componentInstance.reason.set('');
        fixture.detectChanges();

        expect(present(fixture, ['ai-chat-readonly-tag', 'ai-chat-readonly-notice', 'ai-chat-like'])).toEqual([
            'ai-chat-readonly-tag',
            'ai-chat-readonly-notice',
        ]);
    });
});
