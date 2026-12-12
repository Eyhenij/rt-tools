// rt-kit v0.52.0 · checks/refusal-sources.mjs · b6678eb4ca75 · правится надстройкой, не здесь
/**
 * The three sources of the series: the groups of checks the series of epics judges its milestones by.
 *
 *   sourceOf(line)   the name of the source of the series a refusal line belongs to, or null
 *   sourcesOf(lines) { sources: [{ name, total, checks: [[check, n]] }], other } of the lines given
 *
 * Not the field «source» of a refusal line (`hook`, `stop` and others): a source of the series is named by
 * the checks it holds. A line belongs to the first row that takes it; the rest stand outside the three
 * sources. The decisions take the lines as an argument and never read the disk.
 */

/** The checks of the drift of the plan, whatever field of the source they came by. */
const DRIFT = new Set(['flow-step-guard', 'task-flow', 'plan-drift-stop', 'plan-ask-guard', 'grill-gate']);

/** The rows of the series, in the order they are printed; a new source is a new row. */
export const SERIES_SOURCES = [
    { name: 'plan-drift', takes: ({ check }) => DRIFT.has(check) },
    { name: 'handover-entry', takes: ({ source, check }) => source === 'hook' && check === 'skill-gate' },
    { name: 'stop-calls', takes: ({ source }) => source === 'stop' },
];

export const sourceOf = (line) => SERIES_SOURCES.find((row) => row.takes(line))?.name ?? null;

/** The checks of a source, the larger first, a tie by name. */
const ordered = (counts) => [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

export function sourcesOf(lines) {
    const counts = new Map(SERIES_SOURCES.map(({ name }) => [name, new Map()]));
    let other = 0;
    for (const line of lines) {
        const name = sourceOf(line);
        if (name === null) other += 1;
        else counts.get(name).set(line.check, (counts.get(name).get(line.check) ?? 0) + 1);
    }
    const sources = SERIES_SOURCES.map(({ name }) => {
        const checks = ordered(counts.get(name));
        return { name, total: checks.reduce((sum, [, n]) => sum + n, 0), checks };
    });
    return { sources, other };
}
