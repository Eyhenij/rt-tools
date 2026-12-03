import {
    afterNextRender,
    booleanAttribute,
    computed,
    forwardRef,
    inject,
    input,
    linkedSignal,
    output,
    signal,
    viewChild,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    Injector,
    InputSignal,
    InputSignalWithTransform,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { ConnectedPosition } from '@angular/cdk/overlay';
import { map } from 'rxjs';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RT_KIT_LABELS, RT_KIT_LOCALE, TRtKitLabelMap } from '@rt-tools/ui-kit-v2/core';
import { RtBottomSheetComponent } from '@rt-tools/ui-kit-v2/bottom-sheet';
import { IRtDatePicker } from '@rt-tools/ui-kit-v2/date-picker';
import { RT_DATE_SHAPE_MASK, rtDateLayout } from '@rt-tools/ui-kit-v2/date-picker';
import { RtFormControlBase, rtDayBoundOrNull } from '@rt-tools/ui-kit-v2/form-control';
import { IRtInput } from '@rt-tools/ui-kit-v2/core';
import { RtButtonDirective } from '@rt-tools/ui-kit-v2/button';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RT_POPOVER_SHEET, RtPopoverDirective } from '@rt-tools/ui-kit-v2/popover';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';
import { RtDateRangePanelComponent } from './panel/rt-date-range-panel.component';
import { rtRangeInBounds, rtRangeParse, rtRangeRead, rtRangeShape, rtRangeText } from './rt-date-range.logic';
import { IRtDateRange } from './rt-date-range.model';

type TBooleanInput = boolean | string;

const BEM_BLOCK: string = 'rt-date-range';
/** Окно, где поле периода открывает шторку: у других полей кита шторка — до 480 px. */
const RT_DATE_RANGE_SHEET_QUERY: string = '(max-width: 600px)';
/** Окно, где всплывающая панель периода показывает один месяц. */
const RT_DATE_RANGE_SINGLE_QUERY: string = '(max-width: 859.98px)';
/**
 * Места поповера: под полем по его правому краю, иначе по левому, затем то же над полем. Запасное
 * место по левому краю нужно не только ширине: подгонку по высоте CDK делает лишь для места, которое
 * влезает по ширине, — без него в низком окне панель сдвигалась целиком и низ её уходил за окно.
 * Отступ от края окна поповер берёт из своего входа `rtPopoverOffsetY` (4 по умолчанию), а не из
 * мест; отступ 4 у мест равен ему. Предел высоты панели в стилях поля (`100dvh` без двух
 * `--rt-space-1`) держится на этом отступе — все три числа меняются вместе.
 */
const RT_DATE_RANGE_POSITIONS: readonly ConnectedPosition[] = [
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 4 },
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -4 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
];

/**
 * Поле диапазона дат со своей панелью кита, визуально и по токенам идентичное rt-input (host — box
 * `--rt-input-*`, input — прозрачный `__field`). Кнопка в конце поля открывает
 * `rt-date-range-panel`: на широком экране в поповере, на узком — в нижней шторке. CVA через общий
 * `RtFormControlBase`: clearable, авто-подсветка invalid, read-only представление.
 *
 * `value` — пара дней `{ start, end }` в форме `YYYY-MM-DD` или `null`. Текст в поле — две даты в
 * порядке языка интерфейса через тире (`12.10.2026 — 15.10.2026` под `ru`); набирается так же.
 * Нечитаемый или лежащий за границами текст оставляет значение прежним и помечает поле ошибкой.
 */
@Component({
    selector: 'rt-date-range',
    templateUrl: './rt-date-range.component.html',
    styleUrls: ['./rt-date-range.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        RtBottomSheetComponent,
        RtButtonDirective,
        RtDateRangePanelComponent,
        RtIconButtonComponent,
        RtPopoverDirective,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    providers: [
        // Алиас базового токена — для contentChild(RtFormControlBase) в rt-field.
        { provide: RtFormControlBase, useExisting: forwardRef(() => RtDateRangeComponent) },
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
        '[class.rt-date-range--disabled]': 'isDisabled()',
        '[class.rt-date-range--invalid]': 'isInvalid() || textInvalid()',
        '[class.rt-date-range--readonly]': 'isReadonly()',
        '[class.rt-date-range--borderless]': '!bordered()',
        '[class.rt-date-range--appearance--fill]': "appearance() === 'fill'",
        '[class.rt-date-range--size--sm]': "size() === 'sm'",
        '[class.rt-date-range--size--lg]': "size() === 'lg'",
    },
})
export class RtDateRangeComponent extends RtFormControlBase<IRtDateRange.Value | null> {
    /** Локаль кита: приложение, меняющее язык на ходу, меняет её, и текст поля пересчитывается. */
    readonly #locale: Signal<string> = inject(RT_KIT_LOCALE);
    /** Порядок дня, месяца и года в тексте поля — по локали кита. */
    readonly #layout: Signal<IRtDatePicker.TextLayout> = computed((): IRtDatePicker.TextLayout => rtDateLayout(this.#locale()));

    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);
    /** Корень поля: поповер встаёт по его краю, а не по кнопке календаря внутри него. */
    protected readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    /** Ширина окна — один источник для обоих порогов поля, тот же, на котором стоит `BreakpointsService`. */
    readonly #viewport: BreakpointObserver = inject(BreakpointObserver);
    readonly #doc: Document = inject(DOCUMENT);
    readonly #injector: Injector = inject(Injector);
    /** Окно до 600 px — порог владельца: поповер с одним месяцем (510) занял бы почти всё окно, панель открывается в нижней шторке. */
    protected readonly sheetWidth: Signal<boolean> = this.#matches(RT_DATE_RANGE_SHEET_QUERY);
    /** Окно уже 860 px: два месяца рядом (814) не помещаются — всплывающая панель показывает один. */
    protected readonly single: Signal<boolean> = this.#matches(RT_DATE_RANGE_SINGLE_QUERY);
    protected readonly positions: readonly ConnectedPosition[] = RT_DATE_RANGE_POSITIONS;
    /** Приложение разрешает шторку токеном `RT_POPOVER_SHEET` (по умолчанию да); `false` оставляет поповер у поля везде под ним. */
    readonly #sheetAllowed: boolean = inject(RT_POPOVER_SHEET);
    /** Шторка включена входом `sheet`, токеном и окном до 600 px; иначе панель открывается поповером у поля и встаёт в окно. */
    protected readonly useSheet: Signal<boolean> = computed((): boolean => this.#sheetAllowed && this.sheetWidth() && this.sheet());

    protected readonly fieldEl: Signal<ElementRef<HTMLInputElement> | undefined> = viewChild<ElementRef<HTMLInputElement>>('fieldEl');
    protected readonly popover: Signal<RtPopoverDirective | undefined> = viewChild(RtPopoverDirective);
    /** Панель в поповере: шаблон объявлен здесь, и запрос видит её и в оверлее. */
    protected readonly popupPanel: Signal<RtDateRangePanelComponent | undefined> = viewChild<RtDateRangePanelComponent>('popupPanel');
    /** Кнопка календаря: на неё возвращается фокус закрытой панели. */
    protected readonly openButton: Signal<RtIconButtonComponent | undefined> = viewChild<RtIconButtonComponent>('openButton');
    /** Панель в шторке: «Применить» в подвале и «Сбросить» в шапке шторки зовут её и читают, есть ли что делать. */
    protected readonly sheetPanel: Signal<RtDateRangePanelComponent | undefined> = viewChild<RtDateRangePanelComponent>('sheetPanel');

    /** Набранный текст не читается как диапазон в границах: поле помечено ошибкой. */
    protected readonly textInvalid: WritableSignal<boolean> = signal(false);
    /** Шторка открыта; окно, ставшее шире порога, закрывает её: сама она потом не открывается. */
    protected readonly sheetOpen: WritableSignal<boolean> = linkedSignal<boolean, boolean>({
        source: this.useSheet,
        computation: (): boolean => false,
    });
    /** Подсказка формы текста маской из чёрточек: `--.--.---- — --.--.----` в порядке языка интерфейса. */
    protected readonly shape: Signal<string> = computed((): string => rtRangeShape(this.#layout(), RT_DATE_SHAPE_MASK));
    /** Значение, прочитанное из формы: не пара дней по порядку поле показывает пустой. */
    protected readonly range: Signal<IRtDateRange.Value | null> = computed((): IRtDateRange.Value | null => rtRangeRead(this.value()));
    protected readonly text: Signal<string> = computed((): string => rtRangeText(this.range(), this.#layout()));

    protected readonly hasValue: Signal<boolean> = computed((): boolean => this.range() !== null);
    /** Ширина поля в знаках — по длине формы значения, как у поля даты. */
    protected readonly fieldSize: Signal<number> = computed((): number => this.shape().length);
    /** Подсказка обрезается многоточием в узком поле, поэтому шаблон целиком виден при наведении. */
    protected readonly shapeTitle: Signal<string | null> = computed((): string | null => (this.hasValue() ? null : this.shape()));

    /** Вид рамки: `outline` — рамка со всех сторон, `fill` — залитое поле с чертой снизу. */
    public readonly appearance: InputSignal<IRtInput.Appearance> = input<IRtInput.Appearance>('outline');

    public readonly displayText: Signal<string> = computed((): string => this.#format(this.range()));

    /** На узком экране панель открывается в нижней шторке; `false` оставляет поповер у поля. */
    public readonly sheet: InputSignalWithTransform<boolean, TBooleanInput> = input<boolean, TBooleanInput>(true, {
        transform: booleanAttribute,
    });
    /**
     * Первый допустимый день `YYYY-MM-DD`. Сигнальная форма типизирует границу поля типом его
     * значения и пишет `undefined`, когда границу не задала: и это, и диапазон — границы нет.
     */
    public readonly min: InputSignalWithTransform<string | null, IRtDateRange.Bound> = input<string | null, IRtDateRange.Bound>(null, {
        transform: rtDayBoundOrNull,
    });
    /** Последний допустимый день `YYYY-MM-DD`; чтение — как у `min`. */
    public readonly max: InputSignalWithTransform<string | null, IRtDateRange.Bound> = input<string | null, IRtDateRange.Bound>(null, {
        transform: rtDayBoundOrNull,
    });

    /**
     * Смена значения человеком: выбор в панели, набор текста, крестик. Несёт то же значение, что
     * уходит в форму; на `writeValue` и на модель формы, заданную снаружи, не испускается.
     */
    public readonly selectionChange: OutputEmitterRef<IRtDateRange.Value | null> = output<IRtDateRange.Value | null>();

    /**
     * Значение из формы снимает ошибку набора. Когда его текст другой, чем у прежнего значения, он
     * пишется в поле сам, а не привязкой: форма может вернуть прежнее значение после того, как
     * человек набрал другое, и привязка, чей текст не менялся, поле бы не тронула. Значение с тем же
     * текстом недонабранное не стирает.
     */
    public override writeValue(value: IRtDateRange.Value | null): void {
        const shown: string = this.text();
        super.writeValue(value);
        this.textInvalid.set(false);
        if (this.text() !== shown) {
            this.#accept(this.range());
        }
    }

    protected getEmptyValue(): IRtDateRange.Value | null {
        return null;
    }

    protected focusAfterClear(): void {
        this.fieldEl()?.nativeElement.focus();
    }

    /** Крестик: событие несёт значение поля после очистки — то же, что ушло в форму. */
    protected override clear(event?: Event): void {
        if (this.isDisabled()) {
            return;
        }
        super.clear(event);
        this.selectionChange.emit(this.value());
    }

    protected override clearValue(): void {
        super.clearValue();
        this.#accept(null);
    }

    /** Набор текста: значение меняется, только когда текст читается как диапазон в границах. */
    protected onTyped(event: Event): void {
        const text: string = (event.target as HTMLInputElement).value;
        if (text.trim() === '') {
            this.#commit(null);
            return;
        }
        const read: IRtDateRange.Value | null = rtRangeParse(text, this.#layout());
        if (read === null || !rtRangeInBounds(read, this.min(), this.max())) {
            this.textInvalid.set(true);
            return;
        }
        this.#commit(read);
    }

    /** Кнопка в конце поля: на узком экране открывает шторку, на широком поповер открывает сам. */
    protected openPanel(): void {
        if (this.useSheet() && !this.isDisabled()) {
            // Окно сузилось до шторки при открытом поповере: он сам не закрывается, и шторка встала бы поверх.
            this.popover()?.close();
            this.sheetOpen.set(true);
        }
    }

    /**
     * Поповер открылся: фокус встаёт на день, с которого ходят стрелки календаря. Панель лежит в конце
     * страницы, и без этого клавиатура до неё не доходит.
     */
    protected onPopoverOpened(): void {
        afterNextRender((): void => this.popupPanel()?.focusDay(), { injector: this.#injector });
    }

    /** Поповер закрылся: фокус, ушедший вместе с панелью, возвращается на кнопку календаря. */
    protected onPopoverClosed(): void {
        const active: Element | null = this.#doc.activeElement;
        if (active === null || active === this.#doc.body || !active.isConnected) {
            this.openButton()?.focus();
        }
    }

    protected closePanel(): void {
        this.sheetOpen.set(false);
        this.popover()?.close();
    }

    /** Период, равный прежнему, только возвращает полю его текст; выключенное поле не пишет ничего. */
    protected onPicked(value: IRtDateRange.Value | null): void {
        const held: IRtDateRange.Value | null = this.range();
        const same: boolean = value === null ? this.value() === null : value.start === held?.start && value.end === held.end;
        if (this.isDisabled() || same) {
            this.#accept(held);
        } else {
            this.#commit(value);
        }
        this.markTouched();
    }

    protected onBlur(): void {
        this.markTouched();
    }

    #commit(value: IRtDateRange.Value | null): void {
        this.value.set(value);
        // Текст принимается до формы и события: подписчик формы или обработчик события, вернувший
        // другое значение, пишет его текст в поле последним.
        this.#accept(value);
        this.emitChange(value);
        this.selectionChange.emit(value);
    }

    /** Текст в поле — принятое значение, ошибки набора нет. */
    #accept(value: IRtDateRange.Value | null): void {
        this.textInvalid.set(false);
        const node: HTMLInputElement | undefined = this.fieldEl()?.nativeElement;
        if (node !== undefined) {
            node.value = rtRangeText(value, this.#layout());
        }
    }

    /** Плоский текст для режима чтения: диапазон по локали, `15 – 20 мар. 2026 г.` под `ru`. */
    #format(range: IRtDateRange.Value | null): string {
        if (range === null) {
            return '';
        }
        return new Intl.DateTimeFormat(this.#locale(), { dateStyle: 'medium', timeZone: 'UTC' }).formatRange(
            Date.parse(range.start),
            Date.parse(range.end)
        );
    }

    /** Совпадает ли окно с запросом ширины сейчас и после каждого изменения размера. */
    #matches(query: string): Signal<boolean> {
        return toSignal(this.#viewport.observe(query).pipe(map((state: BreakpointState): boolean => state.matches)), {
            initialValue: this.#viewport.isMatched(query),
        });
    }
}
