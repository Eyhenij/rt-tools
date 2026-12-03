import {
    afterNextRender,
    computed,
    inject,
    input,
    output,
    signal,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    InputSignal,
    Injector,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { RtButtonDirective } from '@rt-tools/ui-kit-v2/button';
import { RT_KIT_LABELS, TRtKitLabelMap, TRtKitLabelParams, rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { RtIconComponent } from '@rt-tools/ui-kit-v2/icon';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RtTextareaComponent } from '@rt-tools/ui-kit-v2/textarea';
import { RtTooltipDirective } from '@rt-tools/ui-kit-v2/tooltip';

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

    /** Идентификатор строки, которая сейчас правится; `null` — правки нет. */
    protected readonly editingId: WritableSignal<string | null> = signal<string | null>(null);

    /** Поле правки. Форма, а не привязка: значение встаёт в поле в том же проходе отрисовки. */
    protected readonly draftControl: FormControl<string> = new FormControl<string>('', { nonNullable: true });

    protected readonly canSave: Signal<boolean> = computed((): boolean => rtQueueDraft(this.#draft()) !== null);

    protected readonly labelText: Signal<string> = computed((): string => this.label() || this.#t_title());

    /** Вопросы очереди по порядку. */
    public readonly items: InputSignal<readonly IRtAiPromptInput.QueueItem[]> = input<readonly IRtAiPromptInput.QueueItem[]>([]);

    /** Подпись шапки со счётом. Пусто — подпись кита «Queued · N». */
    public readonly label: InputSignal<string> = input<string>('');

    /** Нажата корзина строки: идентификатор вопроса. */
    public readonly removed: OutputEmitterRef<string> = output<string>();

    /** Правка сохранена: идентификатор и новый текст. */
    public readonly edited: OutputEmitterRef<IRtAiPromptInput.QueueEdit> = output<IRtAiPromptInput.QueueEdit>();

    constructor() {
        this.draftControl.valueChanges.pipe(takeUntilDestroyed()).subscribe((draft: string): void => this.#draft.set(draft));
    }

    protected startEdit(item: IRtAiPromptInput.QueueItem): void {
        this.draftControl.setValue(item.text);
        this.editingId.set(item.id);
        afterNextRender((): void => this.#focusField(), { injector: this.#injector });
    }

    protected cancel(): void {
        this.editingId.set(null);
    }

    protected save(): void {
        const id: string | null = this.editingId();
        const text: string | null = rtQueueDraft(this.draftControl.value);
        if (id === null || text === null) {
            return;
        }
        this.edited.emit({ id, text });
        this.editingId.set(null);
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

    #focusField(): void {
        const node: HTMLTextAreaElement | null = this.#host.nativeElement.querySelector('.rt-ai-prompt-queue__field textarea');
        if (node) {
            node.focus();
            node.setSelectionRange(node.value.length, node.value.length);
        }
    }
}
