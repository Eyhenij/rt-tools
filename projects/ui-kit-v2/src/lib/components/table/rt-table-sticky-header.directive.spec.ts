import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { WINDOW } from '@rt-tools/core';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { RtTableStickyHeaderDirective } from './rt-table-sticky-header.directive';

/**
 * Таблица-заглушка: директиве нужны только элемент `rt-table`, строка шапки внутри и верхний край.
 * Сам компонент таблицы не поднимается — директива читает раскладку, а не его состояние.
 */
@Component({
    selector: 'rt-sticky-header-host',
    template: `
        <div #strip class="strip"></div>
        <rt-table rtTableStickyHeader [rtTableStickyHeaderUnder]="withStrip() ? strip : null" [class.rt-table--cards]="cards()">
            <table>
                <tr class="cdk-header-row"></tr>
                <tr class="rt-table__filter-row"></tr>
            </table>
        </rt-table>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtTableStickyHeaderDirective],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class StickyHeaderHostComponent {
    public readonly cards: WritableSignal<boolean> = signal<boolean>(false);
    public readonly withStrip: WritableSignal<boolean> = signal<boolean>(true);
}

/** Рамка элемента в окне: директива читает только верх, низ и высоту */
function rect(top: number, bottom: number): DOMRect {
    return { top, bottom, height: bottom - top, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: (): null => null };
}

interface ILayout {
    readonly fixture: ComponentFixture<StickyHeaderHostComponent>;
    readonly table: HTMLElement;
    readonly header: HTMLElement;
    readonly filters: HTMLElement;
    readonly strip: HTMLElement;
}

/** Наблюдатели размера, поднятые директивой: тест вызывает их так, как вызвал бы браузер */
const observed: { readonly callback: ResizeObserverCallback; readonly nodes: Element[] }[] = [];

/** Наблюдатель размера для окружения без раскладки: запоминает, за кем следит директива */
class ResizeObserverStub {
    readonly #entry: { readonly callback: ResizeObserverCallback; readonly nodes: Element[] };

    constructor(callback: ResizeObserverCallback) {
        this.#entry = { callback, nodes: [] };
        observed.push(this.#entry);
    }

    public observe(node: Element): void {
        this.#entry.nodes.push(node);
    }

    public disconnect(): void {
        this.#entry.nodes.length = 0;
    }
}

function setup(scrollDriven: boolean): ILayout {
    Object.defineProperty(window, 'CSS', { configurable: true, value: { supports: (): boolean => scrollDriven } });
    const fixture: ComponentFixture<StickyHeaderHostComponent> = createRtFixture(
        StickyHeaderHostComponent,
        {},
        { providers: [{ provide: WINDOW, useValue: window }] }
    );
    const root: HTMLElement = fixture.nativeElement as HTMLElement;
    const table: HTMLElement = root.querySelector('rt-table') as HTMLElement;
    const header: HTMLElement = root.querySelector('.cdk-header-row') as HTMLElement;
    const filters: HTMLElement = root.querySelector('.rt-table__filter-row') as HTMLElement;
    const strip: HTMLElement = root.querySelector('.strip') as HTMLElement;
    Object.defineProperty(header, 'offsetHeight', { configurable: true, value: 50 });
    Object.defineProperty(filters, 'offsetHeight', { configurable: true, value: 0 });
    jest.spyOn(strip, 'getBoundingClientRect').mockReturnValue(rect(0, 101));
    jest.spyOn(header, 'getBoundingClientRect').mockReturnValue(rect(600, 650));
    jest.spyOn(table, 'getBoundingClientRect').mockReturnValue(rect(600, 2000));
    return { fixture, table, header, filters, strip };
}

function place(layout: ILayout): void {
    layout.fixture.debugElement
        .query((d): boolean => d.name === 'rt-table')
        .injector.get(RtTableStickyHeaderDirective)
        .place();
}

describe('RtTableStickyHeaderDirective', (): void => {
    afterEach((): void => {
        Reflect.deleteProperty(window, 'CSS');
        Reflect.deleteProperty(window, 'ResizeObserver');
        observed.length = 0;
        jest.restoreAllMocks();
    });

    it('SC-UKV-2267 — с атрибутом таблица несёт класс липкой шапки и участок прокрутки под краем', (): void => {
        const layout: ILayout = setup(true);
        place(layout);

        expect(layout.table.classList.contains('rt-table--sticky-header')).toBe(true);
        expect(layout.table.style.getPropertyValue('--rt-table-head-from')).toBe('500px');
        expect(layout.table.style.getPropertyValue('--rt-table-head-to')).toBe('1850px');
        expect(layout.table.style.getPropertyValue('--rt-table-head-to-shift')).toBe('1350px');
    });

    it('SC-UKV-2267 — в WebKit таблица несёт признак сдвига по `top`, в другом движке — нет', (): void => {
        expect(setup(true).table.classList.contains('rt-table--sticky-header-top')).toBe(true);

        jest.spyOn(window.navigator, 'vendor', 'get').mockReturnValue('Google Inc.');
        expect(setup(true).table.classList.contains('rt-table--sticky-header-top')).toBe(false);
    });

    it.each([
        ['в WebKit сдвиг в `top`', { top: '150px', transform: 'none' }],
        ['в другом движке сдвиг в `transform`', { top: '0px', transform: 'matrix(1, 0, 0, 1, 0, 150)' }],
    ])('SC-UKV-2267 — уже сдвинутая шапка меряется без своего сдвига: %s', (_: string, moved: object): void => {
        // jsdom матриц не разбирает: заглушка берёт сдвиг по вертикали из записи `matrix(...)`
        Object.defineProperty(window, 'DOMMatrixReadOnly', {
            configurable: true,
            value: class {
                public readonly m42: number;
                constructor(text: string) {
                    this.m42 = Number(text.slice(text.lastIndexOf(',') + 1, -1));
                }
            },
        });
        const layout: ILayout = setup(true);
        const style: CSSStyleDeclaration = window.getComputedStyle(layout.header);
        jest.spyOn(window, 'getComputedStyle').mockImplementation((node: Element): CSSStyleDeclaration =>
            node === layout.header ? { ...style, ...moved } : style
        );
        jest.spyOn(layout.header, 'getBoundingClientRect').mockReturnValue(rect(750, 800));
        place(layout);

        expect(layout.table.style.getPropertyValue('--rt-table-head-from')).toBe('500px');
        Reflect.deleteProperty(window, 'DOMMatrixReadOnly');
    });

    it('SC-UKV-2267 — без края шапка встаёт под верх окна', (): void => {
        const layout: ILayout = setup(true);
        layout.fixture.componentInstance.withStrip.set(false);
        layout.fixture.detectChanges();
        place(layout);

        expect(layout.table.style.getPropertyValue('--rt-table-head-from')).toBe('600px');
    });

    it('SC-UKV-2267 — в карточном виде участок пуст, сдвига нет', (): void => {
        const layout: ILayout = setup(true);
        layout.fixture.componentInstance.cards.set(true);
        layout.fixture.detectChanges();
        place(layout);

        expect(layout.table.style.getPropertyValue('--rt-table-head-from')).toBe('0px');
        expect(layout.table.style.getPropertyValue('--rt-table-head-to')).toBe('0px');
        expect(layout.table.style.getPropertyValue('--rt-table-head-shift')).toBe('0px');
    });

    it('SC-UKV-2267 — смена размера окна ставит участок заново по новой раскладке', (): void => {
        const layout: ILayout = setup(true);
        place(layout);
        jest.spyOn(layout.header, 'getBoundingClientRect').mockReturnValue(rect(800, 850));
        window.dispatchEvent(new Event('resize'));

        expect(layout.table.style.getPropertyValue('--rt-table-head-from')).toBe('700px');
    });

    it('SC-UKV-2267 — строка отборов едет с шапкой и тоже не переходит последней строки', (): void => {
        const layout: ILayout = setup(true);
        Object.defineProperty(layout.filters, 'offsetHeight', { configurable: true, value: 40 });
        place(layout);

        expect(layout.table.style.getPropertyValue('--rt-table-head-to')).toBe('1810px');
        expect(layout.table.style.getPropertyValue('--rt-table-head-to-shift')).toBe('1310px');
    });

    it('SC-UKV-2267 — таблица и тело страницы под наблюдением: рост содержимого над таблицей ставит участок заново', (): void => {
        Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: ResizeObserverStub });
        const layout: ILayout = setup(true);
        const watcher: { readonly callback: ResizeObserverCallback; readonly nodes: Element[] } | undefined = observed.find(
            (entry: { readonly nodes: Element[] }): boolean => entry.nodes.includes(document.body)
        );

        expect(watcher?.nodes).toEqual(expect.arrayContaining([layout.table, document.body, document.documentElement]));
        jest.spyOn(layout.header, 'getBoundingClientRect').mockReturnValue(rect(800, 850));
        watcher?.callback([], {} as ResizeObserver);

        expect(layout.table.style.getPropertyValue('--rt-table-head-from')).toBe('700px');
    });

    it('SC-UKV-2267 — при анимации прокрутки участок сверяется раз в кадр: тело страницы высотой с окно молчит', (): void => {
        const frames: FrameRequestCallback[] = [];
        jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback): number => frames.push(callback));
        const layout: ILayout = setup(true);
        jest.spyOn(layout.header, 'getBoundingClientRect').mockReturnValue(rect(800, 850));
        const before: number = frames.length;
        document.dispatchEvent(new Event('scroll'));
        document.dispatchEvent(new Event('scroll'));

        expect(frames).toHaveLength(before + 1);
        frames[before](0);
        expect(layout.table.style.getPropertyValue('--rt-table-head-from')).toBe('700px');
    });

    it('SC-UKV-2267 — край сняли: шапка встаёт под верх окна без смены размеров', (): void => {
        Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: ResizeObserverStub });
        const layout: ILayout = setup(true);
        layout.fixture.componentInstance.withStrip.set(false);
        layout.fixture.detectChanges();

        expect(layout.table.style.getPropertyValue('--rt-table-head-from')).toBe('600px');
    });

    it('SC-UKV-2267 — без анимации по прокрутке сдвиг приходит из прокрутки документа', (): void => {
        const layout: ILayout = setup(false);
        jest.spyOn(layout.header, 'getBoundingClientRect').mockReturnValue(rect(-200, -150));
        document.dispatchEvent(new Event('scroll'));

        expect(layout.table.style.getPropertyValue('--rt-table-head-shift')).toBe('300px');
    });
});
