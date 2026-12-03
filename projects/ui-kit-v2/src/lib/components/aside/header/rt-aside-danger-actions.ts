/** Порядок страницы: узел, стоящий раньше, идёт первым. */
function documentOrder(a: Node, b: Node): number {
    return a.compareDocumentPosition(b) === Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

/**
 * Опасные значки ряда шапки стоят в его конце, правее значков подвала. Узлы не покидают свой ряд:
 * фреймворк вставляет новый значок приложения перед следующим по списку и ищет того в том же родителе.
 * Место каждого узла держит метка, и вне шторки ряд возвращается к порядку панели.
 */
export class RtAsideDangerActions {
    /** Метка, стоящая сразу после перенесённого узла, — и метка места, откуда он ушёл. */
    readonly #homes: Map<Node, Comment> = new Map<Node, Comment>();
    /** Конец ряда, каким он оставлен: узел, его метка, следующий узел, его метка. */
    #layout: readonly Node[] = [];
    /** Метка, после которой стоят перенесённые узлы; `null` — ряд в порядке панели. */
    #tail: Comment | null = null;

    /** Ставит узлы ряда в его конец в порядке панели. Конец ряда с тех пор не менялся — ничего не делает. */
    public place(row: HTMLElement, hosts: readonly HTMLElement[]): void {
        const nodes: HTMLElement[] = hosts.filter((node: HTMLElement): boolean => node.parentNode === row);
        if (this.#stands(nodes)) {
            return;
        }
        // Переставленный узел теряет фокус: он возвращается тому, у кого был.
        const focused: HTMLElement | null = row.querySelector<HTMLElement>(':focus');
        this.restore();
        if (nodes.length > 0) {
            this.#tail = row.ownerDocument.createComment('danger-actions');
            row.append(this.#tail);
        }
        nodes.sort(documentOrder);
        for (const node of nodes) {
            const home: Comment = row.ownerDocument.createComment('danger-home');
            const end: Comment = row.ownerDocument.createComment('danger-end');
            node.before(home);
            row.append(node, end);
            this.#homes.set(end, home);
        }
        this.#layout = this.#placed();
        if (focused?.matches(':focus') === false) {
            focused.focus({ preventScroll: true });
        }
    }

    /**
     * Возвращает ряд к порядку панели. Значок, который приложение добавило перед перенесённым, стоит
     * перед его меткой и уходит на место вместе с ним, даже когда самого перенесённого уже сняли.
     */
    public restore(): void {
        let group: Node[] = [];
        for (const node of this.#placed()) {
            const home: Comment | undefined = this.#homes.get(node);
            if (home === undefined) {
                group.push(node);
                continue;
            }
            home.replaceWith(...group);
            node.parentNode?.removeChild(node);
            group = [];
        }
        this.#homes.clear();
        this.#layout = [];
        this.#tail?.remove();
        this.#tail = null;
    }

    /** Конец ряда стоит так, как его оставили, и в нём те же узлы. */
    #stands(nodes: readonly HTMLElement[]): boolean {
        const placed: readonly Node[] = this.#placed();

        return (
            placed.length === nodes.length * 2 &&
            placed.length === this.#layout.length &&
            placed.every((node: Node, index: number): boolean => node === this.#layout[index]) &&
            nodes.every((node: HTMLElement): boolean => placed.includes(node))
        );
    }

    /** Узлы после метки: перенесённые, их метки и то, что приложение добавило перед ними. */
    #placed(): readonly Node[] {
        const nodes: Node[] = [];
        for (let next: Node | null = this.#tail?.nextSibling ?? null; next !== null; next = next.nextSibling) {
            nodes.push(next);
        }

        return nodes;
    }
}
