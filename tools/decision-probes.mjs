// rt-kit v0.52.0 · checks/decision-probes.mjs · a17d56eb26ea · правится надстройкой, не здесь
/**
 * How the probes of the decision table run: side by side, and from their kept answers. One run of
 * `--conform` takes about a thousand hook runs, and an answer depends only on the texts the probe runs
 * and on the native binary. The answers lie for half an hour in `$KIT_PROBES_DIR`, or in
 * `$TMPDIR/rt-decision-probes` without it, as `<digest>.json`, the digest of every such file; an edit
 * of any of them makes a new digest, and the probes run again.
 *
 *   keptAnswer(texts, key, run)  the kept answer of `key`, or the promise of `run()`, kept at exit
 *   pool(items, fn)              the items through `fn`, as many at once as the machine has cores
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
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

/** The digest of every file a probe runs: the directories and the single files given. */
function digestOf({ dirs, files }) {
    const hash = createHash('sha256');
    for (const file of [...new Set([...dirs.flatMap(filesOf), ...files.filter((f) => f && existsSync(f))])]) {
        hash.update(file).update('\0').update(readFileSync(file)).update('\0');
    }
    return hash.digest('hex');
}

// The kept answers of this run: read once, written when the run ends.
let probes = null;
function keptOf(texts) {
    if (probes) return probes;
    // The run of the suites gives each a `TMPDIR` of its own: the answers outlive it in the named place.
    // A sweep over hooks of its own, as a case of the suite makes, keeps to its directory.
    const named = process.env.RT_DECISION_HOOKS ? undefined : process.env.KIT_PROBES_DIR;
    const kept = named ?? join(process.env.TMPDIR ?? tmpdir(), 'rt-decision-probes');
    const path = join(kept, `${digestOf(texts)}.json`);
    let answers = {};
    // The half hour counts from the first answer: a run that adds a key does not prolong the old ones.
    let born = Date.now();
    try {
        const file = JSON.parse(readFileSync(path, 'utf8'));
        if (Date.now() - file.born < PROBES_TTL_MS) ({ answers, born } = file);
    } catch {
        // no answers kept for these texts, or a broken file: the probes run
    }
    probes = { path, answers, born, grown: false };
    process.on('exit', () => {
        if (!probes.grown) return;
        try {
            mkdirSync(dirname(path), { recursive: true });
            writeFileSync(`${path}.${process.pid}`, JSON.stringify({ born: probes.born, answers: probes.answers }));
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
    // An answer marked `keep: false` — a probe cut short — is given once and probed again next time.
    return run().then(({ keep = true, ...answer }) => {
        if (!keep) return answer;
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
