// rt-kit v0.46.0 · checks/plan-epic.mjs · 0690813737df · правится надстройкой, не здесь
/**
 * The plan of an epic branch: the plan of the epics whose branch field names the branch, and its fingerprint.
 * A task merged into the epic marks its row as done, so the column «Состояние» stays out of the fingerprint:
 * the approved plan holds while the tasks move and changes only by its own words.
 *
 *   epicPlanOf(root, branch, plansDir) → { branch, key, path, sha, text, hash }, or null where no plan names the branch
 *   plansDirOf(root) → the plans directory the settings of the tree at `root` name, `docs/plans` without them
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TEXT = [join(HERE, 'task-flow/source/plan-text.mjs'), join(HERE, '../task-flow/source/plan-text.mjs')].find((path) => existsSync(path));
const { effectivePlan, planHash } = await import(pathToFileURL(TEXT).href);

const BRANCH = /\*\*(?:Ветка эпика|Epic branch|Branch):\*\*\s*`?([\w./-]+)`?/gu;
const STATE = /^(?:Состояние|State)$/u;

/** The cells of a table row, without the outer bars. */
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|');

/** The text without the state column of every table whose header names it. */
export function withoutState(text) {
    const out = [];
    let drop = -1;
    for (const line of String(text ?? '').split('\n')) {
        if (!/^\s*\|/.test(line)) {
            drop = -1;
            out.push(line);
            continue;
        }
        const row = cells(line);
        if (drop < 0 && out.length > 0 && !/^\s*\|/.test(out.at(-1))) drop = row.findIndex((cell) => STATE.test(cell.trim()));
        out.push(drop < 0 ? line : `|${row.filter((_, index) => index !== drop).join('|')}|`);
    }
    return out.join('\n');
}

/**
 * The plans directory of the tree at `root`: `plansDir` of its `.claude/rt-kit/checks.json`, else
 * `docs/plans`. Read from `root`, not by the settings loader: the loader reads the tree its own file lies in.
 */
export function plansDirOf(root) {
    try {
        const dir = JSON.parse(readFileSync(join(root, '.claude/rt-kit/checks.json'), 'utf8'))?.plansDir;
        return typeof dir === 'string' && dir ? dir : 'docs/plans';
    } catch {
        return 'docs/plans';
    }
}

export function epicPlanOf(root, branch, plansDir = plansDirOf(root)) {
    const dir = join(root, plansDir);
    if (!branch || !existsSync(dir)) return null;
    for (const name of readdirSync(dir).filter((file) => file.endsWith('.md')).sort()) {
        const raw = readFileSync(join(dir, name), 'utf8');
        if (![...raw.matchAll(BRANCH)].some(([, one]) => one === branch)) continue;
        const path = `${plansDir}/${name}`;
        const text = effectivePlan(withoutState(raw), '', []);
        const sha = spawnSync('git', ['log', '-1', '--format=%H', '--', path], { cwd: root, encoding: 'utf8' }).stdout.trim() || null;
        return { branch, key: branch.match(/^([A-Z]+-\d+)-/)?.[1] ?? branch, path, sha, text, hash: planHash(text) };
    }
    return null;
}
