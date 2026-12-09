import { Clipboard } from '@angular/cdk/clipboard';
import { NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    ElementRef,
    inject,
    Injector,
    input,
    InputSignal,
    InputSignalWithTransform,
    booleanAttribute,
    model,
    ModelSignal,
    output,
    OutputEmitterRef,
    Signal,
    signal,
    viewChild,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { BooleanInput } from '@angular/cdk/coercion';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import {
    IRtAiPromptInput,
    IRtIcon,
    IRtThreadList,
    RT_KIT_LABELS,
    RtAiPromptInputComponent,
    RtButtonDirective,
    RtCopyValueComponent,
    RtEmptyStateComponent,
    RtIconButtonComponent,
    RtIconComponent,
    RtMessageComponent,
    RtPromptSuggestionComponent,
    RtSpinnerComponent,
    RtTagComponent,
    RtThreadListComponent,
    RtThreadListRowActionsDirective,
    RtThreadListRowDirective,
    TRtKitLabelMap,
} from '@rt-tools/ui-kit-v2';

import { nextAtBottom, pinToBottomDeferred } from '../chat/rt-chat-thread.logic';
import { RtAiChatAnswerComponent } from './answer/rt-ai-chat-answer.component';
import { RtAiChatCopyComponent } from './copy/rt-ai-chat-copy.component';
import { RtAiChatFailureComponent } from './failure/rt-ai-chat-failure.component';
import { readonlyFocusTarget } from './rt-ai-chat-focus.util';
import { IRtAiChatThreadRow, rtAiChatThreadRows } from './rt-ai-chat-thread-rows.util';
import { RtAiChatMessageExtraDirective } from './rt-ai-chat.directives';
import { IRtAiChat, RT_AI_CHAT_PREVIEW_ICONS } from './rt-ai-chat.model';
import { RtAiChatThreadActionsComponent } from './thread-actions/rt-ai-chat-thread-actions.component';

const BEM_BLOCK: string = 'rt-ai-chat';

/**
 * Панель ИИ-ассистента одним компонентом: шапка с действиями, лента вопросов и ответов с ходом
 * работы, пустой экран с подсказками, ошибка с номером обращения, поле сообщения и подпись под
 * ним; по кнопке «Conversations» — список бесед.
 *
 * Компонент презентационный: сообщения, ход работы, беседы и ошибка приходят входами, действия
 * уходят выходами. Вложения ответа — графики и прочее — приложение отдаёт шаблоном
 * `rtAiChatMessageExtra`.
 *
 * С входом `readonly` панель только читается: нет поля сообщения и действий, меняющих беседу.
 */
@Component({
    selector: 'rt-ai-chat',
    templateUrl: './rt-ai-chat.component.html',
    styleUrl: './rt-ai-chat.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // angular
        NgTemplateOutlet,

        // standalone components / directives
        BlockDirective,
        ElemDirective,
        ModDirective,
        RtAiChatAnswerComponent,
        RtAiChatCopyComponent,
        RtAiChatFailureComponent,
        RtAiChatThreadActionsComponent,
        RtButtonDirective,
        RtCopyValueComponent,
        RtEmptyStateComponent,
        RtIconButtonComponent,
        RtIconComponent,
        RtMessageComponent,
        RtAiPromptInputComponent,
        RtPromptSuggestionComponent,
        RtSpinnerComponent,
        RtTagComponent,
        RtThreadListComponent,
        RtThreadListRowActionsDirective,
        RtThreadListRowDirective,
    ],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtAiChatComponent {
    #atBottom: boolean = true;
    #lastScrollTop: number = 0;
    #forceScroll: boolean = false;

    readonly #injector: Injector = inject(Injector);
    readonly #clipboard: Clipboard = inject(Clipboard);
    readonly #host: ElementRef<HTMLElement> = inject(ElementRef);

    protected readonly composer: Signal<RtAiPromptInputComponent | undefined> = viewChild(RtAiPromptInputComponent);
    protected readonly backButton: Signal<ElementRef<HTMLElement> | undefined> = viewChild('back', { read: ElementRef });
    protected readonly feed: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('feed');

    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    protected readonly extraTemplate: Signal<RtAiChatMessageExtraDirective | undefined> = contentChild(RtAiChatMessageExtraDirective);

    /** Ответы, у которых человек раскрыл шаги. */
    protected readonly openRuns: WritableSignal<ReadonlySet<string>> = signal<ReadonlySet<string>>(new Set<string>());

    /** Нет доступа: приложение назвало причину, и писать в панель нельзя. */
    protected readonly unavailable: Signal<boolean> = computed((): boolean => this.unavailableNotice().trim() !== '');
    /** Писать нельзя — режим чтения или нет доступа: нет поля, «New conversation», фокус как в режиме чтения. */
    protected readonly locked: Signal<boolean> = computed((): boolean => this.readonly() || this.unavailable());
    /** Метка и сообщение режима чтения: при отсутствии доступа их место занимает плашка причины. */
    protected readonly readonlySign: Signal<boolean> = computed((): boolean => this.readonly() && !this.unavailable());
    protected readonly titleText: Signal<string> = computed((): string => this.title() || this.t().aiTitle);
    /** Пустой экран без своих текстов приложения: в режиме чтения он не зовёт задать вопрос. */
    protected readonly emptyTitleText: Signal<string> = computed(
        (): string => this.emptyTitle() || (this.readonly() ? this.t().chatEmptyThread : this.t().aiEmptyTitle)
    );
    protected readonly emptyDescriptionText: Signal<string> = computed(
        (): string => this.emptyDescription() || (this.readonly() ? '' : this.t().aiEmptyText)
    );
    /** Карточки готовых вопросов пустого экрана: читателю отправлять нечего. */
    protected readonly suggestionCards: Signal<readonly string[]> = computed((): readonly string[] =>
        this.readonly() ? [] : this.suggestions()
    );
    /** Есть что нарисовать над строкой беседы: удаление или меню. Пустой шаблон оставил бы подложку. */
    protected readonly hasRowActions: Signal<boolean> = computed((): boolean => !this.readonly() || this.threadMenu());
    /** Подпись под полем; без доступа поля нет, и кадр подписи не рисует. */
    protected readonly disclaimerText: Signal<string> = computed((): string =>
        this.unavailable() ? '' : (this.disclaimer() ?? this.t().aiDisclaimer)
    );

    protected readonly disclaimerAbove: Signal<boolean> = computed((): boolean => this.disclaimerPosition() === 'above');

    /** Значение признака одних значков на шапке: только материальный набор, свой — без признака. */
    protected readonly headerIconSign: Signal<IRtIcon.Preset | null> = computed((): IRtIcon.Preset | null =>
        this.headerIconPreset() === 'material' ? 'material' : null
    );

    protected readonly hasThreads: Signal<boolean> = computed((): boolean => this.threads() !== null);

    /** Список бесед стоит колонкой слева: на весь экран, когда беседы есть. */
    protected readonly isThreadColumn: Signal<boolean> = computed((): boolean => this.fullScreen() && this.hasThreads());

    /** Список бесед стоит на месте ленты: в узкой панели по кнопке «Conversations». */
    protected readonly isThreadPage: Signal<boolean> = computed(
        (): boolean => this.threadsOpen() && this.hasThreads() && !this.isThreadColumn()
    );

    protected readonly isEmpty: Signal<boolean> = computed(
        (): boolean => !this.loading() && !this.messages().length && this.error() === null
    );

    /** Строка поиска по беседам: подсвечивает совпадения и меняет подпись пустого списка. */
    protected readonly threadQuery: WritableSignal<string> = signal<string>('');

    protected readonly threadRows: Signal<readonly IRtAiChatThreadRow[]> = computed((): readonly IRtAiChatThreadRow[] =>
        rtAiChatThreadRows(this.threads() ?? [], this.threadQuery())
    );

    /** Пустой список: без поиска — «бесед нет», с поиском — подпись списка «ничего не найдено». */
    protected readonly threadsEmptyText: Signal<string> = computed((): string => (this.threadQuery() ? '' : this.t().aiNoThreads));

    /** Заголовок беседы над лентой; пусто — строки нет. */
    public readonly title: InputSignal<string> = input<string>('');

    /** Вторая строка шапки — обычно название беседы. Пусто — не рисуется. */
    public readonly subtitle: InputSignal<string> = input<string>('');

    public readonly messages: InputSignal<readonly IRtAiChat.Message[]> = input<readonly IRtAiChat.Message[]>([]);

    /** Готовые вопросы пустого экрана. */
    public readonly suggestions: InputSignal<readonly string[]> = input<readonly string[]>([]);

    public readonly emptyTitle: InputSignal<string> = input<string>('');

    public readonly emptyDescription: InputSignal<string> = input<string>('');

    /** Подсказка в поле сообщения; пусто — подпись поля кита. */
    public readonly placeholder: InputSignal<string> = input<string>('');

    /** Подпись под полем сообщения; `null` — подпись кита, пустая строка — без подписи. */
    public readonly disclaimer: InputSignal<string | null> = input<string | null>(null);

    /** Где стоит подпись: под полем, а где места под ним нет — над полем. */
    public readonly disclaimerPosition: InputSignal<IRtAiPromptInput.HintPosition> = input<IRtAiPromptInput.HintPosition>('below');

    /** Подпись модели в ряду поля. Пусто — кнопки модели нет. */
    public readonly model: InputSignal<string> = input<string>('');

    /** Подпись усилия в ряду поля. Пусто — кнопки усилия нет. */
    public readonly effort: InputSignal<string> = input<string>('');

    /** Подпись режима в ряду поля. Пусто — кнопки режима нет. */
    public readonly mode: InputSignal<string> = input<string>('');

    /** Потраченная доля лимита в процентах. `null` — кольца расхода нет. */
    public readonly usage: InputSignal<number | null> = input<number | null>(null);

    /** Подсказка кольца расхода: доля и дата сброса словами приложения. */
    public readonly usageHint: InputSignal<string> = input<string>('');

    /** Вопросы очереди: полоса над полем сообщения. Пустой список — полосы нет. */
    public readonly queue: InputSignal<readonly IRtAiPromptInput.QueueItem[]> = input<readonly IRtAiPromptInput.QueueItem[]>([]);

    /** Подпись шапки очереди со счётом. Пусто — подпись кита «Queued · N». */
    public readonly queueLabel: InputSignal<string> = input<string>('');

    /** Ответ пишется: поле сообщения в режиме остановки, подсказки и новая беседа выключены. */
    public readonly sending: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Беседа загружается: крутилка, пока сообщений нет. */
    public readonly loading: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly error: InputSignal<IRtAiChat.RunError | null> = input<IRtAiChat.RunError | null>(null);

    /** Беседы; `null` — кнопки «Conversations» нет. */
    public readonly threads: InputSignal<readonly IRtAiChat.Thread[] | null> = input<readonly IRtAiChat.Thread[] | null>(null);

    public readonly activeThreadId: InputSignal<string | null> = input<string | null>(null);

    public readonly threadsLoading: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly threadsFetching: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly threadsHasMore: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** @deprecated Задайте `emptyPreviewGlyphs`; вход `emptyPreviewIcons` снимается задачей RT-3836. */
    public readonly emptyPreviewIcons: InputSignal<readonly IRtIcon.Name[]> = input<readonly IRtIcon.Name[]>(RT_AI_CHAT_PREVIEW_ICONS);
    /** Глифы строк-превью пустого списка бесед; побеждают `emptyPreviewIcons`. */
    public readonly emptyPreviewGlyphs: InputSignal<readonly string[] | null> = input<readonly string[] | null>(null);

    /** Кнопка «Full screen» в шапке. */
    public readonly fullScreenable: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Кнопка закрытия в шапке. */
    public readonly closable: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /**
     * Только чтение: нет поля сообщения, «New conversation», оценки, «Ask again» прерванного ответа,
     * готовых вопросов и удаления беседы. Режим назван меткой в шапке и сообщением на месте поля.
     * Повтор после ошибки, копирование и список бесед остаются.
     */
    public readonly readonly: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Почему писать нельзя, словами приложения; непустой текст встаёт плашкой `warning` на место поля (см. `locked`). */
    public readonly unavailableNotice: InputSignal<string> = input<string>('');

    /**
     * Действия строки беседы меню «More actions» вместо кнопки удаления: «Copy ID» кладёт id беседы
     * в буфер, «Delete» отдаёт `deleteThread` без подтверждения — его показывает приложение.
     */
    public readonly threadMenu: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Подпись автора «You» в пузыре вопроса. Выключенная, она не попадает на страницу вовсе: токен
     * спрятал бы её только от глаз, а диктор читал бы её по-прежнему.
     */
    public readonly questionAuthor: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /** Кнопка копирования текста под вопросом и в строке действий ответа. */
    public readonly copyable: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /**
     * Набор рисунков значков шапки. `'material'` ставит на шапку признак одних значков
     * `data-rt-icon-preset`: значки рисуются материальным набором, токены и остальной вид — свои.
     * Признак значок читает после первой отрисовки, поэтому вход задаётся до неё. Дефолт `'base'`.
     */
    public readonly headerIconPreset: InputSignal<IRtIcon.Preset> = input<IRtIcon.Preset>('base');

    /** Черновик в поле сообщения. */
    public readonly draft: ModelSignal<string> = model<string>('');

    /** Список бесед открыт на месте ленты. */
    public readonly threadsOpen: ModelSignal<boolean> = model<boolean>(false);

    public readonly fullScreen: ModelSignal<boolean> = model<boolean>(false);

    /** Вопрос ушёл: набранный или выбранная подсказка. */
    public readonly send: OutputEmitterRef<string> = output<string>();

    public readonly stop: OutputEmitterRef<void> = output<void>();

    public readonly retry: OutputEmitterRef<void> = output<void>();

    /** Нажато «спросить снова» прерванного ответа — id этого ответа. Кит сам ничего не отправляет. */
    public readonly askAgain: OutputEmitterRef<string> = output<string>();

    /** Нажато «спросить ещё раз» в строке сбоя под вопросом — id этого вопроса. Кит сам ничего не отправляет. */
    public readonly questionRetry: OutputEmitterRef<string> = output<string>();

    public readonly newThread: OutputEmitterRef<void> = output<void>();

    public readonly closed: OutputEmitterRef<void> = output<void>();

    public readonly selectThread: OutputEmitterRef<string> = output<string>();

    public readonly deleteThread: OutputEmitterRef<string> = output<string>();

    public readonly searchThreads: OutputEmitterRef<string> = output<string>();

    public readonly loadMoreThreads: OutputEmitterRef<void> = output<void>();

    public readonly feedbackChange: OutputEmitterRef<IRtAiChat.FeedbackChange> = output<IRtAiChat.FeedbackChange>();

    /**
     * Нажата кнопка карточки ссылки. Событие уходит внутри обработчика нажатия: новую вкладку
     * браузер разрешает открыть, только пока клик ещё идёт. Переход делает приложение.
     */
    public readonly linkOpen: OutputEmitterRef<IRtAiChat.LinkOpen> = output<IRtAiChat.LinkOpen>();

    /**
     * Нажат источник с адресом. Событие уходит внутри обработчика нажатия, как `linkOpen`. Адрес
     * открывает приложение, предварительно проверив его схему.
     */
    public readonly sourceOpen: OutputEmitterRef<IRtAiChat.SourceOpen> = output<IRtAiChat.SourceOpen>();

    /** Нажата кнопка модели, усилия или режима в ряду поля: что она открывает, решает приложение. */
    public readonly controlPicked: OutputEmitterRef<IRtAiPromptInput.Control> = output<IRtAiPromptInput.Control>();

    /** Нажата корзина вопроса очереди: идентификатор вопроса. Очередь меняет приложение. */
    public readonly queueRemove: OutputEmitterRef<string> = output<string>();

    /** Сохранена правка вопроса очереди: идентификатор и новый текст. */
    public readonly queueEdit: OutputEmitterRef<IRtAiPromptInput.QueueEdit> = output<IRtAiPromptInput.QueueEdit>();

    constructor() {
        afterRenderEffect((): void => {
            this.messages();
            this.error();
            this.loading();
            this.isThreadPage();
            const el: HTMLElement | undefined = this.feed()?.nativeElement;
            if (el === undefined) {
                return;
            }
            if (this.#forceScroll || this.#atBottom) {
                el.scrollTop = el.scrollHeight;
                this.#atBottom = true;
                pinToBottomDeferred(
                    (): HTMLElement | undefined => this.feed()?.nativeElement,
                    (): boolean => this.#atBottom
                );
            }
            this.#forceScroll = false;
        });
    }

    /**
     * Фокус в поле сообщения после отрисовки: приложению — после своих действий вне панели. В режиме
     * чтения поля нет, и вызов ничего не делает.
     */
    public focusComposer(): void {
        afterNextRender((): void => this.composer()?.focus(), { injector: this.#injector });
    }

    protected onFeedScroll(): void {
        const el: HTMLElement | undefined = this.feed()?.nativeElement;
        if (el === undefined) {
            return;
        }
        this.#atBottom = nextAtBottom(this.#atBottom, this.#lastScrollTop, el);
        this.#lastScrollTop = el.scrollTop;
    }

    protected onSubmitted(value: IRtAiPromptInput.SubmitPayload): void {
        const text: string = value.text.trim();
        if (!text) {
            return;
        }
        // Вопрос во время ответа уходит в очередь, а не в ленту: ленту, которую читают выше, не дёргать.
        this.#forceScroll = !this.sending();
        this.send.emit(text);
    }

    protected onSuggestion(text: string): void {
        this.#forceScroll = true;
        this.send.emit(text);
    }

    protected onToggleRun(messageId: string, open: boolean): void {
        this.openRuns.update((ids: ReadonlySet<string>): ReadonlySet<string> => {
            const next: Set<string> = new Set<string>(ids);
            if (open) {
                next.add(messageId);
            } else {
                next.delete(messageId);
            }
            return next;
        });
    }

    protected onFeedback(message: IRtAiChat.AssistantMessage, feedback: Exclude<IRtAiChat.Feedback, null>): void {
        this.feedbackChange.emit({ messageId: message.id, feedback: message.feedback === feedback ? null : feedback });
    }

    protected onLinkOpen(message: IRtAiChat.AssistantMessage, press: IRtAiChat.LinkPress): void {
        this.linkOpen.emit({ messageId: message.id, url: press.url, newTab: press.newTab });
    }

    protected onSourceOpen(message: IRtAiChat.AssistantMessage, press: IRtAiChat.SourcePress): void {
        this.sourceOpen.emit({ messageId: message.id, url: press.url, title: press.title });
    }

    protected onToggleThreads(): void {
        this.threadsOpen.set(!this.threadsOpen());

        if (this.threadsOpen()) {
            afterNextRender((): void => this.backButton()?.nativeElement.querySelector('button')?.focus(), { injector: this.#injector });
        } else {
            this.#focusAfterThreads();
        }
    }

    protected onNewThread(): void {
        this.newThread.emit();
        this.#focusAfterThreads();
    }

    protected onStop(): void {
        this.stop.emit();
        this.#focusAfterThreads();
    }

    protected onToggleFullScreen(): void {
        this.fullScreen.set(!this.fullScreen());
    }

    protected onSearchThreads(query: string): void {
        this.threadQuery.set(query);
        this.searchThreads.emit(query);
    }

    protected onSelectThread(id: IRtThreadList.TRowId): void {
        this.threadsOpen.set(false);
        this.#forceScroll = true;
        this.selectThread.emit(String(id));
        this.#focusAfterThreads(String(id));
    }

    protected onCopyThreadId(id: string): void {
        this.#clipboard.copy(id);
    }

    /** Фокус после действия панели: в поле сообщения, а в режиме чтения — по `readonlyFocusTarget`. */
    #focusAfterThreads(chosen: string | null = null): void {
        // Режим читается после отрисовки: приложение меняет его вместе с действием.
        afterNextRender(
            (): void =>
                (this.locked() ? readonlyFocusTarget(this.#host.nativeElement, this.threadRows(), chosen) : this.composer())?.focus(),
            { injector: this.#injector }
        );
    }
}
