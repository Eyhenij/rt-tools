import { computed, DestroyRef, inject, Service, signal, Signal, WritableSignal } from '@angular/core';

import { KC_CONTEXT, TKcContext } from '../kc-context';
import { KC_MESSAGES } from '../kc-i18n';
import { KcSupportApi, refusalBy } from './kc-support-api';
import { IKcSupportListener, KcSupportFeed } from './kc-support-feed';
import { IKcSupportSettings, supportSettingsOf } from './kc-support-settings';
import { EKcSupportDelivery, EKcSupportRefusal, IKcSupport, laterOf, supportUnreadOf, withFresh } from './kc-support.model';

/** Whether the conversation of this browser is known yet. */
export enum EKcSupportLoad {
    Loading = 'loading',
    Ready = 'ready',
    Failed = 'failed',
}

/** Why the first letter did not go out. */
export enum EKcLetterFailure {
    /** The robot check did not pass. */
    Captcha = 'captcha',
    /** The check itself broke; it may still pass by itself. */
    CaptchaBroken = 'captcha-broken',
    /** The robot check did not load at all: only another page load asks for it again. */
    CaptchaMissing = 'captcha-missing',
    Other = 'other',
}

/** What the person typed into the form of the first letter. */
export type TKcTypedLetter = Pick<IKcSupport.Letter, 'name' | 'email' | 'message'>;

/**
 * The chat of the entry page: the conversation of this browser, what is unread in it and what is
 * on its way. The window and the headset button of the card read it, and it calls the service.
 */
@Service()
export class KcSupportStore {
    readonly #context: TKcContext = inject(KC_CONTEXT);
    readonly #locale: string = inject(KC_MESSAGES).currentLanguage.languageTag;

    /** Null where the login node names no support service for the realm: then there is no chat. */
    public readonly settings: IKcSupportSettings | null = supportSettingsOf(this.#context.properties, this.#context.realm.name);

    readonly #api: KcSupportApi | null = this.settings === null ? null : new KcSupportApi(this.settings.service);

    readonly #conversation: WritableSignal<IKcSupport.Conversation | null> = signal<IKcSupport.Conversation | null>(null);
    readonly #load: WritableSignal<EKcSupportLoad> = signal<EKcSupportLoad>(EKcSupportLoad.Loading);
    readonly #open: WritableSignal<boolean> = signal<boolean>(false);
    readonly #sending: WritableSignal<boolean> = signal<boolean>(false);
    readonly #letterFailure: WritableSignal<EKcLetterFailure | null> = signal<EKcLetterFailure | null>(null);
    readonly #captchaRound: WritableSignal<number> = signal<number>(0);

    readonly #listener: IKcSupportListener = {
        hear: (news: IKcSupport.News): void => this.#hear(news),
        catchUp: (conversation: IKcSupport.Conversation): void => this.#take(conversation),
        lose: (): void => this.#forget(),
    };

    /** The feed of the conversation; none while there is no conversation. */
    #feed: KcSupportFeed | null = null;

    /** The number of the next message of this page, until the service gives it an id. */
    #own: number = 0;

    public readonly conversation: Signal<IKcSupport.Conversation | null> = this.#conversation.asReadonly();
    public readonly load: Signal<EKcSupportLoad> = this.#load.asReadonly();
    public readonly open: Signal<boolean> = this.#open.asReadonly();

    /** The first letter is on its way. */
    public readonly sending: Signal<boolean> = this.#sending.asReadonly();
    public readonly letterFailure: Signal<EKcLetterFailure | null> = this.#letterFailure.asReadonly();

    /** The robot check already passed; empty until then and after a token is spent. */
    public readonly captchaToken: WritableSignal<string> = signal<string>('');

    /** Grows when the robot check must be passed anew. */
    public readonly captchaRound: Signal<number> = this.#captchaRound.asReadonly();

    public readonly unread: Signal<number> = computed((): number => {
        const conversation: IKcSupport.Conversation | null = this.#conversation();

        return conversation === null || this.#open() ? 0 : supportUnreadOf(conversation);
    });

    constructor() {
        inject(DestroyRef).onDestroy((): void => this.#feed?.stop());
    }

    /** Asks the service for the conversation of this browser; also the way back from a failure. */
    public async start(): Promise<void> {
        if (this.#api === null) {
            return;
        }
        this.#load.set(EKcSupportLoad.Loading);
        try {
            this.#take(await this.#api.load());
        } catch (error) {
            if (refusalBy(error) === EKcSupportRefusal.NoConversation) {
                this.#forget();
            } else {
                this.#load.set(EKcSupportLoad.Failed);
            }
        }
    }

    public show(open: boolean): void {
        this.#open.set(open);
        this.#markRead();
    }

    public async sendLetter(typed: TKcTypedLetter): Promise<void> {
        if (this.#api === null || this.#sending()) {
            return;
        }
        this.#sending.set(true);
        this.#letterFailure.set(null);
        try {
            this.#take(await this.#api.start({ ...typed, locale: this.#locale, captchaToken: this.captchaToken() }));
        } catch (error) {
            await this.#letterRefused(refusalBy(error));
        } finally {
            // The service spends the token whatever it answered.
            this.renewCaptcha();
            this.#sending.set(false);
        }
    }

    /** The robot check passed, so what it complained of itself is over. */
    public captchaPassed(token: string): void {
        this.captchaToken.set(token);
        this.#letterFailure.update((why: EKcLetterFailure | null) => (why === EKcLetterFailure.CaptchaBroken ? null : why));
    }

    /** The robot check could not be loaded or passed. */
    public captchaFailed(why: EKcLetterFailure): void {
        this.captchaToken.set('');
        // A check that breaks anew does not take the place of the reason a letter was refused by.
        this.#letterFailure.update((shown: EKcLetterFailure | null) => (why === EKcLetterFailure.CaptchaBroken ? (shown ?? why) : why));
    }

    public renewCaptcha(): void {
        this.captchaToken.set('');
        this.#captchaRound.update((round: number): number => round + 1);
    }

    public async sendMessage(text: string): Promise<void> {
        this.#own += 1;
        await this.#deliver({
            text,
            id: `own-${this.#own}`,
            fromSupport: false,
            createdAt: new Date().toISOString(),
            delivery: EKcSupportDelivery.Sending,
        });
    }

    /** Sends a message that did not go out once more, unless the service has it already. */
    public async resend(id: string): Promise<void> {
        if (this.#api === null || this.#failedOne(id) === undefined) {
            return;
        }
        try {
            this.#take(await this.#api.load());
        } catch {
            // The conversation could not be read, so the message itself will tell whether it goes.
        }
        const message: IKcSupport.Message | undefined = this.#failedOne(id);
        if (message !== undefined) {
            await this.#deliver({ ...message, delivery: EKcSupportDelivery.Sending });
        }
    }

    #messageBy(id: string): IKcSupport.Message | undefined {
        return this.#conversation()?.messages.find((message: IKcSupport.Message): boolean => message.id === id);
    }

    #failedOne(id: string): IKcSupport.Message | undefined {
        const message: IKcSupport.Message | undefined = this.#messageBy(id);

        return message?.delivery === EKcSupportDelivery.Failed ? message : undefined;
    }

    async #deliver(message: IKcSupport.Message): Promise<void> {
        if (this.#api === null) {
            return;
        }
        this.#merge([message]);
        try {
            const taken: IKcSupport.Message = await this.#api.send(message.text, this.#locale);
            this.#replace(message.id, taken);
        } catch (error) {
            if (refusalBy(error) === EKcSupportRefusal.NoConversation) {
                this.#forget();

                return;
            }
            // The feed may have brought the message while its answer was being lost.
            if (this.#messageBy(message.id) !== undefined) {
                this.#merge([{ ...message, delivery: EKcSupportDelivery.Failed }]);
            }
        }
    }

    async #letterRefused(refusal: EKcSupportRefusal): Promise<void> {
        if (refusal === EKcSupportRefusal.AlreadyStarted) {
            // Another tab started it: the cookie is one for the browser.
            await this.start();

            return;
        }
        this.#letterFailure.set(refusal === EKcSupportRefusal.CaptchaFailed ? EKcLetterFailure.Captcha : EKcLetterFailure.Other);
    }

    /**
     * The conversation came from the service. What the page already shows stays in it: a message the
     * feed brought while the service was answering, and the ones still being sent.
     */
    #take(conversation: IKcSupport.Conversation): void {
        this.#conversation.update((shown: IKcSupport.Conversation | null): IKcSupport.Conversation => ({
            ...conversation,
            messages: withFresh(shown?.messages ?? [], conversation.messages),
            readAt: laterOf(shown?.readAt ?? '', conversation.readAt),
        }));
        this.#load.set(EKcSupportLoad.Ready);
        this.#markRead();
        this.#follow();
    }

    #forget(): void {
        this.#feed?.stop();
        this.#feed = null;
        this.#conversation.set(null);
        this.#load.set(EKcSupportLoad.Ready);
    }

    #follow(): void {
        if (this.#api !== null && this.#feed === null) {
            this.#feed = new KcSupportFeed(this.#api, this.#listener);
            void this.#feed.run();
        }
    }

    #merge(fresh: readonly IKcSupport.Message[]): void {
        this.#conversation.update((conversation: IKcSupport.Conversation | null): IKcSupport.Conversation | null =>
            conversation === null ? null : { ...conversation, messages: withFresh(conversation.messages, fresh) }
        );
    }

    /** The message on its way became the one the service took. */
    #replace(id: string, taken: IKcSupport.Message): void {
        this.#conversation.update((conversation: IKcSupport.Conversation | null): IKcSupport.Conversation | null => {
            const messages: IKcSupport.Message[] = (conversation?.messages ?? []).map((message: IKcSupport.Message): IKcSupport.Message =>
                message.id === id ? taken : message
            );

            return conversation === null ? null : { ...conversation, messages: withFresh(messages, [taken]) };
        });
    }

    /** The window shows the conversation, so its replies are read: here at once, on the service by a call. */
    #markRead(): void {
        const conversation: IKcSupport.Conversation | null = this.#conversation();
        if (this.#api === null || conversation === null || !this.#open() || supportUnreadOf(conversation) === 0) {
            return;
        }
        const last: string = conversation.messages.reduce(
            (latest: string, message: IKcSupport.Message): string => (message.fromSupport ? laterOf(latest, message.createdAt) : latest),
            conversation.readAt
        );
        this.#conversation.set({ ...conversation, readAt: last });
        // A lost mark costs one more dot on the next page, so its refusal is not shown.
        this.#api.markRead().catch((): void => undefined);
    }

    #hear(news: IKcSupport.News): void {
        this.#merge(news.messages);
        this.#conversation.update((conversation: IKcSupport.Conversation | null): IKcSupport.Conversation | null =>
            conversation === null ? null : { ...conversation, readAt: laterOf(conversation.readAt, news.readAt) }
        );
        this.#markRead();
    }
}
