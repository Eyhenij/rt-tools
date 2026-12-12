import { conversationAnswer, KcSupportServiceFake, messageAnswer, SUPPORT_SERVICE } from '../../testing/kc-support-service';
import { KcSupportApi } from './kc-support-api';
import { IKcSupportListener, KcSupportFeed } from './kc-support-feed';

const REPLY: unknown = messageAnswer('m-2', 'Ответ', '2026-12-10T09:41:00Z', true);

type TListenerMock = { [METHOD in keyof IKcSupportListener]: jest.Mock };

let service: KcSupportServiceFake;
let listener: TListenerMock;
let feed: KcSupportFeed;

async function pass(ms: number = 0): Promise<void> {
    await jest.advanceTimersByTimeAsync(ms);
}

function readings(): number {
    return service.callsOf('StreamSupportConversation').length;
}

describe('KcSupportFeed', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        service = new KcSupportServiceFake();
        service.take('GetSupportConversation', conversationAnswer([REPLY]));
        listener = { hear: jest.fn(), catchUp: jest.fn(), lose: jest.fn() };
        feed = new KcSupportFeed(new KcSupportApi(SUPPORT_SERVICE), listener);
        void feed.run();
    });

    afterEach(() => {
        feed.stop();
        jest.useRealTimers();
    });

    it('SC-AUTH-155 — what came before the feed opened is caught up with once, by its first frame', async () => {
        await pass();
        service.say({});
        service.say({ messages: [REPLY] });
        await pass();

        expect(listener.hear).toHaveBeenCalledTimes(2);
        expect(listener.catchUp).toHaveBeenCalledTimes(1);
    });

    it('SC-AUTH-155 — a broken connection is replaced by a new one that starts on a whole frame', async () => {
        await pass();
        service.break();
        await pass(1_000);
        expect(readings()).toBe(2);
        expect(listener.catchUp).toHaveBeenCalledTimes(1);

        service.say({ messages: [REPLY] });
        await pass();
        expect(listener.hear).toHaveBeenCalledTimes(1);
    });

    it('SC-AUTH-155 — a feed silent for a minute is read anew, a quiet one that breathes is not', async () => {
        await pass();
        for (let beat: number = 0; beat < 4; beat += 1) {
            service.say({});
            await pass(25_000);
        }
        expect(readings()).toBe(1);

        await pass(61_000);
        expect(readings()).toBe(2);
    });

    it('SC-AUTH-155 — the pause between the attempts grows to half a minute', async () => {
        service.refuse('StreamSupportConversation', 'unavailable');
        await pass();
        service.break();
        const moments: number[] = [];
        for (let second: number = 1; second <= 121; second += 1) {
            const before: number = readings();
            await pass(1_000);
            if (readings() > before) {
                moments.push(second);
            }
        }

        expect(moments).toEqual([1, 3, 7, 15, 31, 61, 91, 121]);
    });

    it('SC-AUTH-155 — a feed that opens and breaks at once is asked more and more rarely too', async () => {
        for (let second: number = 0; second < 60; second += 1) {
            service.say({});
            service.break();
            await pass(1_000);
        }

        expect(readings()).toBeLessThanOrEqual(7);
    });

    it('SC-AUTH-155 — a feed that lived a minute is asked again at once', async () => {
        service.refuse('StreamSupportConversation', 'unavailable');
        await pass();
        service.break();
        await pass(20_000);
        service.restore('StreamSupportConversation');
        await pass(30_000);
        const asked: number = readings();
        for (let beat: number = 0; beat < 3; beat += 1) {
            await pass(25_000);
            service.say({});
        }
        service.break();
        await pass(1_000);

        expect(readings()).toBe(asked + 1);
    });

    it('SC-AUTH-157 — a conversation no longer ours ends the feed', async () => {
        await pass();
        service.close('not_found');
        await pass(60_000);

        expect(listener.lose).toHaveBeenCalledTimes(1);
        expect(readings()).toBe(1);
    });

    it('SC-AUTH-157 — a conversation lost during a break ends the feed too', async () => {
        await pass();
        service.refuse('GetSupportConversation', 'unauthenticated');
        service.break();
        await pass(60_000);

        expect(listener.lose).toHaveBeenCalledTimes(1);
        expect(readings()).toBe(1);
    });

    it('SC-AUTH-164 — a reload after a break answered without a conversation ends the feed', async () => {
        await pass();
        service.take('GetSupportConversation', {});
        service.break();
        await pass(60_000);

        expect(listener.lose).toHaveBeenCalledTimes(1);
        expect(readings()).toBe(1);
    });

    it('SC-AUTH-155 — a stopped feed tells nothing and asks nothing', async () => {
        await pass();
        feed.stop();
        await pass(120_000);

        expect(readings()).toBe(1);
        expect(listener.hear).not.toHaveBeenCalled();
        expect(listener.catchUp).not.toHaveBeenCalled();
        expect(listener.lose).not.toHaveBeenCalled();
    });
});
