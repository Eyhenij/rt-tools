import { CdkTrapFocus } from '@angular/cdk/a11y';
import { BooleanInput } from '@angular/cdk/coercion';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import {
    afterNextRender,
    booleanAttribute,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    output,
    viewChild,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    Injector,
    InputSignal,
    InputSignalWithTransform,
    ModelSignal,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';

import { map } from 'rxjs';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';
import {
    IRtIconPlace,
    rtIconPlace,
    rtKitLabel,
    RtBadgeDirective,
    RtButtonDirective,
    RtEmptyStateComponent,
    RtFieldComponent,
    RtIconButtonComponent,
    RtIconComponent,
    RtInputComponent,
    RtMessageComponent,
    RtTextareaComponent,
} from '@rt-tools/ui-kit-v2';
import { IRtChat, RtChatComponent, RtChatFooterDirective } from '../chat';
import { RtChatWidgetCaptchaDirective } from './rt-chat-widget-captcha.directive';
import { canSendIntake, rtChatWidgetEmail, rtChatWidgetNotBlank, trimmedIntake, withQuickQuestion } from './rt-chat-widget.logic';
import { ERtChatWidgetView, IRtChatWidget } from './rt-chat-widget.model';

const BEM_BLOCK: string = 'rt-chat-widget';

/**
 * Порог окна во весь экран — `$rt-bp-lg` кита: на планшете и телефоне окно встаёт во весь экран,
 * плавающее окно 400 остаётся только рядом с широкой страницей.
 */
const FULLSCREEN_QUERY: string = '(max-width: 1079.98px)';

interface IIntakeForm {
    name: FormControl<string>;
    email: FormControl<string>;
    message: FormControl<string>;
}

/**
 * Виджет чата поддержки: круглая кнопка в углу и окно над ней. Тело окна — форма первого письма,
 * переписка на `rt-chat` или сбой загрузки; что показать, решает потребитель входом `view`. Сервера
 * виджет не знает: данные приходят входами, действия уходят выходами, проверку «я не робот» рисует
 * шаблон потребителя `rtChatWidgetCaptcha`.
 */
@Component({
    selector: 'rt-chat-widget',
    templateUrl: './rt-chat-widget.component.html',
    styleUrl: './rt-chat-widget.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // angular
        CdkTrapFocus,
        NgTemplateOutlet,
        ReactiveFormsModule,

        // rt-tools
        BlockDirective,
        ElemDirective,
        ModDirective,

        // components
        RtBadgeDirective,
        RtButtonDirective,
        RtChatComponent,
        RtChatFooterDirective,
        RtEmptyStateComponent,
        RtFieldComponent,
        RtIconButtonComponent,
        RtIconComponent,
        RtInputComponent,
        RtMessageComponent,
        RtTextareaComponent,
    ],
    host: {
        class: BEM_BLOCK,
        '[class.rt-chat-widget--open]': 'open()',
        '[class.rt-chat-widget--fullscreen]': 'fullscreen()',
        '[class.rt-chat-widget--no-launcher]': '!launcher()',
        '(keydown.escape)': 'close()',
    },
})
export class RtChatWidgetComponent {
    readonly #injector: Injector = inject(Injector);

    readonly #doc: Document = inject(DOCUMENT);

    /** Было ли окно открыто до этого изменения; `null` до первого: подъём фокус не трогает. */
    #wasOpen: boolean | null = null;

    /** Где стоял фокус до открытия: без кнопки запуска окно открывает приложение, и вернуться надо к нему. */
    #focusBefore: HTMLElement | null = null;

    readonly #defaults: Record<keyof IRtChatWidget.Labels, Signal<string>> = {
        open: rtKitLabel('chatWidgetOpen'),
        close: rtKitLabel('chatWidgetClose'),
        lead: rtKitLabel('chatWidgetLead'),
        quickLead: rtKitLabel('chatWidgetQuickLead'),
        name: rtKitLabel('chatWidgetName'),
        nameHint: rtKitLabel('chatWidgetNameHint'),
        email: rtKitLabel('chatWidgetEmail'),
        emailHint: rtKitLabel('chatWidgetEmailHint'),
        message: rtKitLabel('chatWidgetMessage'),
        messagePlaceholder: rtKitLabel('chatWidgetMessagePlaceholder'),
        submit: rtKitLabel('chatWidgetSubmit'),
        intakeFailed: rtKitLabel('chatWidgetIntakeFailed'),
        unavailable: rtKitLabel('chatWidgetUnavailable'),
        unavailableHint: rtKitLabel('chatWidgetUnavailableHint'),
        retry: rtKitLabel('chatWidgetRetry'),
        signInLead: rtKitLabel('chatWidgetSignInLead'),
        signIn: rtKitLabel('chatWidgetSignIn'),
    };

    readonly #defaultTitle: Signal<string> = rtKitLabel('chatWidgetTitle');

    readonly #unreadLabel: Signal<string> = rtKitLabel(
        'chatWidgetUnread',
        computed((): Record<string, number> => ({ count: this.unread() }))
    );

    /** Форма первого письма: её значение — источник реактивности кнопки «Отправить». */
    protected readonly intakeForm: FormGroup<IIntakeForm> = new FormGroup<IIntakeForm>({
        name: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, rtChatWidgetNotBlank] }),
        email: new FormControl<string>('', {
            nonNullable: true,
            validators: [Validators.required, rtChatWidgetNotBlank, rtChatWidgetEmail],
        }),
        message: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, rtChatWidgetNotBlank] }),
    });

    readonly #intake: Signal<IRtChatWidget.Intake> = toSignal(
        this.intakeForm.valueChanges.pipe(map((): IRtChatWidget.Intake => this.intakeForm.getRawValue())),
        {
            initialValue: this.intakeForm.getRawValue(),
        }
    );

    /** Окно: при открытии фокус встаёт в него, иначе он остался бы на спрятанной кнопке. */
    protected readonly panel: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('panel');

    /** Кнопка вызова: на неё возвращается фокус после закрытия окна. */
    protected readonly launcherButton: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('launcherButton');

    /** Сообщение о сбое первого письма: в окне 600 оно стоит под полями, ниже края прокрутки формы. */
    protected readonly intakeError: Signal<ElementRef<HTMLElement> | undefined> = viewChild('intakeError', { read: ElementRef });

    protected readonly captcha: Signal<RtChatWidgetCaptchaDirective | undefined> = contentChild(RtChatWidgetCaptchaDirective);

    protected readonly View: typeof ERtChatWidgetView = ERtChatWidgetView;

    /** Уже 1080 пикселей окно встаёт во весь экран без скругления, а кнопка прячется, пока оно открыто. */
    protected readonly fullscreen: Signal<boolean> = toSignal(
        inject(BreakpointObserver)
            .observe(FULLSCREEN_QUERY)
            .pipe(map((state: BreakpointState): boolean => state.matches)),
        { initialValue: false }
    );

    protected readonly titleText: Signal<string> = computed((): string => this.title() || this.#defaultTitle());

    /** Подписи с учётом переданных потребителем: своё важнее умолчания кита. */
    protected readonly text: Signal<IRtChatWidget.Labels> = computed((): IRtChatWidget.Labels => {
        const own: Partial<IRtChatWidget.Labels> = this.labels();
        const pick: (key: keyof IRtChatWidget.Labels) => string = (key: keyof IRtChatWidget.Labels): string =>
            own[key] || this.#defaults[key]();

        return {
            open: pick('open'),
            close: pick('close'),
            lead: pick('lead'),
            quickLead: pick('quickLead'),
            name: pick('name'),
            nameHint: pick('nameHint'),
            email: pick('email'),
            emailHint: pick('emailHint'),
            message: pick('message'),
            messagePlaceholder: pick('messagePlaceholder'),
            submit: pick('submit'),
            intakeFailed: pick('intakeFailed'),
            unavailable: pick('unavailable'),
            unavailableHint: pick('unavailableHint'),
            retry: pick('retry'),
            signInLead: pick('signInLead'),
            signIn: pick('signIn'),
        };
    });

    protected readonly canSubmit: Signal<boolean> = computed((): boolean =>
        canSendIntake(this.#intake(), { sending: this.sending(), blocked: this.submitBlocked() })
    );

    /** Что показывает тело окна: вошедшему форма не нужна, на её месте стоит переписка. */
    protected readonly shown: Signal<ERtChatWidgetView> = computed((): ERtChatWidgetView =>
        this.signedIn() && this.view() === ERtChatWidgetView.Intake ? ERtChatWidgetView.Conversation : this.view()
    );

    /** Значок шапки и закрытой кнопки: свой от приложения, без него — пузырь кита. */
    protected readonly sign: Signal<IRtIconPlace | null> = computed((): IRtIconPlace | null => rtIconPlace('comment', this.glyph(), false));

    /** Значок кнопки вызова: у открытого окна она его закрывает. */
    protected readonly launcherSign: Signal<IRtIconPlace | null> = computed((): IRtIconPlace | null =>
        this.open() ? rtIconPlace('close', null) : this.sign()
    );

    /** Имя кнопки вызова: число непрочитанных входит в него, подпись на обёртке читалка не озвучит. */
    protected readonly launcherLabel: Signal<string> = computed((): string => {
        if (this.open()) {
            return this.text().close;
        }

        return this.unread() ? `${this.text().open}. ${this.#unreadLabel()}` : this.text().open;
    });

    /** Открыто ли окно. Двусторонний: потребитель открывает окно сам, например по ссылке из письма. */
    public readonly open: ModelSignal<boolean> = model<boolean>(false);

    public readonly view: InputSignal<ERtChatWidgetView> = input<ERtChatWidgetView>(ERtChatWidgetView.Intake);

    /** Непрочитанные ответы: счётчик стоит на кнопке закрытого окна, ноль его прячет. */
    public readonly unread: InputSignal<number> = input<number>(0);

    public readonly title: InputSignal<string> = input<string>('');

    /** Строка о времени ответа под заголовком: её пишет потребитель, умолчания у неё нет. */
    public readonly status: InputSignal<string> = input<string>('');

    /** Имя значка шапки и закрытой кнопки вызова; пустое оставляет пузырь. */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    /** Стоит ли в углу кнопка вызова. Без неё окно открывает приложение входом `open`. */
    public readonly launcher: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /** Человек уже вошёл: вид «форма» показывает переписку, и первое письмо уходит выходом `send`. */
    public readonly signedIn: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Плашка над формой, которая зовёт войти; нажатие уходит выходом `signIn`. */
    public readonly signInPrompt: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Текст плашки «подтвердите почту» над перепиской: его пишет потребитель, пустой не показывается. */
    public readonly confirmEmail: InputSignal<string> = input<string>('');

    public readonly labels: InputSignal<Partial<IRtChatWidget.Labels>> = input<Partial<IRtChatWidget.Labels>>({});

    public readonly quickQuestions: InputSignal<readonly IRtChatWidget.QuickQuestion[]> = input<readonly IRtChatWidget.QuickQuestion[]>([]);

    /** Потребитель отправляет: письмо формы или ответ в переписке — кнопка и поле ответа ждут. */
    public readonly sending: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Отправка формы закрыта потребителем: проверка «я не робот» ещё не пройдена. */
    public readonly submitBlocked: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Первое письмо не ушло: поля остаются заполненными, под ними сообщение danger, «Отправить»
     * повторяет отправку. Пока идёт отправка, сообщение спрятано.
     */
    public readonly intakeFailed: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Текст сбоя проверки «я не робот»: пустой не показывается. */
    public readonly captchaError: InputSignal<string> = input<string>('');

    public readonly messages: InputSignal<readonly IRtChat.Message[]> = input<readonly IRtChat.Message[]>([]);

    /** Загрузка переписки: скелетоны ленты и загрузка кнопки «Попробовать снова». */
    public readonly loading: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly placeholder: InputSignal<string> = input<string>('');

    public readonly attachments: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly accept: InputSignal<string> = input<string>('');

    public readonly submitIntake: OutputEmitterRef<IRtChatWidget.Intake> = output<IRtChatWidget.Intake>();

    public readonly send: OutputEmitterRef<IRtChat.SendPayload> = output<IRtChat.SendPayload>();

    /** Быстрый вопрос, нажатый в переписке: в форме он ложится в поле сообщения и наружу не уходит. */
    public readonly ask: OutputEmitterRef<IRtChatWidget.QuickQuestion> = output<IRtChatWidget.QuickQuestion>();

    public readonly retryMessage: OutputEmitterRef<IRtChat.Message> = output<IRtChat.Message>();

    public readonly downloadAttachment: OutputEmitterRef<IRtChat.Attachment> = output<IRtChat.Attachment>();

    /** «Войти» в плашке над формой: вход открывает потребитель. */
    public readonly signIn: OutputEmitterRef<void> = output<void>();

    /** «Попробовать снова» в сбое загрузки: переписку загружает потребитель. */
    public readonly retry: OutputEmitterRef<void> = output<void>();

    constructor() {
        effect((): void => this.#onOpenChanged(this.open()));
        // Появившийся сбой прокручивает форму к себе: иначе человек видит поля и не видит, что письмо не ушло.
        effect((): void => this.intakeError()?.nativeElement.scrollIntoView?.({ block: 'nearest' }));
    }

    protected toggle(): void {
        this.open.update((open: boolean): boolean => !open);
    }

    protected askQuick(question: IRtChatWidget.QuickQuestion): void {
        if (this.shown() === ERtChatWidgetView.Conversation) {
            this.ask.emit(question);

            return;
        }

        const message: FormControl<string> = this.intakeForm.controls.message;
        message.setValue(withQuickQuestion(message.value, question.text));
    }

    protected submit(): void {
        if (!this.canSubmit()) {
            return;
        }

        this.submitIntake.emit(trimmedIntake(this.intakeForm.getRawValue()));
    }

    protected close(): void {
        this.open.set(false);
    }

    /**
     * Открытие ставит фокус на крестик окна, закрытие возвращает его на кнопку, а без кнопки — туда,
     * где он стоял: окно уходит под `inert`, и браузер сбросил бы фокус в начало страницы.
     */
    #onOpenChanged(next: boolean): void {
        if (this.#wasOpen !== null && next !== this.#wasOpen) {
            if (next) {
                this.#focusBefore = this.#doc.activeElement as HTMLElement | null;
            }
            const host: HTMLElement | undefined = (next ? this.panel() : this.launcherButton())?.nativeElement;
            const target: HTMLElement | null = host ? host.querySelector('button') : this.#focusToReturn();
            afterNextRender((): void => target?.focus(), { injector: this.#injector });
        }
        this.#wasOpen = next;
    }

    /** Куда вернуть фокус без кнопки: если человек уже ушёл в поле страницы, он там и остаётся. */
    #focusToReturn(): HTMLElement | null {
        const active: Element | null = this.#doc.activeElement;
        const leftPanel: boolean = active !== null && active !== this.#doc.body && this.panel()?.nativeElement.contains(active) === false;

        return leftPanel ? null : this.#focusBefore;
    }
}
