/** One message of the feed. The service closes a feed by a last frame, which may carry its refusal. */
export interface IKcSupportFrame {
    readonly last: boolean;
    readonly body: unknown;
}

/** A frame starts with a byte of flags and four bytes of the body length, the highest byte first. */
const HEAD: number = 5;
const LAST_FLAG: number = 0b10;

/** The request of the feed: one frame around the body. */
export function frameOf(body: unknown): Uint8Array<ArrayBuffer> {
    const text: Uint8Array = new TextEncoder().encode(JSON.stringify(body));
    const frame: Uint8Array<ArrayBuffer> = new Uint8Array(HEAD + text.length);
    new DataView(frame.buffer).setUint32(1, text.length);
    frame.set(text, HEAD);

    return frame;
}

/** The whole frames of a feed, taken from the pieces it arrives in: a piece may end inside a frame. */
export class KcSupportFrames {
    #rest: Uint8Array<ArrayBuffer> = new Uint8Array();

    public push(piece: Uint8Array): IKcSupportFrame[] {
        const joined: Uint8Array<ArrayBuffer> = new Uint8Array(this.#rest.length + piece.length);
        joined.set(this.#rest);
        joined.set(piece, this.#rest.length);
        const frames: IKcSupportFrame[] = [];
        let start: number = 0;
        while (joined.length - start >= HEAD) {
            const end: number = start + HEAD + new DataView(joined.buffer, start + 1, HEAD - 1).getUint32(0);
            if (joined.length < end) {
                break;
            }
            frames.push({
                // The protocol keeps the flags of a frame as the bits of one byte.
                // eslint-disable-next-line no-bitwise
                last: (joined[start] & LAST_FLAG) !== 0,
                body: JSON.parse(new TextDecoder().decode(joined.slice(start + HEAD, end))),
            });
            start = end;
        }
        this.#rest = joined.slice(start);

        return frames;
    }
}
