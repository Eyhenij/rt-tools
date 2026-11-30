/** Место кнопки подвала в шторке, которое назначило приложение атрибутом `asideSheetPlace`. */
export enum ERtAsideSheetPlace {
    Header = 'header',
    More = 'more',
    Footer = 'footer',
}

/** Где кнопка подвала стоит в шторке асайда. */
export enum ERtAsideSheetSpot {
    /** Главная кнопка — в подвале на всю ширину. */
    Main = 'main',
    /** Значок в шапке, видом «×». */
    Header = 'header',
    /** За «⋮», на втором экране с подписью. */
    More = 'more',
    /** В подвале на всю ширину, в рамке, над главной. */
    Footer = 'footer',
    /** Не рисуется: кнопка только закрывает, её роль у «×». */
    Hidden = 'hidden',
}

/** Кнопка подвала, как её видит раскладка: порядок списка — порядок подвала. */
export interface IRtAsideSheetButton {
    readonly primary: boolean;
    readonly icon: boolean;
    readonly danger: boolean;
    readonly closeOnly: boolean;
    readonly place: ERtAsideSheetPlace | null;
}

/** Раскладка кнопок подвала: место каждой по её номеру и порядок значков шапки слева направо. */
export interface IRtAsideSheetActions {
    readonly spots: readonly ERtAsideSheetSpot[];
    readonly header: readonly number[];
}

/** Значков из подвала в шапке не больше трёх: кадр 8805:617. */
const HEADER_LIMIT: number = 3;

const PLACES: ReadonlySet<string> = new Set<string>(Object.values(ERtAsideSheetPlace));

/** Значение атрибута `asideSheetPlace`; чужое значение и его отсутствие — место по выбору кита. */
export function rtAsideSheetPlaceOf(value: string | null): ERtAsideSheetPlace | null {
    return value !== null && PLACES.has(value) ? (value as ERtAsideSheetPlace) : null;
}

/** Место кнопки, которую раскладка не считает главной и которая не только закрывает. */
function actionSpot(button: IRtAsideSheetButton): ERtAsideSheetSpot {
    if (button.place === ERtAsideSheetPlace.More || button.place === ERtAsideSheetPlace.Footer) {
        return button.place === ERtAsideSheetPlace.More ? ERtAsideSheetSpot.More : ERtAsideSheetSpot.Footer;
    }

    return button.icon ? ERtAsideSheetSpot.Header : ERtAsideSheetSpot.More;
}

/** Очередь на место в шапке: опасная, назначенная в шапку, прочие. */
function headerRank(button: IRtAsideSheetButton): number {
    if (button.danger) {
        return 0;
    }

    return button.place === ERtAsideSheetPlace.Header ? 1 : 2;
}

/**
 * Раскладывает кнопки подвала по местам шторки. Последняя кнопка слота `[asidePrimary]` — главная.
 * У панели без шапки кита прочие кнопки остаются в подвале. Иначе кнопка только закрыть скрыта,
 * значки идут в шапку не больше трёх: опасная, назначенные в шапку, прочие; лишние — за «⋮».
 */
export function rtAsideSheetActions(buttons: readonly IRtAsideSheetButton[], hasHeader: boolean): IRtAsideSheetActions {
    const main: number = buttons.map((button: IRtAsideSheetButton): boolean => button.primary).lastIndexOf(true);
    const spots: ERtAsideSheetSpot[] = buttons.map((button: IRtAsideSheetButton, index: number): ERtAsideSheetSpot => {
        if (index === main) {
            return ERtAsideSheetSpot.Main;
        }
        if (!hasHeader) {
            return ERtAsideSheetSpot.Footer;
        }

        return button.closeOnly ? ERtAsideSheetSpot.Hidden : actionSpot(button);
    });

    const candidates: number[] = spots.flatMap((spot: ERtAsideSheetSpot, index: number): number[] =>
        spot === ERtAsideSheetSpot.Header ? [index] : []
    );
    const kept: Set<number> = new Set<number>(
        [...candidates]
            .sort((a: number, b: number): number => headerRank(buttons[a]) - headerRank(buttons[b]) || a - b)
            .slice(0, HEADER_LIMIT)
    );
    for (const index of candidates) {
        if (!kept.has(index)) {
            spots[index] = ERtAsideSheetSpot.More;
        }
    }

    // В шапке порядок подвала, опасные — крайними справа.
    const header: number[] = candidates
        .filter((index: number): boolean => kept.has(index))
        .sort((a: number, b: number): number => Number(buttons[a].danger) - Number(buttons[b].danger) || a - b);

    return { spots, header };
}
