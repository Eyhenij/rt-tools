import { RtAsideNodeHome } from './rt-aside-node-home';

/** Узел и место, куда он перенесён; `null` снимает узел со страницы. */
export interface IRtAsideNodeMove {
    readonly node: Node;
    readonly place: HTMLElement | null;
}

/**
 * Перенос узлов панели в шторку телефона и обратно. Проекция панели объявлена один раз и не стоит
 * под условием, поэтому шторка получает не копию разметки, а те же узлы: рамку, шапку, подвал,
 * содержимое колонки заголовка. Место `null` снимает узлы со страницы — так шторка без подвала не
 * рисует подвал панели. Вне шторки узлы возвращаются туда, где стояли, в прежнем порядке.
 *
 * Узлы, которые приложение рисует списком, отвечают Angular за своё место (`RtAsideNodeHome`): список
 * меняется при открытой шторке. Части самой панели так не отвечают — ловушка фокуса ставит свои
 * границы рядом с ними там, где они стоят на деле.
 */
export class RtAsideNodePlace {
    readonly #answers: boolean;
    #homes: readonly RtAsideNodeHome[] = [];
    #moves: readonly IRtAsideNodeMove[] = [];
    #moved: boolean = false;

    constructor(answers: boolean = true) {
        this.#answers = answers;
    }

    /**
     * Ставит узлы в конец места; `null` снимает их со страницы. Узлы уже там — ничего не делает.
     * Узел, которого в списке больше нет, возвращается домой; снятый приложением — например, его
     * `@if` погас — забывается: возвращать его некуда.
     */
    public move(nodes: readonly Node[], place: HTMLElement | null): void {
        this.moveEach(nodes.map((node: Node): IRtAsideNodeMove => ({ node, place })));
    }

    /** Ставит каждый узел в конец своего места, в порядке списка. Узел в фокусе, чьё место прежнее, держит фокус. */
    public moveEach(moves: readonly IRtAsideNodeMove[]): void {
        if (this.#moved && this.#holds(moves)) {
            return;
        }
        const focused: Element | null = this.#focused(moves);
        this.#forgetGone(moves);
        // Места сменились: узлы сперва возвращаются домой, и место каждого запоминается заново.
        this.restore();
        const homes: RtAsideNodeHome[] = [];
        for (const { node, place } of moves) {
            const parent: ParentNode | null = node.parentNode;
            if (parent !== null) {
                homes.push(new RtAsideNodeHome(node, place, parent, this.#answers));
            }
        }
        this.#homes = homes;
        this.#moves = moves;
        this.#moved = true;
        if (focused instanceof HTMLElement && focused.ownerDocument.activeElement !== focused) {
            focused.focus();
        }
    }

    /** Возвращает узлы на их места. */
    public restore(): void {
        const homes: readonly RtAsideNodeHome[] = this.#homes;
        this.#homes = [];
        this.#moves = [];
        this.#moved = false;
        for (const home of homes) {
            home.restore();
        }
    }

    /** Узел в фокусе внутри перенесённого, чьё место новый список не меняет: снятый на миг, он фокус теряет. */
    #focused(moves: readonly IRtAsideNodeMove[]): Element | null {
        const focused: Element | null = this.#homes[0]?.node.ownerDocument?.activeElement ?? null;
        const held: RtAsideNodeHome | undefined = this.#homes.find((home: RtAsideNodeHome): boolean => home.node.contains(focused));

        return moves.some((move: IRtAsideNodeMove): boolean => move.node === held?.node && move.place === held.place) ? focused : null;
    }

    /** Узел, снятый со страницы переносом и ушедший из списка, снят и приложением: домой он не возвращается. */
    #forgetGone(moves: readonly IRtAsideNodeMove[]): void {
        const nodes: readonly Node[] = moves.map((move: IRtAsideNodeMove): Node => move.node);
        for (const home of this.#homes) {
            if (home.place === null && !nodes.includes(home.node)) {
                home.forget();
            }
        }
    }

    /** Перенесены ровно эти узлы в эти места, и приложение их не переставляло. */
    #holds(moves: readonly IRtAsideNodeMove[]): boolean {
        return (
            moves.length === this.#moves.length &&
            moves.every(
                (move: IRtAsideNodeMove, index: number): boolean =>
                    this.#moves[index]?.node === move.node && this.#moves[index]?.place === move.place
            ) &&
            this.#homes.every((home: RtAsideNodeHome): boolean => home.stands())
        );
    }
}
