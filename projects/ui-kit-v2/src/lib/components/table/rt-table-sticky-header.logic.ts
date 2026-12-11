/** На сколько шапка таблицы заходит под верхний край: без этого щель от округления показывала строки */
export const STICKY_HEADER_TUCK: number = 1;

/** Положение шапки таблицы в документе, в точках от верха документа */
export interface IRtStickyHeaderTrack {
    /** Верх шапки таблицы на её месте в раскладке, без сдвига */
    readonly naturalTop: number;
    /** Низ верхнего края от верха окна: выше него шапка таблицы не поднимается */
    readonly stickTop: number;
    /** Низ таблицы */
    readonly tableBottom: number;
    /** Высота шапки таблицы */
    readonly headerHeight: number;
}

/** Участок прокрутки документа, на котором шапка едет вслед за ней, и сдвиг на его краях */
export interface IRtStickyHeaderRange {
    /** Прокрутка, с которой шапка начинает ехать */
    readonly from: number;
    /** Прокрутка, на которой шапка останавливается у последней строки */
    readonly to: number;
    /** Сдвиг шапки в начале участка */
    readonly fromShift: number;
    /** Сдвиг шапки в конце участка */
    readonly toShift: number;
}

/** Число до десятых точки: браузер раскладывает дробные точки, и целое оставляло щель */
function tenths(value: number): number {
    return Math.round(value * 10) / 10;
}

/**
 * Участок прокрутки, на котором шапка таблицы стоит под верхним краем. Внутри участка сдвиг равен
 * прокрутке минус его начало, до участка сдвига нет, после него шапка стоит у последней строки: так
 * браузер двигает шапку сам, в кадре прокрутки.
 */
export function stickyHeaderRange(track: IRtStickyHeaderTrack): IRtStickyHeaderRange {
    const start: number = track.naturalTop - track.stickTop;
    const end: number = Math.max(start, track.tableBottom - track.headerHeight - track.stickTop);
    const from: number = Math.max(0, start);
    const to: number = Math.max(from, end);

    return {
        from: tenths(from),
        to: tenths(to),
        fromShift: tenths(Math.max(0, from - start)),
        toShift: tenths(Math.max(0, to - start)),
    };
}

/** Положение шапки и её соседей в окне, в точках от верха окна */
export interface IRtStickyHeaderBox {
    /** Верх шапки таблицы на её месте в раскладке, без сдвига */
    readonly naturalTop: number;
    /** Низ верхнего края: выше него шапка таблицы не поднимается */
    readonly stickTop: number;
    /** Низ таблицы: ниже него шапка не опускается */
    readonly tableBottom: number;
    /** Высота шапки таблицы */
    readonly headerHeight: number;
}

/**
 * Сдвиг шапки для браузера без анимации по прокрутке. Пока таблица не ушла под верхний край, сдвига
 * нет; ушла — шапка опускается на столько же, но не ниже последней строки.
 */
export function stickyHeaderShift(box: IRtStickyHeaderBox): number {
    const behind: number = box.stickTop - box.naturalTop;
    const room: number = box.tableBottom - box.headerHeight - box.naturalTop;

    return tenths(Math.max(0, Math.min(behind, room)));
}

/**
 * Низ липкого верхнего края там, где он встаёт: его отступ липкости плюс высота, минус заход шапки
 * под край. Отступ приходит вычисленным значением стилей; значение без числа читается нулём.
 */
export function stuckBottom(stickyTop: string, height: number): number {
    const top: number = Number.parseFloat(stickyTop);

    return tenths((Number.isNaN(top) ? 0 : top) + height - STICKY_HEADER_TUCK);
}
