// rt-kit v0.42.4 · task-flow/source/night.mjs · b0ffe74e7ada · правится надстройкой, не здесь
/**
 * The source «source.night» of the task flow description: the newest morning list of the project.
 *
 *   list()   `{ path, text }` of the newest `*-ночь.md` of the handover directory, or null: there is
 *            no list, or the newest one cannot be read
 *
 * The lists are named by their day, so the newest one is the last by name. The directory is
 * `RT_HANDOFF_DIR`, `.rt-handoff` without it, under the project of the session as in the guards.
 * While that default directory holds no list, the one left in `.claude/handoff` is read.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const DEFAULT_HOME = '.rt-handoff';
const OLD_HOME = '.claude/handoff';

/** The names of the morning lists of a directory, the newest last; an absent directory holds none. */
function lists(root, home) {
    try {
        return readdirSync(resolve(root, home))
            .filter((file) => file.endsWith('-ночь.md'))
            .sort();
    } catch {
        return [];
    }
}

function newest() {
    try {
        const root = process.env.CLAUDE_PROJECT_DIR || spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout?.trim() || '.';
        const named = process.env.RT_HANDOFF_DIR || DEFAULT_HOME;
        const home = named === DEFAULT_HOME && !lists(root, named).length ? OLD_HOME : named;
        const name = lists(root, home).at(-1);
        return name ? { path: `${home}/${name}`, text: readFileSync(resolve(root, home, name), 'utf8') } : null;
    } catch {
        return null;
    }
}

export function open() {
    let cached;
    return { list: () => (cached === undefined ? (cached = newest()) : cached) };
}
