import { ComponentFixture, TestBed } from '@angular/core/testing';

import { kcContextOf, renderKcPage, typeInto } from '../../testing/kc-page-fixture';
import { conversationAnswer, KcSupportServiceFake, messageAnswer, SUPPORT_PROPERTIES } from '../../testing/kc-support-service';
import { TKcPageId } from '../kc-context';
import { KcSupportStore } from './kc-support.store';
import { ITurnstileParams } from './kc-turnstile';
import { RtKcSupportComponent } from './rt-kc-support.component';

jest.mock('quill', (): unknown => ({ __esModule: true, default: jest.fn() }));

const ASKED: unknown = messageAnswer('m-1', 'Сколько стоит?', '2026-12-10T09:40:00Z');
const TURNSTILE: string = 'script[src^="https://challenges.cloudflare.com"]';

/** The first test of the file draws the whole window of the kit: on a busy machine it takes longer than the rest. */
const FIRST_DRAW_MS: number = 20_000;

let service: KcSupportServiceFake;

/** The chat of a page in a language, with its window open. */
async function openChat(languageTag: string = 'en', pageId: TKcPageId = 'login.ftl'): Promise<ComponentFixture<RtKcSupportComponent>> {
    const fixture: ComponentFixture<RtKcSupportComponent> = await renderKcPage(
        RtKcSupportComponent,
        kcContextOf(pageId, {
            realm: { name: 'rt' },
            properties: SUPPORT_PROPERTIES,
            locale: { currentLanguageTag: languageTag, supported: [{ languageTag, label: languageTag, url: '#' }] },
        })
    );
    TestBed.inject(KcSupportStore).show(true);
    await fixture.whenStable();

    return fixture;
}

function root(fixture: ComponentFixture<unknown>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
}

function textOf(fixture: ComponentFixture<unknown>): string {
    return (root(fixture).textContent ?? '').replace(/\s+/g, ' ');
}

/** Fills in the first letter, so only the robot check holds it. */
async function fillLetter(fixture: ComponentFixture<unknown>): Promise<void> {
    await typeInto(fixture, 'chat-widget-name', 'Anna');
    await typeInto(fixture, 'chat-widget-email', 'anna@example.com');
    const message: HTMLTextAreaElement | null = root(fixture).querySelector('[qa-dataid="chat-widget-message"] textarea');
    if (message === null) {
        throw new Error('no field for the message');
    }
    message.value = 'Hello';
    message.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
}

function isHeld(fixture: ComponentFixture<unknown>): boolean | undefined {
    return root(fixture).querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled;
}

describe('RtKcSupportComponent', () => {
    beforeEach(() => {
        service = new KcSupportServiceFake();
        document.querySelectorAll(TURNSTILE).forEach((node: Element): void => node.remove());
        Reflect.deleteProperty(window, 'turnstile');
    });

    it.each([
        ['en', 'We reply within an hour', 'How much does it cost?', 'Send'],
        ['ru', 'Отвечаем в течение часа', 'Сколько стоит?', 'Отправить'],
        ['de', 'Wir antworten innerhalb einer Stunde', 'Was kostet es?', 'Senden'],
        ['th', 'เราตอบกลับภายในหนึ่งชั่วโมง', 'ราคาเท่าไร', 'ส่ง'],
        ['zh-CN', '我们会在一小时内回复', '费用是多少？', '发送'],
        ['zh-TW', '我們會在一小時內回覆', '費用是多少？', '傳送'],
        ['fr', 'We reply within an hour', 'How much does it cost?', 'Send'],
    ])(
        'SC-AUTH-161 — the form speaks «%s», the language of the page',
        async (languageTag: string, ...texts: string[]) => {
            const fixture: ComponentFixture<RtKcSupportComponent> = await openChat(languageTag);

            texts.forEach((text: string): void => {
                expect(text).not.toBe('');
                expect(textOf(fixture)).toContain(text);
            });
        },
        FIRST_DRAW_MS
    );

    it('SC-AUTH-161 — a conversation with a message that did not go out speaks the language of the page whole', async () => {
        service.take('GetSupportConversation', conversationAnswer([ASKED]));
        service.refuse('SendSupportMessage', 'unavailable');
        const fixture: ComponentFixture<RtKcSupportComponent> = await openChat('ru');
        await TestBed.inject(KcSupportStore).sendMessage('Ещё вопрос');
        await fixture.whenStable();

        const words: string = [
            textOf(fixture),
            ...Array.from(root(fixture).querySelectorAll('[aria-label]:not([hidden], [hidden] *), [placeholder]')).flatMap(
                (node: Element): string[] => [node.getAttribute('aria-label') ?? '', node.getAttribute('placeholder') ?? '']
            ),
        ].join(' ');
        expect(words).toContain('Повторить отправку');
        expect(words.match(/[A-Za-z]{4,}/g)).toBeNull();
    });

    it('SC-AUTH-159 — an unconfirmed address is named above the messages, and the field of a message works', async () => {
        service.take('GetSupportConversation', conversationAnswer([ASKED], { emailConfirmed: undefined }));
        const fixture: ComponentFixture<RtKcSupportComponent> = await openChat();

        expect(textOf(fixture)).toContain('anna@example.com');
        expect(textOf(fixture)).toContain('Сколько стоит?');
        expect(root(fixture).querySelector<HTMLTextAreaElement>('textarea')?.disabled).toBe(false);
    });

    it('SC-AUTH-159 — a confirmed address leaves no plate', async () => {
        service.take('GetSupportConversation', conversationAnswer([ASKED]));
        const fixture: ComponentFixture<RtKcSupportComponent> = await openChat();

        expect(textOf(fixture)).not.toContain('anna@example.com');
    });

    it('SC-AUTH-154 — a conversation on its way offers no question, for there is nowhere to ask it', async () => {
        const answered: typeof fetch = globalThis.fetch;
        Object.assign(globalThis, { fetch: (): Promise<unknown> => new Promise((): void => undefined) });
        const fixture: ComponentFixture<RtKcSupportComponent> = await openChat();
        expect(textOf(fixture)).toContain('We reply within an hour');
        expect(textOf(fixture)).not.toContain('How much does it cost?');

        Object.assign(globalThis, { fetch: answered });
        service.take('GetSupportConversation', conversationAnswer([ASKED]));
        await TestBed.inject(KcSupportStore).start();
        await fixture.whenStable();
        expect(textOf(fixture)).toContain('How much does it cost?');
    });

    it.each<TKcPageId>(['login.ftl', 'register.ftl'])(
        'SC-AUTH-158 — the window on %s does not call to sign in',
        async (pageId: TKcPageId) => {
            const fixture: ComponentFixture<RtKcSupportComponent> = await openChat('en', pageId);

            expect(root(fixture).querySelector('[qa-dataid="chat-widget-name"]')).not.toBeNull();
            expect(root(fixture).querySelector('[qa-dataid="chat-widget-sign-in"]')).toBeNull();
        }
    );

    it.each<[string, (fake: KcSupportServiceFake) => void]>([
        ['answered without a conversation', (fake: KcSupportServiceFake): void => fake.take('GetSupportConversation', {})],
        ['refused as not found', (fake: KcSupportServiceFake): void => fake.refuse('GetSupportConversation', 'not_found')],
        ['refused as not signed in', (fake: KcSupportServiceFake): void => fake.refuse('GetSupportConversation', 'unauthenticated')],
    ])(
        'SC-AUTH-164 — the window %s shows the form of the first letter',
        async (_: string, answer: (fake: KcSupportServiceFake) => void) => {
            answer(service);
            const fixture: ComponentFixture<RtKcSupportComponent> = await openChat();

            expect(root(fixture).querySelector('[qa-dataid="chat-widget-name"]')).not.toBeNull();
            expect(TestBed.inject(KcSupportStore).conversation()).toBeNull();
        }
    );

    it('SC-AUTH-162 — nothing of the check loads before the window is opened, and the letter waits for it', async () => {
        const context: ReturnType<typeof kcContextOf<'login.ftl'>> = kcContextOf('login.ftl', {
            realm: { name: 'rt' },
            properties: SUPPORT_PROPERTIES,
        });
        const fixture: ComponentFixture<RtKcSupportComponent> = await renderKcPage(RtKcSupportComponent, context);
        expect(document.querySelector(TURNSTILE)).toBeNull();

        TestBed.inject(KcSupportStore).show(true);
        await fixture.whenStable();
        expect(document.querySelector(TURNSTILE)).not.toBeNull();
        await fillLetter(fixture);
        expect(isHeld(fixture)).toBe(true);
    });

    it('SC-AUTH-162 — a check that did not load is named beside the form', async () => {
        const fixture: ComponentFixture<RtKcSupportComponent> = await openChat();
        document.querySelector(TURNSTILE)?.dispatchEvent(new Event('error'));
        await new Promise<void>((done: () => void): unknown => setTimeout(done));
        await fixture.whenStable();

        expect(textOf(fixture)).toContain('The robot check did not load');
    });

    it('SC-AUTH-162 — a check that breaks is named beside the form until it passes by itself', async () => {
        const drawn: ITurnstileParams[] = [];
        Object.assign(window, {
            turnstile: {
                render: (_place: HTMLElement, params: ITurnstileParams): string => `check-${drawn.push(params)}`,
                remove: jest.fn(),
            },
        });
        const fixture: ComponentFixture<RtKcSupportComponent> = await openChat();
        drawn[0]['error-callback']();
        await fixture.whenStable();
        expect(textOf(fixture)).toContain('The robot check did not pass');

        drawn[0].callback('passed');
        await fixture.whenStable();
        expect(textOf(fixture)).not.toContain('The robot check did not pass');
    });

    it('SC-AUTH-162 — a check the script refuses to draw is named beside the form', async () => {
        const refuse: jest.Mock = jest.fn((): never => {
            throw new Error('invalid sitekey');
        });
        Object.assign(window, { turnstile: { render: refuse, remove: jest.fn() } });
        const fixture: ComponentFixture<RtKcSupportComponent> = await openChat();

        expect(refuse).toHaveBeenCalled();
        expect(textOf(fixture)).toContain('The robot check did not load');
    });

    it('SC-AUTH-154 — a message without a time is shown without it', async () => {
        service.take('GetSupportConversation', conversationAnswer([messageAnswer('m-1', 'Сколько стоит?', '')]));

        expect(textOf(await openChat())).toContain('Сколько стоит?');
    });

    it('SC-AUTH-162 — a passed check lets the letter go, and a spent or lost one is asked for anew', async () => {
        const drawn: ITurnstileParams[] = [];
        Object.assign(window, {
            turnstile: {
                render: (_place: HTMLElement, params: ITurnstileParams): string => `check-${drawn.push(params)}`,
                remove: jest.fn(),
            },
        });
        service.refuse('StartSupportConversation', 'permission_denied');
        const fixture: ComponentFixture<RtKcSupportComponent> = await openChat();
        await fillLetter(fixture);
        expect(drawn).toHaveLength(1);
        expect(drawn[0]).toMatchObject({ sitekey: 'site-key', language: 'en' });
        expect(isHeld(fixture)).toBe(true);

        drawn[0].callback('token-1');
        await fixture.whenStable();
        expect(isHeld(fixture)).toBe(false);

        await TestBed.inject(KcSupportStore).sendLetter({ name: 'Anna', email: 'anna@example.com', message: 'Hello' });
        await fixture.whenStable();
        expect(textOf(fixture)).toContain('robot check');
        expect(drawn).toHaveLength(2);
        expect(isHeld(fixture)).toBe(true);

        drawn[1].callback('token-2');
        drawn[1]['expired-callback']();
        await fixture.whenStable();
        expect(isHeld(fixture)).toBe(true);
    });
});
