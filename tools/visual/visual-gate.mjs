#!/usr/bin/env node
/**
 * The kit showcase's snapshots by one command: raise the showcase, match the frames, stop it.
 *
 * The snapshot runners do not raise their showcase on purpose — they match the frames on an
 * **already** raised one, and in the pipeline's task the step raises it itself. The push gate has no
 * step: it calls a command per line and leaves no stand behind it. Here lives what the pipeline's
 * task writes as the step's lines.
 *
 * A free port is taken rather than a constant one: the gate shares the machine with a showcase the
 * developer raised by hand, and one pinned to 6007 would answer the run instead of its own. That is
 * exactly what the pipeline's task has its own ports for; a constant port at the gate would collide
 * the gate with the run.
 *
 * **The showcase shoots with the browser of an image, and its frames are matched everywhere.**
 * The raster of glyphs is computed by the machine that draws, and two machines at the same code
 * give a different frame: a text-heavy page diverges by 0.01 of its pixels across every letter at
 * once, while a small component matches. The pipeline's runner is not the developer's machine, so a
 * reference taken by either of them cannot match both. The image is one on any machine: it is
 * raised by the shooting run, which is given its address here. The probes of the harness run
 * without the image: they judge the harness, not the raster.
 *
 * The showcase is stopped together with its process tree: the task runner starts it, and killing one
 * parent would leave a working server holding the port until the end of the session.
 *
 *   node tools/visual/visual-gate.mjs ui-kit-v2           # the showcase's snapshots
 *   node tools/visual/visual-gate.mjs ui-kit-v2 '<path sample>'  # a match of the named files only
 *   node tools/visual/visual-gate.mjs ui-kit-v2 --affected <base>  # a match of the stories the branch touched
 *   node tools/visual/visual-gate.mjs ui-kit-v2 --update  # a re-take of them, by the same road
 *   node tools/visual/visual-gate.mjs ui-kit-v2 --update '<path sample>'  # a re-take of the named files only
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { affectedStories, verdictLine } from './affected-stories.mjs';
import { storiesLostFromIndex, storyOfReference } from './showcase-probe.mjs';

/**
 * The kit's showcase, its snapshot runner and its references directory. A kit without a wrapper of
 * its own that quotes the re-take sample and looks for orphaned references declares
 * `quotesSample: true` and `references`: the gate does both for it.
 */
export const KITS = {
    'ui-kit-v2': {
        target: '@rt-tools/ui-kit-v2:build-storybook',
        built: 'dist/storybook/@rt-tools/ui-kit-v2',
        snapshots: 'test:visual:v2',
        update: 'test:visual:v2:update-all',
        updateOne: 'test:visual:v2:update',
        // Its wrapper `tools/visual/visual-snapshots-v2.mjs` quotes the sample and looks for orphans itself.
        quotesSample: false,
        references: undefined,
        // The references a run of the touched stories is matched against.
        catalogue: 'projects/ui-kit-v2/.storybook/__snapshots__',
        probes: ['check:icons', 'check:window'],
        image: true,
    },
};

/** The waiting limit for the showcase to come up. Not a measure of readiness but a sign that it did not. */
const READY_TIMEOUT_MS = 240_000;

/** How often to ask the showcase. The poll is cheap: it is one request to the story index. */
const POLL_MS = 2_000;

/**
 * The sample quoted for a POSIX shell: brackets and a bar in a regex sample would otherwise drop the
 * launch, and a quote inside it is closed, escaped and reopened.
 */
export function shellQuote(text) {
    return `'${text.replaceAll("'", "'\\''")}'`;
}

/**
 * The path sample of the call: after `--update` for a re-take, after the kit for a match; a flag is no
 * sample. One that stands before `--update` is the sample too: dropped, it would re-take every frame.
 */
export function sampleOf(args) {
    const at = args.indexOf('--update');
    const named = [at >= 0 ? args[at + 1] : undefined, args[1]];

    return named.find((sample) => sample !== undefined && !sample.startsWith('--'));
}

/**
 * The command of the shooting run: the script of the kit and, for a pointed run, the sample —
 * quoted here only for a kit whose script does not quote it itself.
 */
export function snapshotCommand(config, retakes, sample) {
    const pointed = sample !== undefined && !sample.startsWith('--');
    const script = retakes ? (pointed ? config.updateOne : config.update) : config.snapshots;

    if (!script) {
        return undefined;
    }

    if (!pointed) {
        return ['pnpm', 'run', script];
    }

    return ['pnpm', 'run', script, config.quotesSample ? shellQuote(sample) : sample];
}

/**
 * The references that no opened story named: such a reference is eternally green, because the run
 * does not open it.
 */
export function findOrphans(stored, taken) {
    const opened = new Set(taken.map((line) => line.trim()).filter((line) => line !== ''));

    return stored.filter((name) => name.endsWith('.png') && !opened.has(name.replace(/\.png$/, '')));
}

/** The flags the gate takes; any other is a refusal before the build, not a whole run in silence. */
const FLAGS = new Set(['--update', '--affected']);

/** What is wrong with the arguments after the kit, or undefined. */
export function refusalOf(args) {
    const strange = args.find((arg) => arg.startsWith('--') && !FLAGS.has(arg));

    if (strange !== undefined) {
        return `the flag «${strange}» is unknown`;
    }

    if (args.includes('--affected') && (args.includes('--update') || args.indexOf('--affected') > 0 || args.length > 2)) {
        return 'the touched stories are matched alone: «--affected <base>» takes neither a sample nor --update';
    }

    return undefined;
}

/**
 * What a run of the named story files did not shoot.
 *
 * `unopened` — the files the showcase holds no story of; `dropped` — those not one story of which was
 * reached; `missed` — the other stories of the named files the run did not reach; `missing` — the
 * references of the reached stories nobody took, with the `--wNNN` ones; `lost` — the stories
 * references name and the index does not hold. A story is reached when its frame is taken or when the
 * harness wrote down that it is an exception.
 */
export function judgeTaken({ files, entries, references, taken }) {
    const written = new Set(taken.map((line) => line.trim()).filter((line) => line !== ''));
    const shot = new Set([...written].filter((line) => !line.startsWith('skip ')));
    // The runner opens what carries the tag, and the index holds the rest too.
    const stories = entries.filter((entry) => entry.type === 'story' && (entry.tags ?? ['test']).includes('test'));
    const names = references.filter((name) => name.endsWith('.png'));
    const result = { unopened: [], dropped: [], missed: [], missing: [], frames: shot.size };

    for (const file of files) {
        const ids = stories.filter((entry) => entry.importPath === `./${file}`).map((entry) => entry.id);
        const reached = new Set(ids.filter((id) => written.has(id) || written.has(`skip ${id}`)));

        if (ids.length === 0) {
            result.unopened.push(file);
        } else if (reached.size === 0) {
            result.dropped.push(file);
        } else {
            result.missed.push(...ids.filter((id) => !reached.has(id)));
            result.missing.push(...names.filter((name) => reached.has(storyOfReference(name)) && !shot.has(name.replace(/\.png$/, ''))));
        }
    }

    return {
        ...result,
        lost: storiesLostFromIndex(
            names,
            stories.map((entry) => entry.id)
        ),
    };
}

/** The script is also imported by its tests for the pure part above; the run goes only on a call. */
const calledDirectly = process.argv[1] !== undefined && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (calledDirectly) {
    await main();
}

async function main() {
    const kit = process.argv[2];

    /**
     * A re-take instead of a matching. It goes the same road as the matching — the built showcase and
     * the browser of an image — because a reference taken by any other road is wrong in silence: it
     * holds the raster of the machine that took it, and no other machine draws that.
     */
    const retakes = process.argv.includes('--update');

    /**
     * A path sample: then only the stories of the named files are matched, or re-taken after
     * `--update`.
     *
     * Without it the re-take goes over the whole directory, and that erases the divergence nobody
     * expected together with the one being fixed: a frame that moved by itself becomes the new
     * reference and is never looked at again. New stories have no reference at all, and they are
     * exactly the case where a pointed re-take is the only lawful road.
     */
    const sample = sampleOf(process.argv.slice(2));
    const pointed = sample !== undefined;

    if (!Object.hasOwn(KITS, kit)) {
        console.error(`\n  The kit is not named or is unknown: «${kit ?? ''}». Expected one of: ${Object.keys(KITS).join(', ')}\n`);
        process.exit(1);
    }

    const refusal = refusalOf(process.argv.slice(3));

    if (refusal !== undefined) {
        console.error(`\n  visual-gate: ${refusal}.\n`);
        process.exit(1);
    }

    /**
     * The story files a branch touched, when the run is theirs alone. Without a base there is nothing to
     * take the branch's edit from, and the run is whole, as it is when the answer is «everything».
     */
    const base = process.argv[3] === '--affected' ? process.argv[4] : undefined;
    const answer = base === undefined ? undefined : affectedStories(base);
    const named = answer !== undefined && answer.all.length === 0 ? answer.files : undefined;

    if (answer !== undefined) {
        console.log(`visual-gate: ${verdictLine(answer)}`);
        (named ?? answer.all).forEach((line) => console.log(`    ${line}`));
    }

    if (named?.length === 0) {
        console.log('visual-gate: the branch touched no story — the showcase is not built');
        process.exit(0);
    }

    /**
     * A free port is asked of the system rather than taken out of the head.
     *
     * Between the answer and the raising of the showcase a gap is left that a foreign listener could
     * squeeze into — but a constant port is worse: it is not a gap but a guaranteed collision of the
     * gate with the pipeline's run on this same machine.
     */
    function freePort() {
        return new Promise((resolve, reject) => {
            const probe = createServer();
            probe.once('error', reject);
            probe.listen(0, '127.0.0.1', () => {
                const { port } = probe.address();
                probe.close(() => resolve(port));
            });
        });
    }

    async function ready(url) {
        const deadline = Date.now() + READY_TIMEOUT_MS;

        while (Date.now() < deadline) {
            try {
                const response = await fetch(`${url}/index.json`);
                if (response.ok) {
                    return true;
                }
            } catch {
                // The showcase is still building — nobody at the address yet. That is an expected state, not a refusal.
            }
            await new Promise((resolve) => setTimeout(resolve, POLL_MS));
        }

        return false;
    }

    const port = await freePort();

    /*
     * Both sides reach the showcase as `localhost`. The image's browser forwards this port to the
     * machine through `host.docker.internal`, the same way it reaches the e2e stand. The machine's
     * address on its own network is not used: a Docker network whose range covers that network
     * takes the route to it, and the image's browser stops reaching the showcase at all.
     */
    const host = 'localhost';

    const url = `http://${host}:${port}`;

    let showcase = null;
    let stopped = false;

    function stop() {
        if (stopped) {
            return;
        }
        stopped = true;
        try {
            if (showcase) {
                process.kill(-showcase.pid, 'SIGTERM');
            }
        } catch {
            // The process tree has already ended by itself — there is nothing to stop.
        }
    }

    process.on('exit', stop);
    process.on('SIGINT', () => process.exit(130));
    process.on('SIGTERM', () => process.exit(143));

    if (KITS[kit].image) {
        console.log(`visual-gate: building the showcase ${kit}`);

        const build = spawnSync('pnpm', ['exec', 'nx', 'run', `${KITS[kit].target}`, '--configuration', 'ci'], { stdio: 'inherit' });

        if ((build.status ?? 1) !== 0) {
            console.error(`\n  The showcase ${kit} did not build — there is nothing to shoot.\n`);
            process.exit(1);
        }

        console.log(`visual-gate: serving the built showcase ${kit} on ${url}`);

        /*
         * The serving is a process of its own, not a server inside this script: this script waits for
         * the shooting run synchronously, and a server sharing its loop answers nothing for the whole
         * length of that wait — the connection opens and the reply never comes.
         */
        showcase = spawn('node', ['tools/visual/serve-static.mjs', KITS[kit].built, String(port)], {
            stdio: ['ignore', 'ignore', 'inherit'],
            detached: true,
        });
    } else {
        console.log(`visual-gate: raising the showcase ${kit} on ${url}`);

        showcase = spawn('pnpm', ['exec', 'nx', 'run', KITS[kit].target, '--port', String(port), '--no-open'], {
            stdio: ['ignore', 'ignore', 'ignore'],
            // A process group of its own: killing one parent would leave the server holding the port.
            detached: true,
        });
    }

    if (!(await ready(url))) {
        stop();
        console.error(`\n  The showcase ${kit} did not come up in ${READY_TIMEOUT_MS / 1000} s — there is nothing to shoot.\n`);
        process.exit(1);
    }

    /**
     * Both showcases shoot with the browser of an image, so their frames are matched everywhere.
     *
     * The branch below stays for a showcase that has no image of its own: without one a frame holds
     * the raster of the machine that took it, and matching it here would refuse a push on a tree that
     * changed nothing. Such a showcase is judged in the pipeline alone, and that is said aloud rather
     * than passed over in silence.
     */
    const judgesFrames = KITS[kit].image || Boolean(process.env['CI']);

    if (!judgesFrames) {
        console.log(`\n  The frames of ${kit} are matched in the pipeline only: its showcase shoots with the machine's browser.\n`);
    }

    const runDir = named ? mkdtempSync(join(tmpdir(), 'rt-affected-')) : undefined;
    const listPath = runDir ? join(runDir, 'files.txt') : undefined;

    if (listPath) {
        writeFileSync(listPath, named.join('\n'));
    }

    const shotArgs = named ? ['pnpm', 'run', KITS[kit].snapshots, '--files', listPath] : snapshotCommand(KITS[kit], retakes, sample);

    if (!shotArgs) {
        stop();
        console.error(`\n  The showcase ${kit} has no re-take of its own here — it is taken where its own harness says.\n`);
        process.exit(1);
    }

    const shoot = KITS[kit].image ? ['node', ['tools/shot/shot-browser.mjs', ...shotArgs]] : [shotArgs[0], shotArgs.slice(1)];

    /*
     * The registry of opened stories is kept only where the gate itself matches the references
     * directory, and only on a full session: a pointed run opens not the whole directory.
     */
    const references = judgesFrames && !pointed ? KITS[kit].references : undefined;
    const registryDir = references ? mkdtempSync(join(tmpdir(), 'rt-snapshots-')) : runDir;
    const registryPath = registryDir ? join(registryDir, 'taken.txt') : undefined;

    if (registryPath) {
        writeFileSync(registryPath, '');
    }

    const run = judgesFrames
        ? spawnSync(shoot[0], shoot[1], {
              stdio: 'inherit',
              env: {
                  ...process.env,
                  STORYBOOK_URL: url,
                  // The image's browser forwards the showcase port to the machine.
                  ...(KITS[kit].image ? { E2E_SHOT_FORWARD: String(port) } : {}),
                  // A reference appears on the disk only in a re-take session: in an ordinary run a
                  // missing reference is a refusal, not a reason to append it.
                  RT_SNAPSHOT_UPDATE: retakes ? '1' : '0',
                  ...(registryPath ? { RT_SNAPSHOT_REGISTRY: registryPath } : {}),
              },
          })
        : { status: 0 };

    // The orphans are looked for after a red run too: otherwise they are learned of last of all.
    let orphans = [];

    if (references && existsSync(references)) {
        try {
            orphans = findOrphans(readdirSync(references), readFileSync(registryPath, 'utf8').split('\n'));
        } finally {
            rmSync(registryDir, { recursive: true, force: true });
        }
    }

    if (orphans.length > 0) {
        console.error(
            `\n  References of ${kit} that have no story (${orphans.length}):\n    ${orphans.join('\n    ')}\n\n` +
                '  They are eternally green — the run does not open them. Remove them or bring back the story they belonged to.\n'
        );
    }

    /*
     * The named files are matched against the registry here: the run opened part of the catalogue, and a
     * file that fell out of it would otherwise leave its references unopened and the run green.
     */
    let gaps = [];
    let shots;

    if (named) {
        const index = await (await fetch(`${url}/index.json`)).json();

        shots = judgeTaken({
            files: named,
            entries: Object.values(index.entries ?? {}),
            references: existsSync(KITS[kit].catalogue) ? readdirSync(KITS[kit].catalogue) : [],
            taken: readFileSync(registryPath, 'utf8').split('\n'),
        });
        rmSync(runDir, { recursive: true, force: true });
        gaps = [
            ...shots.unopened.map((file) => `${file} — the showcase holds no story of the file`),
            ...shots.dropped.map((file) => `${file} — not one story of the file was reached`),
            ...shots.missed.map((id) => `${id} — the story was not reached${(run.status ?? 1) === 0 ? '' : ': the run is red'}`),
            ...shots.missing.map((name) =>
                // A red run stops a story before its frame, and the reference is then no orphan.
                (run.status ?? 1) === 0 ? `${name} — no story takes this frame` : `${name} — the frame was not taken: the run is red`
            ),
            ...shots.lost.map((id) => `${id} — the reference has no story in the showcase`),
        ];
    }

    if (gaps.length > 0) {
        console.error(`\n  The touched stories are not shot whole (${gaps.length}):\n    ${gaps.join('\n    ')}\n`);
    }

    /**
     * The harness probes go over the same raised showcase rather than by a step of their own.
     *
     * By a step of their own they would raise the showcase a second time — the longest thing in this
     * set — while they cost seconds. They are run after red snapshots too: a probe speaks of the
     * harness itself, and its answer is needed exactly when the snapshots diverged.
     */
    let probesFailed = 0;

    for (const probe of KITS[kit].probes) {
        const result = spawnSync('pnpm', ['run', probe], {
            stdio: 'inherit',
            env: { ...process.env, STORYBOOK_URL: url },
        });

        if ((result.status ?? 1) !== 0) {
            probesFailed += 1;
        }
    }

    stop();

    if (named) {
        const opened = named.length - shots.unopened.length - shots.dropped.length;

        console.log(`снято ${opened} файлов историй из ${answer.total}, кадров ${shots.frames}`);
    }

    process.exit((run.status ?? 1) !== 0 || probesFailed > 0 || orphans.length > 0 || gaps.length > 0 ? 1 : 0);
}
