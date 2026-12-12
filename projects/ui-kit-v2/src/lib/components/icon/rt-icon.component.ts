import { BooleanInput } from '@angular/cdk/coercion';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    linkedSignal,
    numberAttribute,
    signal,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RT_ICON_GLYPH_STRATEGY, RtIconFontService } from './rt-icon-font.service';
import { resolveIconGlyph } from './rt-icon-glyph.logic';
import { RT_ICON_MATERIAL_PRESET_SELECTOR } from './rt-icon.const';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { RtIconRegistry } from './rt-icon.registry';
import { rtIconSetOf } from './rt-icon-set.service';
import { IRtIconRef, rtIconDrawn } from './rt-icon-sets.logic';

/* Ступень — свойство, которое приложение задаёт правилом на значке или на его предке; умолчание —
   шаг шкалы размеров кита, те же пиксели, что стояли здесь числом. Имя `--rt-icon-step-*`, а не
   `--rt-icon-size-*`: те объявляет на корне страницы первый кит со своими значениями (md — 24px),
   и в приложении с обоими китами каждый значок второго вырос бы. */
const SIZES: Readonly<Record<IRtIcon.Size, string>> = Object.freeze({
    xs: 'var(--rt-icon-step-xs, var(--rt-size-3))',
    sm: 'var(--rt-icon-step-sm, var(--rt-size-4))',
    md: 'var(--rt-icon-step-md, var(--rt-size-5))',
    lg: 'var(--rt-icon-step-lg, var(--rt-size-6))',
    xl: 'var(--rt-icon-step-xl, var(--rt-size-8))',
    '2xl': 'var(--rt-icon-step-2xl, var(--rt-size-10))',
    '3xl': 'var(--rt-icon-step-3xl, var(--rt-size-12))',
    '4xl': 'var(--rt-icon-step-4xl, var(--rt-size-16))',
});

/* Пиксели ступеней по умолчанию — оптический размер лигатуры. Без оси `opsz` в настройках шрифта
   браузер ставил её по размеру шрифта, и умолчание повторяет это: значок, которому приложение оси
   не задало, рисуется как прежде. */
const STEP_PX: Readonly<Record<IRtIcon.Size, number>> = Object.freeze({
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    '2xl': 40,
    '3xl': 48,
    '4xl': 64,
});

/* Без переданного цвета значок цвета не пишет: `currentColor` строкой стиля перебивал правило
   стилей, которое красит значок снаружи, — значок опасного пункта меню оставался цвета текста. */
// Каждый тон можно переназначить свойством сверху: поле ввода называет так тон своего значка в
// наборе оформления. Цвет стоит встроенным стилем, и правилом его не перебить.
const COLORS: Readonly<Record<IRtIcon.Color, string | null>> = Object.freeze({
    current: null,
    primary: 'var(--rt-icon-color-primary, var(--rt-color-action-primary-on-surface))',
    muted: 'var(--rt-icon-color-muted, var(--rt-neutral-600))',
    disabled: 'var(--rt-icon-color-disabled, var(--rt-color-text-disabled))',
    info: 'var(--rt-icon-color-info, var(--rt-color-state-info))',
    success: 'var(--rt-icon-color-success, var(--rt-color-state-success))',
    warning: 'var(--rt-icon-color-warning, var(--rt-color-state-warning))',
    danger: 'var(--rt-icon-color-danger, var(--rt-color-state-danger))',
    inverse: 'var(--rt-icon-color-inverse, var(--rt-color-text-inverse))',
});

function isSizeStep(value: string): value is IRtIcon.Size {
    return Object.hasOwn(SIZES, value);
}

/** Ступень остаётся ступенью, число — пикселями. Числовая строка читается числом, прочее — ступенью `md`. */
function toSize(value: IRtIcon.SizeInput | string): IRtIcon.SizeInput {
    let size: IRtIcon.SizeInput = typeof value === 'number' || isSizeStep(value) ? value : numberAttribute(value, 0);
    if (typeof size === 'number' && size <= 0) {
        size = 'md';
    }
    return size;
}

const BEM_BLOCK: string = 'rt-icon';

@Component({
    selector: 'rt-icon',
    templateUrl: './rt-icon.component.html',
    styleUrls: ['./rt-icon.component.scss'],
    imports: [BlockDirective, ElemDirective, ModDirective],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        class: BEM_BLOCK,
        '[attr.aria-hidden]': "'true'",
        '[style.width]': 'sizeValue()',
        '[style.height]': 'sizeValue()',
        '[style.color]': 'colorValue()',
        '[style.transform]': 'rotateStyle()',
        '[class.rt-icon--spin]': 'spin()',
    },
})
export class RtIconComponent {
    readonly #registry: RtIconRegistry = inject(RtIconRegistry);
    readonly #host: ElementRef<HTMLElement> = inject(ElementRef);
    readonly #strategy: IRtIcon.GlyphStrategy = inject(RT_ICON_GLYPH_STRATEGY);
    readonly #fontReady: Signal<boolean> = inject(RtIconFontService).ready;

    /**
     * Признак material в разметке над этим значком.
     *
     * Читается у разметки, а не выбирается стилями: ссылку на символ спрайта CSS подменить нечем,
     * и второй `<use>` рядом с первым тоже не годится — он вечно указывает на символ, за которым
     * никто не ходил, а обвязка снимков ждёт, пока нарисуется каждый.
     *
     * Спрашивается ближайший предок, а не корень страницы: признак набора стоит и на контейнере,
     * и на одной странице законно живут оба набора рядом.
     *
     * Один раз после первой отрисовки: на сервере разметки нет вовсе, а признак набора страница
     * по ходу жизни не переставляет — его ставит приложение своей разметкой.
     */
    readonly #underMaterial: WritableSignal<boolean> = signal<boolean>(false);

    /** Чем рисуется значок: именем кита или лигатурой шрифта. Ни имени, ни глифа — пустое место. */
    protected readonly resolved: Signal<IRtIcon.Resolved | null> = computed((): IRtIcon.Resolved | null =>
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        resolveIconGlyph(this.name(), this.glyph(), this.glyphStrategy() ?? this.#strategy)
    );

    protected readonly kitName: Signal<IRtIcon.Name | null> = computed((): IRtIcon.Name | null => {
        const resolved: IRtIcon.Resolved | null = this.resolved();
        return resolved?.kind === 'kit' ? resolved.name : null;
    });

    protected readonly fontGlyph: Signal<string | null> = computed((): string | null => {
        const resolved: IRtIcon.Resolved | null = this.resolved();
        return resolved?.kind === 'font' ? resolved.glyph : null;
    });

    /** Лигатура прячется, пока шрифты страницы не готовы: до того она рисуется словом. */
    protected readonly glyphMods: Signal<Record<string, boolean>> = computed((): Record<string, boolean> => ({
        filled: this.fill(),
        pending: !this.#fontReady(),
    }));

    /** Набор, которым рисуется этот значок. */
    protected readonly iconSet: Signal<string> = rtIconSetOf(this.#underMaterial);

    /* Рисунок, который значок просит сейчас, и приехал ли он. */
    readonly #asked: Signal<IAskedDrawing> = computed((): IAskedDrawing => {
        const name: IRtIcon.Name | null = this.kitName();
        const target: IRtIconRef | null = name === null ? null : this.#registry.drawing(name, this.iconSet(), this.fill());

        return { target, ready: target !== null && this.#registry.ready(target.id)() };
    });

    /* Рисунок на экране: при смене набора старый держится, пока не приехал новый. */
    readonly #drawn: Signal<IRtIconRef | null> = linkedSignal<IAskedDrawing, IRtIconRef | null>({
        source: this.#asked,
        computation: (asked: IAskedDrawing, previous?: { value: IRtIconRef | null }): IRtIconRef | null =>
            asked.target === null
                ? null
                : rtIconDrawn(previous?.value ?? null, asked.target, (id: string): boolean => this.#registry.ready(id)()),
    });

    protected readonly href: Signal<string | null> = computed((): string | null => {
        const drawn: IRtIconRef | null = this.#drawn();
        return drawn === null ? null : `#${drawn.id}`;
    });

    /** Длина CSS стороны значка: ступень — её свойство `--rt-icon-step-*`, число — пиксели. */
    protected readonly sizeValue: Signal<string> = computed((): string => {
        const size: IRtIcon.SizeInput = this.size();
        return typeof size === 'number' ? `${size}px` : SIZES[size];
    });

    /** Оптический размер лигатуры, пока приложение не задало `--rt-icon-glyph-opsz`: сторона значка в пикселях. */
    protected readonly opticalSize: Signal<number> = computed((): number => {
        const size: IRtIcon.SizeInput = this.size();
        return typeof size === 'number' ? size : STEP_PX[size];
    });

    protected readonly colorValue: Signal<string | null> = computed((): string | null => COLORS[this.color()]);

    protected readonly rotateStyle: Signal<string | null> = computed((): string | null => {
        const r: number | null = this.rotate();
        return r !== null && r !== 0 ? `rotate(${r}deg)` : null;
    });

    /**
     * Имя кита. Стоит рядом с глифом и побеждает его, когда переданы оба.
     *
     * @deprecated Задайте `glyph`; вход `name` снимается задачей RT-3836.
     */
    public readonly name: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /**
     * Значок строкой вместо имени кита. Нарисовать его рисунком кита или лигатурой шрифта
     * Material Symbols — решает настройка `glyphStrategy` у `provideRtIcons()`. Шрифт
     * приложение подключает само; семья берётся из свойства `--rt-icon-glyph-font`.
     */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    /**
     * Как рисовать `glyph` у этого значка. Перекрывает `glyphStrategy` из `provideRtIcons()`;
     * `null` — берётся настройка приложения. Дефолт `null`.
     */
    public readonly glyphStrategy: InputSignal<IRtIcon.GlyphStrategy | null> = input<IRtIcon.GlyphStrategy | null>(null);

    /**
     * Ступень размера или число пикселей — для размеров между ступенями и крупнее последней.
     * Числовая строка из статического атрибута читается числом, прочая строка вне ступеней — `md`.
     * Внутри вход хранит ступень или положительное число пикселей.
     */
    public readonly size: InputSignalWithTransform<IRtIcon.SizeInput, IRtIcon.SizeInput | string> = input<
        IRtIcon.SizeInput,
        IRtIcon.SizeInput | string
    >('md', { transform: toSize });

    public readonly color: InputSignal<IRtIcon.Color> = input<IRtIcon.Color>('current');

    /**
     * Залитый рисунок вместо контурного — как `FILL 1` у значка первого кита. Действует в
     * материальном наборе; свой набор рисует значок одним рисунком. Дефолт `false`.
     */
    public readonly fill: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Значок вращается — как индикатор занятости внутри кнопки или строки. Когда система просит
     * меньше движения, вращение медленнее. Поворот на время вращения уступает ему. Дефолт `false`.
     */
    public readonly spin: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly rotate: InputSignalWithTransform<number | null, TRotateInput> = input<number | null, TRotateInput>(null, {
        transform: (v: TRotateInput): number | null => {
            if (v === null || v === '') {
                return null;
            }
            return numberAttribute(v, 0);
        },
    });

    constructor() {
        // Значок едет по запросу имени, а не вперёд всем набором: страница платит за то, что
        // нарисовала. Смена имени просит новое — прежний символ остаётся в спрайте.
        effect((): void => {
            const name: IRtIcon.Name | null = this.kitName();
            if (name !== null) {
                this.#registry.request(name, this.iconSet(), this.fill());
            }
        });

        // Разметка над значком видна только в браузере и только после первой отрисовки:
        // контейнер с признаком набора рисует то же приложение.
        afterNextRender((): void => {
            if (this.#host.nativeElement.closest(RT_ICON_MATERIAL_PRESET_SELECTOR)) {
                this.#underMaterial.set(true);
            }
        });
    }
}

type TRotateInput = number | string | null;

interface IAskedDrawing {
    readonly target: IRtIconRef | null;
    readonly ready: boolean;
}
