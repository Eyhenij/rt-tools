#!/usr/bin/env node
// rt-kit v0.52.0 · checks/fork.mjs · 6bbd049fda87 · правится надстройкой, не здесь
/**
 * The fork decider: a choice the executor would otherwise bring to the owner is closed by written
 * rules, and the line of the decision goes into the decisions of the progress.
 *
 *   node fork.mjs --question '<q>' --option '<a>' --option '<b>'
 *       (--reversible | --kind irreversible|outward|payment)
 *       [--by owner|law|mission|direction '<quotation>' --pick '<option>'] [--undo '<option>=<minutes>']...
 *       [--progress <file>] [--dry]
 *
 * The rules go in order, as rows: the owner's word picks its option for any sign; an irreversible,
 * outward or payment fork without it is postponed; a law, the mission or the direction picks its option; otherwise the
 * option cheaper to redo; at equal cost the recommended one. Anything else is a refusal — the decider
 * never guesses. The sign is the executor's own judgement: the line repeats it next to the question,
 * and a review reads it there.
 *
 * A quotation is a whole sentence of four words at least, looked up only where its author writes it:
 * the owner's in «The owner request» and the answers of «Questions and answers» of the grill of the
 * branch, in the «Слово владельца» paragraph of the plan of its epic and in the knowledge base of the
 * branch — of any branch for a reversible fork; an answer in a window counts at any length, with its
 * question. A law in the laws, the mission in the missions, a line of the direction of the product when
 * its quotation «…» stands among the owner's words and holds most stems of the line. It speaks of the
 * fork: it shares a word with the question, and the owner's word names the picked option; a forbidding
 * word of the owner postpones an irreversible, outward or payment fork. Consumers call the command: the
 * check lives only here.
 *
 * Prints the answer as JSON; exit 0 for a pick or a postponement, 2 for a refusal.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SIGNS = ['reversible', 'irreversible', 'outward', 'payment'];
const RECOMMENDED = /\(Recommended\)/i;
const MIN_WORDS = 4;
const COMMON = new Set(['чтобы', 'котор', 'после', 'перед', 'тольк', 'всего', 'which', 'there', 'their', 'about', 'after', 'befor', 'would', 'shoul']);
const GROUND = { owner: 'слово владельца', law: 'закон', mission: 'миссия', direction: 'направление продукта' };

const flat = (text) => text.replace(/\s+/g, ' ').trim();
const stems4 = (text) => new Set((text.toLowerCase().match(/\p{L}{4,}/gu) ?? []).map((w) => w.slice(0, 4)));
const stems = (text) => new Set((text.toLowerCase().match(/\p{L}{5,}/gu) ?? []).map((w) => w.slice(0, 5)).filter((s) => !COMMON.has(s)));
const shares = (a, b) => [...stems(a)].some((s) => stems(b).has(s));
// An option is named by a word of four letters shared with it: «удаляй» names «удалить».
const names = (quote, option) => [...stems4(option)].some((s) => stems4(quote).has(s));
// Most stems of a line stand in the quotation: the line retells it, not one word of it.
const covers = (quote, line) => [...stems(line)].filter((s) => stems(quote).has(s)).length * 2 >= Math.max(1, stems(line).size);
// A forbidding word: it never picks the act it names.
const FORBIDS = /(^|[^\p{L}])(не|нет|никогда|нельзя|запрещ\p{L}*|never|not|don't|no)(?![\p{L}])/iu;
const refuse = (missing) => ({ decision: 'refuse', missing });
const picked = (option, reason, cost) => ({ decision: 'pick', option, reason, cost });
const postponed = (reason) => ({ decision: 'postpone', reason });
const costOf = (f, option) => (Number.isFinite(f.undo[option]) ? `${f.undo[option]} мин переделки` : 'неизвестна');

/** The rows of the choice, in order; the first that answers wins. */
const ROWS = [
    (f) => (SIGNS.includes(f.sign) && !f.signs ? null : refuse('one sign of the fork: --reversible or --kind irreversible|outward|payment')),
    (f) => (flat(f.question) ? null : refuse('a question')),
    (f) => (f.options.length < 2 || f.options.some((o) => /\n/.test(o) || !flat(o)) ? refuse('two options at least, each on one line') : null),
    (f) => (f.pick && !f.ground ? refuse('a ground --by for --pick') : null),
    (f) => (f.ground && !f.pick ? refuse('the option the ground picks: --pick') : null),
    (f) => (f.pick && !f.options.includes(f.pick) ? refuse(`the option «${f.pick}» among the options`) : null),
    (f) => (Object.values(f.undo).some((m) => !Number.isFinite(m)) ? refuse('the cost to redo as a whole number of minutes') : null),
    (f) => (f.ground && !f.ground.found ? refuse(`a quotation (${f.ground.kind}): a whole sentence of ${MIN_WORDS} words at least, found where its author writes it`) : null),
    (f) => (f.ground && !shares(f.ground.asked ?? f.ground.quote, f.question) ? refuse('a quotation that speaks of this question: a word shared with it') : null),
    (f) => (f.ground?.kind === 'owner' && f.sign !== 'reversible' && FORBIDS.test(f.ground.quote) ? postponed(`${f.sign}, слово владельца запрещает: ждёт его при планировании`) : null),
    (f) => (f.ground?.kind === 'owner' && !names(f.ground.quote, f.pick) ? refuse("the owner's word naming the act of the picked option") : null),
    (f) => (f.ground?.kind === 'owner' ? picked(f.pick, `слово владельца: «${f.ground.quote}» (${f.ground.file})`, costOf(f, f.pick)) : null),
    (f) => (f.sign !== 'reversible' ? postponed(`${f.sign}, слова владельца нет: ждёт его при планировании`) : null),
    (f) => (f.ground && !Number.isFinite(f.undo[f.pick]) ? refuse('the cost to redo of the picked option: --undo') : null),
    (f) => (f.ground ? picked(f.pick, `${GROUND[f.ground.kind]}: «${f.ground.quote}» (${f.ground.file})`, costOf(f, f.pick)) : null),
    (f) => {
        if (!f.options.every((o) => Number.isFinite(f.undo[o]))) return refuse('a ground (--by) or the cost to redo of every option (--undo)');
        const least = Math.min(...f.options.map((o) => f.undo[o]));
        const cheapest = f.options.filter((o) => f.undo[o] === least);
        const one = cheapest.length === 1 ? cheapest[0] : cheapest.find((o) => RECOMMENDED.test(o));
        if (!one) return refuse('a recommended option among those of equal cost');
        return picked(one, cheapest.length === 1 ? 'дешевле переделать' : 'цена переделки равна, рекомендуемый вариант', costOf(f, one));
    },
];

/** The answer for a fork whose quotation is already looked up; reads no disk. */
function decideFork(fork) {
    for (const row of ROWS) {
        const answer = row(fork);
        if (answer) return answer;
    }
    return refuse('an answer');
}

const mds = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => join(dir, f)) : []);
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
// A section ends at the next heading of any depth: what the executor writes under its own subheading is not the request.
const section = (text, head) => (text.split(/^#{2,} /m).find((part) => part.startsWith(head)) ?? '').replace(/^.*\n/, '');
// The sentences of a text, without quotation marks and list marks: a quotation is one of them whole.
const sentences = (text) =>
    text
        .replace(/^#+ .*$/gm, '')
        .replace(/^\s*(>|[-*]|\d+\.)\s*/gm, '\n')
        .split(/\n\s*\n|(?<=[.!?…])\s+|[«»"„“]/)
        .map((s) => flat(s).replace(/[.!?…]+$/, ''))
        .filter(Boolean);

const BASE = 'docs/product/owner-words';
// A file of the knowledge base: the question of a window is the executor's text, never the owner's quotation; the lines of
// one word are joined, and a window keeps its answer with its question.
const words = (file) => {
    const raw = read(file);
    const windows = [...raw.matchAll(/^Вопрос окна: (.*)\n\n((?:> .*\n?)+)/gm)].map((m) => ({ asked: m[1], answer: flat(m[2].replace(/^> ?/gm, '')).replace(/[.!?…]+$/, '') }));
    return { file, text: raw.replace(/^Вопрос окна:.*$/gm, '').replace(/^> ?/gm, ''), windows };
};
const epicWords = (files) => files.map((file) => ({ file, text: read(file).split(/\n\s*\n/).filter((p) => /^Слово владельца/.test(p)).join('\n') }));
// The grill speaks for the owner in its request and in the answers of its windows; a bold paragraph there is the executor's question.
const grillOf = (branch, root) => {
    const text = read(join(root, 'docs/tasks', branch, 'grill.md'));
    return { file: join(root, 'docs/tasks', branch, 'grill.md'), text: `${section(text, 'The owner request')}\n\n${section(text, 'Questions and answers').replace(/^\*\*(?:(?!\n\s*\n)[\s\S])*?\*\*[ \t]*$/gm, '')}` };
};

/** The texts where the author of the ground writes it: [{ file, text }]. The base of another branch speaks only to a reversible fork. */
function sourcesOf(kind, branch, root, sign) {
    if (kind === 'law') return mds(join(root, 'docs/constitution')).map((file) => ({ file, text: read(file) }));
    if (kind === 'mission') return [{ file: join(root, 'docs/product/missions.md'), text: read(join(root, 'docs/product/missions.md')) }];
    if (kind === 'direction') return [{ file: join(root, 'docs/product/direction.md'), text: read(join(root, 'docs/product/direction.md')) }];
    const task = branch.match(/^[A-Z]+-\d+/)?.[0];
    const epics = mds(join(root, 'docs/plans')).filter((file) => task && new RegExp(`^\\|[^|]*\\|\\s*${task}\\b`, 'm').test(read(file)));
    const base = sign === 'reversible' ? mds(join(root, BASE)) : [join(root, BASE, `${branch}.md`)];
    return [grillOf(branch, root), ...epicWords(epics), ...base.map(words)];
}

/**
 * A line of the direction counts when a quotation «…» on it stands among the owner's words — the base,
 * the grill, any epic plan — and most stems of the line stand in it: a line that retells no quotation is invented.
 */
function directionHolds(text, want, branch, root) {
    const line = text.split('\n').find((l) => sentences(l).includes(want)) ?? '';
    const quotes = [...line.matchAll(/«([^»]+)»/g)].map((m) => flat(m[1]).replace(/[.!?…]+$/, ''));
    const owner = [grillOf(branch, root), ...epicWords(mds(join(root, 'docs/plans'))), ...mds(join(root, BASE)).map(words)];
    return quotes.some((q) => covers(q, want) && owner.some(({ text: t }) => sentences(t).includes(q)));
}

function lookUp(ground, branch, root, sign) {
    const want = flat(ground.quote).replace(/[.!?…]+$/, '');
    const sources = GROUND[ground.kind] ? sourcesOf(ground.kind, branch, root, sign) : [];
    // An answer in a window is short; it counts together with its question, whatever its length.
    const window = ground.kind === 'owner' && sources.flatMap((s) => (s.windows ?? []).map((w) => ({ ...w, file: s.file }))).findLast((w) => w.answer === want);
    if (window) return { ...ground, quote: want, asked: window.asked, found: true, file: relative(root, window.file) };
    if (want.split(' ').length < MIN_WORDS || !GROUND[ground.kind]) return { ...ground, found: false };
    const hit = sources.find(({ text }) => sentences(text).some((s) => s === want));
    const found = Boolean(hit) && (ground.kind !== 'direction' || directionHolds(hit.text, want, branch, root));
    return { ...ground, quote: want, found, file: hit ? relative(root, hit.file) : null };
}

/** The line of the decision for the progress, on one line. */
export function lineOf(fork, answer, day) {
    const head = answer.decision === 'pick' ? `${answer.option} (fork.mjs)` : 'отложено (fork.mjs)';
    const cost = answer.decision === 'pick' ? ` Цена ошибки: ${answer.cost}.` : '';
    return flat(`- **${day}: ${head}** — ${answer.reason}. Вопрос: «${fork.question}». Признак: ${fork.sign}.${cost}`);
}

function insert(text, line) {
    const lines = text.split('\n');
    const start = lines.findIndex((l) => /^## Decisions along the way\b/.test(l));
    if (start < 0) return `${text.replace(/\n*$/, '')}\n\n## Decisions along the way\n\n${line}\n`;
    let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
    if (end < 0) end = lines.length;
    while (end > start + 1 && lines[end - 1].trim() === '') end--;
    lines.splice(end, 0, line);
    return lines.join('\n');
}

function parse(argv) {
    const fork = { question: '', options: [], sign: null, signs: false, ground: null, pick: null, undo: {} };
    const opts = { progress: null, dry: false };
    const sign = (value) => {
        if (fork.sign !== null) fork.signs = true;
        fork.sign = value;
    };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--question') fork.question = argv[++i] ?? '';
        else if (a === '--option') fork.options.push(argv[++i] ?? '');
        else if (a === '--reversible') sign('reversible');
        else if (a === '--kind') sign(argv[++i] ?? null);
        else if (a === '--by') fork.ground = { kind: argv[++i], quote: argv[++i] ?? '' };
        else if (a === '--pick') fork.pick = argv[++i] ?? null;
        else if (a === '--undo') {
            const [option, minutes] = (argv[++i] ?? '').split(/=(?=[^=]*$)/);
            fork.undo[option] = /^\s*\d+\s*$/.test(minutes ?? '') ? Number(minutes) : NaN;
        } else if (a === '--progress') opts.progress = argv[++i];
        else if (a === '--dry') opts.dry = true;
    }
    return { fork, opts };
}

const DEFER = /^отложить шаг (\d+\.\d+)(?: \(Recommended\))?$/;

/**
 * The deferral of a step the decider picked: null for another answer, `{ refuse }` before the approval
 * mark of the plan or two red commits of the step, else `{ marks, number, plan }` to write the record.
 * The record lies beside the marks of the engine, where no shell command and no edit writes.
 */
async function deferralOf(answer, branch) {
    const number = answer.decision === 'pick' ? answer.option.match(DEFER)?.[1] : null;
    if (!number) return null;
    const here = dirname(fileURLToPath(import.meta.url));
    const path = [join(here, 'task-flow/source/marks.mjs'), join(here, '..', 'task-flow/source/marks.mjs')].find((one) => existsSync(one));
    const marks = path ? (await import(pathToFileURL(path).href)).open() : null;
    const plan = marks?.approval(branch)?.fingerprint;
    if (!plan) return { refuse: `a deferral of step ${number} waits for the approval mark of the plan` };
    const red = marks.red(branch, number);
    const heads = red?.plan === plan ? red.heads : [];
    if (heads.length < 2) return { refuse: `the engine measured step ${number} red at ${heads.length} commits of this plan, and a deferral takes two` };
    return { marks, number, plan };
}

async function main(argv) {
    const { fork, opts } = parse(argv);
    const git = (args) => spawnSync('git', args, { encoding: 'utf8' }).stdout?.trim() ?? '';
    // The tree and the branch are taken from git; a stand-in is read only under the test harness.
    const test = process.env.RT_KIT_TEST === '1';
    const root = (test && process.env.RT_FORK_ROOT) || git(['rev-parse', '--show-toplevel']) || process.cwd();
    const branch = (test && process.env.RT_FORK_BRANCH) || git(['branch', '--show-current']);
    const progress = opts.progress ?? join(root, 'docs/tasks', branch, 'progress.md');
    if (!opts.dry && !existsSync(progress)) {
        console.error(`fork: no progress at ${progress}; no decision is taken`);
        return 2;
    }
    if (fork.ground) fork.ground = lookUp(fork.ground, branch, root, fork.sign);
    const answer = decideFork(fork);
    if (answer.decision === 'refuse') {
        console.log(JSON.stringify(answer));
        console.error(`fork: no decision — needed: ${answer.missing}; no line is written`);
        return 2;
    }
    const deferral = await deferralOf(answer, branch);
    if (deferral?.refuse) {
        console.log(JSON.stringify({ decision: 'refuse', missing: deferral.refuse }));
        console.error(`fork: no decision — ${deferral.refuse}; no line is written`);
        return 2;
    }
    const now = new Date();
    const day = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}`;
    const line = lineOf(fork, answer, day);
    if (!opts.dry) writeFileSync(progress, insert(readFileSync(progress, 'utf8'), line));
    if (!opts.dry && deferral) deferral.marks.writeDeferral(branch, deferral.number, { plan: deferral.plan, line });
    console.log(JSON.stringify({ ...answer, line }));
    return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2)).then((code) => process.exit(code));
