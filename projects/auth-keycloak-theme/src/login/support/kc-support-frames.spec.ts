import { feedFrame, KcSupportServiceFake } from '../../testing/kc-support-service';
import { frameOf, IKcSupportFrame, KcSupportFrames } from './kc-support-frames';

/** The bytes of several frames one after another. */
function joined(...frames: readonly Uint8Array[]): Uint8Array {
    return Uint8Array.from(frames.flatMap((frame: Uint8Array): number[] => Array.from(frame)));
}

describe('KcSupportFrames', () => {
    beforeEach(() => {
        // The fake brings the coders of bytes jsdom lacks.
        new KcSupportServiceFake();
    });

    it('SC-AUTH-155 — a piece of the feed may hold several frames', () => {
        const frames: IKcSupportFrame[] = new KcSupportFrames().push(
            joined(feedFrame({ one: 1 }), feedFrame({}), feedFrame({ end: 'да' }, 2))
        );

        expect(frames).toEqual([
            { last: false, body: { one: 1 } },
            { last: false, body: {} },
            { last: true, body: { end: 'да' } },
        ]);
    });

    it('SC-AUTH-155 — a frame cut at any byte is put together from its pieces', () => {
        const bytes: Uint8Array = joined(feedFrame({ text: 'привет' }), feedFrame({ text: 'ответ' }));
        for (let cut: number = 1; cut < bytes.length; cut += 1) {
            const reader: KcSupportFrames = new KcSupportFrames();
            const frames: IKcSupportFrame[] = [...reader.push(bytes.slice(0, cut)), ...reader.push(bytes.slice(cut))];

            expect(frames.map((frame: IKcSupportFrame): unknown => frame.body)).toEqual([{ text: 'привет' }, { text: 'ответ' }]);
        }
    });

    it('SC-AUTH-155 — the request of the feed is one frame around its body', () => {
        expect(Array.from(frameOf({}))).toEqual([0, 0, 0, 0, 2, 123, 125]);
    });
});
