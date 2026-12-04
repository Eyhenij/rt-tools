/** Узлы, чьё место держит метка: по узлу вставка находит, куда встать. */
const HOMES: WeakMap<Node, RtAsideNodeHome> = new WeakMap<Node, RtAsideNodeHome>();

/** Вставка перед перенесённым узлом встаёт перед его меткой; остальные идут как обычно. */
function answerInserts(parent: ParentNode): void {
    if (Object.hasOwn(parent, 'insertBefore')) {
        return;
    }
    Object.defineProperty(parent, 'insertBefore', {
        configurable: true,
        value: <T extends Node>(node: T, before: Node | null): T => {
            HOMES.get(node)?.forget();
            const home: RtAsideNodeHome | undefined = before === null ? undefined : HOMES.get(before);

            return Node.prototype.insertBefore.call(parent, node, home?.before() ?? before) as T;
        },
    });
}

/**
 * Место узла, перенесённого в шторку: на нём стоит метка-комментарий, и узел возвращается ровно к ней,
 * что бы приложение ни вставило рядом.
 *
 * `answers` — узел отвечает Angular, что стоит у метки. Список приложения (`@for`) ставит новый узел
 * перед соседом и сверяет родителя соседа; без ответа перенесённый сосед роняет отрисовку (NG05106).
 * Узел, который список сам снял и вставил заново, метку теряет: он уже дома.
 */
export class RtAsideNodeHome {
    readonly #mark: Comment;
    #kept: boolean = true;

    public readonly node: Node;

    /** Куда перенесён узел; `null` — снят со страницы. */
    public readonly place: HTMLElement | null;

    constructor(node: Node, place: HTMLElement | null, parent: ParentNode, answers: boolean) {
        this.node = node;
        this.place = place;
        this.#mark = (node.ownerDocument as Document).createComment('');
        parent.insertBefore(this.#mark, node);
        if (place === null) {
            parent.removeChild(node);
            return;
        }
        place.appendChild(node);
        if (answers) {
            HOMES.set(node, this);
            Object.defineProperty(node, 'parentNode', { configurable: true, get: (): ParentNode | null => this.#mark.parentNode });
            Object.defineProperty(node, 'nextSibling', { configurable: true, get: (): Node | null => this.#mark.nextSibling });
            answerInserts(parent);
        }
    }

    /** Узел стоит там, куда перенесён: приложение его не снимало и не переставляло. */
    public stands(): boolean {
        if (!this.#kept) {
            return false;
        }

        return this.place === null ? this.node.parentNode === null : Array.from(this.place.childNodes).includes(this.node as ChildNode);
    }

    /** Возвращает узел к метке; снятый приложением узел не возвращается. */
    public restore(): void {
        const stands: boolean = this.stands();
        const parent: ParentNode | null = this.#mark.parentNode;
        const next: Node | null = this.#mark.nextSibling;
        this.forget();
        if (stands) {
            parent?.insertBefore(this.node, next);
        }
    }

    /** Убирает метку и ответ узла за неё. */
    public forget(): void {
        this.#kept = false;
        this.#mark.remove();
        if (HOMES.get(this.node) === this) {
            HOMES.delete(this.node);
            Reflect.deleteProperty(this.node, 'parentNode');
            Reflect.deleteProperty(this.node, 'nextSibling');
        }
    }

    /** Куда встаёт узел, вставленный перед этим. */
    public before(): Node {
        return this.#mark;
    }
}
