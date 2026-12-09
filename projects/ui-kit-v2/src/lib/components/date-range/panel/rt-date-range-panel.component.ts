import { BooleanInput } from '@angular/cdk/coercion';
import {
    booleanAttribute,
    computed,
    inject,
    input,
    linkedSignal,
    output,
    signal,
    viewChild,
    ChangeDetectionStrategy,
    Component,
    InputSignal,
    InputSignalWithTransform,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { rtKitLabel, RT_KIT_LABELS, RT_KIT_LOCALE, TRtKitLabelKey, TRtKitLabelMap, TRtKitLabelParams } from '@rt-tools/ui-kit-v2/core';
import { RtButtonDirective } from '@rt-tools/ui-kit-v2/button';
import { RtCalendarComponent } from '@rt-tools/ui-kit-v2/calendar';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { IRtCalendar } from '@rt-tools/ui-kit-v2/calendar';
import {
    rtDateAddMonths,
    rtDateCanPage,
    rtDateCanPageYears,
    rtDateFirstDay,
    rtDateGridKey,
    rtDateInBounds,
    rtDateMonths,
    rtDateNow,
    rtDateWeekdays,
    rtDateYears,
    rtDateYearSpanStart,
    IRtDatePicker,
    RT_DATE_YEAR_SPAN,
} from '@rt-tools/ui-kit-v2/date-picker';
import {
    rtRangeDates,
    rtRangeDays,
    rtRangeMonth,
    rtRangeOrder,
    rtRangePlural,
    rtRangePresetCells,
    rtRangePresetOf,
} from '../rt-date-range.logic';
import { ERtDateRangePreset, IRtDateRange } from '../rt-date-range.model';
import { RtChipCarouselDirective } from './rt-chip-carousel.directive';

const BEM_BLOCK: string = 'rt-date-range-panel';
const MONTH_LEN: number = 7;
const YEAR_LEN: number = 4;

type TView = 'days' | 'months' | 'years';

/** Куда Escape возвращает из каждого вида; из дней — никуда, панель закрывается. */
const ESCAPE_BACK: Readonly<Record<TView, TView | null>> = { days: null, months: 'days', years: 'months' };

/** Подпись каждого быстрого варианта в наборе кита. */
const PRESET_LABELS: Readonly<Record<ERtDateRangePreset, TRtKitLabelKey>> = {
    [ERtDateRangePreset.Today]: 'uiToday',
    [ERtDateRangePreset.Yesterday]: 'uiYesterday',
    [ERtDateRangePreset.Last7]: 'uiLast7Days',
    [ERtDateRangePreset.Last30]: 'uiLast30Days',
    [ERtDateRangePreset.ThisMonth]: 'uiThisMonth',
    [ERtDateRangePreset.LastMonth]: 'uiLastMonth',
};

/** Подпись числа дней для каждой формы множественного числа. */
const DAY_LABELS: Readonly<Record<IRtDateRange.Plural, TRtKitLabelKey>> = {
    one: 'uiDaysOne',
    few: 'uiDaysFew',
    many: 'uiDaysMany',
    other: 'uiDaysOther',
};

/** Быстрый вариант, готовый к показу: подпись и выбран ли он. */
interface IPresetView {
    cell: IRtDateRange.PresetCell;
    label: string;
    chosen: boolean;
}

/**
 * Панель rt-date-range: быстрые варианты, два месяца рядом (в шторке — один) и подвал с итогом,
 * «Сбросить» и «Применить».
 *
 * Панель не пишет в форму: готовый диапазон уходит событием `picked`, просьба закрыться — `closed`.
 * Черновик живёт, пока панель открыта; поле создаёт её заново на каждое открытие. Вся арифметика
 * диапазона — в `rt-date-range.logic`.
 */
@Component({
    selector: 'rt-date-range-panel',
    templateUrl: './rt-date-range-panel.component.html',
    styleUrl: './rt-date-range-panel.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // rt-tools
        BlockDirective,
        ElemDirective,

        // components
        RtButtonDirective,
        RtCalendarComponent,
        RtIconButtonComponent,
        RtChipCarouselDirective,
    ],
    host: {
        class: BEM_BLOCK,
        '[class.rt-date-range-panel--sheet]': 'sheet()',
        '[class.rt-date-range-panel--single]': 'single() && !sheet()',
        '(keydown.escape)': 'onEscape($event)',
    },
})
export class RtDateRangePanelComponent {
    /** Локаль кита: названия месяцев, дней недели, даты итога и форма числа дней идут по ней. */
    readonly #locale: Signal<string> = inject(RT_KIT_LOCALE);
    /** Минута открытия панели: от неё считается «сегодня», когда вход `now` не задан. */
    readonly #openedAt: Date = new Date();
    readonly #firstDay: Signal<number> = computed((): number => rtDateFirstDay(this.#locale()));

    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);
    /** Календарь панели: он рисует все показанные месяцы и знает день, с которого ходят стрелки. */
    protected readonly calendar: Signal<RtCalendarComponent | undefined> = viewChild(RtCalendarComponent);
    protected readonly weekdays: Signal<readonly string[]> = computed((): readonly string[] => rtDateWeekdays(this.#locale()));
    protected readonly today: Signal<string> = computed((): string => rtDateNow(this.now() ?? this.#openedAt, 1).day);

    protected readonly start: WritableSignal<string | null> = linkedSignal((): string | null => this.value()?.start ?? null);
    protected readonly end: WritableSignal<string | null> = linkedSignal((): string | null => this.value()?.end ?? null);
    /** День под указателем: пока выбрано только начало, до него рисуется будущий диапазон. */
    protected readonly hover: WritableSignal<string | null> = signal<string | null>(null);
    protected readonly activeKey: WritableSignal<string | null> = signal<string | null>(null);

    protected readonly shownMonth: WritableSignal<string> = linkedSignal((): string =>
        (this.value()?.start ?? this.today()).slice(0, MONTH_LEN)
    );

    /** Готовый черновик: оба края выбраны. */
    protected readonly draft: Signal<IRtDateRange.Value | null> = computed((): IRtDateRange.Value | null => {
        const start: string | null = this.start();
        const end: string | null = this.end();
        return start === null || end === null ? null : { start, end };
    });

    protected readonly months: Signal<IRtCalendar.Month[]> = computed((): IRtCalendar.Month[] => {
        const ctx: IRtDateRange.MonthContext = {
            locale: this.#locale(),
            today: this.today(),
            start: this.start(),
            end: this.end(),
            hover: this.hover(),
            min: this.min(),
            max: this.max(),
        };
        return this.#shown().map((month: string): IRtCalendar.Month => rtRangeMonth(month, ctx));
    });
    protected readonly canPrev: Signal<boolean> = computed((): boolean => rtDateCanPage(this.shownMonth(), -1, this.min(), this.max()));
    /** Вперёд листается, пока последний показанный месяц не упёрся в границу. */
    protected readonly canNext: Signal<boolean> = computed((): boolean => rtDateCanPage(this.#lastShown(), 1, this.min(), this.max()));

    /** Вид панели: дни, сетка месяцев года или сетка годов. */
    protected readonly view: WritableSignal<TView> = signal<TView>('days');
    protected readonly year: WritableSignal<number> = linkedSignal((): number => Number(this.shownMonth().slice(0, YEAR_LEN)));
    protected readonly yearStart: WritableSignal<number> = linkedSignal((): number => rtDateYearSpanStart(this.year()));
    protected readonly monthCells: Signal<IRtDatePicker.MonthCell[]> = computed((): IRtDatePicker.MonthCell[] =>
        rtDateMonths(this.year(), this.#locale(), this.min(), this.max())
    );
    protected readonly yearCells: Signal<IRtDatePicker.YearCell[]> = computed((): IRtDatePicker.YearCell[] =>
        rtDateYears(this.yearStart(), this.min(), this.max())
    );
    protected readonly yearSpan: Signal<string> = computed((): string => {
        const cells: IRtDatePicker.YearCell[] = this.yearCells();
        return `${cells[0].label} – ${cells[cells.length - 1].label}`;
    });
    /** Выбранные месяц и год — месяц и год начала периода; текущие — сегодняшние. */
    protected readonly chosenMonth: Signal<string | null> = computed((): string | null => this.start()?.slice(0, MONTH_LEN) ?? null);
    protected readonly chosenYear: Signal<string | null> = computed((): string | null => this.start()?.slice(0, YEAR_LEN) ?? null);
    protected readonly currentMonth: Signal<string> = computed((): string => this.today().slice(0, MONTH_LEN));
    protected readonly currentYear: Signal<string> = computed((): string => this.today().slice(0, YEAR_LEN));
    protected readonly canPrevYear: Signal<boolean> = computed((): boolean =>
        rtDateInBounds(String(this.year() - 1), this.min(), this.max())
    );
    protected readonly canNextYear: Signal<boolean> = computed((): boolean =>
        rtDateInBounds(String(this.year() + 1), this.min(), this.max())
    );
    protected readonly canPrevYears: Signal<boolean> = computed((): boolean =>
        rtDateCanPageYears(this.yearStart(), -1, this.min(), this.max())
    );
    protected readonly canNextYears: Signal<boolean> = computed((): boolean =>
        rtDateCanPageYears(this.yearStart(), 1, this.min(), this.max())
    );

    protected readonly presets: Signal<IPresetView[]> = computed((): IPresetView[] => {
        const labels: TRtKitLabelMap = this.t();
        const chosen: ERtDateRangePreset | null = rtRangePresetOf(this.draft(), this.today());
        return rtRangePresetCells(this.today(), this.min(), this.max()).map((cell: IRtDateRange.PresetCell): IPresetView => ({
            cell,
            label: labels[PRESET_LABELS[cell.preset]],
            chosen: cell.preset === chosen,
        }));
    });

    /** Повторы ряда чипов: в шторке ряд — карусель, повторён пять раз до запаса смахиванию; средний, №1 — свой. */
    protected readonly presetCopies: Signal<readonly number[]> = computed((): readonly number[] => (this.sheet() ? [-1, 0, 1, 2, 3] : [1]));
    protected readonly chosenPreset: Signal<number> = computed((): number =>
        this.presets().findIndex((item: IPresetView): boolean => item.chosen)
    );

    /** Число дней черновика подписью кита по форме множественного числа локали. */
    protected readonly daysText: Signal<string> = rtKitLabel(
        computed((): TRtKitLabelKey | '' => {
            const draft: IRtDateRange.Value | null = this.draft();
            return draft === null ? '' : DAY_LABELS[rtRangePlural(rtRangeDays(draft), this.#locale())];
        }),
        computed((): TRtKitLabelParams => {
            const draft: IRtDateRange.Value | null = this.draft();
            return { count: draft === null ? 0 : rtRangeDays(draft) };
        })
    );

    /** Итог подвала: даты и число дней, в шторке — только число; с одним началом — просьба о конце. */
    protected readonly summary: Signal<string> = computed((): string => {
        const draft: IRtDateRange.Value | null = this.draft();
        if (draft === null) {
            return this.start() === null ? this.t().uiPickStartDate : this.t().uiPickEndDate;
        }
        return this.sheet() && !this.applyOutside() ? this.daysText() : `${rtRangeDates(draft, this.#locale())} · ${this.daysText()}`;
    });
    /** Кнопка снаружи и «Сбросить» сняли оба края у поля с периодом: «Применить» запишет пустой период. */
    protected readonly cleared: Signal<boolean> = computed(
        (): boolean => this.applyOutside() && this.start() === null && this.end() === null && this.value() !== null
    );

    /** Значение поля: с него начинается черновик. */
    public readonly value: InputSignal<IRtDateRange.Value | null> = input<IRtDateRange.Value | null>(null);
    public readonly min: InputSignal<string | null> = input<string | null>(null);
    public readonly max: InputSignal<string | null> = input<string | null>(null);
    /** Раскладка нижней шторки: один месяц, варианты строкой сверху, дни под палец. */
    public readonly sheet: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    /** Один месяц во всплывающей панели: окно не вмещает два рядом. Варианты остаются колонкой слева. */
    public readonly single: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    /**
     * Момент, от которого считаются «сегодня» и быстрые варианты. Поле его не задаёт — панель
     * читает часы сама; задаёт витрина, чтобы кадр не менялся день ото дня.
     */
    public readonly now: InputSignal<Date | null> = input<Date | null>(null);

    /**
     * Кнопка «Применить» стоит вне панели — в подвале шторки, в которую панель положили: в подвале
     * панели её нет, как нет и своего заголовка панели: его несёт шапка шторки. Тот, кто ставит вход, сам зовёт `apply()` и читает `canApply`.
     */
    public readonly applyOutside: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Оба края выбраны или сброшены у поля с периодом: «Применить» есть что писать. */
    public readonly canApply: Signal<boolean> = computed((): boolean => this.draft() !== null || this.cleared());
    /** Выбранный диапазон отличается от значения: закрыть панель сейчас — значит потерять его. */
    public readonly dirty: Signal<boolean> = computed((): boolean => {
        const draft: IRtDateRange.Value | null = this.draft();
        const value: IRtDateRange.Value | null = this.value();

        return this.cleared() || (draft !== null && (draft.start !== value?.start || draft.end !== value.end));
    });
    /** Отмечен хотя бы край: «Сбросить» шапки шторки есть что снимать. */
    public readonly canReset: Signal<boolean> = computed((): boolean => this.start() !== null || this.end() !== null);
    /** Справка над «Применить» шторки: период и число дней, без краёв — просьба выбрать. */
    public readonly sheetInfo: Signal<string> = computed((): string => this.summary());

    /** Готовый диапазон, `null` — пустой период после «Сбросить»: панель просит поле его записать. */
    public readonly picked: OutputEmitterRef<IRtDateRange.Value | null> = output<IRtDateRange.Value | null>();
    /** Панель просит закрыть себя. */
    public readonly closed: OutputEmitterRef<void> = output<void>();

    /** «Применить»: готовый черновик уходит значением, панель закрывается. */
    public apply(): void {
        const draft: IRtDateRange.Value | null = this.draft();
        if (draft !== null || this.cleared()) {
            this.picked.emit(draft);
            this.closed.emit();
        }
    }

    /** Ставит фокус на день календаря, с которого ходят стрелки; в сетке месяцев или лет фокус не трогает. */
    public focusDay(): void {
        this.calendar()?.focusRovingDay();
    }

    /** «Сбросить»: снимает оба края, значение поля пишет только «Применить». */
    public reset(): void {
        this.start.set(null);
        this.end.set(null);
        this.hover.set(null);
    }

    /** Первый выбор — начало, второй — конец; выбор после готового диапазона начинает новый. */
    protected pickDay(day: IRtCalendar.Day): void {
        this.activeKey.set(day.key);
        const start: string | null = this.start();
        if (start === null || this.end() !== null) {
            this.start.set(day.key);
            this.end.set(null);
            return;
        }
        const range: IRtDateRange.Value = rtRangeOrder(start, day.key);
        this.start.set(range.start);
        this.end.set(range.end);
        this.hover.set(null);
    }

    protected onHover(day: IRtCalendar.Day | null): void {
        this.hover.set(day?.key ?? null);
    }

    protected pickPreset(cell: IRtDateRange.PresetCell): void {
        if (cell.disabled) {
            return;
        }
        this.start.set(cell.range.start);
        this.end.set(cell.range.end);
        this.hover.set(null);
        this.shownMonth.set(cell.range.start.slice(0, MONTH_LEN));
    }

    /** Клавиша сетки: фокус переходит на день, и месяцы листаются, если он ушёл за показанные. */
    protected onGridKey(event: IRtCalendar.GridKey): void {
        const next: string | null = rtDateGridKey(event.key, event.day.key, this.#firstDay(), this.min(), this.max());
        if (next === null) {
            return;
        }
        const month: string = next.slice(0, MONTH_LEN);
        if (!this.#shown().includes(month)) {
            const before: boolean = Number(month.replace('-', '')) < Number(this.shownMonth().replace('-', ''));
            this.shownMonth.set(before ? month : rtDateAddMonths(month, 1 - this.#shown().length));
        }
        this.activeKey.set(next);
        this.hover.set(next);
    }

    protected page(delta: number): void {
        this.shownMonth.set(rtDateAddMonths(this.shownMonth(), delta));
    }

    /** Название месяца открывает сетку месяцев его года. */
    protected openMonths(month: IRtCalendar.Month): void {
        this.year.set(Number(month.key.slice(0, YEAR_LEN)));
        this.view.set('months');
    }

    protected pageYear(delta: number): void {
        this.year.update((year: number): number => year + delta);
    }

    /** Выбранный месяц становится первым из показанных. */
    protected pickMonth(cell: IRtDatePicker.MonthCell): void {
        this.shownMonth.set(cell.key);
        this.view.set('days');
    }

    protected openYears(): void {
        this.yearStart.set(rtDateYearSpanStart(this.year()));
        this.view.set('years');
    }

    protected pageYears(delta: number): void {
        this.yearStart.update((start: number): number => start + delta * RT_DATE_YEAR_SPAN);
    }

    protected pickYear(cell: IRtDatePicker.YearCell): void {
        this.year.set(Number(cell.key));
        this.view.set('months');
    }

    /** Escape в сетке годов или месяцев возвращает на вид назад; в днях закрывает панель. */
    protected onEscape(event: Event): void {
        const back: TView | null = ESCAPE_BACK[this.view()];
        if (back !== null) {
            // В шторке клавиша дальше не идёт: она вернула вид назад, и шторка по ней не закрывается.
            if (this.sheet()) {
                event.stopPropagation();
            }
            this.view.set(back);
            return;
        }
        // С кнопкой снаружи панель себя не закрывает: клавиша доходит до шторки, и та сначала
        // спросит о выбранном и не применённом.
        if (!this.applyOutside()) {
            this.closed.emit();
        }
    }

    /** Показанные месяцы `YYYY-MM`: два рядом, в шторке и в узком окне — один. */
    #shown(): string[] {
        const first: string = this.shownMonth();
        return this.sheet() || this.single() ? [first] : [first, rtDateAddMonths(first, 1)];
    }

    #lastShown(): string {
        const shown: string[] = this.#shown();
        return shown[shown.length - 1];
    }
}
