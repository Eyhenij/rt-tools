#!/usr/bin/env node
// rt-kit v0.43.0 · checks/fork.mjs · 602e1d9b9748 · правится надстройкой, не здесь
/**
 * The fork decider: a choice the executor would otherwise bring to the owner is closed by written
 * rules, and the line of the decision goes into the decisions of the progress.
 *
 *   node fork.mjs --question '<q>' --option '<a>' --option '<b> (Recommended)'
 *       (--reversible | --kind irreversible|outward|money)
 *       [--by owner|law|mission '<quotation>' --pick '<option>'] [--undo '<option>=<minutes>']...
 *       [--progress <file>] [--dry]
 *
 * The rules go in order, as rows: the owner's written word picks its option for any sign; an
 * irreversible, outward or money fork without it is postponed; a law or the mission picks its option;
 * otherwise the option cheaper to redo; at equal cost the recommended one. Anything else is a refusal:
 * the decider never guesses. A quotation is looked up word for word — the owner's in the grill of the
 * branch and the plans of the epics, a law in the laws, the mission in the missions.
 *
 * Prints the answer as JSON; exit 0 for a pick or a postponement, 2 for a refusal.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SIGNS = ['reversible', 'irreversible', 'outward', 'money'];
const OUTWARD = /\b(push|publish|release|deploy|pay|delete|send|merge)\b|отправ|публик|выпуск|оплат|удал|слия|влить/i;
const RECOMMENDED = /\(Recommended\)/i;

const refuse = (missing) => ({ decision: 'refuse', missing });
const picked = (option, reason, cost) => ({ decision: 'pick', option, reason, cost });
const costOf = (fork, option) => (Number.isFinite(fork.undo[option]) ? `${fork.undo[option]} min to redo` : 'unknown');

/** The rows of the choice, in order; the first that answers wins. */
const ROWS = [
    (f) => (SIGNS.includes(f.sign) ? null : refuse('the sign of the fork: --reversible or --kind irreversible|outward|money')),
    (f) => (f.pick && !f.options.includes(f.pick) ? refuse(`the picked option «${f.pick}» is not among the options`) : null),
    (f) => (f.ground && !f.ground.found ? refuse(`the quotation of the ${f.ground.kind} is found nowhere in its source`) : null),
    (f) => (f.ground && !f.pick ? refuse('the option the ground picks: --pick') : null),
    (f) => (f.sign === 'reversible' && OUTWARD.test(f.question) ? refuse('«reversible» on a question that names an outward act') : null),
    (f) => (f.ground?.kind === 'owner' ? picked(f.pick, `the owner's word: «${f.ground.quote}»`, costOf(f, f.pick)) : null),
    (f) => (f.sign !== 'reversible' ? { decision: 'postpone', reason: `${f.sign}, and no word of the owner: waits for it at planning` } : null),
    (f) => (f.ground ? picked(f.pick, `the ${f.ground.kind}: «${f.ground.quote}»`, costOf(f, f.pick)) : null),
    (f) => {
        if (f.options.length === 0 || !f.options.every((o) => Number.isFinite(f.undo[o]))) return null;
        const least = Math.min(...f.options.map((o) => f.undo[o]));
        const cheapest = f.options.filter((o) => f.undo[o] === least);
        const one = cheapest.length === 1 ? cheapest[0] : cheapest.find((o) => RECOMMENDED.test(o));
        if (!one) return refuse('equal cost to redo and no recommended option');
        return picked(one, cheapest.length === 1 ? 'the cheapest to redo' : 'equal cost to redo, the recommended one', costOf(f, one));
    },
    (f) => {
        const one = f.options.find((o) => RECOMMENDED.test(o));
        if (!one) return refuse('a ground (--by), the cost to redo of every option (--undo) or a recommended option');
        return picked(one, 'no ground and no cost to redo, the recommended one', costOf(f, one));
    },
];

/** The answer for a fork: { decision: pick|postpone|refuse, option, reason, cost, missing }. Reads no disk. */
export function decideFork(fork) {
    for (const row of ROWS) {
        const answer = row(fork);
        if (answer) return answer;
    }
    return refuse('an answer');
}

const flat = (text) => text.replace(/\s+/g, ' ').trim();
const texts = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => join(dir, f)) : []);

function sourcesOf(kind, branch, root) {
    if (kind === 'owner') return [join(root, 'docs/tasks', branch, 'grill.md'), ...texts(join(root, 'docs/plans'))];
    if (kind === 'law') return texts(join(root, 'docs/constitution'));
    return [join(root, 'docs/product/missions.md')];
}

function found(kind, quote, branch, root) {
    const want = flat(quote);
    if (want.length === 0 || !['owner', 'law', 'mission'].includes(kind)) return false;
    return sourcesOf(kind, branch, root).some((file) => existsSync(file) && flat(readFileSync(file, 'utf8')).includes(want));
}

/** The line of the decision for the progress. */
export function lineOf(fork, answer, day) {
    const head = answer.decision === 'pick' ? `${answer.option} (fork.mjs)` : 'отложено (fork.mjs)';
    const cost = answer.decision === 'pick' ? ` Цена ошибки: ${answer.cost}.` : '';
    return `- **${day}: ${head}** — ${answer.reason}. Вопрос: «${fork.question}». Признак: ${fork.sign}.${cost}`;
}

function insert(text, line) {
    const lines = text.split('\n');
    const start = lines.findIndex((l) => /^## Decisions along the way\s*$/.test(l));
    if (start < 0) return `${text.replace(/\n*$/, '')}\n\n## Decisions along the way\n\n${line}\n`;
    let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
    if (end < 0) end = lines.length;
    while (end > start + 1 && lines[end - 1].trim() === '') end--;
    lines.splice(end, 0, line);
    return lines.join('\n');
}

function parse(argv) {
    const fork = { question: '', options: [], sign: null, ground: null, pick: null, undo: {} };
    const opts = { progress: null, dry: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--question') fork.question = argv[++i] ?? '';
        else if (a === '--option') fork.options.push(argv[++i] ?? '');
        else if (a === '--reversible') fork.sign = 'reversible';
        else if (a === '--kind') fork.sign = argv[++i] ?? null;
        else if (a === '--by') fork.ground = { kind: argv[++i], quote: argv[++i] ?? '' };
        else if (a === '--pick') fork.pick = argv[++i] ?? null;
        else if (a === '--undo') {
            const [option, minutes] = (argv[++i] ?? '').split(/=(?=[^=]*$)/);
            fork.undo[option] = Number(minutes);
        } else if (a === '--progress') opts.progress = argv[++i];
        else if (a === '--dry') opts.dry = true;
    }
    return { fork, opts };
}

function main(argv) {
    const { fork, opts } = parse(argv);
    const git = (args) => spawnSync('git', args, { encoding: 'utf8' }).stdout?.trim() ?? '';
    const root = process.env.RT_FORK_ROOT || git(['rev-parse', '--show-toplevel']) || process.cwd();
    const branch = process.env.RT_FORK_BRANCH || git(['branch', '--show-current']);
    if (fork.ground) fork.ground.found = found(fork.ground.kind, fork.ground.quote, branch, root);
    const answer = decideFork(fork);
    if (answer.decision === 'refuse') {
        console.log(JSON.stringify(answer));
        console.error(`fork: no decision — missing ${answer.missing}; no line is written`);
        return 2;
    }
    const now = new Date();
    const day = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}`;
    const line = lineOf(fork, answer, day);
    const progress = opts.progress ?? join(root, 'docs/tasks', branch, 'progress.md');
    if (!opts.dry && existsSync(progress)) writeFileSync(progress, insert(readFileSync(progress, 'utf8'), line));
    console.log(JSON.stringify({ ...answer, line }));
    return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(main(process.argv.slice(2)));
