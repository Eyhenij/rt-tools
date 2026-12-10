import { BooleanInput } from '@angular/cdk/coercion';
import {
    afterRenderEffect,
    booleanAttribute,
    computed,
    contentChild,
    contentChildren,
    effect,
    inject,
    input,
    output,
    signal,
    viewChild,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    InputSignal,
    InputSignalWithTransform,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup } from '@angular/forms';

import {
    RtAiPromptInputComponent,
    rtLoadErrorView,
    IRtIcon,
    IRtLoadError,
    IRtServiceLogo,
    IRtIconPlace,
    rtIconPlace,
} from '@rt-tools/ui-kit-v2';
import { RT_KIT_LABELS, RT_KIT_LOCALE, rtKitLabel, TRtKitLabelKey, TRtKitLabelMap } from '@rt-tools/ui-kit-v2';
import { RtChatMessageActionsDirective, RtChatMessageButtonsDirective } from './rt-chat-message-actions.directive';
import {
    RtChatComposerBarDirective,
    RtChatComposerToolsDirective,
    RtChatEmptyDirective,
    RtChatErrorDirective,
    RtChatFooterDirective,
    RtChatHeaderActionsDirective,
} from './rt-chat-states.directive';
import { RT_CHAT_IMPORTS } from './rt-chat.imports';
import { RtMessageComposerComponent } from '../message-composer/rt-message-composer.component';
import { IRtMessageComposer } from '../message-composer/rt-message-composer.model';
import { TRtRichEditorToolbar } from '../rich-editor/rt-rich-editor.component';
import { rtChatCanSend } from './rt-chat-files.logic';
import { RtChatReplyFiles } from './rt-chat-reply-files';
import { rtChatDayLabels } from './rt-chat-days.logic';
import { IRtChatReplyFields, rtChatReadDraft, rtChatSyncReplyDisabled, rtChatWriteDraft } from './rt-chat-reply.logic';
import { RtChatThreadFollow } from './rt-chat-thread.logic';
import { typingDraft, RtChatTypingTracker } from './rt-chat-typing.logic';
import { ERtChatMessageStatus, IRtChat } from './rt-chat.model';

const BEM_BLOCK: string = 'rt-chat';

/** Ключ заглушки имени вложения, когда домен не отдал `fileName` (только URL). */
const ATTACHMENT_FALLBACK_KEY: TRtKitLabelKey = 'chatAttachmentFallback';

/**
 * Общий презентационный чат: тред сообщений + композер. История приходит готовым массивом
 * `IRtChat.Message[]`, отправка, обновление, скачивание и набор текста уходят наружу выходами;
 * стор и blob-загрузка остаются у потребителя. Композер держит свой `FormGroup`. Полноэкранный
 * режим — overlay внутри компонента (`--expanded`). Шапка рисуется, только когда включена хотя бы
 * одна из иконок `showRefresh`/`showExpand`: в диалогах своя header-обёртка.
 */
@Component({
    selector: 'rt-chat',
    templateUrl: './rt-chat.component.html',
    styleUrls: ['./rt-chat.component.scss', './rt-chat-messenger.scss', './rt-chat-translation.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [...RT_CHAT_IMPORTS],
    host: {
        class: BEM_BLOCK,
        '[class.rt-chat--expanded]': 'expanded()',
        '[class.rt-chat--fill]': 'fill()',
        '[class.rt-chat--messenger]': 'messenger()',
    },
})
export class RtChatComponent {
    /**
     * Дата форматируется по активной локали приложения, а не по `LOCALE_ID`: тот вычисляется на
     * подъёме и при смене языка на ходу оставил бы прежний формат. Данные локали для `DatePipe`
     * регистрирует приложение: без них пайп падает `Missing locale data`.
     */
    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    protected readonly locale: Signal<string> = inject(RT_KIT_LOCALE);

    readonly #follow: RtChatThreadFollow = new RtChatThreadFollow();

    /** Отрезок набора в поле ответа: наружу уходит одно «начал» и одно «перестал» на отрезок. */
    readonly #typingTracker: RtChatTypingTracker = new RtChatTypingTracker((typing: boolean): void => this.typing.emit(typing));

    /** Текущее значение композера — источник реактивности для `canSend`. */
    readonly #formValue: Signal<Partial<{ message: string; files: File[] }>>;

    /** Поле ответа того вида, который сейчас стоит: черновик читается и пишется через него. */
    readonly #replyFields: Signal<IRtChatReplyFields> = computed((): IRtChatReplyFields => ({
        messenger: this.promptReply(),
        rich: this.richComposer(),
        prompt: this.promptInput(),
        composer: this.messageComposer(),
        message: this.replyForm.controls.message,
        textarea: this.composerInputEl()?.nativeElement,
    }));

    /**
     * Скролл-контейнер треда — для автопрокрутки к последнему сообщению.
     * `viewChild` не работает на ES-private (`#`) поле, поэтому `protected`.
     */
    protected readonly thread: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('thread');

    /** Скрытый нативный input — открывается кнопкой-скрепкой внутри поля ввода. */
    protected readonly composerFileEl: Signal<ElementRef<HTMLInputElement> | undefined> =
        viewChild<ElementRef<HTMLInputElement>>('composerFileEl');

    /** Поля ответа трёх видов: метод `setDraft` пишет в то, которое сейчас стоит. */
    protected readonly composerInputEl: Signal<ElementRef<HTMLTextAreaElement> | undefined> =
        viewChild<ElementRef<HTMLTextAreaElement>>('composerInputEl');

    protected readonly messageComposer: Signal<RtMessageComposerComponent | undefined> = viewChild(RtMessageComposerComponent);

    protected readonly promptInput: Signal<RtAiPromptInputComponent | undefined> = viewChild(RtAiPromptInputComponent);

    protected readonly attachmentFallbackName: Signal<string> = rtKitLabel(ATTACHMENT_FALLBACK_KEY);

    /** Подписи с учётом того, что передал хозяин компонента: своё важнее умолчания */
    protected readonly titleText: Signal<string> = computed((): string => this.title() || this.#defaultTitle());
    protected readonly placeholderText: Signal<string> = computed((): string => this.placeholder() || this.#defaultPlaceholder());
    protected readonly emptyHintText: Signal<string> = computed((): string => this.emptyHint() || this.#defaultEmptyHint());

    readonly #defaultTitle: Signal<string> = rtKitLabel('chatTitle');
    readonly #defaultPlaceholder: Signal<string> = rtKitLabel('chatPlaceholder');
    readonly #defaultEmptyHint: Signal<string> = rtKitLabel('chatEmptyHint');

    /** Ошибка загрузки переписки: заголовок, подсказка и контекст своего шаблона. */
    protected readonly loadError: IRtLoadError.View = rtLoadErrorView(
        (): string | null => this.error(),
        (): string => this.errorDescription(),
        (): void => this.retry.emit(),
        'chatLoadError'
    );

    protected readonly MessageStatus: typeof ERtChatMessageStatus = ERtChatMessageStatus;

    /** Плейсхолдеры скелетонов треда при первичной загрузке. */
    protected readonly skeletonRows: readonly number[] = [1, 2, 3];

    /** Полноэкранный режим (overlay поверх страницы). */
    protected readonly expanded: WritableSignal<boolean> = signal<boolean>(false);

    protected readonly replyForm: FormGroup<{
        message: FormControl<string>;
        files: FormControl<File[]>;
    }> = new FormGroup({
        message: new FormControl<string>('', { nonNullable: true }),
        files: new FormControl<File[]>([], { nonNullable: true }),
    });

    readonly #replyFiles: RtChatReplyFiles = new RtChatReplyFiles(this.replyForm.controls.files);

    /** Композер заблокирован при загрузке/рефреше треда или отправке in-flight. */
    protected readonly composerDisabled: Signal<boolean> = computed((): boolean => this.loading() || this.fetching() || this.sending());

    /** Можно ли отправить: пустоту гасит выключенная кнопка, поле не подсвечивается ошибкой */
    protected readonly canSend: Signal<boolean> = computed((): boolean =>
        rtChatCanSend(this.composerDisabled(), this.#formValue(), this.attachments())
    );

    /** Поле ответа вида мессенджера: его ставит сам вид мессенджера или вход `promptComposer` */
    protected readonly promptReply: Signal<boolean> = computed((): boolean => this.messenger() || this.promptComposer());

    /** Подписи дней над первым сообщением каждого дня — только в виде мессенджера */
    protected readonly dayLabels: Signal<ReadonlyMap<number | string, string>> = computed((): ReadonlyMap<number | string, string> =>
        this.messenger() ? rtChatDayLabels(this.messages(), new Date(), this.locale()) : new Map<number | string, string>()
    );

    /** Показывать ли шапку: только когда включена хотя бы одна иконка. */
    protected readonly showHeader: Signal<boolean> = computed((): boolean => this.messenger() || this.showRefresh() || this.showExpand());

    /** Подпись кнопки fullscreen: тернарник в шаблоне переводом не покрыть. */
    protected readonly expandLabel: Signal<string> = rtKitLabel(
        computed((): TRtKitLabelKey => (this.expanded() ? 'chatCollapse' : 'chatExpand'))
    );

    /** Выбранные, но ещё не отправленные файлы — карточки над полем ввода. */
    protected readonly selectedFiles: Signal<File[]> = computed((): File[] => this.#formValue().files ?? []);

    /** Drop-зона активна при включённых вложениях, доступном ответе и свободном композере */
    protected readonly dropDisabled: Signal<boolean> = computed(
        (): boolean => !this.attachments() || !this.canReply() || this.composerDisabled()
    );

    /** Файлы drop для rich-композера; классический композер принимает drop в свой `replyForm` */
    protected readonly droppedFiles: WritableSignal<File[] | null> = this.#replyFiles.dropped;

    /** Шаблон действий у реплики `<ng-template rtChatMessageActions>`; не объявлен — кнопки нет */
    protected readonly messageActions: Signal<RtChatMessageActionsDirective | undefined> = contentChild(RtChatMessageActionsDirective);

    /** Кнопки у реплики перед меню `<ng-template rtChatMessageButtons>`; не объявлены — кнопок нет */
    protected readonly messageButtons: Signal<RtChatMessageButtonsDirective | undefined> = contentChild(RtChatMessageButtonsDirective);

    /** Свои виды заглушек: `<ng-template rtChatEmpty>` и `<ng-template rtChatError>`. */
    protected readonly emptyTemplate: Signal<RtChatEmptyDirective | undefined> = contentChild(RtChatEmptyDirective);
    protected readonly errorTemplate: Signal<RtChatErrorDirective | undefined> = contentChild(RtChatErrorDirective);

    /** Слоты-шаблоны: рисуются только в своей ветке, все по порядку записи. */
    protected readonly headerActionSlots: Signal<readonly RtChatHeaderActionsDirective[]> = contentChildren(RtChatHeaderActionsDirective);
    protected readonly composerBarSlots: Signal<readonly RtChatComposerBarDirective[]> = contentChildren(RtChatComposerBarDirective);
    protected readonly composerToolSlots: Signal<readonly RtChatComposerToolsDirective[]> = contentChildren(RtChatComposerToolsDirective);
    protected readonly footerSlots: Signal<readonly RtChatFooterDirective[]> = contentChildren(RtChatFooterDirective);

    protected readonly emptyPlace: Signal<IRtIconPlace | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIconPlace | null => rtIconPlace(this.emptyIcon(), this.emptyGlyph(), false)
    );

    /** История сообщений (consumer уже смаппил из доменной модели). */
    public readonly messages: InputSignal<readonly IRtChat.Message[]> = input<readonly IRtChat.Message[]>([]);

    /** Первичная загрузка — скелетоны вместо треда. */
    public readonly loading: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Рефреш при наличии данных — тред остаётся, композер дизейблится. */
    public readonly fetching: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Доступна ли отправка (иначе вместо композера — note с причиной). */
    public readonly canReply: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Причина блокировки ответа — note под тредом. */
    public readonly replyBlockReason: InputSignal<string | null> = input<string | null>(null);

    /** Отправка in-flight — спиннер/дизейбл на кнопке. */
    public readonly sending: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Подписи по умолчанию приходят пустыми и переводятся ниже: значение
     * `input()` вычисляется при создании компонента, и готовый перевод застыл бы
     * на языке, активном в этот момент.
     */
    public readonly placeholder: InputSignal<string> = input<string>('');

    public readonly title: InputSignal<string> = input<string>('');

    /**
     * Знак канала разговора (сайт, мессенджер) слева от заголовка шапки: круг `rt-service-logo`
     * размера `xs`. Шапку сам не создаёт — как и `title`, рисуется только в ней.
     */
    public readonly sign: InputSignal<IRtServiceLogo.Item | null> = input<IRtServiceLogo.Item | null>(null);

    /** Строка под заголовком шапки: канал и контакт собеседника; пустая не показывается. */
    public readonly subtitle: InputSignal<string> = input<string>('');

    /** Подсказка заглушки без переписки; пустая — подпись кита. */
    public readonly emptyHint: InputSignal<string> = input<string>('');

    /** Заголовок заглушки без переписки; пустой не показывается. */
    public readonly emptyTitle: InputSignal<string> = input<string>('');

    /** Иконка заглушки без переписки. @deprecated Задайте `emptyGlyph`; снимается задачей RT-3836. */
    public readonly emptyIcon: InputSignal<IRtIcon.Name> = input<IRtIcon.Name>('comments');

    /** Ошибка загрузки переписки: не null — вместо ленты и поля ответа стоит ошибка. */
    public readonly error: InputSignal<string | null> = input<string | null>(null);
    /** Значок пустого чата строкой, побеждает `emptyIcon`. */
    public readonly emptyGlyph: InputSignal<string | null> = input<string | null>(null);

    /** Подсказка под заголовком ошибки; пустая — подпись кита. */
    public readonly errorDescription: InputSignal<string> = input<string>('');

    /** Есть ли тред (иначе стоит заглушка без переписки). */
    public readonly hasThread: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Включить загрузку файлов в композере. */
    public readonly attachments: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** `accept` для file-input (`.pdf,.doc,...`). */
    public readonly accept: InputSignal<string> = input<string>('');

    /**
     * Компактный композер (`rt-message-composer`): авто-растущая textarea над
     * разделителем + ряд иконок (прикрепить слева, отправить справа) вместо
     * классического вертикального стека. По умолчанию выключен.
     */
    public readonly richComposer: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Rich-текст в композере (Quill delta). Требует `richComposer` — форматирование
     * живёт только в компактном композере. Отправка уходит delta-каналом.
     */
    public readonly formatting: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Набор кнопок rich-редактора (проброс до `rt-rich-editor` через композер). */
    public readonly formattingToolbar: InputSignal<TRtRichEditorToolbar> = input<TRtRichEditorToolbar>('full');

    /**
     * Растягивать чат на всю высоту контейнера: тред занимает свободное место,
     * композер прижат к низу. По умолчанию выключен (тред с фикс. max-height).
     * Требует, чтобы родитель давал высоту (flex-цепочка).
     */
    public readonly fill: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Вид мессенджера: без подписи автора, свой пузырь цвета действия, время без даты, над
     * сообщениями дня — его подпись, поле ответа в одну строку с рядом кнопок под ним.
     */
    public readonly messenger: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Поле ответа вида мессенджера (большое поле, скрепка и круглая кнопка внутри рамки) при обычных
     * пузырях: подпись автора, свой пузырь серый, время с датой. С `messenger` ничего не меняет.
     */
    public readonly promptComposer: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly showRefresh: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Показать иконку expand (fullscreen) в шапке. */
    public readonly showExpand: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Отправка сообщения (+файлы) — consumer вызывает свой store/api. */
    public readonly send: OutputEmitterRef<IRtChat.SendPayload> = output<IRtChat.SendPayload>();

    /** Клик refresh — consumer перетягивает тред. */
    public readonly refresh: OutputEmitterRef<void> = output<void>();

    /** Нажата «Повторить» на ошибке загрузки — потребитель загружает переписку заново. */
    public readonly retry: OutputEmitterRef<void> = output<void>();

    /** Клик по вложению — consumer качает blob своим api; шаблон зовёт выход прямо, без релея. */
    public readonly downloadFile: OutputEmitterRef<IRtChat.Message> = output<IRtChat.Message>();

    /** Клик по карточке вложения из `attachments[]` — консюмер качает по `publicId`. */
    public readonly downloadAttachment: OutputEmitterRef<IRtChat.Attachment> = output<IRtChat.Attachment>();

    /** Набор текста в поле ответа: `true` — отрезок начался, `false` — кончился. */
    public readonly typing: OutputEmitterRef<boolean> = output<boolean>();

    /** Строка о том, что печатает вторая сторона, поверх низа ленты; пустая прячет плашку. */
    public readonly typingText: InputSignal<string> = input<string>('');

    /** Смена fullscreen-состояния. */
    public readonly expandedChange: OutputEmitterRef<boolean> = output<boolean>();

    public readonly deleteMessage: OutputEmitterRef<IRtChat.Message> = output<IRtChat.Message>();

    /** Повторная отправка своего сообщения со статусом `failed`. */
    public readonly retryMessage: OutputEmitterRef<IRtChat.Message> = output<IRtChat.Message>();

    /** Нажата кнопка «Показать перевод» под репликой: текст реплики меняет приложение. */
    public readonly showTranslation: OutputEmitterRef<IRtChat.Message> = output<IRtChat.Message>();

    /**
     * Есть ли у реплики действия потребителя — гейт кнопки «…» у неё.
     *
     * Не задан — точка действий показывается у каждой реплики: экран, который ничего не
     * гейтит, показывает её так же, как это делает строка таблицы.
     */
    public readonly messageHasActions: InputSignal<IRtChat.MessageActionsPredicate | null> = input<IRtChat.MessageActionsPredicate | null>(
        null
    );

    constructor() {
        this.#formValue = toSignal(this.replyForm.valueChanges, {
            initialValue: this.replyForm.value,
        });

        afterRenderEffect((): void => {
            this.messages();
            this.loading();
            this.fetching();
            this.expanded();
            this.#follow.rendered((): HTMLElement | undefined => this.thread()?.nativeElement);
        });

        effect((): void => rtChatSyncReplyDisabled(this.replyForm, this.composerDisabled()));
    }

    /**
     * Заменяет черновик в поле ответа и ставит курсор в конец: так приложение подставляет готовый
     * текст. Выбранные файлы остаются, сигнала набора нет, закрытое поле не меняется.
     */
    public setDraft(text: string): void {
        if (this.hasThread() && this.canReply() && !this.composerDisabled()) {
            rtChatWriteDraft(this.#replyFields(), text);
        }
    }

    /** Текст поля ответа в виде, который сейчас на экране. Файлы сюда не входят, поля нет — пустая строка. */
    public draftText(): string {
        return this.hasThread() && this.canReply() ? rtChatReadDraft(this.#replyFields()) : '';
    }

    /** Файлы, выбранные к черновику. Вложений нет или нет поля — пустой список. */
    public draftFiles(): readonly File[] {
        return this.hasThread() && this.canReply() ? this.selectedFiles() : [];
    }

    protected onSubmit(): void {
        // Кнопка уже дизейблится по `canSend` — guard лишь страхует от submit в
        // обход кнопки (программный/Enter), молча и без подсветки поля.
        if (!this.canSend()) {
            return;
        }
        const text: string = this.replyForm.controls.message.value.trim();
        const files: File[] = this.replyForm.controls.files.value;
        this.#follow.force();
        this.#typingTracker.stop();
        this.send.emit({ text, files: this.attachments() ? files : undefined });
        this.replyForm.reset({ message: '', files: [] });
    }

    protected onComposerKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            this.onSubmit();
        }
    }

    /** Релей submit'а от `rt-message-composer` (rich-режим) наружу как `send`. */
    protected onComposerSubmit(payload: IRtMessageComposer.SubmitPayload): void {
        this.#follow.force();
        this.#typingTracker.stop();
        this.send.emit({
            text: payload.text,
            files: this.attachments() ? payload.files : undefined,
            delta: payload.delta,
        });
    }

    /** Ввод в поле ответа любого из двух режимов; выбор файла набором не считается. */
    protected onReplyInput(event: Event): void {
        const draft: string | null = typingDraft(event.target);
        if (draft !== null) {
            this.#typingTracker.input(draft);
        }
    }

    /** Файлы выброшены в обёртку чата: rich-поле и поле мессенджера берут их сами, классическое — в `replyForm`. */
    protected onFilesDropped(files: File[]): void {
        this.#replyFiles.drop(files, this.richComposer() || this.promptReply());
    }

    protected openFilePicker(): void {
        this.composerFileEl()?.nativeElement.click();
    }

    protected onFilesPicked(event: Event): void {
        this.#replyFiles.pick(event, this.richComposer() || this.promptReply());
    }

    protected removeFile(index: number): void {
        this.#replyFiles.remove(index);
    }

    /** Признак «читатель у нижнего края» обновляется по прокрутке: на нём стоит автопрокрутка. */
    protected onThreadScroll(): void {
        const el: HTMLElement | undefined = this.thread()?.nativeElement;
        if (el !== undefined) {
            this.#follow.scrolled(el);
        }
    }

    protected toggleExpand(): void {
        const next: boolean = !this.expanded();
        this.expanded.set(next);
        this.expandedChange.emit(next);
    }
}
