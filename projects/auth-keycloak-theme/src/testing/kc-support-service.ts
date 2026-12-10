import { TextDecoder, TextEncoder } from 'node:util';

import { TThemeProperties } from '../login/kc-realm-entry';

/** The address and the key a page with the chat gets in a test. */
export const SUPPORT_SERVICE: string = 'https://support.example.com/rpc/support.v1.SupportService';
export const SUPPORT_PROPERTIES: TThemeProperties = {
    SUPPORT_API_BY_REALM: `rt=${SUPPORT_SERVICE}`,
    SUPPORT_CAPTCHA_BY_REALM: 'rt=site-key',
};

/** A call the page made of the service. */
export interface ISupportCall {
    readonly method: string;
    readonly body: unknown;
    readonly init: RequestInit;
}

type TPiece = { readonly done: boolean; readonly value?: Uint8Array };

/** One open feed: the pieces that wait for a reader, or the reader that waits for a piece. */
class Feed {
    readonly #pieces: Array<Promise<TPiece>> = [];
    #waiting: ((piece: Promise<TPiece>) => void) | null = null;

    public push(piece: TPiece): void {
        this.#give(Promise.resolve(piece));
    }

    /** The connection broke in the middle. */
    public break(): void {
        const broken: Promise<TPiece> = Promise.reject(new TypeError('connection lost'));
        broken.catch((): void => undefined);
        this.#give(broken);
    }

    public read(): Promise<TPiece> {
        return (
            this.#pieces.shift() ??
            new Promise((done: (next: Promise<TPiece>) => void): void => {
                this.#waiting = done;
            })
        );
    }

    #give(piece: Promise<TPiece>): void {
        if (this.#waiting === null) {
            this.#pieces.push(piece);

            return;
        }
        this.#waiting(piece);
        this.#waiting = null;
    }
}

/** A frame of the feed the way the service writes it: a byte of flags, four of the length, the body. */
export function feedFrame(body: unknown, flags: number = 0): Uint8Array {
    const text: Uint8Array = new TextEncoder().encode(JSON.stringify(body));
    const frame: Uint8Array = new Uint8Array(5 + text.length);
    frame[0] = flags;
    new DataView(frame.buffer).setUint32(1, text.length);
    frame.set(text, 5);

    return frame;
}

/**
 * The support service of a test. It answers the calls of the page the way the Connect protocol
 * answers them in JSON: a taken call by its body, a refused one by an error status with a code.
 */
export class KcSupportServiceFake {
    readonly #answers: Map<string, { ok: boolean; body: unknown }> = new Map<string, { ok: boolean; body: unknown }>();
    readonly #feeds: Feed[] = [];

    public readonly calls: ISupportCall[] = [];

    constructor() {
        // jsdom has neither the network nor the coders of bytes.
        Object.assign(globalThis, {
            TextDecoder,
            TextEncoder,
            fetch: (address: string, init: RequestInit): Promise<unknown> => this.#respond(address, init),
        });
        this.refuse('GetSupportConversation', 'unauthenticated');
    }

    public take(method: string, body: unknown): void {
        this.#answers.set(method, { ok: true, body });
    }

    public refuse(method: string, code: string): void {
        this.#answers.set(method, { ok: false, body: { code, message: 'refused' } });
    }

    /** The service answers the call the way it did before it refused. */
    public restore(method: string): void {
        this.#answers.delete(method);
    }

    /** The service writes into every open feed. */
    public say(body: unknown): void {
        this.#feeds.forEach((feed: Feed): void => feed.push({ done: false, value: feedFrame(body) }));
    }

    /** The service closes every open feed, with a refusal or without. */
    public close(code?: string): void {
        this.#feeds.splice(0).forEach((feed: Feed): void => {
            feed.push({ done: false, value: feedFrame(code === undefined ? {} : { error: { code } }, 2) });
            feed.push({ done: true });
        });
    }

    /** The connection of every open feed is lost. */
    public break(): void {
        this.#feeds.splice(0).forEach((feed: Feed): void => feed.break());
    }

    public callsOf(method: string): ISupportCall[] {
        return this.calls.filter((call: ISupportCall): boolean => call.method === method);
    }

    #respond(address: string, init: RequestInit): Promise<unknown> {
        const method: string = address.slice(SUPPORT_SERVICE.length + 1);
        this.calls.push({ method, init, body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body });
        if (method === 'StreamSupportConversation' && !this.#answers.has(method)) {
            const feed: Feed = new Feed();
            this.#feeds.push(feed);
            init.signal?.addEventListener('abort', (): void => feed.break());

            return Promise.resolve({ ok: true, body: { getReader: (): Feed => feed } });
        }
        const answer: { ok: boolean; body: unknown } | undefined = this.#answers.get(method);

        return answer === undefined
            ? Promise.reject(new TypeError('no connection'))
            : Promise.resolve({ ok: answer.ok, body: null, json: (): Promise<unknown> => Promise.resolve(answer.body) });
    }
}

/** A conversation as the service writes it: an empty value is left out. */
export function conversationAnswer(messages: readonly unknown[], more: Readonly<Record<string, unknown>> = {}): unknown {
    return { conversation: { email: 'anna@example.com', emailConfirmed: true, messages, ...more } };
}

/** A message as the service writes it. */
export function messageAnswer(id: string, text: string, createdAt: string, fromSupport: boolean = false): unknown {
    return { id, text, createdAt, ...(fromSupport ? { fromSupport } : {}) };
}
