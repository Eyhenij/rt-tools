import { conversationAnswer, ISupportCall, KcSupportServiceFake, messageAnswer, SUPPORT_SERVICE } from '../../testing/kc-support-service';
import { KcSupportApi, KcSupportFailure } from './kc-support-api';
import { EKcSupportDelivery, EKcSupportRefusal, IKcSupport } from './kc-support.model';

const LETTER: IKcSupport.Letter = {
    name: 'Анна',
    email: 'anna@example.com',
    message: 'Сколько стоит?',
    locale: 'ru',
    captchaToken: 'passed',
};

let service: KcSupportServiceFake;
let api: KcSupportApi;

/** The reason of a call that failed. */
async function reasonOf(call: Promise<unknown>): Promise<EKcSupportRefusal | null> {
    try {
        await call;

        return null;
    } catch (error) {
        return error instanceof KcSupportFailure ? error.refusal : null;
    }
}

describe('KcSupportApi', () => {
    beforeEach(() => {
        service = new KcSupportServiceFake();
        api = new KcSupportApi(SUPPORT_SERVICE);
    });

    it('SC-AUTH-150 — every call is a POST of JSON that carries the cookie of the browser', async () => {
        service.take('StartSupportConversation', conversationAnswer([]));
        service.take('GetSupportConversation', conversationAnswer([]));
        service.take('SendSupportMessage', { message: messageAnswer('m-1', 'Вопрос', '2026-12-10T09:40:00Z') });
        service.take('MarkSupportRead', {});
        await api.start(LETTER);
        await api.load();
        await api.send('Вопрос', 'ru');
        await api.markRead();

        expect(service.calls.map((call: ISupportCall): [string, unknown] => [call.method, call.body])).toEqual([
            ['StartSupportConversation', LETTER],
            ['GetSupportConversation', {}],
            ['SendSupportMessage', { text: 'Вопрос', locale: 'ru' }],
            ['MarkSupportRead', {}],
        ]);
        service.calls.forEach((call: ISupportCall): void => {
            expect(call.init).toMatchObject({
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
            });
        });
    });

    it('SC-AUTH-156 — the message the service took comes back with its id and time', async () => {
        service.take('SendSupportMessage', { message: messageAnswer('m-1', 'Вопрос', '2026-12-10T09:40:00Z') });

        expect(await api.send('Вопрос', 'ru')).toEqual({
            id: 'm-1',
            fromSupport: false,
            text: 'Вопрос',
            createdAt: '2026-12-10T09:40:00Z',
            delivery: EKcSupportDelivery.Sent,
        });
    });

    it('SC-AUTH-152 — a refusal carries its reason, and a lost connection is a failure', async () => {
        service.refuse('StartSupportConversation', 'permission_denied');
        expect(await reasonOf(api.start(LETTER))).toBe(EKcSupportRefusal.CaptchaFailed);

        Object.assign(globalThis, { fetch: (): Promise<never> => Promise.reject(new TypeError('no connection')) });
        expect(await reasonOf(api.start(LETTER))).toBe(EKcSupportRefusal.Failed);
    });

    it.each([true, false])(
        'SC-AUTH-160 — a page of a proxy in place of an answer is a failure, with success «%s» too',
        async (ok: boolean) => {
            const page: () => Promise<never> = (): Promise<never> => Promise.reject(new SyntaxError('not JSON'));
            Object.assign(globalThis, { fetch: (): Promise<unknown> => Promise.resolve({ ok, body: null, json: page }) });

            expect(await reasonOf(api.load())).toBe(EKcSupportRefusal.Failed);
            expect(await reasonOf(api.send('Вопрос', 'ru'))).toBe(EKcSupportRefusal.Failed);
        }
    );

    it('SC-AUTH-160 — JSON of another service in place of an answer is a failure', async () => {
        service.take('SendSupportMessage', { status: 'ok' });

        expect(await reasonOf(api.send('Вопрос', 'ru'))).toBe(EKcSupportRefusal.Failed);
    });

    it.each([null, [], 'text', { conversation: 'text' }])(
        'SC-AUTH-160 — a conversation answered by what is not an object (%j) is a failure',
        async (answer: unknown) => {
            service.take('GetSupportConversation', answer);

            expect(await reasonOf(api.load())).toBe(EKcSupportRefusal.Failed);
        }
    );

    it.each([{}, { conversation: null }])(
        'SC-AUTH-164 — an answer without a conversation (%j) says the browser has none',
        async (answer: unknown) => {
            service.take('GetSupportConversation', answer);

            expect(await reasonOf(api.load())).toBe(EKcSupportRefusal.NoConversation);
        }
    );

    it.each(['unauthenticated', 'not_found'])('SC-AUTH-164 — the refusal %s says the browser has no conversation', async (code: string) => {
        service.refuse('GetSupportConversation', code);

        expect(await reasonOf(api.load())).toBe(EKcSupportRefusal.NoConversation);
    });

    it('SC-AUTH-155 — the feed asks in the stream type, gives the news and ends with the service', async () => {
        const heard: IKcSupport.News[] = [];
        const reading: Promise<void> = api.follow(new AbortController().signal, (news: IKcSupport.News): void => void heard.push(news));
        await Promise.resolve();
        service.say({});
        service.say({ visitorReadAt: '2026-12-10T09:42:00Z' });
        service.close();
        await reading;

        expect(service.calls[0].init).toMatchObject({
            credentials: 'include',
            headers: { 'Content-Type': 'application/connect+json' },
        });
        expect(heard).toEqual([
            { messages: [], readAt: '' },
            { messages: [], readAt: '2026-12-10T09:42:00Z' },
        ]);
    });

    it('SC-AUTH-155 — a feed that cannot be read gives its connection up', async () => {
        const piece: Uint8Array = new Uint8Array([0, 0, 0, 0, 1, 0x7b]);
        let signal: AbortSignal | null | undefined;
        Object.assign(globalThis, {
            fetch: (_: string, init: RequestInit): Promise<unknown> => {
                signal = init.signal;

                return Promise.resolve({
                    ok: true,
                    body: { getReader: (): unknown => ({ read: (): Promise<unknown> => Promise.resolve({ done: false, value: piece }) }) },
                });
            },
        });

        expect(await reasonOf(api.follow(new AbortController().signal, (): void => undefined))).toBeNull();
        expect(signal?.aborted).toBe(true);
    });

    it('SC-AUTH-157 — the feed that ends with a refusal fails with its reason', async () => {
        const reading: Promise<EKcSupportRefusal | null> = reasonOf(api.follow(new AbortController().signal, (): void => undefined));
        await Promise.resolve();
        service.close('not_found');

        expect(await reading).toBe(EKcSupportRefusal.NoConversation);
    });
});
