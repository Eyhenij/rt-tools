import {
    ERtAsideSheetPlace,
    ERtAsideSheetSpot,
    IRtAsideSheetActions,
    IRtAsideSheetButton,
    rtAsideSheetActions,
    rtAsideSheetPlaceOf,
} from './rt-aside-sheet-actions';

const BASE: IRtAsideSheetButton = { primary: true, icon: false, danger: false, closeOnly: false, place: null };

/** Кнопка подвала: по умолчанию слота `[asidePrimary]`, без значка. */
function btn(over: Partial<IRtAsideSheetButton> = {}): IRtAsideSheetButton {
    return { ...BASE, ...over };
}

const SAVE: IRtAsideSheetButton = btn();
const COPY: IRtAsideSheetButton = btn({ icon: true });
const DELETE: IRtAsideSheetButton = btn({ primary: false, icon: true, danger: true });
const CLOSE: IRtAsideSheetButton = btn({ primary: false, closeOnly: true });

describe('rtAsideSheetActions — раскладка кнопок подвала по местам шторки', (): void => {
    it('SC-UKV-1996: последняя кнопка слота `[asidePrimary]` — главная, кнопка со значком — в шапке', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([COPY, SAVE], true);

        expect(layout.spots).toEqual([ERtAsideSheetSpot.Header, ERtAsideSheetSpot.Main]);
        expect(layout.header).toEqual([0]);
    });

    it('SC-UKV-2000: «Удалить» крайняя справа, где бы подвал её ни рисовал', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([DELETE, COPY, SAVE], true);

        expect(layout.header).toEqual([1, 0]);
    });

    it('SC-UKV-2001: кнопка без значка — за «⋮», главная одна в подвале', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([btn(), SAVE], true);

        expect(layout.spots).toEqual([ERtAsideSheetSpot.More, ERtAsideSheetSpot.Main]);
        expect(layout.header).toEqual([]);
    });

    it('SC-UKV-2003: порядок значков шапки — значки подвала по порядку, «Удалить» последней', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([DELETE, btn(), COPY, SAVE], true);

        expect(layout.spots).toEqual([ERtAsideSheetSpot.Header, ERtAsideSheetSpot.More, ERtAsideSheetSpot.Header, ERtAsideSheetSpot.Main]);
        expect(layout.header).toEqual([2, 0]);
    });

    it('SC-UKV-2004: все действия со значком — за «⋮» ничего нет', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([COPY, SAVE], true);

        expect(layout.spots).not.toContain(ERtAsideSheetSpot.More);
    });

    it('SC-UKV-2005: кнопка только закрыть не рисуется нигде', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([CLOSE, SAVE], true);

        expect(layout.spots).toEqual([ERtAsideSheetSpot.Hidden, ERtAsideSheetSpot.Main]);
        expect(layout.header).toEqual([]);
    });

    it('SC-UKV-2011: «Удалить» без значка — за «⋮», не в шапке', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([btn({ primary: false, danger: true }), SAVE], true);

        expect(layout.spots).toEqual([ERtAsideSheetSpot.More, ERtAsideSheetSpot.Main]);
        expect(layout.header).toEqual([]);
    });

    it('SC-UKV-2013: опасная главная кнопка остаётся главной в подвале', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([btn({ icon: true, danger: true })], true);

        expect(layout.spots).toEqual([ERtAsideSheetSpot.Main]);
        expect(layout.header).toEqual([]);
    });

    it('SC-UKV-2014: из пяти значков в шапке три — «Удалить» и первые по порядку подвала', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions([DELETE, COPY, COPY, COPY, COPY, SAVE], true);

        expect(layout.header).toEqual([1, 2, 0]);
        expect(layout.spots.slice(3, 5)).toEqual([ERtAsideSheetSpot.More, ERtAsideSheetSpot.More]);
    });

    it('назначенное место сильнее выбора кита, назначенная в шапку кнопка без значка — за «⋮»', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions(
            [
                btn({ icon: true, place: ERtAsideSheetPlace.More }),
                btn({ place: ERtAsideSheetPlace.Footer }),
                btn({ place: ERtAsideSheetPlace.Header }),
                btn({ primary: false, icon: true, danger: true, place: ERtAsideSheetPlace.Footer }),
                SAVE,
            ],
            true
        );

        expect(layout.spots).toEqual([
            ERtAsideSheetSpot.More,
            ERtAsideSheetSpot.Footer,
            ERtAsideSheetSpot.More,
            ERtAsideSheetSpot.Footer,
            ERtAsideSheetSpot.Main,
        ]);
    });

    it('назначенная в шапку кнопка занимает место раньше неназначенной', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions(
            [COPY, COPY, COPY, btn({ icon: true, place: ERtAsideSheetPlace.Header }), SAVE],
            true
        );

        expect(layout.header).toEqual([0, 1, 3]);
        expect(layout.spots[2]).toBe(ERtAsideSheetSpot.More);
    });

    it('панель без шапки кита держит прочие кнопки в подвале и не читает назначенное место', (): void => {
        const layout: IRtAsideSheetActions = rtAsideSheetActions(
            [CLOSE, btn({ icon: true, place: ERtAsideSheetPlace.Header }), SAVE],
            false
        );

        expect(layout.spots).toEqual([ERtAsideSheetSpot.Footer, ERtAsideSheetSpot.Footer, ERtAsideSheetSpot.Main]);
        expect(layout.header).toEqual([]);
    });

    it('чужое значение атрибута — место по выбору кита', (): void => {
        expect(rtAsideSheetPlaceOf('footer')).toBe(ERtAsideSheetPlace.Footer);
        expect(rtAsideSheetPlaceOf('top')).toBeNull();
        expect(rtAsideSheetPlaceOf(null)).toBeNull();
    });
});
