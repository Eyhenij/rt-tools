/** Вкладка ряда `rt-tabs`: обёртка вкладки с её номером. */
const TAB_ITEM_SELECTOR: string = '[data-tabitem]';

/** Выбранная вкладка ряда. */
const SELECTED_SELECTOR: string = '[role="tab"][aria-selected="true"]';

/** Ряд не влазит в шторку: стили панели затеняют его края. */
const RT_ASIDE_TABS_OVERFLOW_CLASS: string = 'rt-aside__tabs--overflow';

/**
 * Ряд вкладок панели-шторки — обычный ряд прокрутки, как ряд вкладок iOS: когда вкладки не влазят,
 * ряд прокручивается вбок, у краёв пружинит и встаёт, края затенены на 32, а выбранная вкладка
 * подъезжает к середине, насколько пускает ряд. Порядок вкладок не меняется никогда, и прокрутка
 * пишется только при подключении, выборе вкладки, смене ширины ряда и догрузке шрифтов — не во время
 * протяжки и инерции: запись в эти мгновения Safari на iOS продолжает с нового места. Ряд, который
 * влазит, стоит без затенения. Одну строку дают стили панели.
 */
export class RtAsideSheetTabs {
    #list: HTMLElement | null = null;
    #observer: MutationObserver | null = null;
    #resizeObserver: ResizeObserver | null = null;

    /** Следит за рядом; другой ряд — бросает прежний. Без ряда — отпускает. */
    public attach(list: HTMLElement | null): void {
        if (list === this.#list) {
            return;
        }
        this.detach();
        if (list === null) {
            return;
        }
        this.#list = list;
        const view: (Window & typeof globalThis) | null = list.ownerDocument.defaultView;
        if (view !== null && 'MutationObserver' in view) {
            this.#observer = new view.MutationObserver((): void => this.center());
            this.#observer.observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
        }
        // Шторка сменила ширину — ряд мог начать или перестать влезать.
        if (typeof ResizeObserver !== 'undefined') {
            this.#resizeObserver = new ResizeObserver((): void => this.center());
            this.#resizeObserver.observe(list);
        }
        this.center();
        // Подписи вкладок меняют ширину, когда догружается шрифт: ряд, отцентрованный по шрифту замены,
        // уводил выбранную вкладку на десяток точек вбок. После загрузки шрифтов ряд центруется снова.
        const doc: Document = list.ownerDocument;
        if ('fonts' in doc) {
            void doc.fonts.ready.then((): void => {
                if (this.#list === list) {
                    this.center();
                }
            });
        }
    }

    /** Отпускает ряд и снимает затенение краёв. */
    public detach(): void {
        const list: HTMLElement | null = this.#list;
        this.#list = null;
        this.#observer?.disconnect();
        this.#observer = null;
        this.#resizeObserver?.disconnect();
        this.#resizeObserver = null;
        list?.classList.remove(RT_ASIDE_TABS_OVERFLOW_CLASS);
    }

    /**
     * Ряд не влазит — края затенены, а выбранная вкладка прокручена к середине ряда; браузер сам
     * останавливает прокрутку у края, поэтому крайняя вкладка встаёт у края, а не в середину.
     */
    public center(): void {
        const list: HTMLElement | null = this.#list;
        if (list === null) {
            return;
        }
        if (list.scrollWidth <= list.clientWidth) {
            list.classList.remove(RT_ASIDE_TABS_OVERFLOW_CLASS);
            return;
        }
        list.classList.add(RT_ASIDE_TABS_OVERFLOW_CLASS);
        const chosen: HTMLElement | undefined = Array.from(list.querySelectorAll<HTMLElement>(TAB_ITEM_SELECTOR)).find(
            (item: HTMLElement): boolean => item.parentElement === list && item.querySelector(SELECTED_SELECTOR) !== null
        );
        if (chosen === undefined) {
            return;
        }
        // Середина по прямоугольникам, а не по `offset*`: те округлены до пикселя, и выбранная вкладка
        // вставала на полпикселя мимо середины ряда.
        const box: DOMRect = chosen.getBoundingClientRect();
        const row: DOMRect = list.getBoundingClientRect();
        list.scrollLeft += box.left + box.width / 2 - (row.left + list.clientLeft + list.clientWidth / 2);
    }
}
