import { join } from 'node:path';

import { ComponentFixture } from '@angular/core/testing';

import * as sass from 'sass';

import { QuillMock } from '../../../../testing/quill-mock';
import { createRtFixture, qa, textOf } from '../../../../testing/rt-kit-testing';
import { RtChatComponent } from './rt-chat.component';
import { IRtChat } from './rt-chat.model';

// Редактор с разметкой грузит Quill динамическим импортом — в jsdom он не
// поднимается. `__esModule` обязателен для интеропа.
jest.mock('quill', (): { __esModule: true; default: typeof QuillMock } => ({ __esModule: true, default: QuillMock }));

const QUOTE: IRtChat.Quote = { author: 'Анна Смирнова', text: 'Можно заехать на час раньше?' };

function setup(patch: Partial<IRtChat.Message>): ComponentFixture<RtChatComponent> {
    const message: IRtChat.Message = { id: 7, author: 'Гость', own: false, text: 'Да', createdAt: '2026-03-15T10:00:00Z', ...patch };

    return createRtFixture(RtChatComponent, { hasThread: true, messages: [message] });
}

function line(fixture: ComponentFixture<RtChatComponent>, id: string): string {
    const node: ReturnType<typeof qa> = qa(fixture, id);

    return node === null ? '' : textOf(node).replace(/\s+/g, ' ').trim();
}

/** Стили читаются из собранного CSS: jsdom каскад не считает. */
function css(file: string): string {
    return sass.compile(join(__dirname, file), { style: 'expanded' }).css;
}

describe('цитата в реплике чата', (): void => {
    it.each([true, false])('SC-UKV-2170 — цитата с автором и текстом стоит над текстом реплики, своя: %s', (own: boolean): void => {
        const fixture: ComponentFixture<RtChatComponent> = setup({ own, quote: QUOTE });
        const host: HTMLElement = fixture.nativeElement as HTMLElement;
        const quote: Element | null = host.querySelector('[qa-dataid="chat-message-quote"]');
        const text: Element | null = host.querySelector('[qa-dataid="chat-message-text"]');

        expect(line(fixture, 'chat-message-quote')).toBe('Анна СмирноваМожно заехать на час раньше?');
        expect(quote?.compareDocumentPosition(text as Element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(quote?.closest('.rt-chat__message')).toBe(text?.parentElement);
    });

    it.each([undefined, null])('SC-UKV-2171 — без цитаты узла нет: %s', (quote: null | undefined): void => {
        const fixture: ComponentFixture<RtChatComponent> = setup({ quote });

        expect(qa(fixture, 'chat-message-quote')).toBeNull();
        expect(line(fixture, 'chat-message-text')).toBe('Да');
    });

    it('SC-UKV-2172 — отозванная цитата помечена, её текст приглушён и набран курсивом', (): void => {
        const fixture: ComponentFixture<RtChatComponent> = setup({ quote: { ...QUOTE, muted: true } });
        const quote: Element | null = (fixture.nativeElement as HTMLElement).querySelector('[qa-dataid="chat-message-quote"]');

        expect(quote?.classList).toContain('rt-chat-quote__body--muted');
        expect(css('quote/rt-chat-quote.scss')).toMatch(
            /\.rt-chat-quote__body--muted \.rt-chat-quote__text \{\s+color: var\(--rt-chat-quote-text-muted\);\s+font-style: italic;/
        );
    });

    it('SC-UKV-2173 — у снятой реплики цитаты нет', (): void => {
        const fixture: ComponentFixture<RtChatComponent> = setup({ deleted: true, quote: QUOTE });

        expect(qa(fixture, 'chat-message-quote')).toBeNull();
        expect(qa(fixture, 'chat-message-deleted')).not.toBeNull();
    });

    it('SC-UKV-2174 — текст цитаты режется после двух строк', (): void => {
        expect(css('quote/rt-chat-quote.scss')).toMatch(/\.rt-chat-quote__text \{[^}]*-webkit-line-clamp: 2;/);
    });

    it('SC-UKV-2175 — шапка разговора рядом со списком берёт его отступ и высоту', (): void => {
        const list: string = css('../../../../lib/components/thread-list/rt-thread-list-messenger.scss');
        const chat: string = css('rt-chat-messenger.scss');
        const inset: string = 'calc(var(--rt-space-1) * 1.5)';
        const height: string = '56px + var(--rt-space-1) * 1.75';

        expect(list).toContain(`padding: ${inset}`);
        expect(list).toContain(`block-size: calc(${height})`);
        expect(chat.split(`padding-block-start: ${inset}`).length - 1).toBeGreaterThanOrEqual(2);
        expect(chat).toContain(`--rt-toolbar-height: calc(${height} - var(--rt-chat-messenger-border-width))`);
        expect(chat).toContain('.rt-workspace--breakpoint:not(.rt-workspace--single)');
        expect(chat).toContain('.rt-workspace__list:has(.rt-thread-list--messenger)');
    });
});
