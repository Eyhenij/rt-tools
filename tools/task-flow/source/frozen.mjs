// rt-kit v0.43.0 · task-flow/source/frozen.mjs · 5fee1d33d3bf · правится надстройкой, не здесь
/**
 * The frozen copy of a task folder that lives in the working copy only: the files `plan-red` froze
 * at the approval, kept inside the marks directory at `rt-kit/approval/<branch>/`, the branch name
 * whole with its slash, next to the approval mark `rt-kit/approval/<branch>.json`. The one module
 * that writes and reads it and counts its fingerprints.
 *
 *   freeze(dir, branch, folder)   copies every file of the folder on disk, returns their fingerprints
 *   read(dir, branch, file)       a frozen file, or null
 *   files(dir, branch)            the names of the frozen files, sorted
 *   fingerprints(dir, branch)     { file: sha256 } of the frozen files
 *   differs(dir, branch, folder)  the frozen files that differ from the folder on disk, or are gone
 *   held(branch, prints)          the copy of the branch has exactly the fingerprints of its mark
 *   restore(dir, branch, folder, skip)  writes the frozen files back into the folder, but `skip`
 *
 * `dir` is the marks directory; a null `dir` — no repository — reads as no copy.
 */
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

import { marksDir } from './marks.mjs';

const digest = (text) => createHash('sha256').update(text).digest('hex');
const copyOf = (dir, branch) => (dir ? join(dir, 'approval', branch) : null);

/** A file the system or an editor writes by itself: it is not frozen, or its rewrite refuses every step. */
const JUNK = /^(\.DS_Store|Thumbs\.db|\..*\.sw[a-p]|.*~)$/;

/** Every file under the directory, relative to it, sorted. */
const walk = (root) => {
    if (!existsSync(root) || !statSync(root).isDirectory()) return [];
    const out = [];
    const down = (at) => {
        for (const name of readdirSync(at)) {
            const path = join(at, name);
            if (statSync(path).isDirectory()) down(path);
            else if (!JUNK.test(name)) out.push(relative(root, path));
        }
    };
    down(root);
    return out.sort();
};

export function freeze(dir, branch, folder) {
    const copy = copyOf(dir, branch);
    if (!copy) throw new Error('frozen: no repository, no place for the frozen copy');
    rmSync(copy, { recursive: true, force: true });
    const prints = {};
    for (const file of walk(folder)) {
        const text = readFileSync(join(folder, file));
        mkdirSync(dirname(join(copy, file)), { recursive: true });
        // The mode goes with the file: a check run as `./check.sh` stays runnable after `restore`.
        writeFileSync(join(copy, file), text, { mode: statSync(join(folder, file)).mode | 0o200 });
        prints[file] = digest(text);
    }
    return prints;
}

export function read(dir, branch, file) {
    const copy = copyOf(dir, branch);
    const path = copy && join(copy, file);
    return path && existsSync(path) && statSync(path).isFile() ? readFileSync(path, 'utf8') : null;
}

export function files(dir, branch) {
    const copy = copyOf(dir, branch);
    return copy ? walk(copy) : [];
}

export function fingerprints(dir, branch) {
    const copy = copyOf(dir, branch);
    return Object.fromEntries(files(dir, branch).map((file) => [file, digest(readFileSync(join(copy, file)))]));
}

export function differs(dir, branch, folder) {
    const prints = fingerprints(dir, branch);
    return Object.keys(prints).filter((file) => {
        const path = join(folder, file);
        return !existsSync(path) || digest(readFileSync(path)) !== prints[file];
    });
}

export function held(branch, prints = {}) {
    const now = fingerprints(marksDir(), branch);
    const names = Object.keys(prints);
    return names.length > 0 && names.length === Object.keys(now).length && names.every((file) => now[file] === prints[file]);
}

export function restore(dir, branch, folder, skip = []) {
    const copy = copyOf(dir, branch);
    const names = files(dir, branch).filter((file) => !skip.includes(file));
    for (const file of names) {
        mkdirSync(dirname(join(folder, file)), { recursive: true });
        writeFileSync(join(folder, file), readFileSync(join(copy, file)));
        // The owner keeps the right to write: a file frozen read-only is put back by the next `restore` too.
        chmodSync(join(folder, file), statSync(join(copy, file)).mode | 0o200);
    }
    return names;
}
