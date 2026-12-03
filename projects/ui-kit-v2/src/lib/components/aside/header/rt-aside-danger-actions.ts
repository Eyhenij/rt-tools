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
    /** Метки мест, откуда узлы ушли в конец ряда. */
    readonly #homes: Map<Node, Comment> = new Map<Node, Comment>();
    /** Метка, после которой стоят перенесённые узлы; `null` — ряд в порядке панели. */
    #tail: Comment | null = null;

    /** Ставит узлы в конец ряда в порядке панели. Они уже там — ничего не делает. */
    public place(row: HTMLElement, nodes: readonly HTMLElement[]): void {
        const placed: readonly Node[] = this.#placed();
        if (placed.length === nodes.length && nodes.every((node: HTMLElement): boolean => placed.includes(node))) {
            return;
        }
        // Переставленный узел теряет фокус: он возвращается тому, у кого был.
        const focused: HTMLElement | null = row.querySelector<HTMLElement>(':focus');
        this.restore();
        const ordered: HTMLElement[] = [...nodes].sort(documentOrder);
        this.#tail = row.ownerDocument.createComment('danger-actions');
        row.append(this.#tail);
        for (const node of ordered) {
            const home: Comment = row.ownerDocument.createComment('danger-home');
            node.before(home);
            row.append(node);
            this.#homes.set(node, home);
        }
        if (focused?.matches(':focus') === false) {
            focused.focus({ preventScroll: true });
        }
    }

    /**
     * Возвращает ряд к порядку панели. Значок, который приложение добавило перед перенесённым, стоит
     * прямо перед ним и уходит на место вместе с ним.
     */
    public restore(): void {
        let group: Node[] = [];
        for (const node of this.#placed()) {
            group.push(node);
            const home: Comment | undefined = this.#homes.get(node);
            if (home !== undefined) {
                home.replaceWith(...group);
                this.#homes.delete(node);
                group = [];
            }
        }
        // Остались метки узлов, которые приложение сняло со страницы: добавленное перед ними встаёт туда же.
        for (const home of this.#homes.values()) {
            home.replaceWith(...group);
            group = [];
        }
        this.#homes.clear();
        this.#tail?.remove();
        this.#tail = null;
    }

    /** Узлы после метки: перенесённые и те, что приложение добавило перед ними. */
    #placed(): readonly Node[] {
        const nodes: Node[] = [];
        for (let next: Node | null = this.#tail?.nextSibling ?? null; next !== null; next = next.nextSibling) {
            nodes.push(next);
        }

        return nodes;
    }
}
