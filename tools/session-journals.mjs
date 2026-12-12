/**
 * Where the journals of agent sessions lie: the client keeps them outside the tree, in a directory named
 * after the path of the working copy.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/** The directory of the journals of the working copy: the client names it after the path. */
export function ownJournals() {
    return journalsIn([process.cwd().replace(/[^a-zA-Z0-9]/g, '-')]);
}

/**
 * The journals of every copy of the tree and of their subagents. The client names the directory of a
 * copy after its path; the copies of one tree are its clones `<name>-<N>` beside it and the working trees
 * under `.claude/worktrees` of both, so the root of the name is the path of this copy without either.
 * A subagent writes a journal of its own under the session, its role in the file `.meta.json` beside it.
 */
export function copyJournals() {
    const root = join(homedir(), '.claude', 'projects');
    const own = process.cwd().replace(/[^a-zA-Z0-9]/g, '-');
    const base = own.replace(/--claude-worktrees-.*$/, '').replace(/-\d+$/, '');
    const copy = new RegExp(`^${base}(-\\d+)?(--claude-worktrees-.+)?$`);
    return journalsIn(existsSync(root) ? readdirSync(root).filter((name) => copy.test(name)) : []);
}

/** The journals of the sessions in these directories of the client, and of their subagents with the role of each. */
function journalsIn(dirs) {
    const root = join(homedir(), '.claude', 'projects');
    const main = [];
    const subagents = [];
    const held = dirs.filter((dir) => existsSync(join(root, dir)));
    for (const dir of held) {
        for (const name of readdirSync(join(root, dir))) {
            const path = join(root, dir, name);
            if (name.endsWith('.jsonl')) main.push(path);
            const side = join(path, 'subagents');
            if (!existsSync(side) || !statSync(side).isDirectory()) continue;
            for (const file of readdirSync(side).filter((entry) => entry.endsWith('.jsonl'))) {
                subagents.push({ file: join(side, file), role: roleOf(join(side, file.replace(/\.jsonl$/, '.meta.json'))) });
            }
        }
    }
    return { main, subagents, dirs: held.length };
}

/** The role a subagent was launched as; a journal without its meta is of an unknown role. */
function roleOf(meta) {
    try {
        return JSON.parse(readFileSync(meta, 'utf8')).agentType || 'неизвестна';
    } catch {
        return 'неизвестна';
    }
}
