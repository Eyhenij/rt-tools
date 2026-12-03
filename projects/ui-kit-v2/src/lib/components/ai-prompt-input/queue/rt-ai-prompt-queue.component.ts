import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    linkedSignal,
    output,
    signal,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    InputSignal,
    InputSignalWithTransform,
    Injector,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { BooleanInput } from '@angular/cdk/coercion';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { RtButtonDirective, RtKbdComponent } from '@rt-tools/ui-kit-v2/button';
import { RT_KIT_LABELS, TRtKitLabelMap, TRtKitLabelParams, rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { RtIconComponent } from '@rt-tools/ui-kit-v2/icon';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RtTextareaComponent } from '@rt-tools/ui-kit-v2/textarea';
import { RtTooltipDirective } from '@rt-tools/ui-kit-v2/tooltip';

import { rtCaretToEnd } from '../rt-caret.util';
import { IRtAiPromptInput } from '../rt-ai-prompt-input.model';

const BEM_BLOCK: string = 'rt-ai-prompt-queue';

/** Текст правки, который можно сохранить: обрезанный по краям; пустой и из одних пробелов — `null`. */
export function rtQueueDraft(text: string): string | null {
    const trimmed: string = text.trim();
    return trimmed === '' ? null : trimmed;
}

/**
 * Полоса очереди вопросов поля ассистента: шапка со счётом и строки вопросов. Строка правится на
 * своём месте полем `rt-textarea` в росте по тексту. Очередь кит не хранит: снятие и правка уходят
 * выходами, список меняет приложение.
 */
@Component({
    selector: 'rt-ai-prompt-queue',
    templateUrl: './rt-ai-prompt-queue.component.html',
    styleUrl: './rt-ai-prompt-queue.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // angular
        ReactiveFormsModule,

        // standalone components / directives
        BlockDirective,
        ElemDirective,
        RtButtonDirective,
        RtIconButtonComponent,
        RtIconComponent,
        RtKbdComponent,
        RtTextareaComponent,
        RtTooltipDirective,
    ],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtAiPromptQueueComponent {
    readonly #host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);

    readonly #injector: Injector = inject(Injector);

    readonly #draft: WritableSignal<string> = signal('');

    readonly #t_title: Signal<string> = rtKitLabel(
        'aiQueueTitle',
        computed((): TRtKitLabelParams => ({ count: this.items().length }))
    );

    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    /**
     * Идентификатор строки, которая сейчас правится; `null` — правки нет. Вопрос, пропавший из
     * очереди, закрывает свою правку: вернувшийся с тем же идентификатором встаёт обычной строкой.
     */
    protected readonly editingId: WritableSignal<string | null> = linkedSignal<readonly IRtAiPromptInput.QueueItem[], string | null>({
        source: (): readonly IRtAiPromptInput.QueueItem[] => this.items(),
        computation: (items: readonly IRtAiPromptInput.QueueItem[], previous?: { value: string | null }): string | null => {
            const id: string | null = previous?.value ?? null;
            return id !== null && items.some((item: IRtAiPromptInput.QueueItem): boolean => item.id === id) ? id : null;
        },
    });

    /** Поле правки. Форма, а не привязка: значение встаёт в поле в том же проходе отрисовки. */
    protected readonly draftControl: FormControl<string> = new FormControl<string>('', { nonNullable: true });

    protected readonly canSave: Signal<boolean> = computed((): boolean => rtQueueDraft(this.#draft()) !== null);

    protected readonly labelText: Signal<string> = computed((): string => this.label() || this.#t_title());

    /** Вопросы очереди по порядку. */
    public readonly items: InputSignal<readonly IRtAiPromptInput.QueueItem[]> = input<readonly IRtAiPromptInput.QueueItem[]>([]);

    /** Подпись шапки со счётом. Пусто — подпись кита «Queued · N». */
    public readonly label: InputSignal<string> = input<string>('');

    /** Полоса отключена вместе с полем: карандаш, корзина и кнопки правки не нажимаются. */
    public readonly disabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Нажата корзина строки: идентификатор вопроса. */
    public readonly removed: OutputEmitterRef<string> = output<string>();

    /** Правка сохранена: идентификатор и новый текст. */
    public readonly edited: OutputEmitterRef<IRtAiPromptInput.QueueEdit> = output<IRtAiPromptInput.QueueEdit>();

    /** Строка, которая правилась на прошлой отрисовке: по ней видно, что правку закрыло исчезновение вопроса. */
    #lastEditingId: string | null = null;

    constructor() {
        this.draftControl.valueChanges.pipe(takeUntilDestroyed()).subscribe((draft: string): void => this.#draft.set(draft));
        // Отключённая полоса отключает и поле правки: в него нельзя набирать.
        effect((): void => {
            if (this.disabled()) {
                this.draftControl.disable({ emitEvent: false });
            } else {
                this.draftControl.enable({ emitEvent: false });
            }
        });
        // Правку закрыл уход вопроса из очереди: поле с фокусом пропало, и фокус встаёт на первый
        // карандаш, а не падает на страницу.
        afterRenderEffect((): void => {
            const id: string | null = this.editingId();
            const host: HTMLElement = this.#host.nativeElement;
            if (id === null && this.#lastEditingId !== null && !host.contains(host.ownerDocument.activeElement)) {
                host.querySelector<HTMLButtonElement>('[qa-dataid="ai-prompt-queue-edit-button"] button')?.focus();
            }
            this.#lastEditingId = id;
        });
    }

    protected startEdit(item: IRtAiPromptInput.QueueItem): void {
        this.draftControl.setValue(item.text);
        this.editingId.set(item.id);
        afterNextRender((): void => this.#focusField(), { injector: this.#injector });
    }

    protected cancel(): void {
        this.#close();
    }

    protected save(): void {
        const id: string | null = this.editingId();
        const text: string | null = rtQueueDraft(this.draftControl.value);
        if (id === null || text === null || this.disabled()) {
            return;
        }
        this.edited.emit({ id, text });
        this.#close();
    }

    protected onEditKeydown(event: KeyboardEvent): void {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.cancel();
        } else if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            this.save();
        } else {
            // Прочие клавиши — набор текста; Shift+Enter переносит строку.
        }
    }

    /** Закрывает правку и возвращает фокус карандашу той же строки: иначе он падает на страницу. */
    #close(): void {
        const id: string | null = this.editingId();
        this.editingId.set(null);
        afterNextRender(
            (): void => {
                const rows: HTMLElement[] = Array.from(this.#host.nativeElement.querySelectorAll<HTMLElement>('.rt-ai-prompt-queue__row'));
                // Строка ищется по id, а не по месту: приложение могло переставить вопросы после правки.
                const row: HTMLElement | undefined = rows.find((node: HTMLElement): boolean => node.getAttribute('data-queue-id') === id);
                row?.querySelector<HTMLButtonElement>('[qa-dataid="ai-prompt-queue-edit-button"] button')?.focus();
            },
            { injector: this.#injector }
        );
    }

    #focusField(): void {
        const node: HTMLTextAreaElement | null = this.#host.nativeElement.querySelector('.rt-ai-prompt-queue__field textarea');
        if (node) {
            rtCaretToEnd(node);
        }
    }
}
