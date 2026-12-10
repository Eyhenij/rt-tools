import { DOCUMENT } from '@angular/common';
import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    inject,
    Injector,
    Signal,
    signal,
    WritableSignal,
} from '@angular/core';
import { BreakpointsService } from '@rt-tools/ui-kit-v2';
import {
    ERtChatMessageStatus,
    ERtChatWidgetView,
    IRtChat,
    IRtChatWidget,
    RtChatWidgetCaptchaDirective,
    RtChatWidgetComponent,
} from '@rt-tools/ui-kit-v2/rich-editor';

import { KC_CONTEXT, TKcContext } from '../kc-context';
import { KC_MESSAGES } from '../kc-i18n';
import { ISupportTexts, SUPPORT_LABEL_PROVIDERS, supportTextsOf } from './kc-support-texts';
import { EKcSupportDelivery, IKcSupport } from './kc-support.model';
import { EKcLetterFailure, EKcSupportLoad, KcSupportStore } from './kc-support.store';
import { RtKcSupportCaptchaComponent } from './rt-kc-support-captcha.component';

const BEM_BLOCK: string = 'rt-kc-support';

/** How many quick questions stand under a conversation: they take one row, and the messages the rest. */
const QUESTIONS_OF_TALK: number = 2;

/** The first field of the sign-in form: the password where the login is hidden, none without a password form. */
const FIRST_FIELD: string = '[qa-dataid="kc-username"] input, [qa-dataid="kc-password"] input';

const STATUSES: Readonly<Record<EKcSupportDelivery, ERtChatMessageStatus>> = {
    [EKcSupportDelivery.Sending]: ERtChatMessageStatus.Sending,
    [EKcSupportDelivery.Sent]: ERtChatMessageStatus.Sent,
    [EKcSupportDelivery.Failed]: ERtChatMessageStatus.Failed,
};

/** The window of the support chat on an entry page: the chat widget of the kit over the state of the chat. */
@Component({
    selector: 'rt-kc-support',
    imports: [RtChatWidgetComponent, RtChatWidgetCaptchaDirective, RtKcSupportCaptchaComponent],
    templateUrl: './rt-kc-support.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [SUPPORT_LABEL_PROVIDERS],
    host: { class: BEM_BLOCK },
})
export class RtKcSupportComponent {
    readonly #context: TKcContext = inject(KC_CONTEXT);
    readonly #doc: Document = inject(DOCUMENT);
    readonly #injector: Injector = inject(Injector);
    readonly #language: string = inject(KC_MESSAGES).currentLanguage.languageTag;

    protected readonly store: KcSupportStore = inject(KcSupportStore);
    protected readonly texts: ISupportTexts = supportTextsOf(this.#language);

    /** Whether the window has been opened once: what it loads from outside waits for that. */
    protected readonly opened: WritableSignal<boolean> = signal<boolean>(false);

    protected readonly loading: Signal<boolean> = computed((): boolean => this.store.load() === EKcSupportLoad.Loading);

    protected readonly view: Signal<ERtChatWidgetView> = computed((): ERtChatWidgetView => {
        if (this.store.load() === EKcSupportLoad.Failed) {
            return ERtChatWidgetView.Unavailable;
        }

        return this.store.conversation() === null && !this.loading() ? ERtChatWidgetView.Intake : ERtChatWidgetView.Conversation;
    });

    protected readonly questions: Signal<readonly IRtChatWidget.QuickQuestion[]> = computed((): readonly IRtChatWidget.QuickQuestion[] =>
        this.texts.questions
            .slice(0, this.view() === ERtChatWidgetView.Conversation ? QUESTIONS_OF_TALK : undefined)
            .map((text: string, id: number): IRtChatWidget.QuickQuestion => ({ id, text }))
    );

    protected readonly messages: Signal<readonly IRtChat.Message[]> = computed((): readonly IRtChat.Message[] =>
        (this.store.conversation()?.messages ?? []).map((message: IKcSupport.Message): IRtChat.Message => this.#shown(message))
    );

    protected readonly confirmEmail: Signal<string> = computed((): string => {
        const conversation: IKcSupport.Conversation | null = this.store.conversation();

        return conversation === null || conversation.emailConfirmed ? '' : this.texts.confirmEmail.replace('{0}', conversation.email);
    });

    protected readonly letterFailed: Signal<boolean> = computed((): boolean => this.store.letterFailure() === EKcLetterFailure.Other);

    protected readonly captchaError: Signal<string> = computed((): string => {
        const why: EKcLetterFailure | null = this.store.letterFailure();

        if (why === EKcLetterFailure.CaptchaMissing) {
            return this.texts.captchaMissing;
        }

        return why === EKcLetterFailure.Captcha ? this.texts.captchaFailed : '';
    });

    /** On a narrow screen the chat opens from the card, and the corner of the window stays empty. */
    protected readonly narrow: Signal<boolean> = inject(BreakpointsService).belowNarrow;

    constructor() {
        afterNextRender((): void => void this.store.start());
        effect((): void => {
            if (this.store.open()) {
                this.opened.set(true);
            }
        });
    }

    /** A reply of the kit widget carries its id as it was given. */
    protected resend(message: IRtChat.Message): void {
        void this.store.resend(String(message.id));
    }

    /** The sign-in form stands on the sign-in page; from any other page the person goes there. */
    protected signIn(): void {
        if (this.#context.pageId !== 'login.ftl') {
            this.#doc.location.assign(this.#context.url.loginUrl);

            return;
        }
        this.store.show(false);
        // The window gives its focus back as it closes, so the field takes it after that.
        afterNextRender(
            (): void => {
                setTimeout((): void => this.#doc.querySelector<HTMLElement>(FIRST_FIELD)?.focus());
            },
            { injector: this.#injector }
        );
    }

    #shown(message: IKcSupport.Message): IRtChat.Message {
        return {
            id: message.id,
            author: message.fromSupport ? this.texts.support : this.texts.person,
            own: !message.fromSupport,
            text: message.text,
            createdAt: message.createdAt,
            dateLabel: this.#timeOf(message.createdAt),
            ...(message.fromSupport ? {} : { status: STATUSES[message.delivery] }),
        };
    }

    /** The time of a message of today, with its day for an older one. */
    #timeOf(createdAt: string): string {
        const date: Date = new Date(createdAt);
        const today: boolean = date.toDateString() === new Date().toDateString();

        return new Intl.DateTimeFormat(this.#language, today ? { timeStyle: 'short' } : { dateStyle: 'short', timeStyle: 'short' }).format(
            date
        );
    }
}
