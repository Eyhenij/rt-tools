import { DOCUMENT } from '@angular/common';
import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    effect,
    ElementRef,
    inject,
    signal,
    Signal,
    viewChild,
    WritableSignal,
} from '@angular/core';
import { ThemeService } from '@rt-tools/ui-kit-v2';

import { KC_MESSAGES } from '../kc-i18n';
import { EKcLetterFailure, KcSupportStore } from './kc-support.store';
import { ETurnstileTheme, ITurnstileApi, whenTurnstileReady } from './kc-turnstile';

const BEM_BLOCK: string = 'rt-kc-support-captcha';

/** The robot check of the first letter. It hands its token to the chat and is passed anew when the chat spent it. */
@Component({
    selector: 'rt-kc-support-captcha',
    templateUrl: './rt-kc-support-captcha.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: BEM_BLOCK },
})
export class RtKcSupportCaptchaComponent {
    readonly #store: KcSupportStore = inject(KcSupportStore);
    readonly #theme: ThemeService = inject(ThemeService);
    readonly #language: string = inject(KC_MESSAGES).currentLanguage.languageTag;
    readonly #doc: Document = inject(DOCUMENT);

    readonly #api: WritableSignal<ITurnstileApi | null> = signal<ITurnstileApi | null>(null);

    /** The check drawn now, and the round of the chat it was drawn in. */
    #widget: string | null = null;
    #left: boolean = false;

    protected readonly place: Signal<ElementRef<HTMLElement>> = viewChild.required<ElementRef<HTMLElement>>('place');

    constructor() {
        inject(DestroyRef).onDestroy((): void => {
            this.#left = true;
            this.#clear();
        });
        afterNextRender((): void => void this.#load());
        // A spent token and a switch of the page theme both draw the check anew.
        effect((): void => {
            this.#store.captchaRound();
            const theme: ETurnstileTheme = this.#theme.isDark() ? ETurnstileTheme.Dark : ETurnstileTheme.Light;
            const api: ITurnstileApi | null = this.#api();
            if (api !== null) {
                this.#draw(api, theme);
            }
        });
    }

    async #load(): Promise<void> {
        const view: (Window & typeof globalThis) | null = this.#doc.defaultView;
        const api: ITurnstileApi | null = view === null ? null : await whenTurnstileReady(view);
        if (this.#left) {
            return;
        }
        if (api === null) {
            this.#store.captchaFailed(EKcLetterFailure.CaptchaMissing);
        }
        this.#api.set(api);
    }

    #draw(api: ITurnstileApi, theme: ETurnstileTheme): void {
        this.#clear();
        try {
            this.#widget = api.render(this.place().nativeElement, {
                theme,
                sitekey: this.#store.settings?.captchaKey ?? '',
                language: this.#language.toLowerCase(),
                size: 'flexible',
                callback: (token: string): void => this.#store.captchaPassed(token),
                'expired-callback': (): void => this.#store.captchaToken.set(''),
                'error-callback': (): void => this.#store.captchaFailed(EKcLetterFailure.CaptchaBroken),
            });
        } catch {
            // The script refuses a key it does not know, and without its check no letter goes.
            this.#store.captchaFailed(EKcLetterFailure.CaptchaMissing);
        }
    }

    #clear(): void {
        if (this.#widget !== null) {
            this.#api()?.remove(this.#widget);
            this.#widget = null;
        }
    }
}
