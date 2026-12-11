import { afterNextRender, ChangeDetectionStrategy, Component, computed, inject, linkedSignal, Signal } from '@angular/core';
import { BreakpointsService } from '@rt-tools/ui-kit-v2';
import {
    ERtChatMessageStatus,
    ERtChatWidgetView,
    IRtChat,
    IRtChatWidget,
    RtChatWidgetCaptchaDirective,
    RtChatWidgetComponent,
} from '@rt-tools/ui-kit-v2/rich-editor';

import { KC_MESSAGES } from '../kc-i18n';
import { ISupportTexts, SUPPORT_LABEL_PROVIDERS, supportTextsOf } from './kc-support-texts';
import { EKcSupportDelivery, IKcSupport } from './kc-support.model';
import { EKcCaptchaTrouble, EKcLetterFailure, EKcSupportLoad, KcSupportStore } from './kc-support.store';
import { RtKcSupportCaptchaComponent } from './rt-kc-support-captcha.component';

const BEM_BLOCK: string = 'rt-kc-support';

/** How many quick questions stand under a conversation: they take one row, and the messages the rest. */
const QUESTIONS_OF_TALK: number = 2;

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
    readonly #language: string = inject(KC_MESSAGES).currentLanguage.languageTag;

    protected readonly store: KcSupportStore = inject(KcSupportStore);
    protected readonly texts: ISupportTexts = supportTextsOf(this.#language);

    /** Whether the window has been opened once: what it loads from outside waits for that. */
    protected readonly opened: Signal<boolean> = linkedSignal<boolean, boolean>({
        source: this.store.open,
        computation: (open: boolean, before?: { readonly value: boolean }): boolean => open || (before?.value ?? false),
    });

    protected readonly loading: Signal<boolean> = computed((): boolean => this.store.load() === EKcSupportLoad.Loading);

    protected readonly view: Signal<ERtChatWidgetView> = computed((): ERtChatWidgetView => {
        if (this.store.load() === EKcSupportLoad.Failed) {
            return ERtChatWidgetView.Unavailable;
        }

        return this.store.conversation() === null && !this.loading() ? ERtChatWidgetView.Intake : ERtChatWidgetView.Conversation;
    });

    /** While the conversation loads there is nowhere to ask a question. */
    protected readonly questions: Signal<readonly IRtChatWidget.QuickQuestion[]> = computed((): readonly IRtChatWidget.QuickQuestion[] => {
        const count: number = this.view() === ERtChatWidgetView.Conversation ? QUESTIONS_OF_TALK : this.texts.questions.length;

        return this.texts.questions
            .slice(0, this.loading() ? 0 : count)
            .map((text: string, id: number): IRtChatWidget.QuickQuestion => ({ id, text }));
    });

    protected readonly messages: Signal<readonly IRtChat.Message[]> = computed((): readonly IRtChat.Message[] =>
        (this.store.conversation()?.messages ?? []).map((message: IKcSupport.Message): IRtChat.Message => this.#shown(message))
    );

    protected readonly confirmEmail: Signal<string> = computed((): string => {
        const conversation: IKcSupport.Conversation | null = this.store.conversation();

        return conversation === null || conversation.emailConfirmed ? '' : this.texts.confirmEmail.replace('{0}', conversation.email);
    });

    protected readonly letterFailed: Signal<boolean> = computed((): boolean => this.store.letterFailure() === EKcLetterFailure.Other);

    protected readonly captchaError: Signal<string> = computed((): string => {
        const trouble: EKcCaptchaTrouble | null = this.store.captchaTrouble();
        if (trouble === EKcCaptchaTrouble.Missing) {
            return this.texts.captchaMissing;
        }

        return trouble !== null || this.store.letterFailure() === EKcLetterFailure.Captcha ? this.texts.captchaFailed : '';
    });

    /** On a narrow screen the chat opens from the card, and the corner of the window stays empty. */
    protected readonly narrow: Signal<boolean> = inject(BreakpointsService).belowNarrow;

    constructor() {
        afterNextRender((): void => void this.store.start());
    }

    /** A reply of the kit widget carries its id as it was given. */
    protected resend(message: IRtChat.Message): void {
        void this.store.resend(String(message.id));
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
        if (Number.isNaN(date.getTime())) {
            return '';
        }
        const today: boolean = date.toDateString() === new Date().toDateString();

        return new Intl.DateTimeFormat(this.#language, today ? { timeStyle: 'short' } : { dateStyle: 'short', timeStyle: 'short' }).format(
            date
        );
    }
}
