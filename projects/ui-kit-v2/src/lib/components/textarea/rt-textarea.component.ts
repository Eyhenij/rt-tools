import { BooleanInput, NumberInput } from '@angular/cdk/coercion';
import {
    afterRenderEffect,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    DestroyRef,
    ElementRef,
    forwardRef,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    numberAttribute,
    signal,
    Signal,
    viewChild,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective, WINDOW } from '@rt-tools/core';

import { rtMaxlength, RtFormControlBase } from '@rt-tools/ui-kit-v2/form-control';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';

const BEM_BLOCK: string = 'rt-textarea';

export type TRtTextareaResize = 'none' | 'vertical';

/** Рост поля: `fixed` — высота по `rows` и уголок растяжения, `content` — высота по тексту от одной строки до шести. */
export type TRtTextareaGrow = 'fixed' | 'content';

/** Высота поля в росте по тексту: высота текста вместе с отступами и обе черты рамки. Пределы строк держит лист стилей. */
export function rtTextareaFitHeight(node: HTMLTextAreaElement): number {
    const style: CSSStyleDeclaration = getComputedStyle(node);
    return node.scrollHeight + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
}

/** Вид рамки: `outline` — рамка со всех сторон, `fill` — залитое поле с чертой снизу, как у `rt-input`. */
export type TRtTextareaAppearance = 'outline' | 'fill';

/**
 * Шеренный textarea common/ui. CVA через общий `RtFormControlBase` —
 * авто-подсветка invalid. Размерные варианты sm/md/lg через host-класс. Resize
 * policy none/vertical.
 *
 * Крестик-очистка НЕ рендерится: в многострочном поле он нетипичен (`clearable`
 * наследуется, но шаблон его не использует).
 *
 * Размеры/цвета — через `--rt-input-*` / `--rt-textarea-*` semantic-токены.
 * `font-family: inherit` явно — textarea иначе падает на UA-default (monospace).
 */
@Component({
    selector: 'rt-textarea',
    templateUrl: './rt-textarea.component.html',
    styleUrls: ['./rt-textarea.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    providers: [
        // Алиас базового токена — для contentChild(RtFormControlBase) в rt-field.
        { provide: RtFormControlBase, useExisting: forwardRef(() => RtTextareaComponent) },
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
        '[class.rt-textarea--size--sm]': "size() === 'sm'",
        '[class.rt-textarea--size--lg]': "size() === 'lg'",
        '[class.rt-textarea--disabled]': 'isDisabled()',
        '[class.rt-textarea--readonly]': 'readonly()',
        '[class.rt-textarea--invalid]': 'isInvalid()',
        '[class.rt-textarea--borderless]': '!bordered()',
        '[class.rt-textarea--appearance--fill]': "appearance() === 'fill'",
        '[class.rt-textarea--grow--content]': "grow() === 'content'",
    },
})
export class RtTextareaComponent extends RtFormControlBase<string> {
    protected readonly fieldEl: Signal<ElementRef<HTMLTextAreaElement> | undefined> = viewChild<ElementRef<HTMLTextAreaElement>>('fieldEl');

    protected readonly hasValue: Signal<boolean> = computed((): boolean => this.value() !== '');

    /** Строк в покое: в росте по тексту поле начинается с одной. */
    protected readonly shownRows: Signal<number> = computed((): number => (this.grow() === 'content' ? 1 : this.rows()));

    /** Уголок растяжения: в росте по тексту его нет. */
    protected readonly shownResize: Signal<TRtTextareaResize> = computed((): TRtTextareaResize =>
        this.grow() === 'content' ? 'none' : this.resize()
    );

    public override readonly fieldLabelInside: boolean = true;
    public readonly displayText: Signal<string> = computed((): string => this.value());

    public readonly placeholder: InputSignal<string> = input<string>('');
    public readonly readonly: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    public readonly rows: InputSignalWithTransform<number, NumberInput> = input<number, NumberInput>(3, { transform: numberAttribute });
    public readonly resize: InputSignal<TRtTextareaResize> = input<TRtTextareaResize>('vertical');
    public readonly appearance: InputSignal<TRtTextareaAppearance> = input<TRtTextareaAppearance>('outline');

    /** Рост поля: `content` — высота по тексту от одной строки до шести, дальше текст прокручивается; `rows` и `resize` не читаются. */
    public readonly grow: InputSignal<TRtTextareaGrow> = input<TRtTextareaGrow>('fixed');

    /** Предел длины значения: атрибут `maxlength` на поле, браузер не даёт набрать больше. `null` — предела нет. */
    public readonly maxlength: InputSignalWithTransform<number | null, NumberInput> = input<number | null, NumberInput>(null, {
        transform: rtMaxlength,
    });

    /** Ширина поля: при росте по тексту узкое поле переносит больше строк, и высота считается заново. */
    readonly #width: WritableSignal<number> = signal<number>(0);
    readonly #window: Window & typeof globalThis = inject(WINDOW) as Window & typeof globalThis;

    /** Высоту сейчас пишет рост по тексту: только её поле снимает при возврате к `fixed`. */
    #grown: boolean = false;

    #observer: ResizeObserver | undefined;

    #observed: HTMLTextAreaElement | undefined;

    constructor() {
        super();
        afterRenderEffect((): void => this.#watchWidth());
        inject(DestroyRef).onDestroy((): void => this.#observer?.disconnect());
        // Рост по тексту: после каждой отрисовки значения поле берёт высоту своего текста. Пределы в
        // одну и шесть строк — у листа стилей, высота здесь им не мешает.
        afterRenderEffect((): void => {
            this.value();
            this.#width();
            const node: HTMLTextAreaElement | undefined = this.fieldEl()?.nativeElement;
            if (node === undefined) {
                return;
            }
            if (this.grow() !== 'content') {
                // Поле, вернувшееся к `fixed`, снимает высоту роста. Высоту, вытянутую уголком, не
                // трогает: её пишет браузер, а не рост.
                if (this.#grown) {
                    node.style.height = '';
                    this.#grown = false;
                }
                return;
            }
            node.style.height = 'auto';
            node.style.height = `${rtTextareaFitHeight(node)}px`;
            this.#grown = true;
        });
    }

    /**
     * Следит только за шириной текущего поля и только в росте по тексту: смена высоты, которую поле
     * пишет себе само, наблюдателя не будит. Поле, перерисованное после режима чтения, наблюдается заново.
     */
    #watchWidth(): void {
        const node: HTMLTextAreaElement | undefined = this.grow() === 'content' ? this.fieldEl()?.nativeElement : undefined;
        if (node === this.#observed) {
            return;
        }
        this.#observer?.disconnect();
        this.#observed = node;
        if (node === undefined || typeof this.#window.ResizeObserver !== 'function') {
            return;
        }
        this.#observer ??= new this.#window.ResizeObserver((entries: ResizeObserverEntry[]): void => {
            this.#width.set(Math.round(entries[0]?.contentRect.width ?? 0));
        });
        this.#observer.observe(node);
    }

    protected getEmptyValue(): string {
        return '';
    }

    protected focusAfterClear(): void {
        this.fieldEl()?.nativeElement.focus();
    }

    protected onInput(event: Event): void {
        const target: HTMLTextAreaElement = event.target as HTMLTextAreaElement;
        const next: string = target.value;
        this.value.set(next);
        this.emitChange(next);
    }

    protected onBlur(): void {
        this.markTouched();
    }
}
