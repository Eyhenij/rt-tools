/**
 * The sum of the ceilings of the start hooks against the start limit.
 *
 * The host puts the answer of the start event into the context whole only up to its limit; past it
 * the answer goes into a file and the session sees its first two kilobytes. Every start hook declares
 * its place and its ceiling by `# rt-start: <place> <ceiling>`, so the joined answer is known before
 * a session starts: the ceilings, the separators between the parts and the reserve of the dispatcher
 * add up, and the sum keeps within the limit. A tree may lower the limit by `startLimit`, never raise
 * it past what the host takes.
 *
 * Reads no disk: the texts of the hooks come as an argument.
 */

/** The limit of the host (10 000 characters a hook answer) less the margin of 500 the probes measured. */
export const START_LIMIT: number = 9500;
/** The separator between two parts of the joined start answer: an empty line. */
export const START_SEPARATOR: number = 2;
/** What the dispatcher adds of its own to the start answer: a line about a failure or a missing command. */
export const START_RESERVE: number = 300;

export interface IStartHook {
    /** The resource id: `hooks/start-order.sh`. */
    readonly id: string;
    readonly text: string;
}

/** The place of a start hook in the joined answer and its ceiling, as its `# rt-start:` line declares them. */
export interface IStartDeclaration {
    readonly place: number;
    readonly ceiling: number;
}

const STARTS: RegExp = /^# rt-hook: SessionStart\b/m;
const DECLARED: RegExp = /^# rt-start: (\d+) (\d+)$/m;

/** One parse of the `# rt-start:` line for the layout check and the measurer; `null` — not declared. */
export function startDeclaration(text: string): IStartDeclaration | null {
    const found: RegExpExecArray | null = DECLARED.exec(text);
    return found === null ? null : { place: Number(found[1]), ceiling: Number(found[2]) };
}

/** The sum of the joined start answer: the ceilings, the separators between them and the reserve. */
export function startSum(ceilings: readonly number[]): number {
    const parts: number = ceilings.reduce((sum: number, ceiling: number): number => sum + ceiling, 0);

    return parts + START_SEPARATOR * Math.max(ceilings.length - 1, 0) + START_RESERVE;
}

/**
 * What refuses the layout: a start hook with no ceiling, a sum past the limit, a limit of the tree
 * above the one of the host. Empty — the start answer keeps within the limit.
 */
export function startCeilingProblems(hooks: readonly IStartHook[], treeLimit: number | null): readonly string[] {
    const problems: string[] = [];
    const ceilings: number[] = [];
    for (const hook of hooks.filter((one: IStartHook): boolean => STARTS.test(one.text))) {
        const declared: IStartDeclaration | null = startDeclaration(hook.text);
        if (declared) {
            ceilings.push(declared.ceiling);
        } else {
            problems.push(`${hook.id} — хук старта не объявил место и потолок строкой «# rt-start: <место> <потолок>»`);
        }
    }
    if (treeLimit !== null && treeLimit > START_LIMIT) {
        problems.push(`startLimit ${treeLimit} выше предела хоста за вычетом запаса, ${START_LIMIT}`);
    }
    const limit: number = treeLimit === null ? START_LIMIT : Math.min(treeLimit, START_LIMIT);
    const sum: number = startSum(ceilings);
    if (sum > limit) {
        const named: string = treeLimit === null ? `предела старта ${limit}` : `startLimit дерева ${limit}`;
        problems.push(
            `сумма потолков хуков старта с разделителями и резервом ${sum} больше ${named}: потолок части снижается, ничего не поднимается`
        );
    }

    return problems;
}
