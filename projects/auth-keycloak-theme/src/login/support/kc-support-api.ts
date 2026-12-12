import { frameOf, IKcSupportFrame, KcSupportFrames } from './kc-support-frames';
import { conversationOf, EKcSupportRefusal, IKcSupport, newsOf, sentMessageOf, supportRefusalOf } from './kc-support.model';

/** How long one call may take; the feed has its own measure, the silence between two messages. */
const CALL_LIMIT_MS: number = 15_000;

/** The service writes into a silent feed every 25 seconds, so a longer silence means a lost connection. */
const FEED_SILENCE_MS: number = 60_000;

/** A call the support service refused or did not answer. */
export class KcSupportFailure extends Error {
    public readonly refusal: EKcSupportRefusal;

    constructor(refusal: EKcSupportRefusal) {
        super(`the support service refused: ${refusal}`);
        this.refusal = refusal;
    }
}

/** The reason of a failed call, whatever failed it. */
export function refusalBy(error: unknown): EKcSupportRefusal {
    return error instanceof KcSupportFailure ? error.refusal : EKcSupportRefusal.Failed;
}

/** The JSON of an answer, or null: a proxy may answer with a page of its own, and a connection may break midway. */
async function bodyOf(answer: Response): Promise<unknown> {
    try {
        return await answer.json();
    } catch {
        return null;
    }
}

function isJsonObject(value: unknown): value is object {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The last frame carries the refusal the feed ended with, or nothing. */
function takeFrame(frame: IKcSupportFrame, take: (news: IKcSupport.News) => void): void {
    if (!frame.last) {
        take(newsOf(frame.body));

        return;
    }
    const refusal: unknown = Reflect.get(Object(frame.body), 'error');
    if (refusal !== undefined) {
        throw new KcSupportFailure(supportRefusalOf(refusal));
    }
}

/**
 * The support service of a product, called from the entry page over the Connect protocol in JSON.
 * The right to a conversation lies in a cookie the page does not see, so every call carries it.
 */
export class KcSupportApi {
    readonly #service: string;

    constructor(service: string) {
        this.#service = service;
    }

    public async start(letter: IKcSupport.Letter): Promise<IKcSupport.Conversation> {
        return conversationOf(await this.#call('StartSupportConversation', letter, 'conversation'));
    }

    /** The field is optional: an answer without it says the browser has no conversation, as `not_found` does. */
    public async load(): Promise<IKcSupport.Conversation> {
        const read: unknown = await this.#call('GetSupportConversation', {});
        const conversation: unknown = isJsonObject(read) ? Reflect.get(read, 'conversation') : read;
        if (isJsonObject(read) && (conversation === undefined || conversation === null)) {
            throw new KcSupportFailure(EKcSupportRefusal.NoConversation);
        }
        if (!isJsonObject(conversation)) {
            throw new KcSupportFailure(EKcSupportRefusal.Failed);
        }

        return conversationOf(read);
    }

    public async send(text: string, locale: string): Promise<IKcSupport.Message> {
        return sentMessageOf(await this.#call('SendSupportMessage', { text, locale }, 'message'));
    }

    public async markRead(): Promise<void> {
        await this.#call('MarkSupportRead', {});
    }

    /** Reads the feed to its end. The end of a feed is no failure: the service closes it when it restarts. */
    public async follow(stop: AbortSignal, take: (news: IKcSupport.News) => void): Promise<void> {
        const own: AbortController = new AbortController();
        const end: () => void = (): void => own.abort();
        stop.addEventListener('abort', end);
        let silence: ReturnType<typeof setTimeout> = setTimeout(end, FEED_SILENCE_MS);
        try {
            const answer: Response = await this.#post('StreamSupportConversation', 'application/connect+json', frameOf({}), own.signal);
            if (!answer.ok || answer.body === null) {
                throw new KcSupportFailure(supportRefusalOf(await bodyOf(answer)));
            }
            const frames: KcSupportFrames = new KcSupportFrames();
            const reader: ReadableStreamDefaultReader<Uint8Array> = answer.body.getReader();
            let piece: ReadableStreamReadResult<Uint8Array> = await reader.read();
            while (!piece.done) {
                clearTimeout(silence);
                silence = setTimeout(end, FEED_SILENCE_MS);
                frames.push(piece.value).forEach((frame: IKcSupportFrame): void => takeFrame(frame, take));
                piece = await reader.read();
            }
        } finally {
            clearTimeout(silence);
            stop.removeEventListener('abort', end);
            // A frame that could not be read ends the reading, and the connection goes with it.
            end();
        }
    }

    /** One call; an answer without the field it is made for is no answer of the service. */
    async #call(method: string, body: unknown, field?: string): Promise<unknown> {
        const answer: Response = await this.#post(method, 'application/json', JSON.stringify(body), AbortSignal.timeout(CALL_LIMIT_MS));
        const read: unknown = await bodyOf(answer);
        if (!answer.ok || (field !== undefined && Reflect.get(Object(read), field) === undefined)) {
            throw new KcSupportFailure(supportRefusalOf(read));
        }

        return read;
    }

    async #post(method: string, type: string, body: BodyInit, signal: AbortSignal): Promise<Response> {
        try {
            return await fetch(`${this.#service}/${method}`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': type },
                body,
                signal,
            });
        } catch {
            throw new KcSupportFailure(EKcSupportRefusal.Failed);
        }
    }
}
