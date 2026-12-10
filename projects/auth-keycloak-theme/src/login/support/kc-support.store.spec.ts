import { TestBed } from '@angular/core/testing';

import { kcContextOf } from '../../testing/kc-page-fixture';
import { conversationAnswer, KcSupportServiceFake, messageAnswer, SUPPORT_PROPERTIES } from '../../testing/kc-support-service';
import { KC_CONTEXT } from '../kc-context';
import { KC_MESSAGES } from '../kc-i18n';
import { IKcSupport } from './kc-support.model';
import { EKcCaptchaTrouble, EKcLetterFailure, EKcSupportLoad, KcSupportStore, TKcTypedLetter } from './kc-support.store';

const LETTER: TKcTypedLetter = { name: 'Анна', email: 'anna@example.com', message: 'Сколько стоит?' };

const ASKED: unknown = messageAnswer('m-1', 'Сколько стоит?', '2026-12-10T09:40:00Z');
const REPLIED: unknown = messageAnswer('m-2', 'Зависит от числа объектов', '2026-12-10T09:41:00Z', true);

let service: KcSupportServiceFake;

/** The chat of a page in Russian whose realm has a support service. */
function chat(): KcSupportStore {
    TestBed.configureTestingModule({
        providers: [
            KcSupportStore,
            { provide: KC_CONTEXT, useValue: kcContextOf('login.ftl', { realm: { name: 'rt' }, properties: SUPPORT_PROPERTIES }) },
            { provide: KC_MESSAGES, useValue: { currentLanguage: { languageTag: 'ru', label: 'Русский' } } },
        ],
    });

    return TestBed.inject(KcSupportStore);
}

/** Lets the answers that are already there arrive; the pause of the feed needs `ms`. */
async function settle(ms: number = 0): Promise<void> {
    await jest.advanceTimersByTimeAsync(ms);
}

async function chatWith(...messages: readonly unknown[]): Promise<KcSupportStore> {
    service.take('GetSupportConversation', conversationAnswer(messages));
    const store: KcSupportStore = chat();
    await store.start();

    return store;
}

function textsOf(store: KcSupportStore): string[] {
    return (store.conversation()?.messages ?? []).map((message: IKcSupport.Message): string => message.text);
}

function deliveriesOf(store: KcSupportStore): string[] {
    return (store.conversation()?.messages ?? []).map((message: IKcSupport.Message): string => message.delivery);
}

describe('KcSupportStore', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        service = new KcSupportServiceFake();
    });

    afterEach(() => {
        TestBed.resetTestingModule();
        jest.useRealTimers();
    });

    it('SC-AUTH-154 — a returning person sees their conversation in the order of time', async () => {
        const store: KcSupportStore = await chatWith(REPLIED, ASKED);

        expect(store.load()).toBe(EKcSupportLoad.Ready);
        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Зависит от числа объектов']);
    });

    it('SC-AUTH-154 — every call carries the cookie of the browser', async () => {
        await chatWith(ASKED);

        expect(service.calls.map((call: { init: RequestInit }): string | undefined => call.init.credentials)).toEqual([
            'include',
            'include',
        ]);
    });

    it('SC-AUTH-149 — a reply after the last reading is unread until the window opens', async () => {
        service.take('MarkSupportRead', {});
        service.take('GetSupportConversation', conversationAnswer([ASKED, REPLIED], { visitorReadAt: '2026-12-10T09:40:30Z' }));
        const store: KcSupportStore = chat();
        await store.start();
        expect(store.unread()).toBe(1);

        store.show(true);
        expect(store.unread()).toBe(0);
        expect(service.callsOf('MarkSupportRead')).toHaveLength(1);

        store.show(false);
        expect(store.unread()).toBe(0);
    });

    it('SC-AUTH-149 — a read conversation is not marked again', async () => {
        service.take('GetSupportConversation', conversationAnswer([ASKED, REPLIED], { visitorReadAt: '2026-12-10T09:42:00Z' }));
        const store: KcSupportStore = chat();
        await store.start();
        store.show(true);

        expect(store.unread()).toBe(0);
        expect(service.callsOf('MarkSupportRead')).toHaveLength(0);
    });

    it('SC-AUTH-150 — the first letter carries the language and the check, and opens a conversation', async () => {
        service.take('StartSupportConversation', conversationAnswer([ASKED], { emailConfirmed: undefined }));
        const store: KcSupportStore = chat();
        await store.start();
        expect(store.conversation()).toBeNull();

        store.captchaToken.set('passed');
        await store.sendLetter(LETTER);

        expect(service.callsOf('StartSupportConversation')[0].body).toEqual({ ...LETTER, locale: 'ru', captchaToken: 'passed' });
        expect(textsOf(store)).toEqual(['Сколько стоит?']);
        expect(store.conversation()?.emailConfirmed).toBe(false);
    });

    it('SC-AUTH-151 — a failed robot check names itself and asks for a new one', async () => {
        service.refuse('StartSupportConversation', 'permission_denied');
        const store: KcSupportStore = chat();
        await store.start();
        store.captchaToken.set('stale');
        const round: number = store.captchaRound();
        await store.sendLetter(LETTER);

        expect(store.letterFailure()).toBe(EKcLetterFailure.Captcha);
        expect(store.captchaToken()).toBe('');
        expect(store.captchaRound()).toBe(round + 1);
        expect(store.sending()).toBe(false);
    });

    it.each(['resource_exhausted', 'internal', ''])(
        'SC-AUTH-152 — a letter refused with «%s» is told as not sent',
        async (code: string) => {
            service.refuse('StartSupportConversation', code);
            const store: KcSupportStore = chat();
            await store.start();
            await store.sendLetter(LETTER);

            expect(store.letterFailure()).toBe(EKcLetterFailure.Other);
            expect(store.conversation()).toBeNull();

            service.take('StartSupportConversation', conversationAnswer([ASKED]));
            await store.sendLetter(LETTER);
            expect(store.letterFailure()).toBeNull();
            expect(textsOf(store)).toEqual(['Сколько стоит?']);
        }
    );

    it('SC-AUTH-153 — a letter from a browser that already has a conversation shows that one', async () => {
        const store: KcSupportStore = chat();
        await store.start();
        service.refuse('StartSupportConversation', 'already_exists');
        service.take('GetSupportConversation', conversationAnswer([ASKED, REPLIED]));
        await store.sendLetter(LETTER);

        expect(store.letterFailure()).toBeNull();
        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Зависит от числа объектов']);
    });

    it('SC-AUTH-155 — a reply comes by the feed, also after the feed broke', async () => {
        const store: KcSupportStore = await chatWith(ASKED);
        service.say({});
        service.say({ messages: [REPLIED] });
        await settle();
        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Зависит от числа объектов']);

        const late: unknown = messageAnswer('m-3', 'Прислать расчёт?', '2026-12-10T09:45:00Z', true);
        service.take('GetSupportConversation', conversationAnswer([ASKED, REPLIED, late]));
        service.close();
        await settle(2_000);
        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Зависит от числа объектов', 'Прислать расчёт?']);
        expect(service.callsOf('StreamSupportConversation')).toHaveLength(2);

        service.say({ messages: [messageAnswer('m-4', 'Ждём вас', '2026-12-10T09:46:00Z', true), REPLIED] });
        await settle();
        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Зависит от числа объектов', 'Прислать расчёт?', 'Ждём вас']);
    });

    it('SC-AUTH-155 — a feed the service does not answer is asked again, more and more rarely', async () => {
        service.refuse('StreamSupportConversation', 'unavailable');
        await chatWith(ASKED);
        await settle(60_000);
        const asked: number = service.callsOf('StreamSupportConversation').length;

        expect(asked).toBeGreaterThanOrEqual(5);
        expect(asked).toBeLessThan(12);
    });

    it('SC-AUTH-155 — the feed is left with the page', async () => {
        await chatWith(ASKED);
        TestBed.resetTestingModule();
        service.close();
        await settle(120_000);

        expect(service.callsOf('StreamSupportConversation')).toHaveLength(1);
    });

    it('SC-AUTH-156 — a message not sent stays in the conversation and goes out once on request', async () => {
        const store: KcSupportStore = await chatWith(ASKED);
        service.refuse('SendSupportMessage', 'unavailable');
        await store.sendMessage('Ещё вопрос');
        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Ещё вопрос']);
        expect(deliveriesOf(store)).toEqual(['sent', 'failed']);

        const taken: unknown = messageAnswer('m-9', 'Ещё вопрос', '2026-12-10T09:50:00Z');
        service.take('SendSupportMessage', { message: taken });
        await store.resend(store.conversation()?.messages[1].id ?? '');
        service.say({ messages: [taken] });
        await settle();

        expect(service.callsOf('SendSupportMessage').map((call: { body: unknown }): unknown => call.body)).toEqual([
            { text: 'Ещё вопрос', locale: 'ru' },
            { text: 'Ещё вопрос', locale: 'ru' },
        ]);
        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Ещё вопрос']);
        expect(deliveriesOf(store)).toEqual(['sent', 'sent']);
    });

    it('SC-AUTH-156 — a message the feed brought while its answer was lost is sent already', async () => {
        const store: KcSupportStore = await chatWith(ASKED);
        const answered: typeof fetch = globalThis.fetch;
        Object.assign(globalThis, {
            fetch: (address: string, init: RequestInit): Promise<unknown> =>
                address.endsWith('SendSupportMessage')
                    ? new Promise((_: unknown, lose: (error: Error) => void): unknown =>
                          setTimeout((): void => lose(new TypeError('no answer')), 15_000)
                      )
                    : answered(address, init),
        });
        const sending: Promise<void> = store.sendMessage('Ещё вопрос');
        expect(deliveriesOf(store)).toEqual(['sent', 'sending']);
        service.say({ messages: [messageAnswer('m-9', 'Ещё вопрос', '2026-12-10T09:50:00Z')] });
        await settle(15_000);
        await sending;

        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Ещё вопрос']);
        expect(deliveriesOf(store)).toEqual(['sent', 'sent']);
    });

    it('SC-AUTH-156 — a message with the text of an older one is sent again on request', async () => {
        const store: KcSupportStore = await chatWith(ASKED);
        service.refuse('SendSupportMessage', 'unavailable');
        await store.sendMessage('Сколько стоит?');
        await store.resend(store.conversation()?.messages[1].id ?? '');

        expect(service.callsOf('SendSupportMessage')).toHaveLength(2);
        expect(deliveriesOf(store)).toEqual(['sent', 'failed']);
    });

    it('SC-AUTH-156 — of two messages alike the one not taken stays as not sent', async () => {
        const store: KcSupportStore = await chatWith(ASKED);
        const answered: typeof fetch = globalThis.fetch;
        let lost: number = 0;
        Object.assign(globalThis, {
            fetch: (address: string, init: RequestInit): Promise<unknown> => {
                const first: boolean = address.endsWith('SendSupportMessage') && lost === 0;
                lost += first ? 1 : 0;

                return first
                    ? new Promise((_: unknown, lose: (error: Error) => void): unknown =>
                          setTimeout((): void => lose(new TypeError('no answer')), 15_000)
                      )
                    : answered(address, init);
            },
        });
        service.take('SendSupportMessage', { message: messageAnswer('m-9', 'Ещё вопрос', '2026-12-10T09:50:00Z') });
        const first: Promise<void> = store.sendMessage('Ещё вопрос');
        await store.sendMessage('Ещё вопрос');
        await settle(15_000);
        await first;

        expect(textsOf(store)).toEqual(['Сколько стоит?', 'Ещё вопрос', 'Ещё вопрос']);
        expect(deliveriesOf(store)).toEqual(['sent', 'sent', 'failed']);
    });

    it('SC-AUTH-162 — a broken check and a refused letter are told apart, each until its own end', async () => {
        const store: KcSupportStore = chat();
        await store.start();
        service.refuse('StartSupportConversation', 'internal');
        await store.sendLetter(LETTER);
        store.captchaFailed(EKcCaptchaTrouble.Broken);
        expect(store.letterFailure()).toBe(EKcLetterFailure.Other);
        expect(store.captchaTrouble()).toBe(EKcCaptchaTrouble.Broken);

        store.captchaPassed('again');
        expect(store.captchaTrouble()).toBeNull();
        expect(store.captchaToken()).toBe('again');
        expect(store.letterFailure()).toBe(EKcLetterFailure.Other);
    });

    it('SC-AUTH-157 — a feed refused as no longer ours returns the form', async () => {
        const store: KcSupportStore = await chatWith(ASKED);
        service.close('not_found');
        await settle(60_000);

        expect(store.conversation()).toBeNull();
        expect(store.load()).toBe(EKcSupportLoad.Ready);
        expect(service.callsOf('StreamSupportConversation')).toHaveLength(1);
    });

    it('SC-AUTH-157 — a message refused as no longer ours returns the form', async () => {
        const store: KcSupportStore = await chatWith(ASKED);
        service.refuse('SendSupportMessage', 'unauthenticated');
        await store.sendMessage('Ещё вопрос');

        expect(store.conversation()).toBeNull();
    });

    it('SC-AUTH-160 — a conversation that did not load is loaded on request', async () => {
        service.refuse('GetSupportConversation', 'unavailable');
        const store: KcSupportStore = chat();
        await store.start();
        expect(store.load()).toBe(EKcSupportLoad.Failed);

        service.take('GetSupportConversation', conversationAnswer([ASKED]));
        await store.start();
        expect(store.load()).toBe(EKcSupportLoad.Ready);
        expect(textsOf(store)).toEqual(['Сколько стоит?']);
    });
});
