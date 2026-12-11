import { stickyHeaderRange, stickyHeaderShift, stuckBottom } from './rt-table-sticky-header.logic';

describe('rt-table-sticky-header.logic', (): void => {
    it('SC-UKV-2265 — шапка едет с прокруткой страницы внутри своего участка', (): void => {
        const stickTop: number = stuckBottom('0px', 101);

        expect(stickTop).toBe(100);
        expect(stickyHeaderRange({ naturalTop: 600, stickTop, tableBottom: 2000, headerHeight: 50 })).toEqual({
            from: 500,
            to: 1850,
            fromShift: 0,
            toShift: 1350,
        });
    });

    it('SC-UKV-2265 — шапка, уже ушедшая под край при открытии, едет с нулевой прокрутки со сдвигом', (): void => {
        expect(stickyHeaderRange({ naturalTop: 60, stickTop: 100, tableBottom: 900, headerHeight: 50 })).toEqual({
            from: 0,
            to: 750,
            fromShift: 40,
            toShift: 790,
        });
    });

    it('SC-UKV-2265 — заход под край и десятые точки: щели между краем и шапкой нет', (): void => {
        expect(stuckBottom('8.2px', 56.3)).toBe(63.5);
        expect(stuckBottom('auto', 56)).toBe(55);
    });

    it('SC-UKV-2266 — до края таблицы сдвига нет', (): void => {
        expect(stickyHeaderShift({ naturalTop: 300, stickTop: 100, tableBottom: 900, headerHeight: 50 })).toBe(0);
    });

    it('SC-UKV-2266 — внутри таблицы сдвиг равен ушедшему под край', (): void => {
        expect(stickyHeaderShift({ naturalTop: -200, stickTop: 100, tableBottom: 900, headerHeight: 50 })).toBe(300);
    });

    it('SC-UKV-2266 — за концом таблицы сдвиг не больше места до последней строки', (): void => {
        expect(stickyHeaderShift({ naturalTop: -900, stickTop: 100, tableBottom: 60, headerHeight: 50 })).toBe(910);
        expect(stickyHeaderRange({ naturalTop: 300, stickTop: 100, tableBottom: 320, headerHeight: 50 })).toEqual({
            from: 200,
            to: 200,
            fromShift: 0,
            toShift: 0,
        });
    });
});
