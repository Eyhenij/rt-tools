// rt-kit v0.42.4 · task-flow/source/night.mjs · b9889582bb25 · правится надстройкой, не здесь
/**
 * The source «source.night» of the task flow description: the newest morning list of the project.
 *
 *   list()   `{ path, text }` of the newest `*-ночь.md` of the handover directory, or null: there is
 *            no list, or the newest one cannot be read
 *
 * The lists are named by their day, so the newest one is the last by name. The directory is
 * `RT_HANDOFF_DIR`, `.claude/handoff` without it, under the project of the session as in the guards.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function newest() {
    try {
        const root = process.env.CLAUDE_PROJECT_DIR || spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout?.trim() || '.';
        const home = process.env.RT_HANDOFF_DIR || '.claude/handoff';
        const name = readdirSync(resolve(root, home)).filter((file) => file.endsWith('-ночь.md')).sort().at(-1);
        return name ? { path: `${home}/${name}`, text: readFileSync(resolve(root, home, name), 'utf8') } : null;
    } catch {
        return null;
    }
}

export function open() {
    let cached;
    return { list: () => (cached === undefined ? (cached = newest()) : cached) };
}
