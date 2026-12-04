import { ChangeDetectionStrategy, Component, signal, WritableSignal } from '@angular/core';
import { BlockDirective } from '@rt-tools/core';
import { IRtAiPromptInput } from '@rt-tools/ui-kit-v2/ai-prompt-input';
import { IRtAiChat, RtAiChatComponent } from '@rt-tools/ui-kit-v2/rich-editor';

const BEM_BLOCK: string = 'queue-page';

/**
 * Страница стенда: чат ассистента набора с очередью вопросов.
 *
 * Сервера у страницы нет. Первый вопрос открывает ответ, который не кончается, и пока он пишется,
 * каждый следующий вопрос встаёт в очередь — так её показывает приложение, которое ставит набор.
 * Очередь живёт в памяти вкладки: правку и удаление вопроса страница берёт из событий набора и
 * отдаёт обратно новым списком.
 */
@Component({
    selector: 'queue-root',
    templateUrl: './queue-app.html',
    host: { class: BEM_BLOCK },
    styleUrl: './queue-app.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [BlockDirective, RtAiChatComponent],
})
export class QueueApp {
    #asked: number = 0;

    protected readonly messages: WritableSignal<readonly IRtAiChat.Message[]> = signal<readonly IRtAiChat.Message[]>([]);
    protected readonly queue: WritableSignal<readonly IRtAiPromptInput.QueueItem[]> = signal<readonly IRtAiPromptInput.QueueItem[]>([]);
    protected readonly sending: WritableSignal<boolean> = signal<boolean>(false);

    /** Вопрос из поля: первый уходит в ленту и открывает ответ, остальные ждут в очереди. */
    protected onSend(text: string): void {
        this.#asked += 1;
        const id: string = `question-${this.#asked}`;
        if (this.sending()) {
            this.queue.update((items: readonly IRtAiPromptInput.QueueItem[]): readonly IRtAiPromptInput.QueueItem[] => [
                ...items,
                { id, text },
            ]);
            return;
        }
        this.messages.set([
            { id, text, role: 'user' },
            { id: `answer-${this.#asked}`, role: 'assistant', blocks: [], streaming: true },
        ]);
        this.sending.set(true);
    }

    /** Корзина у строки очереди. */
    protected onQueueRemove(id: string): void {
        this.queue.update((items: readonly IRtAiPromptInput.QueueItem[]): readonly IRtAiPromptInput.QueueItem[] =>
            items.filter((item: IRtAiPromptInput.QueueItem): boolean => item.id !== id)
        );
    }

    /** Сохранённая правка вопроса очереди. */
    protected onQueueEdit(edit: IRtAiPromptInput.QueueEdit): void {
        this.queue.update((items: readonly IRtAiPromptInput.QueueItem[]): readonly IRtAiPromptInput.QueueItem[] =>
            items.map((item: IRtAiPromptInput.QueueItem): IRtAiPromptInput.QueueItem =>
                item.id === edit.id ? { id: item.id, text: edit.text } : item
            )
        );
    }
}
