import { Clipboard } from '@angular/cdk/clipboard';
import { ChangeDetectionStrategy, Component, DebugElement, signal, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { IRtAiPromptInput } from '../../../../lib/components/ai-prompt-input/rt-ai-prompt-input.model';
import { createRtFixture, qa, qaAll, textOf } from '../../../../testing/rt-kit-testing';
import { RtAiChatComponent } from './rt-ai-chat.component';
import { IRtAiChat } from './rt-ai-chat.model';

const NOTICE: string = 'Read-only: you cannot send messages or change the conversation.';

const QUESTION: IRtAiChat.Message = { id: 'q1', role: 'user', text: 'How did occupancy change?', time: '14:02' };

const ANSWER: IRtAiChat.AssistantMessage = {
    id: 'a1',
    role: 'assistant',
    blocks: [{ type: 'markdown', text: 'Occupancy grew by **4 points**.' }],
    feedback: 'liked',
};

const THREADS: readonly IRtAiChat.Thread[] = [
    { id: 't1', title: 'Occupancy last week', time: '14:02' },
    { id: 't2', title: 'Pickup for summer', time: 'Mon' },
];

/** Двойник буфера: настоящий в среде без браузера ничего не кладёт и молчит об этом. */
class ClipboardDouble {
    public readonly copied: string[] = [];

    public copy(text: string): boolean {
        this.copied.push(text);

        return true;
    }
}

let clipboard: ClipboardDouble;

@Component({
    selector: 'rt-ai-chat-readonly-host',
    template: `
        <rt-ai-chat
            model="Opus"
            [readonly]="readonly()"
            [messages]="messages()"
            [suggestions]="suggestions()"
            [emptyTitle]="emptyTitle()"
            [emptyDescription]="emptyDescription()"
            [loading]="loading()"
            [error]="error()"
            [copyable]="copyable()"
            [threads]="threads()"
            [threadMenu]="threadMenu()"
            [fullScreen]="fullScreen()"
            [disclaimerPosition]="disclaimerPosition()"
            [(threadsOpen)]="threadsOpen"
            [(draft)]="draft"
            (retry)="retried = retried + 1"
            (selectThread)="onThreadChosen()"
            (newThread)="onThreadChosen()"
            (linkOpen)="links.push($event)"
            (sourceOpen)="sources.push($event)" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtAiChatComponent],
})
class ReadonlyHostComponent {
    public readonly readonly: WritableSignal<boolean> = signal<boolean>(true);
    public readonly messages: WritableSignal<readonly IRtAiChat.Message[]> = signal<readonly IRtAiChat.Message[]>([]);
    public readonly suggestions: WritableSignal<readonly string[]> = signal<readonly string[]>([]);
    public readonly emptyTitle: WritableSignal<string> = signal<string>('');
    public readonly emptyDescription: WritableSignal<string> = signal<string>('');
    public readonly loading: WritableSignal<boolean> = signal<boolean>(false);
    public readonly error: WritableSignal<IRtAiChat.RunError | null> = signal<IRtAiChat.RunError | null>(null);
    public readonly copyable: WritableSignal<boolean> = signal<boolean>(true);
    public readonly threads: WritableSignal<readonly IRtAiChat.Thread[] | null> = signal<readonly IRtAiChat.Thread[] | null>(null);
    public readonly threadMenu: WritableSignal<boolean> = signal<boolean>(false);
    public readonly fullScreen: WritableSignal<boolean> = signal<boolean>(false);
    public readonly disclaimerPosition: WritableSignal<IRtAiPromptInput.HintPosition> = signal<IRtAiPromptInput.HintPosition>('below');
    public readonly threadsOpen: WritableSignal<boolean> = signal<boolean>(false);
    public readonly draft: WritableSignal<string> = signal<string>('');
    public readonly links: IRtAiChat.LinkOpen[] = [];
    public readonly sources: IRtAiChat.SourceOpen[] = [];
    public retried: number = 0;
    /** Режим, который приложение ставит в ответ на выбор беседы и новую беседу; `null` — не меняет. */
    public modeOfChosen: boolean | null = null;

    public onThreadChosen(): void {
        if (this.modeOfChosen !== null) {
            this.readonly.set(this.modeOfChosen);
        }
    }
}

@Component({
    selector: 'rt-ai-chat-readonly-default-host',
    template: `
        <rt-ai-chat data-case="unset" />
        <rt-ai-chat data-case="false" [readonly]="false" />
        <rt-ai-chat data-case="bare" readonly />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtAiChatComponent],
})
class DefaultHostComponent {}

function setup(state: Partial<Record<keyof ReadonlyHostComponent, unknown>> = {}): ComponentFixture<ReadonlyHostComponent> {
    clipboard = new ClipboardDouble();
    const fixture: ComponentFixture<ReadonlyHostComponent> = createRtFixture(
        ReadonlyHostComponent,
        {},
        { skipInitialDetect: true, providers: [{ provide: Clipboard, useValue: clipboard }] }
    );
    const host: ReadonlyHostComponent = fixture.componentInstance;

    for (const [key, value] of Object.entries(state)) {
        (host[key as keyof ReadonlyHostComponent] as WritableSignal<unknown>).set(value);
    }
    fixture.detectChanges();

    return fixture;
}

function element<T>(fixture: ComponentFixture<T>, id: string, index: number = 0): HTMLElement {
    return qaAll(fixture, id)[index].nativeElement as HTMLElement;
}

function buttonOf(node: HTMLElement): HTMLButtonElement {
    return node.tagName === 'BUTTON' ? (node as HTMLButtonElement) : (node.querySelector('button') as HTMLButtonElement);
}

function press<T>(fixture: ComponentFixture<T>, id: string, index: number = 0): void {
    buttonOf(element(fixture, id, index)).click();
    fixture.detectChanges();
}

/** Какие из названных узлов есть на странице. */
function present<T>(fixture: ComponentFixture<T>, ids: readonly string[]): string[] {
    return ids.filter((id: string): boolean => qaAll(fixture, id).length > 0);
}

/** Дети строки действий ответа по их `qa-dataid`; обёртка копирования его не несёт — по тегу. */
function answerRow(answer: HTMLElement): string[] {
    const row: Element | null = answer.querySelector('[qa-dataid="ai-chat-feedback"]');

    return Array.from(row?.children ?? []).map((node: Element): string => node.getAttribute('qa-dataid') ?? node.tagName.toLowerCase());
}

/** Пункты меню беседы живут в оверлее CDK — ищем их в документе. */
function menuItems(): string[] {
    return Array.from(document.querySelectorAll<HTMLElement>('[qa-dataid="menu-panel"] rt-menu-item')).map(
        (item: HTMLElement): string => item.textContent?.trim() ?? ''
    );
}

describe('RtAiChatComponent — режим только для чтения', (): void => {
    it('SC-UKV-2040 — без поля сообщения и «новой беседы» в узкой панели и на весь экран', (): void => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ messages: [QUESTION, ANSWER], threads: THREADS });
        const writing: readonly string[] = ['ai-chat-composer', 'ai-prompt-input-model', 'ai-chat-new-thread'];

        expect(present(fixture, writing)).toEqual([]);

        fixture.componentInstance.fullScreen.set(true);
        fixture.detectChanges();

        expect(qa(fixture, 'ai-chat-thread-column')).not.toBeNull();
        expect(present(fixture, writing)).toEqual([]);
    });

    it('SC-UKV-2041 — дописанный ответ держит одно копирование, без него строки нет', (): void => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ messages: [ANSWER] });

        expect(answerRow(element(fixture, 'ai-chat-answer'))).toEqual(['rt-ai-chat-copy']);

        fixture.componentInstance.copyable.set(false);
        fixture.detectChanges();

        expect(qa(fixture, 'ai-chat-feedback')).toBeNull();

        fixture.componentInstance.copyable.set(true);
        fixture.componentInstance.messages.set([{ ...ANSWER, blocks: [{ type: 'unknown' }] }]);
        fixture.detectChanges();

        expect(qa(fixture, 'ai-chat-feedback')).toBeNull();
    });

    it('SC-UKV-2042 — прерванный ответ держит строку «прерван» без «спросить снова»', (): void => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({
            messages: [
                { id: 'partial', role: 'assistant', blocks: [{ type: 'markdown', text: 'Partial' }], interrupted: true },
                { id: 'empty', role: 'assistant', blocks: [], interrupted: true },
            ],
        });

        expect(qaAll(fixture, 'ai-chat-interrupted').map((node: DebugElement): string => textOf(node))).toEqual([
            'Answer interrupted',
            'Answer interrupted',
        ]);
        expect(qa(fixture, 'ai-chat-ask-again')).toBeNull();
        expect(answerRow(element(fixture, 'ai-chat-answer', 0))).toEqual(['rt-ai-chat-copy']);
        expect(element(fixture, 'ai-chat-answer', 1).querySelector('[qa-dataid="ai-chat-feedback"]')).toBeNull();
    });

    it('SC-UKV-2043 — пустой экран не зовёт задать вопрос, свои тексты приложения встают на место', (): void => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ suggestions: ['Give me an overview'] });

        expect(textOf(qa(fixture, 'ai-chat-empty'))).toBe('No messages yet.');
        expect(qa(fixture, 'ai-chat-suggestion')).toBeNull();

        fixture.componentInstance.emptyTitle.set('Nothing here');
        fixture.componentInstance.emptyDescription.set('The conversation is empty.');
        fixture.detectChanges();

        expect(textOf(qa(fixture, 'ai-chat-empty'))).toContain('Nothing here');
        expect(textOf(qa(fixture, 'ai-chat-empty'))).toContain('The conversation is empty.');
    });

    it('SC-UKV-2044 — беседу не удалить: в меню один «Copy ID», без меню действий строки нет', (): void => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ threads: THREADS, fullScreen: true, threadMenu: true });

        buttonOf(element(fixture, 'ai-chat-thread-menu')).click();
        fixture.detectChanges();

        expect(menuItems()).toEqual(['Copy ID']);
        expect(qa(fixture, 'ai-chat-delete-thread')).toBeNull();

        const plain: ComponentFixture<ReadonlyHostComponent> = setup({ threads: THREADS, fullScreen: true });

        expect(present(plain, ['thread-list-row-actions', 'ai-chat-delete-thread', 'ai-chat-thread-menu'])).toEqual([]);
        expect(qaAll(plain, 'thread-list-row').length).toBe(2);
    });

    it('SC-UKV-2045 — повтор после ошибки хода остаётся', (): void => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({
            messages: [QUESTION],
            error: { message: 'The assistant could not finish.', retryable: true },
        });

        press(fixture, 'ai-chat-retry');

        expect(fixture.componentInstance.retried).toBe(1);
    });

    it('SC-UKV-2046 — фокус после списка бесед идёт на «Conversations», focusComposer ничего не двигает', async (): Promise<void> => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ messages: [QUESTION, ANSWER], threads: THREADS });
        const documentRef: Document = (fixture.nativeElement as HTMLElement).ownerDocument;
        const conversations: () => HTMLButtonElement = (): HTMLButtonElement => buttonOf(element(fixture, 'ai-chat-threads'));
        const chat: RtAiChatComponent = fixture.debugElement.query(By.directive(RtAiChatComponent)).componentInstance as RtAiChatComponent;

        documentRef.body.appendChild(fixture.nativeElement as HTMLElement);
        press(fixture, 'ai-chat-threads');
        await fixture.whenStable();
        press(fixture, 'thread-list-row', 0);
        await fixture.whenStable();

        expect(documentRef.activeElement).toBe(conversations());

        press(fixture, 'ai-chat-threads');
        await fixture.whenStable();
        press(fixture, 'ai-chat-back');
        await fixture.whenStable();

        expect(documentRef.activeElement).toBe(conversations());

        const elsewhere: HTMLButtonElement = buttonOf(element(fixture, 'ai-chat-close'));
        elsewhere.focus();
        chat.focusComposer();
        fixture.detectChanges();
        await fixture.whenStable();

        expect(documentRef.activeElement).toBe(elsewhere);
    });

    it.each([
        { before: false, after: true, target: 'ai-chat-threads' },
        { before: true, after: false, target: 'ai-prompt-input-field' },
    ])(
        'SC-UKV-2046 — режим, сменённый вместе с выбором беседы ($before → $after), решает, куда идёт фокус',
        async ({ before, after, target }: { before: boolean; after: boolean; target: string }): Promise<void> => {
            const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ readonly: before, threads: THREADS });
            const documentRef: Document = (fixture.nativeElement as HTMLElement).ownerDocument;

            documentRef.body.appendChild(fixture.nativeElement as HTMLElement);
            fixture.componentInstance.modeOfChosen = after;
            press(fixture, 'ai-chat-threads');
            await fixture.whenStable();
            press(fixture, 'thread-list-row', 0);
            await fixture.whenStable();

            const node: HTMLElement = element(fixture, target);

            expect(documentRef.activeElement).toBe(node.tagName === 'TEXTAREA' ? node : buttonOf(node));
        }
    );

    it.each([{ before: true }, { before: false }])(
        'SC-UKV-2046 — на весь экран фокус на выбранной беседе, и когда режим был $before, а стал только чтением',
        async ({ before }: { before: boolean }): Promise<void> => {
            const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ readonly: before, threads: THREADS, fullScreen: true });
            const documentRef: Document = (fixture.nativeElement as HTMLElement).ownerDocument;

            documentRef.body.appendChild(fixture.nativeElement as HTMLElement);
            fixture.componentInstance.modeOfChosen = true;
            buttonOf(element(fixture, 'thread-list-row', 1)).focus();
            press(fixture, 'thread-list-row', 1);
            await fixture.whenStable();

            expect(qa(fixture, 'ai-chat-threads')).toBeNull();
            expect(fixture.componentInstance.readonly()).toBe(true);
            expect(documentRef.activeElement).toBe(element(fixture, 'thread-list-row', 1));
        }
    );

    it('SC-UKV-2046 — режим, включённый вместе с «новой беседой», уводит фокус на «Conversations»', async (): Promise<void> => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ readonly: false, threads: THREADS });
        const documentRef: Document = (fixture.nativeElement as HTMLElement).ownerDocument;

        documentRef.body.appendChild(fixture.nativeElement as HTMLElement);
        fixture.componentInstance.modeOfChosen = true;
        press(fixture, 'ai-chat-new-thread');
        await fixture.whenStable();

        expect(documentRef.activeElement).toBe(buttonOf(element(fixture, 'ai-chat-threads')));
    });

    it('SC-UKV-2047 — включение и выключение режима держит черновик', async (): Promise<void> => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ readonly: false, draft: 'Half a question' });
        const field: () => HTMLTextAreaElement = (): HTMLTextAreaElement =>
            element(fixture, 'ai-prompt-input-field') as HTMLTextAreaElement;

        fixture.componentInstance.readonly.set(true);
        fixture.detectChanges();

        expect(present(fixture, ['ai-chat-composer', 'ai-chat-new-thread'])).toEqual([]);

        fixture.componentInstance.readonly.set(false);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(present(fixture, ['ai-chat-composer', 'ai-chat-new-thread'])).toEqual(['ai-chat-composer', 'ai-chat-new-thread']);
        expect([field().value, fixture.componentInstance.draft()]).toEqual(['Half a question', 'Half a question']);
    });

    it('SC-UKV-2048 — загрузка, ход работы, копирование, ссылки, источники и подпись работают как без режима', async (): Promise<void> => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ loading: true, disclaimerPosition: 'above' });

        expect(qa(fixture, 'ai-chat-feed')?.nativeElement.querySelector('rt-spinner')).not.toBeNull();
        expect(element(fixture, 'ai-chat-disclaimer').nextElementSibling).toBe(element(fixture, 'ai-chat-readonly-notice'));

        fixture.componentInstance.loading.set(false);
        fixture.componentInstance.disclaimerPosition.set('below');
        fixture.componentInstance.messages.set([
            QUESTION,
            {
                id: 'a2',
                role: 'assistant',
                run: { state: 'done', label: 'Answered', steps: [{ label: 'Queried occupancy', status: 'complete' }] },
                blocks: [
                    { type: 'link', title: 'Report', url: '/report', state: 'idle' },
                    { type: 'sources', items: [{ title: 'Booking data', url: '/data' }] },
                ],
            },
        ]);
        fixture.detectChanges();

        expect(element(fixture, 'ai-chat-readonly-notice').nextElementSibling).toBe(element(fixture, 'ai-chat-disclaimer'));

        element(fixture, 'ai-run-status-toggle').click();
        fixture.detectChanges();

        expect(element(fixture, 'ai-run-status-toggle').getAttribute('aria-expanded')).toBe('true');

        buttonOf(element(fixture, 'ai-chat-question-actions')).click();
        press(fixture, 'ai-chat-link-open');
        element(fixture, 'expansion-panel-header').click();
        fixture.detectChanges();
        await fixture.whenStable();
        press(fixture, 'ai-chat-sources-open');

        expect(clipboard.copied).toEqual(['How did occupancy change?']);
        expect(fixture.componentInstance.links.map((link: IRtAiChat.LinkOpen): string => link.url)).toEqual(['/report']);
        expect(fixture.componentInstance.sources.map((source: IRtAiChat.SourceOpen): string => source.url)).toEqual(['/data']);
    });

    it('SC-UKV-2049 — без входа режим выключен, атрибут без значения его включает', (): void => {
        const fixture: ComponentFixture<DefaultHostComponent> = createRtFixture(DefaultHostComponent);
        const drawn: (name: string) => boolean[] = (name: string): boolean[] => {
            const chat: Element = (fixture.nativeElement as HTMLElement).querySelector(`[data-case="${name}"]`) as Element;

            return ['ai-chat-composer', 'ai-chat-new-thread'].map(
                (id: string): boolean => chat.querySelector(`[qa-dataid="${id}"]`) !== null
            );
        };

        expect([drawn('unset'), drawn('false'), drawn('bare')]).toEqual([
            [true, true],
            [true, true],
            [false, false],
        ]);
    });

    it('SC-UKV-2051 — режим назван меткой в шапке и сообщением на месте поля', (): void => {
        const fixture: ComponentFixture<ReadonlyHostComponent> = setup({ messages: [QUESTION], threads: THREADS });
        const tagged: () => boolean = (): boolean =>
            element(fixture, 'ai-chat-title').querySelector('[qa-dataid="ai-chat-readonly-tag"]') !== null;

        expect(tagged()).toBe(true);
        expect(textOf(qa(fixture, 'ai-chat-readonly-tag'))).toBe('Read-only');
        expect(textOf(qa(fixture, 'ai-chat-readonly-notice'))).toBe(NOTICE);
        expect(element(fixture, 'ai-chat-readonly-notice').querySelector('[role]')?.getAttribute('role')).toBe('status');

        fixture.componentInstance.threadsOpen.set(true);
        fixture.detectChanges();

        expect(tagged()).toBe(true);
        expect(textOf(qa(fixture, 'ai-chat-title'))).toContain('Conversations');
        expect(qa(fixture, 'ai-chat-readonly-notice')).toBeNull();

        fixture.componentInstance.threadsOpen.set(false);
        fixture.componentInstance.readonly.set(false);
        fixture.detectChanges();

        expect(present(fixture, ['ai-chat-readonly-tag', 'ai-chat-readonly-notice'])).toEqual([]);
    });
});
