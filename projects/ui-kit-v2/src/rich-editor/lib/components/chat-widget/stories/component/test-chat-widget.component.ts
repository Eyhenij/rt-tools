import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import { BooleanInput } from '@angular/cdk/coercion';
import {
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    signal,
    ChangeDetectionStrategy,
    Component,
    Injectable,
    InputSignal,
    InputSignalWithTransform,
    Injector,
    Signal,
    WritableSignal,
} from '@angular/core';

import { toObservable } from '@angular/core/rxjs-interop';

import { map, Observable } from 'rxjs';

import { StoryPresetsComponent } from '../../../../../../showcase/story-presets.component';
import { ERtChatMessageStatus, IRtChat } from '../../../chat/rt-chat.model';
import { RtChatWidgetCaptchaDirective } from '../../rt-chat-widget-captcha.directive';
import { RtChatWidgetComponent } from '../../rt-chat-widget.component';
import { ERtChatWidgetView, IRtChatWidget } from '../../rt-chat-widget.model';

/** Состояния макета «Chat Widget» в том порядке, в каком они стоят в наборе Figma. */
export enum ETestChatWidgetState {
    Collapsed = 'collapsed',
    CollapsedUnread = 'collapsed unread',
    Intake = 'intake',
    IntakeSending = 'intake sending',
    IntakeFailed = 'intake failed',
    Captcha = 'captcha',
    CaptchaFailed = 'captcha failed',
    Loading = 'loading',
    Empty = 'empty',
    Conversation = 'conversation',
    SendFailed = 'send failed',
    Unavailable = 'unavailable',
    SignIn = 'sign in',
    SignedIn = 'signed in',
    SignedInEmpty = 'signed in empty',
    ConfirmEmail = 'confirm email',
}

/** Ширина кадра: 1440 — окно в углу, 768 и 375 — во весь экран (порог 1080). */
export enum ETestChatWidgetWidth {
    Desktop = 1440,
    Tablet = 768,
    Phone = 375,
}

/** Что показывает история: кадр ширины макета или пару наборов оформления. */
export type TTestChatWidgetPart = 'frame' | 'presets';

/**
 * Кадр половины пары: окно 400 на 600 с кнопкой под ним и отступом от угла. Ширина макета в паре
 * не нужна — сравнивается окрас, а не место на странице.
 */
const PRESET_FRAME: Readonly<{ width: number; height: number }> = { width: 480, height: 712 };

/** Время постоянное: вычисленное на месте, оно уводило бы кадр каждый день. */
const NOW: string = '2026-03-14T12:40:00.000Z';

/** Подпись времени у реплики: в макете только время, дату потребитель не показывает. */
const TIME: string = '12:40';

const PEER: string = 'Анна Смирнова';

/** Адрес вымышленный: текст плашки пишет приложение. */
const CONFIRM_EMAIL: string = 'Мы отправили ссылку на anna@example.com. Подтвердите почту — и разговор сохранится в вашей учётной записи.';

const QUESTIONS: readonly IRtChatWidget.QuickQuestion[] = [
    { id: 1, text: 'Сколько стоит?' },
    { id: 2, text: 'Как подключить канал?' },
    { id: 3, text: 'Как попробовать демо?' },
];

function thread(failed: boolean): IRtChat.Message[] {
    return [
        { id: 1, author: PEER, own: false, text: 'Добрый день! Можно заехать на час раньше?', createdAt: NOW, dateLabel: TIME },
        {
            id: 2,
            author: 'Вы',
            own: true,
            status: failed ? ERtChatMessageStatus.Failed : ERtChatMessageStatus.Read,
            text: 'Здравствуйте! Да, дом будет готов к 13:00.',
            createdAt: NOW,
            dateLabel: TIME,
        },
        { id: 3, author: PEER, own: false, text: 'Спасибо, отлично!', createdAt: NOW, dateLabel: TIME },
    ];
}

/** Разговор вошедшего: поддержка знает его по имени. */
const SIGNED_IN_THREAD: readonly IRtChat.Message[] = [
    {
        id: 1,
        author: 'Поддержка',
        own: false,
        text: 'Здравствуйте, Анна! Второй канал подключается в настройках организации.',
        createdAt: NOW,
        dateLabel: TIME,
    },
    {
        id: 2,
        author: 'Вы',
        own: true,
        status: ERtChatMessageStatus.Read,
        text: 'Спасибо! А тариф для этого менять нужно?',
        createdAt: NOW,
        dateLabel: TIME,
    },
    { id: 3, author: 'Поддержка', own: false, text: 'Нет, он входит в ваш тариф.', createdAt: NOW, dateLabel: TIME },
];

/** Первое письмо человека, чья почта ещё не подтверждена. */
const FIRST_MESSAGE: readonly IRtChat.Message[] = [
    {
        id: 1,
        author: 'Вы',
        own: true,
        status: ERtChatMessageStatus.Read,
        text: 'Здравствуйте! Сколько стоит подключение второго канала?',
        createdAt: NOW,
        dateLabel: TIME,
    },
];

/** Подменный наблюдатель порогов: окно во весь экран в кадре 375 не зависит от ширины окна витрины. */
@Injectable()
class TestNarrowObserver {
    readonly #injector: Injector = inject(Injector);

    public readonly narrow: WritableSignal<boolean> = signal<boolean>(false);

    public observe(): Observable<BreakpointState> {
        return toObservable(this.narrow, { injector: this.#injector }).pipe(
            map((matches: boolean): BreakpointState => ({ matches, breakpoints: {} }))
        );
    }
}

/**
 * Виджет чата в кадре ширины макета. Кадр — коробка с `transform`: окно и кнопка закреплены по окну
 * браузера, а в коробке с преобразованием они встают в её угол, как на странице этой ширины.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-chat-widget',
    templateUrl: './test-chat-widget.component.html',
    styleUrl: './test-chat-widget.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [TestNarrowObserver, { provide: BreakpointObserver, useExisting: TestNarrowObserver }],
    imports: [NgTemplateOutlet, RtChatWidgetComponent, RtChatWidgetCaptchaDirective, StoryPresetsComponent],
})
export class TestRtChatWidgetComponent {
    protected readonly State: typeof ETestChatWidgetState = ETestChatWidgetState;

    protected readonly confirmEmail: string = CONFIRM_EMAIL;

    protected readonly questions: readonly IRtChatWidget.QuickQuestion[] = QUESTIONS;

    /**
     * Кадр занимает холст и не шире ширины макета: холст Storybook уже 1440, и кадр в пикселях макета
     * давал прокрутку по обеим осям. Размер снимка задаёт окно, объявленное у истории.
     */
    protected readonly frameWidth: Signal<string> = computed((): string => {
        if (this.part() === 'presets') {
            return `${PRESET_FRAME.width}px`;
        }
        return this.width() === ETestChatWidgetWidth.Desktop ? '100%' : `${this.width()}px`;
    });

    protected readonly frameHeight: Signal<string> = computed((): string =>
        this.part() === 'presets' ? `${PRESET_FRAME.height}px` : '100vh'
    );

    protected readonly open: Signal<boolean> = computed(
        (): boolean => this.state() !== ETestChatWidgetState.Collapsed && this.state() !== ETestChatWidgetState.CollapsedUnread
    );

    protected readonly view: Signal<ERtChatWidgetView> = computed((): ERtChatWidgetView => {
        const conversation: readonly ETestChatWidgetState[] = [
            ETestChatWidgetState.Loading,
            ETestChatWidgetState.Empty,
            ETestChatWidgetState.Conversation,
            ETestChatWidgetState.SendFailed,
            ETestChatWidgetState.ConfirmEmail,
        ];
        if (conversation.includes(this.state())) {
            return ERtChatWidgetView.Conversation;
        }

        return this.state() === ETestChatWidgetState.Unavailable ? ERtChatWidgetView.Unavailable : ERtChatWidgetView.Intake;
    });

    /** Вошедший: вид остаётся «форма», а окно показывает переписку. */
    protected readonly signedIn: Signal<boolean> = computed(
        (): boolean => this.state() === ETestChatWidgetState.SignedIn || this.state() === ETestChatWidgetState.SignedInEmpty
    );

    protected readonly messages: Signal<readonly IRtChat.Message[]> = computed((): readonly IRtChat.Message[] => {
        switch (this.state()) {
            case ETestChatWidgetState.Empty:
            case ETestChatWidgetState.Loading:
            case ETestChatWidgetState.SignedInEmpty:
                return [];
            case ETestChatWidgetState.SignedIn:
                return SIGNED_IN_THREAD;
            case ETestChatWidgetState.ConfirmEmail:
                return FIRST_MESSAGE;
            default:
                return thread(this.state() === ETestChatWidgetState.SendFailed);
        }
    });

    protected readonly captcha: Signal<boolean> = computed(
        (): boolean => this.state() === ETestChatWidgetState.Captcha || this.state() === ETestChatWidgetState.CaptchaFailed
    );

    public readonly state: InputSignal<ETestChatWidgetState> = input<ETestChatWidgetState>(ETestChatWidgetState.Conversation);

    public readonly part: InputSignal<TTestChatWidgetPart> = input<TTestChatWidgetPart>('frame');

    public readonly width: InputSignal<ETestChatWidgetWidth> = input<ETestChatWidgetWidth>(ETestChatWidgetWidth.Desktop);

    /** Круглая кнопка в углу: без неё окно открывает страница. */
    public readonly launcher: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /** Свой значок шапки и кнопки; пустой оставляет пузырь. */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    constructor() {
        // Порог окна во весь экран берётся у ширины кадра, а не у окна витрины.
        const observer: TestNarrowObserver = inject(TestNarrowObserver);
        effect((): void => observer.narrow.set(this.part() === 'frame' && this.width() !== ETestChatWidgetWidth.Desktop));
    }
}
