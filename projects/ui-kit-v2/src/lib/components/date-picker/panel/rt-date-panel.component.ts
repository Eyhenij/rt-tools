import { BooleanInput, NumberInput } from '@angular/cdk/coercion';
import {
    afterRenderEffect,
    booleanAttribute,
    computed,
    inject,
    input,
    linkedSignal,
    numberAttribute,
    output,
    signal,
    viewChildren,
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

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { RT_KIT_LABELS, RT_KIT_LOCALE, TRtKitLabelMap } from '@rt-tools/ui-kit-v2/core';
import { RtButtonDirective } from '@rt-tools/ui-kit-v2/button';
import { RtCalendarComponent } from '@rt-tools/ui-kit-v2/calendar';
import { IRtCalendar } from '@rt-tools/ui-kit-v2/calendar';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RtToggleButtonGroupComponent } from '@rt-tools/ui-kit-v2/toggle-button-group';
import { IRtToggleButtonGroup } from '@rt-tools/ui-kit-v2/toggle-button-group';
import {
    rtDateAddMonths,
    rtDateCanPage,
    rtDateCanPageYears,
    rtDateFirstDay,
    rtDateGridKey,
    rtDateInBounds,
    rtDateMonths,
    rtDateNow,
    rtDatePanelMonth,
    rtDateSplit,
    rtDateStartTime,
    rtDateTime,
    rtDateTimeColumns,
    rtDateWeekdays,
    rtDateWrite,
    RT_DATE_YEAR_SPAN,
    rtDateYearSpanStart,
    rtDateYears,
} from '../rt-date-panel.logic';
import { IRtDatePicker } from '../rt-date-picker.model';
import { rtDateLayout, rtDateText } from '../rt-date-text.logic';
import { rtDateWheelRows, IRtDateWheelRow } from '../rt-date-wheel.logic';
import { RtDateWheelDirective } from './rt-date-wheel.directive';

const BEM_BLOCK: string = 'rt-date-panel';
const MONTH_LEN: number = 7;
const YEAR_LEN: number = 4;

type TView = 'days' | 'months' | 'years';
type TTab = 'date' | 'time';

/** Куда Escape возвращает из каждого вида; из дней — никуда, панель закрывается. */
const ESCAPE_BACK: Readonly<Record<TView, TView | null>> = { days: null, months: 'days', years: 'months' };

/**
 * Панель выбора даты и времени: месяц с листанием, сетки месяцев и годов, колонки часов и минут,
 * подвал с «Сегодня», «Сейчас», «Готово» или «Применить» — по типу значения. Её открывает
 * rt-date-picker, а без текстового поля она стоит в поповере или в rt-bottom-sheet потребителя.
 *
 * Панель не пишет в форму: готовое значение уходит событием `picked`, просьба закрыться —
 * `closed`. Черновик живёт, пока панель открыта, поэтому её создают заново на каждое открытие.
 * Поверхности у панели нет: фон, рамку и тень даёт то, во что её положили.
 * Вся арифметика дат — в `rt-date-panel.logic`.
 */
@Component({
    selector: 'rt-date-panel',
    templateUrl: './rt-date-panel.component.html',
    styleUrls: ['./rt-date-panel.component.scss', './rt-date-wheel.scss'],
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
        RtToggleButtonGroupComponent,
        RtDateWheelDirective,
    ],
    host: {
        class: BEM_BLOCK,
        '[class.rt-date-panel--sheet]': 'sheet()',
        '[class.rt-date-panel--with-time]': "type() !== 'date'",
        '[class.rt-date-panel--split]': 'split()',
        '(keydown.escape)': 'onEscape($event)',
    },
})
export class RtDatePanelComponent {
    /** Локаль кита: названия месяцев, дней недели и первый день недели идут по ней. */
    readonly #locale: Signal<string> = inject(RT_KIT_LOCALE);
    /** Минута открытия панели: от неё считается «сегодня», когда вход `now` не задан. */
    readonly #openedAt: Date = new Date();
    readonly #firstDay: Signal<number> = computed((): number => rtDateFirstDay(this.#locale()));
    /**
     * Время, с которого барабан шторки начинает у поля без времени: под полосой барабана всегда стоит
     * значение, и пустым он быть не может. У списков поля на широком экране такого времени нет.
     */
    readonly #startTime: Signal<string | null> = computed((): string | null => this.#startFor(rtDateSplit(this.value(), this.type()).day));
    /** В черновике стоит только время, с которого барабан начал: человек ещё ничего не выбрал. */
    readonly #startOnly: Signal<boolean> = computed((): boolean => {
        const value: { day: string | null; time: string | null } = rtDateSplit(this.value(), this.type());

        return value.time === null && this.draftTime() === this.#startTime() && this.draftDay() === value.day;
    });

    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);
    protected readonly weekdays: Signal<readonly string[]> = computed((): readonly string[] => rtDateWeekdays(this.#locale()));

    protected readonly timeCells: Signal<readonly ElementRef<HTMLButtonElement>[]> =
        viewChildren<ElementRef<HTMLButtonElement>>('timeCell');

    protected readonly view: WritableSignal<TView> = signal<TView>('days');
    protected readonly tab: WritableSignal<TTab> = signal<TTab>('date');
    protected readonly activeKey: WritableSignal<string | null> = signal<string | null>(null);

    protected readonly today: Signal<string> = computed((): string => rtDateNow(this.now() ?? this.#openedAt, 1).day);

    protected readonly draftDay: WritableSignal<string | null> = linkedSignal(
        (): string | null => rtDateSplit(this.value(), this.type()).day
    );
    protected readonly draftTime: WritableSignal<string | null> = linkedSignal(
        (): string | null => rtDateSplit(this.value(), this.type()).time ?? this.#startTime()
    );
    protected readonly shownMonth: WritableSignal<string> = linkedSignal((): string =>
        (this.draftDay() ?? this.today()).slice(0, MONTH_LEN)
    );
    protected readonly year: WritableSignal<number> = linkedSignal((): number => Number(this.shownMonth().slice(0, YEAR_LEN)));

    protected readonly split: Signal<boolean> = computed((): boolean => this.sheet() && this.type() === 'datetime-local');
    protected readonly showDate: Signal<boolean> = computed((): boolean => this.type() !== 'time');
    protected readonly showTime: Signal<boolean> = computed((): boolean => this.type() !== 'date');
    /* Вкладки «Дата | Время» в шторке: обе части стоят в одной ячейке и обе в разметке, скрыта та, чья
       вкладка не выбрана. Высота шторки — по большей части и при переключении не меняется. */
    protected readonly dateAway: Signal<boolean> = computed((): boolean => this.split() && this.tab() === 'time');
    protected readonly timeAway: Signal<boolean> = computed((): boolean => this.split() && this.tab() === 'date');

    protected readonly months: Signal<IRtCalendar.Month[]> = computed((): IRtCalendar.Month[] => [
        rtDatePanelMonth(this.shownMonth(), {
            locale: this.#locale(),
            today: this.today(),
            chosen: this.draftDay(),
            min: this.min(),
            max: this.max(),
        }),
    ]);
    protected readonly canPrev: Signal<boolean> = computed((): boolean => rtDateCanPage(this.shownMonth(), -1, this.min(), this.max()));
    protected readonly canNext: Signal<boolean> = computed((): boolean => rtDateCanPage(this.shownMonth(), 1, this.min(), this.max()));

    protected readonly monthCells: Signal<IRtDatePicker.MonthCell[]> = computed((): IRtDatePicker.MonthCell[] =>
        rtDateMonths(this.year(), this.#locale(), this.min(), this.max())
    );
    protected readonly canPrevYear: Signal<boolean> = computed((): boolean =>
        rtDateInBounds(String(this.year() - 1), this.min(), this.max())
    );
    protected readonly canNextYear: Signal<boolean> = computed((): boolean =>
        rtDateInBounds(String(this.year() + 1), this.min(), this.max())
    );

    /** Первый год блока, который показывает сетка годов. */
    protected readonly yearStart: WritableSignal<number> = linkedSignal((): number => rtDateYearSpanStart(this.year()));
    protected readonly yearCells: Signal<IRtDatePicker.YearCell[]> = computed((): IRtDatePicker.YearCell[] =>
        rtDateYears(this.yearStart(), this.min(), this.max())
    );
    protected readonly yearSpan: Signal<string> = computed((): string => {
        const cells: IRtDatePicker.YearCell[] = this.yearCells();
        return `${cells[0].label} – ${cells[cells.length - 1].label}`;
    });
    /** Выбранный год — год значения; текущий — год сегодняшнего дня. */
    protected readonly chosenYear: Signal<string | null> = computed((): string | null => this.draftDay()?.slice(0, YEAR_LEN) ?? null);
    protected readonly currentYear: Signal<string> = computed((): string => this.today().slice(0, YEAR_LEN));
    protected readonly currentMonth: Signal<string> = computed((): string => this.today().slice(0, MONTH_LEN));
    protected readonly canPrevYears: Signal<boolean> = computed((): boolean =>
        rtDateCanPageYears(this.yearStart(), -1, this.min(), this.max())
    );
    protected readonly canNextYears: Signal<boolean> = computed((): boolean =>
        rtDateCanPageYears(this.yearStart(), 1, this.min(), this.max())
    );

    protected readonly draftHour: Signal<number | null> = computed((): number | null => this.#part(0));
    protected readonly draftMinute: Signal<number | null> = computed((): number | null => this.#part(1));
    protected readonly columns: Signal<IRtDatePicker.TimeColumns> = computed((): IRtDatePicker.TimeColumns =>
        rtDateTimeColumns({
            step: this.minuteStep(),
            hour: this.draftHour(),
            // Под полосой барабана всегда стоит значение: минута не по шагу встаёт в колонку своей строкой.
            minute: this.sheet() ? this.draftMinute() : null,
            day: this.draftDay(),
            min: this.min(),
            max: this.max(),
        })
    );

    /** Номера выбранных часа и минуты в своих колонках: по ним барабан шторки держит значение под полосой. */
    protected readonly hourIndex: Signal<number> = computed((): number =>
        this.columns().hours.findIndex((cell: IRtDatePicker.TimeCell): boolean => cell.value === this.draftHour())
    );
    protected readonly minuteIndex: Signal<number> = computed((): number =>
        this.columns().minutes.findIndex((cell: IRtDatePicker.TimeCell): boolean => cell.value === this.draftMinute())
    );
    /** Строки колонок: барабан шторки повторяет круг значений, чтобы крутиться без конца. */
    protected readonly hourRows: Signal<IRtDateWheelRow<IRtDatePicker.TimeCell>[]> = computed(
        (): IRtDateWheelRow<IRtDatePicker.TimeCell>[] =>
            rtDateWheelRows(this.columns().hours, this.sheet(), this.draftHour(), 'date-panel-hour')
    );
    protected readonly minuteRows: Signal<IRtDateWheelRow<IRtDatePicker.TimeCell>[]> = computed(
        (): IRtDateWheelRow<IRtDatePicker.TimeCell>[] =>
            rtDateWheelRows(this.columns().minutes, this.sheet(), this.draftMinute(), 'date-panel-minute')
    );

    protected readonly todayOff: Signal<boolean> = computed((): boolean => !rtDateInBounds(this.today(), this.min(), this.max()));
    /** У даты в подвале только «Сегодня»: без неё пустая черта не рисуется; дате со временем в шторке с кнопкой снаружи подвал не нужен. */
    protected readonly hasFooter: Signal<boolean> = computed((): boolean =>
        this.type() === 'date' ? this.isTodayButtonShown() : !(this.split() && this.applyOutside())
    );
    /** Черновик даты со временем текстом для подвала шторки: `15.03.2026, 09:30`; не собран — пусто. */
    protected readonly draftText: Signal<string> = computed((): string => {
        const parts: string[] = this.#draftValue().split('T');
        return parts.length < 2 ? '' : `${rtDateText(parts[0], 'date', rtDateLayout(this.#locale()))}, ${parts[1]}`;
    });
    /** Панель сама рисует строку отмеченного над «Сегодня» (кадр 9213:1859). */
    protected readonly drawsInfo: Signal<boolean> = computed((): boolean => this.sheet() && this.applyOutside() && this.type() === 'date');
    /** Отмеченный день или «Дата не выбрана», день со временем или время барабана. */
    protected readonly infoText: Signal<string | null> = computed((): string | null => {
        if (this.type() === 'time') {
            return this.draftTime();
        }
        const day: string | null = this.type() === 'date' ? this.draftDay() : null;
        const text: string = day !== null ? rtDateText(day, 'date', rtDateLayout(this.#locale())) : this.draftText();
        return text || this.t().uiDateNotChosen;
    });
    protected readonly tabs: Signal<IRtToggleButtonGroup.Option<TTab>[]> = computed((): IRtToggleButtonGroup.Option<TTab>[] => [
        { value: 'date', label: this.t().uiDate },
        { value: 'time', label: this.t().uiTime },
    ]);

    /**
     * Тип значения: дата, время или дата со временем. Умолчание нужно шапке шторки поля: она читает
     * черновик панели в том же проходе, в котором панель создана и вход ещё не задан.
     */
    public readonly type: InputSignal<IRtDatePicker.Type> = input<IRtDatePicker.Type>('date');
    /** Значение в форме нативного input'а: `YYYY-MM-DD`, `HH:mm`, `YYYY-MM-DDTHH:mm`; пустая строка — пусто. */
    public readonly value: InputSignal<string> = input<string>('');
    /** Нижняя граница в форме значения; `null` — границы нет. */
    public readonly min: InputSignal<string | null> = input<string | null>(null);
    /** Верхняя граница в форме значения; `null` — границы нет. */
    public readonly max: InputSignal<string | null> = input<string | null>(null);
    /** Шаг колонки минут. */
    public readonly minuteStep: InputSignalWithTransform<number, NumberInput> = input<number, NumberInput>(5, {
        transform: numberAttribute,
    });
    /** Раскладка нижней шторки: дни под палец, у даты со временем — переключатель «Дата | Время». */
    public readonly sheet: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Показывать ли «Сегодня» в подвале у типа `date`. Выключена — подвала у даты нет. */
    public readonly isTodayButtonShown: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /**
     * Момент, от которого считаются «сегодня» и «Сейчас». Без него панель читает часы сама; задаёт
     * его витрина, чтобы кадр не менялся день ото дня.
     */
    public readonly now: InputSignal<Date | null> = input<Date | null>(null);

    /**
     * С какого времени барабан шторки начинает у поля без времени: `now` — с текущего, округлённого
     * вниз до шага минут, `midnight` — с `00:00`. Время за границей заменяет первое допустимое.
     */
    public readonly timeStart: InputSignal<IRtDatePicker.TimeStart> = input<IRtDatePicker.TimeStart>('now');

    /**
     * Кнопка «Готово» или «Применить» стоит вне панели — в подвале шторки, в которую панель положили:
     * в подвале панели её нет. Тот, кто ставит вход, сам зовёт `apply()` и читает `canApply`.
     */
    public readonly applyOutside: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Черновик собирается в значение и лежит в границах. */
    public readonly canApply: Signal<boolean> = computed((): boolean => this.#draftValue() !== '');
    /**
     * Справка над кнопкой шторки: у даты со временем — день и время, у времени — время барабана
     * (кадр 8776:2672). У даты в шторке с кнопкой снаружи строку рисует сама панель над «Сегодня»,
     * и справка пуста: подвал шторки её не повторит.
     */
    public readonly sheetInfo: Signal<string | null> = computed((): string | null => (this.drawsInfo() ? null : this.infoText()));
    /**
     * Черновик собран и отличается от значения: закрыть панель сейчас — значит потерять выбранное.
     * Время, с которого барабан начал сам, выбранным не считается.
     */
    public readonly dirty: Signal<boolean> = computed(
        (): boolean => this.canApply() && this.#draftValue() !== this.value() && !this.#startOnly()
    );

    /** Готовое значение в форме `value`: панель просит его записать. */
    public readonly picked: OutputEmitterRef<string> = output<string>();
    /** Панель просит закрыть себя: после выбора, а также по Escape в днях. */
    public readonly closed: OutputEmitterRef<void> = output<void>();

    constructor() {
        // Колонки времени прокручены так, что выбранный час и минута стоят посередине. Прокрутка
        // задаётся самой колонке: `scrollIntoView` двигал бы и страницу под поповером.
        afterRenderEffect((): void => {
            for (const cell of this.timeCells()) {
                const node: HTMLButtonElement = cell.nativeElement;
                const column: HTMLElement | null = node.parentElement;
                if (column !== null && node.getAttribute('aria-pressed') === 'true') {
                    column.scrollTop = node.offsetTop - (column.clientHeight - node.offsetHeight) / 2;
                }
            }
        });
    }

    /** «Готово» и «Применить»: черновик уходит значением, панель закрывается. */
    public apply(): void {
        const value: string = this.#draftValue();
        if (value !== '') {
            this.#emit(value);
        }
    }

    /** Под полосой барабана остановился час с этим номером; час за границей не принимается. */
    protected pickHourAt(index: number): void {
        const cell: IRtDatePicker.TimeCell | undefined = this.columns().hours.at(index);
        if (cell?.disabled === false) {
            this.pickHour(cell.value);
        }
    }

    protected pickMinuteAt(index: number): void {
        const cell: IRtDatePicker.TimeCell | undefined = this.columns().minutes.at(index);
        if (cell?.disabled === false) {
            this.pickMinute(cell.value);
        }
    }

    protected pickDay(day: IRtCalendar.Day): void {
        this.activeKey.set(day.key);
        // С кнопкой снаружи день только отмечается: его пишет «Применить» шторки.
        if (this.type() === 'date' && !this.applyOutside()) {
            this.#emit(day.key);
            return;
        }
        // Время, с которого барабан начал сам, считается заново по границам выбранного дня: у
        // пустого поля оно считалось без дня, и граница этого дня могла оставить его снаружи.
        const start: string | null = this.#startOnly() ? this.#startFor(day.key) : null;
        this.draftDay.set(day.key);
        if (start !== null) {
            this.draftTime.set(start);
        }
    }

    protected pickToday(): void {
        if (this.todayOff()) {
            return;
        }
        if (this.applyOutside()) {
            // Месяц ставится касанием, а не пересчётом от отмеченного дня: сегодняшний день мог быть
            // отмечен и раньше, и тогда источник месяца не меняется, а человек уже пролистал прочь.
            const today: string = this.today();
            this.draftDay.set(today);
            this.view.set('days');
            this.shownMonth.set(today.slice(0, MONTH_LEN));
            this.activeKey.set(today);
        } else {
            this.#emit(this.today());
        }
    }

    protected pickNow(): void {
        const now: IRtDatePicker.Moment = rtDateNow(this.now() ?? new Date(), this.minuteStep());
        this.draftTime.set(now.time);
        if (this.type() === 'datetime-local') {
            this.draftDay.set(now.day);
        }
    }

    protected pickHour(hour: number): void {
        this.draftTime.set(rtDateTime(hour, this.draftMinute() ?? 0));
    }

    protected pickMinute(minute: number): void {
        this.draftTime.set(rtDateTime(this.draftHour() ?? 0, minute));
    }

    protected onGridKey(event: IRtCalendar.GridKey): void {
        const next: string | null = rtDateGridKey(event.key, event.day.key, this.#firstDay(), this.min(), this.max());
        if (next !== null) {
            this.shownMonth.set(next.slice(0, MONTH_LEN));
            this.activeKey.set(next);
        }
    }

    protected page(delta: number): void {
        this.shownMonth.set(rtDateAddMonths(this.shownMonth(), delta));
    }

    protected openMonths(): void {
        this.year.set(Number(this.shownMonth().slice(0, YEAR_LEN)));
        this.view.set('months');
    }

    protected pageYear(delta: number): void {
        this.year.update((year: number): number => year + delta);
    }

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

    /** «Сбросить»: значение становится пустым, панель закрывается. */
    protected reset(): void {
        this.#emit('');
    }

    #emit(value: string): void {
        this.picked.emit(value);
        this.closed.emit();
    }

    #draftValue(): string {
        const value: string = rtDateWrite(this.type(), this.draftDay(), this.draftTime());
        return value !== '' && rtDateInBounds(value, this.min(), this.max()) ? value : '';
    }

    /** Время, с которого барабан шторки начинает у этого дня; вне шторки и у даты без времени его нет. */
    #startFor(day: string | null): string | null {
        return this.sheet() && this.type() !== 'date'
            ? rtDateStartTime(this.timeStart(), this.now() ?? this.#openedAt, {
                  day,
                  step: this.minuteStep(),
                  min: this.min(),
                  max: this.max(),
              })
            : null;
    }

    #part(index: number): number | null {
        const time: string | null = this.draftTime();
        return time === null ? null : Number(time.split(':')[index]);
    }
}
