// rt-kit v0.51.0 · checks/decision-probes.mjs · ad6540ae4650 · правится надстройкой, не здесь
/**
 * How the probes of the decision table run: side by side, and from their kept answers. One run of
 * `--conform` takes about a thousand hook runs, and an answer depends only on the texts the probe runs. The answers lie for half an hour
 * in `$TMPDIR/rt-decision-probes/<digest>.json`, the digest of every such text; an edit of any of them
 * makes a new digest, and the probes run again.
 *
 *   keptAnswer(texts, key, run)  the kept answer of `key`, or the promise of `run()`, kept at exit
 *   pool(items, fn)              the items through `fn`, as many at once as the machine has cores
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const PROBES_TTL_MS = 30 * 60_000;

/** The files the answer of a probe depends on, recursively; a directory that is not there adds nothing. */
function filesOf(dir) {
    if (!dir || !existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.name !== 'node_modules')
        .flatMap((entry) => (entry.isDirectory() ? filesOf(join(dir, entry.name)) : entry.isFile() ? [join(dir, entry.name)] : []))
        .sort();
}

/** The digest of every text a probe runs: the directories and the single files given. */
function digestOf({ dirs, files }) {
    const hash = createHash('sha256');
    for (const file of [...new Set([...dirs.flatMap(filesOf), ...files.filter((f) => existsSync(f))])]) {
        hash.update(file).update('\0').update(readFileSync(file)).update('\0');
    }
    return hash.digest('hex');
}

// The kept answers of this run: read once, written when the run ends.
let probes = null;
function keptOf(texts) {
    if (probes) return probes;
    const path = join(process.env.TMPDIR ?? tmpdir(), 'rt-decision-probes', `${digestOf(texts)}.json`);
    let answers = {};
    try {
        if (Date.now() - statSync(path).mtimeMs < PROBES_TTL_MS) answers = JSON.parse(readFileSync(path, 'utf8'));
    } catch {
        // no answers kept for these texts, or a broken file: the probes run
    }
    probes = { path, answers, grown: false };
    process.on('exit', () => {
        if (!probes.grown) return;
        try {
            mkdirSync(dirname(path), { recursive: true });
            writeFileSync(`${path}.${process.pid}`, JSON.stringify(probes.answers));
            renameSync(`${path}.${process.pid}`, path);
        } catch {
            // the answers are not kept: the next run probes again
        }
    });
    return probes;
}

/** The kept answer of a probe by its key parts, or the answer `run()` gives, kept for the next run. */
export function keptAnswer(texts, parts, run) {
    const kept = keptOf(texts);
    const key = createHash('sha256').update(JSON.stringify(parts)).digest('hex');
    if (Object.hasOwn(kept.answers, key)) return Promise.resolve(kept.answers[key]);
    return run().then((answer) => {
        kept.answers[key] = answer;
        kept.grown = true;
        return answer;
    });
}

/** Maps the items through an async function, as many at once as the machine has cores. */
export async function pool(items, fn) {
    const results = new Array(items.length);
    let next = 0;
    const worker = async () => {
        while (next < items.length) {
            const index = next++;
            results[index] = await fn(items[index]);
        }
    };
    await Promise.all(Array.from({ length: Math.max(1, availableParallelism()) }, worker));
    return results;
}
