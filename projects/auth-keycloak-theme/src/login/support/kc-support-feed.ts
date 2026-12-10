import { KcSupportApi, refusalBy } from './kc-support-api';
import { EKcSupportRefusal, IKcSupport } from './kc-support.model';

/** The pause before a broken feed is asked again: it doubles from the first to the last. */
const FIRST_PAUSE_MS: number = 1_000;
const LAST_PAUSE_MS: number = 30_000;

/** A feed that lived this long was a sound one, and the pauses after it start over. */
const SOUND_MS: number = 60_000;

/** Who the feed tells its news to. */
export interface IKcSupportListener {
    /** New messages or a moved mark of reading. */
    hear(news: IKcSupport.News): void;
    /** The conversation read whole: what was written while the feed was not being read comes with it. */
    catchUp(conversation: IKcSupport.Conversation): void;
    /** The service no longer gives the conversation to this browser. */
    lose(): void;
}

/** The feed of one conversation: it is read until the conversation is lost or the feed is stopped. */
export class KcSupportFeed {
    readonly #api: KcSupportApi;
    readonly #listener: IKcSupportListener;
    readonly #end: AbortController = new AbortController();

    #pause: number = FIRST_PAUSE_MS;

    constructor(api: KcSupportApi, listener: IKcSupportListener) {
        this.#api = api;
        this.#listener = listener;
    }

    public async run(): Promise<void> {
        let refusal: EKcSupportRefusal | null = await this.#read();
        while (!this.#end.signal.aborted) {
            if (refusal === EKcSupportRefusal.NoConversation) {
                this.#listener.lose();

                return;
            }
            await new Promise<void>((done: () => void): unknown => setTimeout(done, this.#pause));
            this.#pause = Math.min(this.#pause * 2, LAST_PAUSE_MS);
            refusal = (await this.#reload()) ?? (await this.#read());
        }
    }

    public stop(): void {
        this.#end.abort();
    }

    /** One reading of the feed, to its end; returns why it was refused, or null. */
    async #read(): Promise<EKcSupportRefusal | null> {
        if (this.#end.signal.aborted) {
            return null;
        }
        const opened: number = Date.now();
        let first: boolean = true;
        try {
            await this.#api.follow(this.#end.signal, (news: IKcSupport.News): void => {
                if (this.#end.signal.aborted) {
                    return;
                }
                this.#listener.hear(news);
                if (first) {
                    // What was written between the last reading of the conversation and the opening
                    // of the feed is in neither of them.
                    first = false;
                    void this.#reload();
                }
            });

            return null;
        } catch (error) {
            return refusalBy(error);
        } finally {
            if (Date.now() - opened >= SOUND_MS) {
                this.#pause = FIRST_PAUSE_MS;
            }
        }
    }

    async #reload(): Promise<EKcSupportRefusal | null> {
        if (this.#end.signal.aborted) {
            return null;
        }
        try {
            const conversation: IKcSupport.Conversation = await this.#api.load();
            if (!this.#end.signal.aborted) {
                this.#listener.catchUp(conversation);
            }

            return null;
        } catch (error) {
            return refusalBy(error);
        }
    }
}
