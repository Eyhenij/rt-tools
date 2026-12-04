import { computed, InjectionToken, Signal, signal, WritableSignal } from '@angular/core';

import { defer, Observable, Subject, take } from 'rxjs';

import { ERtAsideUnsavedOutcome } from './unsaved-dialog/rt-aside-unsaved.logic';

/**
 * Чем шторку панели просят закрыться: нажатие по полосе над шторкой и свайп вниз — `backdrop`,
 * Escape — `escape`, «×» шапки — `dismiss`.
 */
export type TRtAsideSheetGesture = 'backdrop' | 'escape' | 'dismiss';

/**
 * Вопрос перед закрытием шторки: о несохранённых правках записи (`edits`, слова панели) или о
 * неприменённых отборах (`apply`, слова шторки кита).
 */
export type TRtAsideSheetQuestion = 'edits' | 'apply';

/** Просьба шторки закрыться: жест и, у «×», дорога стрелки шапки, которой панель закрывается. */
export interface IRtAsideSheetCloseRequest {
    readonly gesture: TRtAsideSheetGesture;
    readonly road: (() => void) | null;
}

/** Второй экран шторки панели: есть ли что за «⋮» и просьба его открыть. */
export interface IRtAsideSheetMore {
    readonly has: Signal<boolean>;
    readonly open: () => void;
}

/**
 * Вид одного открытия панели на телефоне: шторка во всю высоту вместо выезда сбоку.
 *
 * Вид выбирает тот, кто открывает панель, — служба кита или правая панель `rt-container`, — по
 * окну в миг открытия, и держит его до закрытия: окно, перешедшее порог при открытой панели, вид
 * не меняет. Рамка панели, её шапка и подвал читают вид и рисуются шторкой; просьбы шторки
 * закрыться уходят обратно открывшему — он решает, закрыть ли панель, и при несохранённом
 * спрашивает вопросом шторки внизу экрана (`ask()`).
 */
export class RtAsideSheet {
    readonly #active: WritableSignal<boolean> = signal<boolean>(false);
    readonly #shown: WritableSignal<boolean> = signal<boolean>(false);
    readonly #gesturesSource: Subject<IRtAsideSheetCloseRequest> = new Subject<IRtAsideSheetCloseRequest>();
    readonly #asksSource: Subject<void> = new Subject<void>();
    readonly #answersSource: Subject<ERtAsideUnsavedOutcome> = new Subject<ERtAsideUnsavedOutcome>();
    readonly #screen: WritableSignal<Signal<boolean> | null> = signal<Signal<boolean> | null>(null);
    readonly #more: WritableSignal<IRtAsideSheetMore | null> = signal<IRtAsideSheetMore | null>(null);
    readonly #headers: WritableSignal<number> = signal<number>(0);
    readonly #asides: WritableSignal<number> = signal<number>(0);
    #onAside: ((present: boolean) => void) | null = null;
    #applied: boolean = false;
    #syncQueued: boolean = false;

    /** В панели нарисован `<rt-aside>`: шторку есть кому рисовать. @internal — его читает служба кита. */
    public readonly hasAside: Signal<boolean> = computed((): boolean => this.#asides() > 0);

    /** Панель рисуется шторкой: решено при открытии. */
    public readonly active: Signal<boolean> = this.#active.asReadonly();

    /**
     * Шторка панели открыта из другой шторки — она второй экран той же шторки: шапка панели рисует
     * слева шеврон «назад» вместо «×».
     */
    public readonly nested: Signal<boolean> = computed((): boolean => this.#screen()?.() ?? false);

    /**
     * У панели есть шапка кита: дополнительным кнопкам подвала есть куда уйти в шторке. Без шапки
     * они остаются в подвале.
     */
    public readonly hasHeader: Signal<boolean> = computed((): boolean => this.#headers() > 0);

    /** За «⋮» шапки панели что-то стоит: шаблон «Ещё» панели или кнопки подвала без значка. */
    public readonly hasMore: Signal<boolean> = computed((): boolean => this.#more()?.has() ?? false);

    /** Шторка поднята; снятый признак опускает её вниз. */
    public readonly shown: Signal<boolean> = this.#shown.asReadonly();

    /** О чём спрашивает шторка перед закрытием; по нему она берёт слова вопроса. */
    public readonly question: WritableSignal<TRtAsideSheetQuestion> = signal<TRtAsideSheetQuestion>('edits');

    /** Вид, выбранный при открытии панели. */
    public activate(active: boolean): void {
        this.#active.set(active);
    }

    /** Признак второго экрана берётся у шторки, которой нарисована панель. */
    public followScreen(nested: Signal<boolean>): void {
        this.#screen.set(nested);
    }

    /** «⋮» шапки панели берёт второй экран у шторки, которой нарисована панель. */
    public followMore(more: IRtAsideSheetMore): void {
        this.#more.set(more);
    }

    /** Открыть второй экран «Ещё» — с «⋮» шапки панели. */
    public openMore(): void {
        this.#more()?.open();
    }

    /** Шапка панели встала; отданная функция снимает её. */
    public addHeader(): () => void {
        this.#headers.update((count: number): number => count + 1);

        return (): void => this.#headers.update((count: number): number => count - 1);
    }

    /**
     * `<rt-aside>` встал в панели; отданная функция снимает его. Смена наличия зовёт следящего.
     * @internal — зовёт рамка панели.
     */
    public addAside(): () => void {
        this.#asides.update((count: number): number => count + 1);
        this.#scheduleSync();

        return (): void => {
            this.#asides.update((count: number): number => count - 1);
            this.#scheduleSync();
        };
    }

    /**
     * Следить, есть ли в панели `<rt-aside>`: `present` — наличие, по которому вид уже выбран. Зовёт
     * `onChange` с новым наличием, когда оно разошлось с выбранным: панель уходит в шторку или
     * обратно сбоку.
     * @internal — зовёт служба кита.
     */
    public watchAside(present: boolean, onChange: (present: boolean) => void): void {
        this.#applied = present;
        this.#onAside = onChange;
    }

    /** Панель закрывается: вид больше не меняется, уход не сбивается. @internal — зовёт хэндл панели. */
    public stopWatchingAside(): void {
        this.#onAside = null;
    }

    /** Поднять шторку или опустить её. */
    public show(shown: boolean): void {
        this.#shown.set(shown);
    }

    /** Шторку просят закрыть: полосой, свайпом, Escape или «×» с дорогой стрелки. */
    public requestClose(gesture: TRtAsideSheetGesture, road: (() => void) | null = null): void {
        this.#gesturesSource.next({ gesture, road });
    }

    /** Просьбы шторки закрыться; закрывать ли, решает открывший панель. */
    public closeRequests(): Observable<IRtAsideSheetCloseRequest> {
        return this.#gesturesSource.asObservable();
    }

    /**
     * Спросить внизу экрана, что сделать с несохранённым, и получить ответ. Шторка задаёт вопрос
     * один раз: просьба, пришедшая, пока он показан, получает тот же ответ.
     */
    public ask(): Observable<ERtAsideUnsavedOutcome> {
        return defer((): Observable<ERtAsideUnsavedOutcome> => {
            this.#asksSource.next();

            return this.#answersSource.pipe(take(1));
        });
    }

    /** Вопросы, которые надо показать: их слушает рамка панели со шторкой. */
    public asks(): Observable<void> {
        return this.#asksSource.asObservable();
    }

    /** Ответ человека на вопрос шторки. */
    public answer(outcome: ERtAsideUnsavedOutcome): void {
        this.#answersSource.next(outcome);
    }

    /**
     * Вид панели меняется после отрисовки, которая поставила или сняла `<rt-aside>`, а не внутри неё.
     * Сверка одна на такт: `@if`, сменивший один `<rt-aside>` другим, вид не дёргает.
     */
    #scheduleSync(): void {
        if (this.#onAside === null || this.#syncQueued) {
            return;
        }
        this.#syncQueued = true;
        queueMicrotask((): void => {
            this.#syncQueued = false;
            const present: boolean = this.hasAside();
            if (present !== this.#applied && this.#onAside !== null) {
                this.#applied = present;
                this.#onAside(present);
            }
        });
    }

    /** Ответы человека на вопросы шторки — ими живут, например, отборы полосы при отказе. */
    public answers(): Observable<ERtAsideUnsavedOutcome> {
        return this.#answersSource.asObservable();
    }
}

/**
 * Вид панели на телефоне. Его дают служба кита — в injector каждого открытия — и правая панель
 * `rt-container` — шаблону своего слота. Панель без него, стоящая в странице сама, шторкой не
 * становится.
 */
export const RT_ASIDE_SHEET: InjectionToken<RtAsideSheet | null> = new InjectionToken<RtAsideSheet | null>('RT_ASIDE_SHEET');
