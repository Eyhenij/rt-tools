/**
 * Где стоял узел до переноса: туда он возвращается. Соседи после него записаны все: снятого
 * приложением соседа заменяет следующий, и узел не уезжает в конец родителя.
 */
interface IRtAsideNodeHome {
    readonly node: Node;
    readonly parent: ParentNode;
    readonly followers: readonly Node[];
}

/** Соседи узла после него, по порядку. */
function followersOf(node: Node): Node[] {
    const followers: Node[] = [];
    for (let next: Node | null = node.nextSibling; next !== null; next = next.nextSibling) {
        followers.push(next);
    }
    return followers;
}

/** Узел и место, куда он перенесён; `null` снимает узел со страницы. */
export interface IRtAsideNodeMove {
    readonly node: Node;
    readonly place: HTMLElement | null;
}

/**
 * Порядок документа: узел, стоящий раньше, идёт первым. Переносимые узлы друг в друга не вложены,
 * поэтому соседа ответ называет одним признаком: «следует за» или «предшествует».
 */
function documentOrder(a: IRtAsideNodeHome, b: IRtAsideNodeHome): number {
    return a.node.compareDocumentPosition(b.node) === Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

/**
 * Перенос узлов панели в шторку телефона и обратно. Проекция панели объявлена один раз и не стоит
 * под условием, поэтому шторка получает не копию разметки, а те же узлы: рамку, шапку, подвал,
 * содержимое колонки заголовка. Место `null` снимает узлы со страницы — так шторка без подвала не
 * рисует подвал панели. Вне шторки узлы возвращаются туда, где стояли, в прежнем порядке.
 */
export class RtAsideNodePlace {
    #homes: readonly IRtAsideNodeHome[] = [];
    #moves: readonly IRtAsideNodeMove[] = [];
    #moved: boolean = false;

    /**
     * Ставит узлы в конец места; `null` снимает их со страницы. Узлы уже там — ничего не делает.
     * Узел, которого в списке больше нет, возвращается домой; снятый приложением — например, его
     * `@if` погас — уже без родителя: возвращать его некуда, и он забывается.
     */
    public move(nodes: readonly Node[], place: HTMLElement | null): void {
        this.moveEach(nodes.map((node: Node): IRtAsideNodeMove => ({ node, place })));
    }

    /**
     * Ставит каждый узел в конец своего места, в порядке списка. Дома записываются в порядке
     * документа, а не списка: так соседи, перенесённые в разные места или в другом порядке,
     * возвращаются туда, где стояли.
     */
    public moveEach(moves: readonly IRtAsideNodeMove[]): void {
        if (this.#moved && this.#holds(moves)) {
            return;
        }
        const nodes: Node[] = moves.map((move: IRtAsideNodeMove): Node => move.node);
        // Узел, ушедший из списка, но стоящий на странице, возвращается домой; снятый приложением
        // узел без родителя забывается.
        this.#homes = this.#homes.filter((home: IRtAsideNodeHome): boolean => nodes.includes(home.node) || home.node.parentNode !== null);
        // Места сменились: узлы сперва возвращаются домой, и дом каждого записывается заново.
        this.restore();
        const homes: IRtAsideNodeHome[] = [];
        const placed: IRtAsideNodeMove[] = [];
        for (const move of moves) {
            const parent: ParentNode | null = move.node.parentNode;
            if (parent !== null) {
                homes.push({ parent, node: move.node, followers: followersOf(move.node) });
                placed.push(move);
            }
        }
        homes.sort(documentOrder);
        this.#homes = homes;
        for (const { node, place } of placed) {
            if (place === null) {
                node.parentNode?.removeChild(node);
            } else {
                place.appendChild(node);
            }
        }
        this.#moves = moves;
        this.#moved = true;
    }

    /**
     * Возвращает узлы на их места. С конца: каждый узел встаёт перед первым своим соседом, который
     * стоит у того же родителя.
     */
    public restore(): void {
        const homes: readonly IRtAsideNodeHome[] = this.#homes;
        this.#homes = [];
        this.#moves = [];
        this.#moved = false;
        for (const home of [...homes].reverse()) {
            const next: Node | undefined = home.followers.find((follower: Node): boolean => follower.parentNode === home.parent);
            home.parent.insertBefore(home.node, next ?? null);
        }
    }

    /** Перенесены ровно эти узлы в эти места. */
    #holds(moves: readonly IRtAsideNodeMove[]): boolean {
        return (
            moves.length === this.#moves.length &&
            moves.every(
                (move: IRtAsideNodeMove, index: number): boolean =>
                    this.#moves[index]?.node === move.node && this.#moves[index]?.place === move.place
            )
        );
    }
}
