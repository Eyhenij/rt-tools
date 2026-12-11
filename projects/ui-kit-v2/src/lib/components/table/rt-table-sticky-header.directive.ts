import {
    afterNextRender,
    DestroyRef,
    Directive,
    effect,
    ElementRef,
    inject,
    input,
    InputSignal,
    Renderer2,
    RendererStyleFlags2,
} from '@angular/core';

import { WINDOW } from '@rt-tools/core';

import { IRtStickyHeaderRange, stickyHeaderRange, stickyHeaderShift, stuckBottom } from './rt-table-sticky-header.logic';

/** Строка шапки таблицы */
const HEADER_ROW_SELECTOR: string = '.cdk-header-row';

/** Строка отборов под шапкой: едет вместе с ней */
const FILTER_ROW_SELECTOR: string = '.rt-table__filter-row';

/** Карточный вид узкого экрана: шапки у таблицы нет */
const CARDS_CLASS: string = 'rt-table--cards';
/** Признак анимации, привязанной к прокрутке */
const SCROLL_TIMELINE_SUPPORT: string = 'animation-timeline: scroll()';
/** Свойство сдвига для браузера без такой анимации */
const SHIFT_PROPERTY: string = '--rt-table-head-shift';
/** WebKit гонит `transform` по прокрутке в своём слое и рисует шапку ниже полосы: ему сдвиг в `top` */
const WEBKIT_VENDOR: string = 'Apple Computer, Inc.';

/** Свойства участка прокрутки и сдвига на его краях */
const RANGE_PROPERTIES: Readonly<Record<keyof IRtStickyHeaderRange, string>> = {
    from: '--rt-table-head-from',
    to: '--rt-table-head-to',
    fromShift: '--rt-table-head-from-shift',
    toShift: '--rt-table-head-to-shift',
};

/** Участок без движения: шапка стоит на своём месте */
const IDLE_RANGE: IRtStickyHeaderRange = { from: 0, to: 0, fromShift: 0, toShift: 0 };

/**
 * Шапка таблицы остаётся под верхним краем, пока прокручивается страница:
 * `<rt-table rtTableStickyHeader [rtTableStickyHeaderUnder]="strip">`.
 *
 * Липкость стилями здесь не работает: таблица лежит в обёртке с поперечной прокруткой, и липкая шапка
 * цепляется за обёртку, а не за окно. Строки шапки и отборов двигает анимация, привязанная к прокрутке
 * документа: директива ставит ей участок прокрутки и сдвиг на его краях. Браузер без такой анимации
 * получает сдвиг из обработчика прокрутки. Без `rtTableStickyHeaderUnder` шапка встаёт под верх окна;
 * верхний край рисуется выше шапки: его `z-index` больше 2.
 */
@Directive({
    selector: 'rt-table[rtTableStickyHeader], table[rt-table][rtTableStickyHeader]',
    host: { class: 'rt-table--sticky-header', '[class.rt-table--sticky-header-top]': 'topShift' },
})
export class RtTableStickyHeaderDirective {
    readonly #host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    readonly #renderer: Renderer2 = inject(Renderer2);
    readonly #window: Window & typeof globalThis = inject(WINDOW) as Window & typeof globalThis;
    readonly #destroyRef: DestroyRef = inject(DestroyRef);

    /** Шапку двигает анимация прокрутки */
    readonly #scrollDriven: boolean = this.#window.CSS?.supports(SCROLL_TIMELINE_SUPPORT) ?? false;

    /** Сдвиг идёт в `top`, а не в `transform` слоя */
    protected readonly topShift: boolean = this.#window.navigator?.vendor === WEBKIT_VENDOR;

    /** Значения свойств, поставленные последними */
    readonly #applied: Map<string, number> = new Map<string, number>();

    /** Первая отрисовка в браузере прошла: раскладку можно читать, на сервере её нет */
    #rendered: boolean = false;

    /** Элемент, под которым стоит шапка; без него — верх окна */
    public readonly rtTableStickyHeaderUnder: InputSignal<HTMLElement | null> = input<HTMLElement | null>(null);

    constructor() {
        afterNextRender((): void => {
            const place: () => void = (): void => this.place();
            const doc: Document = this.#window.document;
            // Анимации прокрутки участок сверяется раз в кадр: содержимое над таблицей могло вырасти там,
            // где тело страницы прибито к высоте окна и наблюдатель размеров молчит
            let frame: number = 0;
            const onScroll: () => void = !this.#scrollDriven
                ? place
                : (): void => {
                      frame ||= this.#window.requestAnimationFrame((): void => {
                          frame = 0;
                          place();
                      });
                  };
            this.#window.addEventListener('resize', place);
            doc.addEventListener('scroll', onScroll, { passive: true });
            // Строки приходят ответом сервера, содержимое над таблицей растёт: таблица, тело и корень меняют высоту
            const observer: ResizeObserver | null = 'ResizeObserver' in this.#window ? new ResizeObserver(place) : null;
            [this.#host, doc.body, doc.documentElement].forEach((node: HTMLElement): void => observer?.observe(node));
            this.#destroyRef.onDestroy((): void => {
                this.#window.removeEventListener('resize', place);
                doc.removeEventListener('scroll', onScroll);
                this.#window.cancelAnimationFrame(frame);
                observer?.disconnect();
            });
            this.#rendered = true;
            place();
        });
        effect((onCleanup: (cleanup: () => void) => void): void => {
            const under: HTMLElement | null = this.rtTableStickyHeaderUnder();
            if (under === null) {
                // Верхний край сняли: шапка встаёт под верх окна. До первой отрисовки в браузере
                // и на сервере раскладки нет — участок поставит afterNextRender
                if (this.#rendered) {
                    this.place();
                }
                return;
            }
            if (!('ResizeObserver' in this.#window)) {
                return;
            }
            // Верхний край меняет высоту на сжатии, и не всякая такая смена приходит отрисовкой
            const observer: ResizeObserver = new ResizeObserver((): void => this.place());
            observer.observe(under);
            onCleanup((): void => observer.disconnect());
        });
    }

    /** Ставит участок прокрутки или сдвиг по нынешней раскладке */
    public place(): void {
        const header: HTMLElement | null = this.#host.querySelector(HEADER_ROW_SELECTOR);
        if (header === null || this.#host.classList.contains(CARDS_CLASS)) {
            this.#applyRange(IDLE_RANGE);
            this.#apply(SHIFT_PROPERTY, 0);
            return;
        }

        const stickTop: number = this.#stickTop();
        // Место строки в раскладке — её рамка без нынешнего сдвига: его ставит анимация в `top` или `transform`
        const { top, transform }: CSSStyleDeclaration = this.#window.getComputedStyle(header);
        const moved: number = !transform || transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
        const shifted: number = (Number.parseFloat(top) || 0) + moved;
        const naturalTop: number = header.getBoundingClientRect().top - shifted;
        const tableBottom: number = this.#host.getBoundingClientRect().bottom;
        // Строка отборов едет вместе с шапкой: последней строки не должна переходить ни одна из них
        const filters: HTMLElement | null = this.#host.querySelector(FILTER_ROW_SELECTOR);
        const headerHeight: number = header.offsetHeight + (filters?.offsetHeight ?? 0);

        if (this.#scrollDriven) {
            const scrollY: number = this.#window.scrollY;
            this.#applyRange(
                stickyHeaderRange({ naturalTop: naturalTop + scrollY, tableBottom: tableBottom + scrollY, headerHeight, stickTop })
            );
            return;
        }
        this.#apply(SHIFT_PROPERTY, stickyHeaderShift({ naturalTop, tableBottom, headerHeight, stickTop }));
    }

    /** Низ верхнего края там, где он встаёт, прилипнув: отступ липкости плюс высота, минус заход шапки */
    #stickTop(): number {
        const under: HTMLElement | null = this.rtTableStickyHeaderUnder();
        if (under === null) {
            return 0;
        }
        return stuckBottom(this.#window.getComputedStyle(under).top, under.getBoundingClientRect().height);
    }

    #applyRange(range: IRtStickyHeaderRange): void {
        for (const key of Object.keys(RANGE_PROPERTIES) as (keyof IRtStickyHeaderRange)[]) {
            this.#apply(RANGE_PROPERTIES[key], range[key]);
        }
    }

    #apply(property: string, value: number): void {
        if (this.#applied.get(property) === value) {
            return;
        }
        this.#applied.set(property, value);
        this.#renderer.setStyle(this.#host, property, `${value}px`, RendererStyleFlags2.DashCase);
    }
}
