import { BooleanInput } from '@angular/cdk/coercion';
import {
    afterRenderEffect,
    booleanAttribute,
    inject,
    input,
    output,
    signal,
    viewChild,
    ChangeDetectionStrategy,
    Component,
    computed,
    ElementRef,
    InputSignal,
    InputSignalWithTransform,
    OnDestroy,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RT_KIT_LABELS, TRtKitLabelMap } from '@rt-tools/ui-kit-v2/core';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { IRtIconPlace, RtIconComponent, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';
import { RtTooltipDirective } from '@rt-tools/ui-kit-v2/tooltip';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';
import { IRtMatchPart, rtMatchParts } from '@rt-tools/ui-kit-v2/core';
import { IRtTag } from './rt-tag.model';

const BEM_BLOCK: string = 'rt-tag';

/** Ступень значка по ступени пилюли. `md` оставляет значок таким, каким он был до ступеней. */
const ICON_BY_SIZE: Readonly<Record<IRtTag.Size, IRtIcon.Size>> = { sm: 'xs', md: 'sm', lg: 'md' };

/**
 * Status/label pill для отображения статусов и счётчиков.
 * Поддерживает 6 severity-вариантов (`info` / `success` / `warning` / `danger` /
 * `secondary` / `neutral`), любой шаг скругления входом `radius` и опциональный close-control
 * (рендерит `rt-icon-button` с иконкой `ico-close` и emits `closed` MouseEvent).
 *
 * Все цвета — через семантические `--rt-color-state-*` токены; layout через
 * primitive `--rt-space-*` / `--rt-radius-*` / `--rt-text-*`. BEM-разметка через
 * директивы `rtBlock` / `rtElem` / `rtMod` из `@rt-tools/core`.
 */
@Component({
    selector: 'rt-tag',
    templateUrl: './rt-tag.component.html',
    styleUrl: './rt-tag.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        RtIconComponent,
        RtIconButtonComponent,
        RtTooltipDirective,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtTagComponent implements OnDestroy {
    /** Текст pill — обязательный input. */
    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    #resizeObserver: ResizeObserver | null = null;

    /** Узел подписи, за которым смотрит наблюдатель; у точки подписи нет. */
    #observed: HTMLElement | null = null;

    protected readonly textRef: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('text');

    /** Подписи не хватило места: она урезана многоточием, и целое значение показывает подсказка. */
    protected readonly overflowing: WritableSignal<boolean> = signal<boolean>(false);

    /** Размер значка ведёт ступень пилюли: свой вход у него был бы вторым числом об одном. */
    protected readonly iconSize: Signal<IRtIcon.Size> = computed((): IRtIcon.Size => ICON_BY_SIZE[this.size()]);

    /** Значки до и после подписи: новый вход побеждает старый. */
    // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
    protected readonly startIcon: Signal<IRtIconPlace | null> = computed((): IRtIconPlace | null => rtIconPlace(this.icon(), this.glyph()));

    protected readonly endIcon: Signal<IRtIconPlace | null> = computed((): IRtIconPlace | null =>
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        rtIconPlace(this.iconEnd(), this.endGlyph())
    );

    /** Подпись, разрезанная по словам `highlight`: без них — один кусок целиком. */
    protected readonly parts: Signal<ReadonlyArray<IRtMatchPart>> = computed((): ReadonlyArray<IRtMatchPart> =>
        rtMatchParts(this.value(), this.highlight())
    );

    /**
     * Вид «точка»: подписи нет, значение уходит в подсказку и в имя для читалок. Значки и крестик
     * точка не рисует — без подписи рядом им не к чему относиться.
     */
    protected readonly isDot: Signal<boolean> = computed((): boolean => this.appearance() === 'dot');

    public readonly value: InputSignal<string> = input.required<string>();

    /**
     * Слова поиска, найденные куски которых метка отмечает: приложение, что ищет и по меткам,
     * показывает, где слово нашлось. Пустая строка ничего не отмечает.
     */
    public readonly highlight: InputSignal<string> = input<string>('');

    /** Семантическая палитра. По умолчанию `neutral` (нейтральный серый). */
    public readonly severity: InputSignal<IRtTag.Severity> = input<IRtTag.Severity>('neutral');

    /**
     * Ступень размера. Умолчание `md` — тот размер, каким метка рисовалась до появления ступеней.
     * Отступы, кегль и значок двигаются вместе: кегль, названный отдельно, оставил бы отступы от
     * другой ступени, и ряд пилюль перестал бы выстраиваться.
     */
    public readonly size: InputSignal<IRtTag.Size> = input<IRtTag.Size>('md');

    /** Вид заливки. По умолчанию `solid`; `outlined` — прозрачный фон + рамка. */
    public readonly appearance: InputSignal<IRtTag.Appearance> = input<IRtTag.Appearance>('solid');

    /**
     * Префикс-иконка слева от текста. `null` (дефолт) — без иконки.
     *
     * @deprecated Задайте `glyph`; вход `icon` снимается задачей RT-3836.
     */
    public readonly icon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Префикс-иконка строкой: рисуется по стратегии глифов и побеждает `icon`; пустая строка снимает значок. */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    /** Крутит префикс-иконку, как её крутит `rt-icon`: спиннер у метки ожидания. По умолчанию стоит. */
    public readonly iconSpin: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Суффикс-иконка справа от текста (напр. `external-link` у тега-ссылки).
     *
     * @deprecated Задайте `endGlyph`; вход `iconEnd` снимается задачей RT-3836.
     */
    public readonly iconEnd: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Суффикс-иконка строкой: рисуется по стратегии глифов и побеждает `iconEnd`; пустая строка снимает значок. */
    public readonly endGlyph: InputSignal<string | null> = input<string | null>(null);

    /** Рендерит крестик `rt-icon-button` справа от текста. */
    public readonly closable: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Эмиттит MouseEvent при клике на close-button (только если `closable=true`). */
    public readonly closed: OutputEmitterRef<MouseEvent> = output<MouseEvent>();

    constructor() {
        afterRenderEffect((): void => {
            this.value();
            this.size();
            this.appearance();
            this.#observeText();
            this.#measure();
        });
    }

    public ngOnDestroy(): void {
        this.#resizeObserver?.disconnect();
        this.#resizeObserver = null;
        this.#observed = null;
    }

    protected onClose(event: MouseEvent): void {
        event.stopPropagation();
        this.closed.emit(event);
    }

    /**
     * Переполнение считается наблюдателем за размером, а не отсчётом после отрисовки: отсчёт
     * отвечает о машине, а не о раскладке — на свободной его всегда хватает, на занятой нет, а
     * подпись, переполнившаяся позже, подсказки не получила бы вовсе.
     */
    #observeText(): void {
        const node: HTMLElement | null = this.textRef()?.nativeElement ?? null;

        // Подпись пересоздаётся, когда вид уходит в точку и возвращается: наблюдатель за прежним
        // узлом отвечал бы об узле, которого на странице уже нет.
        if (node === this.#observed || typeof ResizeObserver === 'undefined') {
            return;
        }

        this.#resizeObserver?.disconnect();
        this.#observed = node;

        if (node === null) {
            this.#resizeObserver = null;

            return;
        }

        this.#resizeObserver = new ResizeObserver((): void => this.#measure());
        this.#resizeObserver.observe(node);
    }

    #measure(): void {
        const node: HTMLElement | undefined = this.textRef()?.nativeElement;

        if (node !== undefined) {
            this.overflowing.set(node.scrollWidth > node.clientWidth);
        }
    }
}
