#!/usr/bin/env node
// rt-kit v0.43.0 · checks/fork.mjs · 9e839e15608d · правится надстройкой, не здесь
/**
 * The fork decider: a choice the executor would otherwise bring to the owner is closed by written
 * rules, and the line of the decision goes into the decisions of the progress.
 *
 *   node fork.mjs --question '<q>' --option '<a>' --option '<b>'
 *       (--reversible | --kind irreversible|outward|money)
 *       [--by owner|law|mission '<quotation>' --pick '<option>'] [--undo '<option>=<minutes>']...
 *       [--progress <file>] [--dry]
 *   node fork.mjs --window '<tool_input of a question window>' (--reversible | --kind ...) [--progress <file>] [--dry]
 *
 * The rules go in order, as rows: the owner's word picks its option for any sign; an irreversible,
 * outward or money fork without it is postponed; a law or the mission picks its option; otherwise the
 * option cheaper to redo; at equal cost the recommended one. A window takes the one sign of the call for
 * all its questions and no ground: a question naming an outward act is postponed, any other reversible
 * one takes its recommended option. The owner's word must share a word with the question. Anything else
 * is a refusal — the decider never guesses. A quotation of at least four words is looked up word for
 * word only where its author wrote it: the owner's in «The owner request» of the grill of the branch
 * and in the «Слово владельца» paragraph of the plan of its epic, a law in the laws, the mission in
 * the missions. Consumers call the command: the check of a quotation lives only here.
 *
 * Prints the answer as JSON; exit 0 for a pick or a postponement, 2 for a refusal.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SIGNS = ['reversible', 'irreversible', 'outward', 'money'];
const OUTWARD = new RegExp(
    [
        '\\b(push(es|ed|ing)?|publish\\w*|releas(e|es|ed|ing)|deploy\\w*|pay(s|ing|ment)?|delet\\w*|send(s|ing)?|merg(e|es|ed|ing)',
        'drop|reset|force|upload\\w*|buy\\w*|rebase\\w*|migrat\\w*|npm (publish|i|install)|tag|issue|slack|jira|pr)\\b',
        '(?<!\\p{L})(запуш|отправ|публик|опубл|выпус|выложи|оплат|куп[ия]|удал|слия|влит|влей|залит|залей|сброс|перезапис|миграц|закры|напис\\p{L}* в)',
    ].join('|'),
    'iu',
);
const RECOMMENDED = /\(Recommended\)/i;
const MIN_WORDS = 4;
const stems = (text) => new Set((text.toLowerCase().match(/\p{L}{5,}/gu) ?? []).map((w) => w.slice(0, 5)));
const shares = (a, b) => [...stems(a)].some((s) => stems(b).has(s));

const refuse = (missing) => ({ decision: 'refuse', missing });
const picked = (option, reason, cost) => ({ decision: 'pick', option, reason, cost });
const postponed = (reason) => ({ decision: 'postpone', reason });
const outward = (f) => OUTWARD.test([f.question, ...f.options].join(' '));
const costOf = (f, option) => (Number.isFinite(f.undo[option]) ? `${f.undo[option]} мин переделки` : 'неизвестна');

/** The rows of the choice, in order; the first that answers wins. */
const ROWS = [
    (f) => (SIGNS.includes(f.sign) && !f.signs ? null : refuse('один признак развилки: --reversible или --kind irreversible|outward|money')),
    (f) => (flat(f.question) ? null : refuse('вопрос')),
    (f) => (f.options.length < 2 || f.options.some((o) => /\n/.test(o)) ? refuse('хотя бы два варианта, каждый в одну строку') : null),
    (f) => (f.multi ? refuse('окно с одним выбором: несколько ответов решатель не выбирает') : null),
    (f) => (f.pick && !f.ground ? refuse('основание выбора --by для --pick') : null),
    (f) => (Object.values(f.undo).some((m) => !Number.isFinite(m)) ? refuse('цена переделки целым числом минут') : null),
    (f) => (f.pick && !f.options.includes(f.pick) ? refuse(`вариант «${f.pick}» есть среди вариантов`) : null),
    (f) => (f.ground && !f.ground.found ? refuse(`цитата (${f.ground.kind}) не короче ${MIN_WORDS} слов, найденная там, где её пишет автор`) : null),
    (f) => (f.ground?.kind === 'owner' && !shares(f.ground.quote, `${f.question} ${f.pick}`) ? refuse('слово владельца о том же, о чём вопрос: общее слово цитаты и вопроса') : null),
    (f) => (f.ground && !f.pick ? refuse('вариант, который выбирает основание: --pick') : null),
    (f) => {
        if (f.sign !== 'reversible' || !outward(f)) return null;
        return f.window ? postponed('вопрос окна называет внешнее действие, слова владельца нет: ждёт его при планировании') : refuse('«обратимо» у вопроса или варианта с внешним действием');
    },
    (f) => (f.ground?.kind === 'owner' ? picked(f.pick, `слово владельца: «${f.ground.quote}» (${f.ground.file})`, costOf(f, f.pick)) : null),
    (f) => (f.sign !== 'reversible' ? postponed(`${f.sign}, слова владельца нет: ждёт его при планировании`) : null),
    (f) => (f.ground && !Number.isFinite(f.undo[f.pick]) ? refuse('цена переделки выбранного варианта: --undo') : null),
    (f) => (f.ground ? picked(f.pick, `${f.ground.kind === 'law' ? 'закон' : 'миссия'}: «${f.ground.quote}» (${f.ground.file})`, costOf(f, f.pick)) : null),
    (f) => {
        if (!f.options.every((o) => Number.isFinite(f.undo[o]))) return null;
        const least = Math.min(...f.options.map((o) => f.undo[o]));
        const cheapest = f.options.filter((o) => f.undo[o] === least);
        const one = cheapest.length === 1 ? cheapest[0] : cheapest.find((o) => RECOMMENDED.test(o));
        if (!one) return refuse('при равной цене переделки — рекомендуемый вариант');
        return picked(one, cheapest.length === 1 ? 'дешевле переделать' : 'цена переделки равна, рекомендуемый вариант', costOf(f, one));
    },
    (f) => {
        const one = f.window ? f.options.find((o) => RECOMMENDED.test(o)) : null;
        if (one) return picked(one, 'окно без цены переделки: рекомендуемый вариант его автора', 'неизвестна');
        return refuse('основание (--by) или цена переделки каждого варианта (--undo)');
    },
];

/** The answer for a fork whose quotation is already looked up; reads no disk. */
function decideFork(fork) {
    for (const row of ROWS) {
        const answer = row(fork);
        if (answer) return answer;
    }
    return refuse('ответ');
}

const flat = (text) => text.replace(/\s+/g, ' ').trim();
const mds = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => join(dir, f)) : []);
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const section = (text, head) => text.split(/^## /m).find((part) => part.startsWith(head)) ?? '';

/** The texts where the author of the ground writes it: [{ file, text }]. */
function sourcesOf(kind, branch, root) {
    if (kind === 'law') return mds(join(root, 'docs/constitution')).map((file) => ({ file, text: read(file) }));
    if (kind === 'mission') return [{ file: join(root, 'docs/product/missions.md'), text: read(join(root, 'docs/product/missions.md')) }];
    const grill = join(root, 'docs/tasks', branch, 'grill.md');
    const task = branch.match(/^[A-Z]+-\d+/)?.[0];
    const epics = mds(join(root, 'docs/plans')).filter((file) => task && new RegExp(`^\\|[^|]*\\|\\s*${task}\\b`, 'm').test(read(file)));
    const words = epics.map((file) => ({ file, text: read(file).split(/\n\s*\n/).filter((p) => /^Слово владельца/.test(p)).join('\n') }));
    return [{ file: grill, text: section(read(grill), 'The owner request') }, ...words];
}

function lookUp(ground, branch, root) {
    const want = flat(ground.quote);
    if (want.split(' ').length < MIN_WORDS || !['owner', 'law', 'mission'].includes(ground.kind)) return { ...ground, found: false };
    const hit = sourcesOf(ground.kind, branch, root).find(({ text }) => flat(text).includes(want));
    return { ...ground, found: Boolean(hit), file: hit ? basename(hit.file) : null };
}

/** The line of the decision for the progress. */
export function lineOf(fork, answer, day) {
    const head = answer.decision === 'pick' ? `${answer.option} (fork.mjs)` : 'отложено (fork.mjs)';
    const cost = answer.decision === 'pick' ? ` Цена ошибки: ${answer.cost}.` : '';
    return flat(`- **${day}: ${head}** — ${answer.reason}. Вопрос: «${fork.question}». Признак: ${fork.sign}${fork.window ? ', окно' : ''}.${cost}`);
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
    const fork = { question: '', options: [], sign: null, signs: false, ground: null, pick: null, undo: {}, window: false, multi: false };
    const sign = (value) => {
        if (fork.sign !== null) fork.signs = true;
        fork.sign = value;
    };
    const opts = { progress: null, dry: false, window: null };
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
        else if (a === '--window') {
            const input = JSON.parse(argv[++i] ?? '{}');
            opts.window = (input.questions ?? []).map((q) => ({ question: q.question ?? '', options: (q.options ?? []).map((o) => o.label ?? ''), multi: q.multiSelect === true }));
        }
    }
    // A window takes the sign of the call and nothing else: a ground or a pick would close every question at once.
    const forks = opts.window?.map((q) => ({ ...fork, ...q, ground: null, pick: null, undo: {}, window: true })) ?? [fork];
    return { forks, opts };
}

function main(argv) {
    let parsed;
    try {
        parsed = parse(argv);
    } catch {
        console.error('fork: the window is not JSON; no line is written');
        return 2;
    }
    const { forks, opts } = parsed;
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
    const answers = forks.map((f) => (f.ground ? { ...f, ground: lookUp(f.ground, branch, root) } : f)).map((f) => ({ fork: f, answer: decideFork(f) }));
    const refused = answers.find(({ answer }) => answer.decision === 'refuse');
    if (refused || answers.length === 0) {
        console.log(JSON.stringify(refused?.answer ?? refuse('вопрос')));
        console.error(`fork: no decision — needed: ${refused?.answer.missing ?? 'вопрос'}; no line is written`);
        return 2;
    }
    const now = new Date();
    const day = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}`;
    const lines = answers.map(({ fork, answer }) => lineOf(fork, answer, day));
    if (!opts.dry) writeFileSync(progress, lines.reduce(insert, readFileSync(progress, 'utf8')));
    const out = answers.map(({ answer }, i) => ({ ...answer, line: lines[i] }));
    console.log(JSON.stringify(out.length === 1 ? out[0] : out));
    return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(main(process.argv.slice(2)));
