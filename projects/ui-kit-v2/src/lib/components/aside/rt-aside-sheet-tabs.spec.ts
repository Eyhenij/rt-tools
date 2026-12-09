import { RtAsideSheetTabs } from './rt-aside-sheet-tabs';

/** Ряд вкладок с раскладкой по разметке: в jsdom раскладки нет, место вкладки считает подмена. */
interface ITabsRow {
    readonly list: HTMLElement;
    readonly items: HTMLElement[];
    scrollLeft: number;
}

function rect(left: number, width: number): DOMRect {
    return { left, width, right: left + width, top: 0, bottom: 0, height: 0, x: left, y: 0 } as DOMRect;
}

/** Ряд из вкладок одной ширины в окне `client`; выбрана вкладка `selected`; прокрутку держит запас ряда. */
function tabsRow(count: number, width: number, client: number, selected: number): ITabsRow {
    const list: HTMLElement = document.createElement('div');
    const items: HTMLElement[] = Array.from({ length: count }, (_: unknown, at: number): HTMLElement => {
        const item: HTMLElement = document.createElement('div');
        item.dataset['tabitem'] = String(at);
        item.innerHTML = `<button role="tab" aria-selected="${at === selected}"></button>`;
        list.appendChild(item);

        return item;
    });
    const row: ITabsRow = { list, items, scrollLeft: 0 };
    const room: number = Math.max(count * width - client, 0);
    Object.defineProperty(list, 'clientWidth', { get: (): number => client });
    Object.defineProperty(list, 'scrollWidth', { get: (): number => Math.max(count * width, client) });
    Object.defineProperty(list, 'scrollLeft', {
        get: (): number => row.scrollLeft,
        set: (value: number): void => {
            row.scrollLeft = Math.min(Math.max(value, 0), room);
        },
    });
    jest.spyOn(list, 'getBoundingClientRect').mockReturnValue(rect(0, client));
    items.forEach((item: HTMLElement, at: number): void => {
        jest.spyOn(item, 'getBoundingClientRect').mockImplementation((): DOMRect => rect(at * width - row.scrollLeft, width));
    });
    document.body.appendChild(list);

    return row;
}

function orders(row: ITabsRow): string[] {
    return row.items.map((item: HTMLElement): string => item.style.order);
}

describe('Ряд вкладок шторки панели — обычная прокрутка, как в iOS', (): void => {
    afterEach((): void => {
        document.body.innerHTML = '';
    });

    it('SC-UKV-2242 — ряд, который не влазит, ставит выбранную вкладку в середину прокруткой, порядок не трогает', (): void => {
        const row: ITabsRow = tabsRow(5, 100, 300, 2);
        const tabs: RtAsideSheetTabs = new RtAsideSheetTabs();

        tabs.attach(row.list);

        // Середина вкладки 2 — 250, середина окна — 150: ряд прокручен на 100.
        expect(row.scrollLeft).toBe(100);
        expect(row.list.classList).toContain('rt-aside__tabs--overflow');
        expect(orders(row)).toEqual(['', '', '', '', '']);
        tabs.detach();
    });

    it('SC-UKV-2242 — последняя вкладка не встаёт в середину: ряд останавливается у своего конца', (): void => {
        const row: ITabsRow = tabsRow(5, 100, 300, 4);
        const tabs: RtAsideSheetTabs = new RtAsideSheetTabs();

        tabs.attach(row.list);

        expect(row.scrollLeft).toBe(200);
        expect(orders(row)).toEqual(['', '', '', '', '']);
        tabs.detach();
    });

    it('SC-UKV-2242 — ряд, который влазит, не затенён и не прокручен', (): void => {
        const row: ITabsRow = tabsRow(3, 90, 300, 2);
        const tabs: RtAsideSheetTabs = new RtAsideSheetTabs();

        tabs.attach(row.list);

        expect(row.scrollLeft).toBe(0);
        expect(row.list.classList).not.toContain('rt-aside__tabs--overflow');
        tabs.detach();
    });

    it('SC-UKV-2241 — протяжка и инерция до левого края не пишут ни порядок, ни прокрутку', (): void => {
        const row: ITabsRow = tabsRow(5, 100, 300, 2);
        const tabs: RtAsideSheetTabs = new RtAsideSheetTabs();
        tabs.attach(row.list);
        row.scrollLeft = 0;

        row.list.dispatchEvent(new Event('touchstart'));
        row.list.dispatchEvent(new Event('scroll'));
        row.list.dispatchEvent(new Event('touchend'));
        row.list.dispatchEvent(new Event('scroll'));
        row.list.dispatchEvent(new Event('scrollend'));

        expect(row.scrollLeft).toBe(0);
        expect(orders(row)).toEqual(['', '', '', '', '']);
        tabs.detach();
    });

    it('SC-UKV-2241 — ряд, вставший у правого края, там и стоит: перестановки нет', (): void => {
        const row: ITabsRow = tabsRow(5, 100, 300, 2);
        const tabs: RtAsideSheetTabs = new RtAsideSheetTabs();
        tabs.attach(row.list);
        row.scrollLeft = 200;

        row.list.dispatchEvent(new Event('scroll'));
        row.list.dispatchEvent(new Event('scrollend'));

        expect(row.scrollLeft).toBe(200);
        expect(orders(row)).toEqual(['', '', '', '', '']);
        tabs.detach();
    });

    it('SC-UKV-1832 — отпущенный ряд снимает затенение краёв', (): void => {
        const row: ITabsRow = tabsRow(5, 100, 300, 2);
        const tabs: RtAsideSheetTabs = new RtAsideSheetTabs();
        tabs.attach(row.list);

        tabs.detach();

        expect(row.list.classList).not.toContain('rt-aside__tabs--overflow');
    });
});
