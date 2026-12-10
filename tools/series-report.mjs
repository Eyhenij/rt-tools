#!/usr/bin/env node
/**
 * The report of the series: whether the milestone passed, the number of every branch of the whole course
 * and the base beside them.
 *
 *   pnpm run series:report -- [--since <day>] [--until <day>] [--base <file>] [--json]
 *   pnpm run series:report -- --since <day> --until <day> --write-base <file>
 *
 * It reads the journals of every copy of the tree and of their roles. The refusals are those of
 * `refusal-line.mjs`; the money and the messages come from `session-time.mjs`, the rework from
 * `task-rework.mjs`, the entry from `agent-kit cost` of the built package, the versions from git. What one
 * of them cannot answer is printed as «нет данных», never as a zero. No text of a message is printed.
 *
 * No journal, a window without time, an unknown argument or a broken line of the base end with the code 1.
 */
import { execFile } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { refusalCounter } from './refusal-line.mjs';
import { branchCollector, gateOf, milestoneOf, numbersOf } from './series-report-model.mjs';
import { copyJournals } from './session-journals.mjs';

const VERSION = 1;
const RELEASE = 'rt-agent-kit@0.51.0';
const NONE = 'нет данных';
const TOOLS = dirname(fileURLToPath(import.meta.url));

const SOURCES = { hook: 'хук', permission: 'режим', stop: 'конец хода', result: 'шаг и набор', orchestrator: 'оркестратор' };
const NUMBERS = { perSession: 'отказов на сессию', perBranch: 'отказов на ветку', dollars: 'денег на ветку', owner: 'сообщений на ветку' };

const fail = (message) => {
    console.error(`series-report: ${message}`);
    process.exit(1);
};

function parseArgs(argv) {
    const args = { since: null, until: null, base: join('docs', 'plans', 'series-base.jsonl'), writeBase: null, json: false };
    const keys = { '--since': 'since', '--until': 'until', '--base': 'base', '--write-base': 'writeBase' };
    for (let i = 0; i < argv.length; i += 1) {
        if (argv[i] === '--') continue;
        if (argv[i] === '--json') {
            args.json = true;
            continue;
        }
        const value = argv[(i += 1)] ?? '';
        const key = keys[argv[i - 1]];
        if (!key || value === '' || value.startsWith('--')) fail(`unknown or incomplete argument ${argv[i - 1]}`);
        args[key] = value;
    }
    for (const day of [args.since, args.until]) if (day && !(/^\d{4}-\d{2}-\d{2}$/.test(day) && Date.parse(day))) fail(`not a day: ${day}`);
    if (args.writeBase && existsSync(args.writeBase)) fail(`${args.writeBase} stands already: a base is not written over`);
    if (args.since && args.until && args.since > args.until) fail(`the window ends before it begins: ${args.since} — ${args.until}`);
    return args;
}

/** The answer of a command, or null where it failed. */
async function answerOf(command, argv) {
    try {
        return (await promisify(execFile)(command, argv, { maxBuffer: 256 * 1024 * 1024 })).stdout.trim();
    } catch {
        return null;
    }
}
const tool = (name, ...argv) => answerOf(process.execPath, [join(TOOLS, name), ...argv]);
const git = (...argv) => answerOf('git', argv);

/** The parsed entries of a journal; a line that is not JSON is passed over. */
async function* entriesOf(file) {
    for await (const row of createInterface({ input: createReadStream(file, 'utf8'), crlfDelay: Infinity })) {
        try {
            yield JSON.parse(row);
        } catch {
            continue;
        }
    }
}

/** The journals read once: the window and the time after the release, each in its collector. */
async function collect(from, to, release) {
    const { main, subagents } = copyJournals();
    if (main.length === 0) fail('no journal found for this tree');
    const window = branchCollector(from, to);
    const after = release === null ? null : branchCollector(release, Infinity);
    const schema = JSON.parse(readFileSync(join(TOOLS, 'refusal-line.json'), 'utf8').replace(/^#.*\n/, ''));
    const counter = refusalCounter(schema.properties.v.const);
    const read = async (file, isChat) => {
        for await (const entry of entriesOf(file)) {
            for (const line of counter.add(entry)) [window, after].forEach((one) => one?.refusal(line));
            if (isChat) [window, after].forEach((one) => one?.entry(entry));
        }
    };
    // The longest first, as `session-time.mjs` reads them: a session that goes on repeats the records of the former.
    const size = new Map(main.map((file) => [file, statSync(file).size]));
    for (const file of main.sort((a, b) => size.get(b) - size.get(a))) await read(file, true);
    for (const { file } of subagents) await read(file, false);
    return { window: window.result(), after: after?.result() ?? null };
}

/** The base of the file: its first line and its branches; no file — null. */
function baseOf(file) {
    if (!existsSync(file)) return null;
    const rows = readFileSync(file, 'utf8')
        .split('\n')
        .filter((row) => row.trim() !== '');
    const parsed = rows.map((row, i) => {
        try {
            return JSON.parse(row);
        } catch {
            return fail(`${file}:${i + 1} is not JSON`);
        }
    });
    const [head, ...branches] = parsed;
    if (!head?.numbers) fail(`${file}:1 holds no numbers of the base`);
    return { ...head, branches };
}

/** The lines of the first review round of a task and the version of the package on its last commit. */
async function historyOf(branch) {
    const key = /^[A-Z][A-Z0-9]*-\d+/.exec(branch)[0];
    const [rework, sha] = await Promise.all([
        tool('task-rework.mjs', key),
        git('log', '--all', '-1', '--format=%H', '--fixed-strings', `--grep=(${key})`),
    ]);
    const manifest = sha ? await git('show', `${sha}:projects/agent-kit/package.json`) : null;
    const lines = /first round (\d+) lines?/.exec(rework ?? '')?.[1];
    return { rework: lines ? Number(lines) : null, package: manifest ? (JSON.parse(manifest).version ?? null) : null };
}

/** The weight of the entry now, with its commit and day; an older package answers no JSON and has none. */
async function entryNow() {
    const bin = join('dist', 'agent-kit', 'bin', 'agent-kit.js');
    const cost = await answerOf(process.execPath, [bin, 'cost', '--json'])
        .then(JSON.parse)
        .catch(() => null);
    const chars = cost?.entry?.chars;
    return chars ? { chars, commit: await git('rev-parse', '--short', 'HEAD'), day: new Date().toLocaleDateString('sv') } : null;
}

const or = (value, print = String) => (value === null || value === undefined ? NONE : print(value));
const money = (value) => `$${value.toFixed(2)}`;
const sources = (refusals) =>
    Object.entries(SOURCES)
        .map(([key, name]) => `${name} ${refusals[key] ?? 0}`)
        .join(', ');
const total = (refusals) => Object.values(refusals).reduce((a, b) => a + b, 0);

function branchLine({ branch, refusals, sessions, dollars, owner, rework, package: version }) {
    const said = refusals ? `отказов ${total(refusals)} (${sources(refusals)})` : `отказов ${NONE}`;
    const parts = [
        `сессий ${or(sessions)}`,
        `денег ${or(dollars, money)}`,
        `сообщений ${or(owner)}`,
        `переделка ${or(rework)}`,
        `пакет ${or(version)}`,
    ];
    return `  ${branch}: ${[said, ...parts].join(', ')}`;
}

const gateText = (gate) => {
    if (!gate) return NONE;
    return gate.few ? `данных мало, сессий ${gate.sessions}` : `${gate.value} (отказов ${gate.refusals}, сессий ${gate.sessions})`;
};

/** The window and the version of the base: numbers of another one are not compared in silence. */
const baseLine = ({ window: { since, until }, report }) =>
    `- база: с ${since ?? 'начала'} по ${until ?? 'сегодня'}, версия ${or(report)}${report === VERSION ? '' : ' — числа разных версий несравнимы'}`;

function print({ window, milestone, rows, missing, refusals, gate, entry, base, unpriced }) {
    console.log(
        `Отчёт серии, версия ${VERSION}: с ${window.since ?? 'начала'} по ${window.until ?? 'сегодня'}, веток полного хода ${rows.length}`
    );
    console.log('Веха серии');
    for (const { key, value, limit, passed, base: before } of milestone) {
        const show = key === 'dollars' ? money : String;
        const verdict = passed === null ? NONE : passed ? 'прошло' : 'нет';
        console.log(`- ${NUMBERS[key]}: ${or(value, show)}, порог ${or(limit, show)} — ${verdict}; в базе ${or(before, show)}`);
    }
    if (base) console.log(baseLine(base));
    if (base?.note) console.log(`- ${base.note}`);
    console.log(`Вход в сессию: ${or(entry, ({ chars, commit, day }) => `${chars} знаков на ${commit}, ${day}`)}`);
    console.log(`Отказы шлюза правил на сессию: в базе ${gateText(gate.base)}; после ${RELEASE.split('@')[1]} ${gateText(gate.after)}`);
    console.log('Ветки полного хода');
    rows.forEach((row) => console.log(branchLine(row)));
    for (const row of missing) console.log(`${branchLine(row)} — нет в журналах${row.note ? `: ${row.note}` : ''}`);
    console.log(
        `Отказы: на этих ветках ${refusals.full}, на других ветках задач ${refusals.tasks}, вне задач ${refusals.outside}, всего ${refusals.total}`
    );
    if (unpriced.length > 0) console.log(`Ответов без цены: ${unpriced.map(([model, count]) => `${model} ${count}`).join(', ')}`);
}

async function main(argv) {
    const args = parseArgs(argv);
    const base = baseOf(args.base);
    const from = args.since ? Date.parse(`${args.since}T00:00:00`) : -Infinity;
    const to = args.until ? Date.parse(`${args.until}T23:59:59.999`) : Infinity;
    const tagged = await git('log', '-1', '--format=%cI', `refs/tags/${RELEASE}`);
    const days = [...(args.since ? ['--since', args.since] : []), ...(args.until ? ['--until', args.until] : [])];
    const [{ window, after }, answer, entry] = await Promise.all([
        collect(from, to, tagged ? Date.parse(tagged) : null),
        tool('session-time.mjs', '--copies', '--cost', '--json', ...days),
        entryNow(),
    ]);
    if (answer === null) fail('session-time.mjs gives no money for this window');
    const { cost } = JSON.parse(answer);
    const rows = await Promise.all(
        window.rows.map(async (row) => {
            const { total: dollars = null, owner = null } = cost.perBranch[row.branch] ?? {};
            return { ...row, dollars, owner, ...(await historyOf(row.branch)) };
        })
    );
    const numbers = numbersOf({ ...window, rows });
    const span = { since: args.since, until: args.until };
    if (args.writeBase) {
        const head = { report: VERSION, window: span, numbers, gate: window.gate, sessions: window.sessions };
        writeFileSync(args.writeBase, [head, ...rows].map((row) => `${JSON.stringify(row)}\n`).join(''));
        return;
    }
    const isBaseWindow = base && base.window.since === args.since && base.window.until === args.until;
    const missing = isBaseWindow ? base.branches.filter(({ branch }) => !rows.some((row) => row.branch === branch)) : [];
    const report = {
        version: VERSION,
        window: span,
        milestone: milestoneOf(numbers, base?.numbers),
        rows,
        missing,
        refusals: window.refusals,
        gate: { base: base?.gate ? gateOf(base.gate) : null, after: after ? gateOf(after.gate) : null },
        entry,
        base: base && { report: base.report, window: base.window, numbers: base.numbers, note: base.note },
        unpriced: Object.entries(cost.unpriced).filter(([model]) => model !== '<synthetic>'),
    };
    if (args.json) console.log(JSON.stringify(report));
    else print(report);
}

await main(process.argv.slice(2));
