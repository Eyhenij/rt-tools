// rt-kit v0.48.0 · checks/plan-claims.mjs · 54cb3c9f25f4 · правится надстройкой, не здесь
/**
 * The claims of a plan against a tree: what a plan says about the code before the code, checked by the
 * command that measures it. A claim one command refutes is never shown to the owner.
 *
 *   claimsFault({ text, steps, expect, lines, coupling, taken, callers, scenarios }) → [fault]
 *     a step check that runs a test suite and expects its exit code; a Budget «up to N» below the lines of
 *     the file; a Coupling «was» other than the count; a code file of the footprint row «Code (правится)»
 *     without a coupling number; more absent Modules paths than «new code files: N»; a new scenario number
 *     that already stands; a file that calls a `path:symbol` of Modules outside the footprint; a scenario
 *     number no text names, below the highest of its prefix; a step check `grep -c` over several files.
 *     `callers(path, symbol)` — the files that import the module and name the symbol; `scenarios(prefix)` —
 *     `{ names, highest }` or null; both default to nothing to judge. `lines(path)` — the
 *     lines on the judged tree, null for an absent file; `coupling(path)` — its outgoing links, null where
 *     the command does not read it, undefined where the command did not answer. Every fault starts with
 *     «the check of step» or «the decision of the plan»: the step guard maps both to the fix of the text.
 *   claimsOf({ root, text, sha, steps, expect }) → [fault] — the same on the tree of `sha`, read by git and
 *     by `check-coupling.mjs` of the tree; a tree without the command has its coupling claims unjudged.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { namedOf as couplingNamed } from './coupling-plan.mjs';
import { newScenariosOf } from './flow-decision.mjs';
import { budgetsOf, exact } from './plan-drift.mjs';

const CODE = /\.(?:[mc]?[jt]sx?|sh|py)$/;
/** A suite is run, not named: a runner word before its path, or a test tool. `grep -q x a.test.sh` reads a file. */
const SUITE_PATH = /(?:^|\/)(?:tests?|__tests__|[\w-]*e2e)\/\S+\.(?:sh|[mc]?[jt]s)$|[._](?:test|spec|e2e)\.[mc]?[jt]s$/;
const RUNNER = /^(?:bash|sh|zsh|node(?:\s+--test)?)\s+(?:-\S+\s+)*(\S+)/;
const TOOL = /^(?:(?:pnpm|npm|yarn|npx)\s+(?:exec\s+|run\s+)?(?:-s\s+)?(?:test\b|nx\s+(?:run\s+\S+:)?test\b|jest\b|vitest\b)|nx\s+(?:run\s+\S+:)?test\b|jest\b|vitest\b)/;
const runsSuite = (command) =>
    command
        .split(/&&|\|\||;|\|/)
        .map((part) => part.trim().replace(/^(?:\w+=\S*\s+)+/, ''))
        .some((part) => TOOL.test(part) || SUITE_PATH.test((RUNNER.exec(part)?.[1] ?? '').replace(/^['"]|['"]$/g, '')));
const ticked = (text) => [...text.matchAll(/`([^`]+)`/g)].map(([, one]) => one);
/** A path of the Modules row: the row carries descriptions, so a bare file name in it is no path. */
const slashed = (path) => path.includes('/') && !path.endsWith('/') && !path.includes('*') && !path.includes('<');
const rowOf = (text, names) => text.split('\n').find((line) => new RegExp(`^\\|\\s*(?:${names})\\s*\\|`, 'iu').test(line)) ?? '';
const DECISION = 'the decision of the plan';

/** The paths of the footprint rows of code marked «(правится)». */
function codeOf(text) {
    const footprint = text.split(/^## /m).find((part) => /^(?:Task footprint|След задачи)/u.test(part)) ?? '';
    return footprint
        .split('\n')
        .filter((line) => /^\|\s*(?:Code|Код)\b[^|]*правится/iu.test(line))
        .flatMap((line) => ticked(line.split('|').slice(2).join('|')))
        .filter((path) => exact(path) && CODE.test(path));
}

/** The `path:symbol` references of the Modules row, each with the words that follow it up to the next path. */
function symbolsOf(text) {
    const row = rowOf(text, 'Modules|Модули');
    const refs = [...row.matchAll(/`([^`\s:<>*]+\/[^`\s:<>*]+):([A-Za-z_$][\w$]*)`/g)];
    return refs.map((ref) => {
        const rest = row.slice(ref.index + ref[0].length);
        const next = /`[^`\s]*\/[^`\s]*`/.exec(rest);
        return { path: ref[1], symbol: ref[2], words: next ? rest.slice(0, next.index) : rest };
    });
}

/** The paths the footprint names, in any of its rows. */
const footprintOf = (text) => ticked(text.split(/^## /m).find((part) => /^(?:Task footprint|След задачи)/u.test(part)) ?? '').filter((path) => path.includes('/') || path.includes('.'));
const covers = (named, path) => named.some((one) => one === path || path.startsWith(one.endsWith('/') ? one : `${one}/`));
const TEST_FILE = /(?:\.test\.sh|\.(?:spec|e2e)\.[\w]+)$|(?:^|\/)(?:[\w-]*-e2e|tests?|__tests__)\//;
const LIFT = /calls unchanged|вызовы не меняются/iu;

/** The words of a shell command, quotes taken off; `|`, `||`, `&&` and `;` stand as operator objects. */
function wordsOf(command) {
    const words = [];
    let word = null;
    let quote = null;
    for (let at = 0; at < command.length; at += 1) {
        const ch = command[at];
        if (quote) {
            if (ch === quote) quote = null;
            else word += ch;
        } else if (ch === '\\' && at + 1 < command.length) {
            word = (word ?? '') + command[(at += 1)];
        } else if (ch === "'" || ch === '"') {
            quote = ch;
            word ??= '';
        } else if (/\s/.test(ch)) {
            if (word !== null) words.push(word);
            word = null;
        } else {
            const op = /^(?:\|\||&&|\||;)/.exec(command.slice(at))?.[0];
            if (!op) word = (word ?? '') + ch;
            else {
                if (word !== null) words.push(word);
                word = null;
                words.push({ op });
                at += op.length - 1;
            }
        }
    }
    if (word !== null) words.push(word);
    return words;
}

const REDIRECT = /^(?:\d*|&)(?:<|>>?)/;
const unassigned = (stage) => stage.slice(stage.findIndex((word) => !/^[A-Za-z_]\w*=/.test(word)));

/** Whether a stage is `grep -c` or `git grep -c` that reads more than one file: a count per file, not a sum. */
function countsMany(stage) {
    const words = unassigned(stage);
    const git = words[0] === 'git' && words[1] === 'grep';
    if (!git && !/^[ef]?grep$/.test(words[0] ?? '')) return false;
    let count = false;
    let recursive = false;
    let pattern = false;
    const operands = [];
    let tail = null;
    for (let at = git ? 2 : 1; at < words.length; at += 1) {
        const word = words[at];
        if (word === '--') {
            tail = words.slice(at + 1).filter((one) => !REDIRECT.test(one));
            break;
        }
        // A redirection is no file: `2>&1`, `2>/dev/null`, `< in`, `&> out`; an operator alone takes the next word.
        if (REDIRECT.test(word)) {
            if (/[<>]&?$/.test(word)) at += 1;
        } else if (word.startsWith('--')) {
            count ||= word === '--count';
            recursive ||= /^--(?:dereference-)?recursive$/.test(word);
            if (/^--(?:regexp|file)(?:=|$)/.test(word)) pattern = true;
            if (/^--(?:regexp|file|max-count|after-context|before-context|context)$/.test(word)) at += 1;
        } else if (word.startsWith('-') && word.length > 1) {
            for (let k = 1; k < word.length; k += 1) {
                const flag = word[k];
                count ||= flag === 'c';
                recursive ||= flag === 'r' || flag === 'R';
                if (!'efmABCdD'.includes(flag)) continue;
                pattern ||= flag === 'e' || flag === 'f';
                if (k === word.length - 1) at += 1;
                break;
            }
        } else operands.push(word);
    }
    // `git grep` before `--` takes the pattern and revisions; plain `grep` takes the pattern first.
    const all = [...operands, ...(tail ?? [])];
    const files = git && tail ? tail : pattern ? all : all.slice(1);
    return count && (recursive || files.length > 1 || files.some((file) => /[*?[]/.test(file)) || (git && files.length === 0));
}

/** The `grep -c` over several files in a command, `bash -c '…'` read too, whose counts no `awk` or `paste` adds up. */
function manyCounts(command) {
    const pipelines = [[[]]];
    for (const word of wordsOf(command)) {
        if (typeof word === 'string') pipelines.at(-1).at(-1).push(word);
        else if (word.op === '|') pipelines.at(-1).push([]);
        else pipelines.push([[]]);
    }
    return pipelines.some((stages) =>
        stages.some((stage, at) => {
            const words = unassigned(stage);
            if (/^(?:ba|z)?sh$/.test(words[0] ?? '') && words[1] === '-c' && words[2]) return manyCounts(words[2]);
            return countsMany(stage) && !/^(?:awk|gawk|paste)$/.test(unassigned(stages[at + 1] ?? [])[0] ?? '');
        })
    );
}

/** The simple commands of a check, `bash -c '…'` read too: each a list of words without the assignments before it. */
const simpleOf = (command) => {
    const out = [[]];
    for (const word of wordsOf(command)) typeof word === 'string' ? out.at(-1).push(word) : out.push(Object.assign([], { op: word.op }));
    return out.flatMap((one) => {
        const words = Object.assign(unassigned(one), { op: one.op });
        const inner = /^(?:ba|z)?sh$/.test(words[0] ?? '') && words[1] === '-c' && words[2] ? simpleOf(words[2]) : null;
        return inner ? [Object.assign(inner[0], { op: words.op }), ...inner.slice(1)] : [words];
    });
};
const ROOT = /^(?:\.\/?|\$\{?PWD\}?|\$\(pwd\))$/;
const CLAUDE = /^(?:\.\/)?\.claude\/?$/;

/** A recursive `grep` over the root or `.claude`, or `rg` that reads ignored and hidden directories there: it reaches `.claude/worktrees`. */
export function recursesTree(command) {
    return simpleOf(command).some(([name, ...args]) => {
        const flags = args.filter((word) => word.startsWith('-'));
        const operands = args.filter((word, at) => !word.startsWith('-') && !/^-[ef]$|^--(?:regexp|file)$/.test(args[at - 1] ?? ''));
        if (/^[ef]?grep$/.test(name ?? '')) {
            const recursive = flags.some((word) => /^--(?:dereference-)?recursive$/.test(word) || /^-[a-zA-Z]*[rR]/.test(word));
            const paths = flags.some((word) => /^-[a-zA-Z]*[ef]$|^--(?:regexp|file)/.test(word)) ? operands : operands.slice(1);
            return recursive && (paths.length === 0 || paths.some((path) => ROOT.test(path) || CLAUDE.test(path)));
        }
        if (name !== 'rg') return false;
        const all = flags.some((word) => /^-[a-zA-Z]*uu/.test(word)) || (flags.includes('--hidden') && flags.includes('--no-ignore'));
        const paths = operands.slice(1);
        return paths.some((path) => CLAUDE.test(path) && (all || flags.includes('--no-ignore'))) || (all && (paths.length === 0 || paths.some((path) => ROOT.test(path))));
    });
}

/** The flags a step check passes to a script — `node <script> --x`, `pnpm|npm run <x> -- --x` — that `known` does not find and no `grep` before the call looks for. */
export function unknownFlags(command, known, runsNode = () => true) {
    const simple = simpleOf(command);
    const argsOf = ([name, ...args]) => {
        if (name === 'node') {
            const script = args.findIndex((word, at) => !word.startsWith('-') && !/^(?:-r|--require|--import|--loader|--experimental-loader)$/.test(args[at - 1] ?? ''));
            return script < 0 || args.slice(0, script).some((word) => /^(?:-[ep]|--eval|--print)$/.test(word)) ? [] : args.slice(script + 1);
        }
        // After `--` a flag goes to the script of the package: judged only where that script runs `node <file>` of the tree.
        return /^p?npm$/.test(name ?? '') && args[0] === 'run' && args.includes('--') && runsNode(args[1]) ? args.slice(args.indexOf('--') + 1) : [];
    };
    // A guard counts only before the command it guards and joined to it by `&&`: after `;` or `||` the old script runs anyway.
    const guarded = (flag, at) => simple.slice(0, at).some(([name, ...args], from) => /^[ef]?grep$/.test(name ?? '') && args.includes(flag) && simple.slice(from + 1, at + 1).every((one) => one.op === '&&'));
    const flags = simple.flatMap((words, at) => argsOf(words).filter((word) => /^--[\w-]+/.test(word)).map((word) => [word.split('=')[0], at]));
    return [...new Set(flags.filter(([flag, at]) => !known(flag) && !guarded(flag, at)).map(([flag]) => flag))];
}

/** The table of the claims: each row reads the plan and the numbers of the tree and names what does not hold. */
const ROWS = [
    ({ steps, expect }) =>
        steps
            .filter(({ command, expected }) => command && expected && runsSuite(command))
            .filter(({ expected }) => Object.values(expect).some(({ pattern, compare }) => compare === 'exit' && new RegExp(pattern).test(expected.trim())))
            .map(({ number, command }) => `the check of step ${number} runs a test suite and expects its exit code: a test run is expected by its count of passed tests — ${command}`),
    ({ text, lines }) => {
        const row = rowOf(text, 'Budget|Бюджет');
        // The words of a path run up to the next path in backticks; «не сокращается» («not shrinks») is no shrink.
        const saidOf = (written) => row.slice(row.indexOf(`\`${written}\``) + written.length + 2).split('`')[0];
        return budgetsOf(text)
            .map((budget) => ({ ...budget, written: budget.path, path: budget.path.split(':')[0] }))
            .filter(({ path, written, grows, lines: limit }) => {
                const now = grows ? null : lines(path);
                return now !== null && now > limit && !/(?<!не\s)сокращ|(?<!not\s)shrink/iu.test(saidOf(written));
            })
            .map(({ path, lines: limit }) => `${DECISION} gives \`${path}\` up to ${limit} lines, and the file has ${lines(path)} now: a budget below the file is no claim — raise it, or say the file «сокращается» («shrinks»)`);
    },
    // A tree without the coupling command has no count to refute a number with; a short tail names its one module.
    ({ text, lines, coupling, paths = new Map() }) =>
        [...(coupling.judged === false ? [] : couplingNamed(rowOf(text, 'Coupling|Зацепление'), paths, { pairs: true }))].flatMap(([path, { was }]) => {
            if (lines(path) === null && was !== 0) return [`${DECISION} gives \`${path}\` outgoing ${was} before the work, and no such file stands on the judged tree: name the exact path, or 0 for a new file`];
            const now = lines(path) === null ? 0 : coupling(path);
            if (now === undefined) return [`${DECISION} names coupling of \`${path}\`, and the coupling command did not answer`];
            return now === null || now === was ? [] : [`${DECISION} gives \`${path}\` outgoing ${was} before the work, and the coupling command counts ${now}`];
        }),
    ({ text, lines, coupling, paths = new Map() }) => {
        if (coupling.judged === false) return [];
        const named = couplingNamed(rowOf(text, 'Coupling|Зацепление'), paths);
        return codeOf(text)
            .filter((path) => !named.has(path) && (lines(path) === null || coupling(path) !== null))
            .map((path) => `${DECISION} names \`${path}\` in the footprint of code and gives it no number in the row Coupling: «\`${path}\` outgoing N → M»`);
    },
    ({ text, lines }) => {
        // A plan that makes no claim of new files is judged by the form check, not here.
        const promised = /(?:new code files|новых файлов кода)\s*:\s*(\d+)/iu.exec(rowOf(text, 'Budget|Бюджет'))?.[1];
        const absent = [...new Set(ticked(rowOf(text, 'Modules|Модули')).map((one) => one.split(':')[0]))].filter((path) => slashed(path) && lines(path) === null);
        return promised !== undefined && absent.length > Number(promised) ? [`${DECISION} names ${absent.length} new paths in Modules and promises «new code files: ${promised}»: ${absent.join(', ')}`] : [];
    },
    ({ text, taken = () => false }) =>
        newScenariosOf(rowOf(text, 'Input|Данные'))
            .filter(taken)
            .map((number) => `${DECISION} declares ${number} new, and it already stands as a scenario of the tree: take a free number, or name it as a reference without «новые:» («new:»)`),
    ({ text, callers = () => [] }) => {
        const named = footprintOf(text);
        return symbolsOf(text)
            .filter(({ words }) => !LIFT.test(words))
            .flatMap(({ path, symbol }) =>
                callers(path, symbol)
                    .filter((file) => file !== path && !TEST_FILE.test(file) && !covers(named, file))
                    .map((file) => `${DECISION} changes \`${path}:${symbol}\`, and \`${file}\` calls it outside the footprint: name the file in the footprint, or say «вызовы не меняются» after the symbol`)
            );
    },
    ({ text, scenarios = () => null }) => {
        const prose = text.replace(/`[^`\n]*`/g, '');
        const numbers = [...new Map([...prose.matchAll(/\bSC-([A-Z]+)-(\d+)(?![\d[(])/g)].map(([whole, prefix, n]) => [whole, { prefix, n }])).values()];
        return numbers
            .filter(({ prefix, n }) => {
                const known = scenarios(prefix);
                return known !== null && !known.names.has(n) && Number(n) < known.highest;
            })
            .map(({ prefix, n }) => `${DECISION} names SC-${prefix}-${n}, which no text of the tree names, below the highest number of the prefix: take a free number, or name the scenario that stands`);
    },
    ({ steps }) =>
        steps
            .filter(({ command }) => command && manyCounts(command))
            .map(({ number, command }) => `the check of step ${number} counts with \`grep -c\` over several files, which prints a count per file: use the form \`cat <files> | grep -c\` — ${command}`),
    ({ steps }) =>
        steps
            .filter(({ command }) => command && recursesTree(command))
            .map(({ number, command }) => `the check of step ${number} searches recursively over the root or \`.claude\` and reaches the neighbouring copies in \`.claude/worktrees\`: use \`git grep\` or name a directory below the root — ${command}`),
    ({ steps, flagKnown = () => true, runsNode }) =>
        steps.flatMap(({ number, command }) =>
            (command ? unknownFlags(command, flagKnown, runsNode) : []).map((flag) => `the check of step ${number} passes \`${flag}\`, which no file of the tree but a text names on the plan commit, so the old script runs for real: guard it as \`grep -q -- '${flag}' <script> && ${command}\``)
        ),
];

export function claimsFault(input) {
    return ROWS.flatMap((row) => row(input));
}

/** Whether a tracked file of the commit names the flag, the texts aside: a plan names its own new flag, a setting or a binary names the flags of a tool. */
export const flagKnownAt = (root, sha) => (flag) => gitIn(root)(['grep', '-q', '-w', '-F', '-e', flag, sha, '--', '.', ':!*.md']).status === 0;
const gitIn = (root) => (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/** The outgoing links of the modules on the tree of `sha`: those it changed since from `--base`, the rest by `--module` now. */
function couplingAt(root, sha) {
    const command = join(root, process.env.RT_CHECKS_DIR || 'tools', 'check-coupling.mjs');
    if (!existsSync(command)) return Object.assign(() => null, { judged: false });
    const run = (arg) => spawnSync(process.execPath, [command, arg], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const base = run(`--base=${sha}`);
    const answered = base.status === 0 || base.status === 1;
    const before = new Map([...(base.stdout ?? '').matchAll(/^ {2}(\S+): incoming .*?, outgoing (\d+) → \d+,/gm)].map(([, path, was]) => [path, Number(was)]));
    const known = new Map();
    return (path) => {
        if (!answered) return undefined;
        if (before.has(path)) return before.get(path);
        if (!known.has(path)) {
            const { status, stdout, stderr } = run(`--module=${path}`);
            const links = /^\S+: incoming \d+, outgoing (\d+)/m.exec(status === 0 ? stdout : '')?.[1];
            known.set(path, links !== undefined ? Number(links) : status === 1 && / is not among \d+ read/.test(stderr ?? '') ? null : undefined);
        }
        return known.get(path);
    };
}

/** The file and the text of a `git grep` match line, `<sha>:` taken off. */
const matchOf = (line, sha) => ((rest) => (rest.includes(':') ? { file: rest.slice(0, rest.indexOf(':')), match: rest.slice(rest.indexOf(':') + 1) } : null))(line.startsWith(`${sha}:`) ? line.slice(sha.length + 1) : line);
const nameOf = (path) => ((base) => ({ base, stem: base.replace(/\.[^.]*$/, '') }))(path.split('/').pop());
const add = (map, key, file) => map.set(key, (map.get(key) ?? new Set()).add(file));

/** The callers of every `path:symbol` of Modules by two `git grep` on `sha`: importers by file name, then symbols in them; parts of 500 files. */
function callersAt(git, sha, pairs) {
    const header = new Map();
    let read;
    const load = () => {
        const [importers, symbols] = [new Map(), new Map()];
        const names = [...new Set(pairs.flatMap(({ path }) => Object.values(nameOf(path))))].map((name) => name.replace(/[.[\]()*+?^$|\\{}]/g, '\\$&'));
        const out = names.length ? git(['grep', '-oE', `(from[[:space:]]*|import\\([[:space:]]*)['"][^'"]*/(${names.join('|')})['"]`, sha, '--']).stdout ?? '' : '';
        for (const hit of out.split('\n').map((line) => matchOf(line, sha))) if (/\/[^/'"]+['"]$/.test(hit?.match)) add(importers, /\/([^/'"]+)['"]$/.exec(hit.match)[1], hit.file);
        const files = [...new Set([...importers.values()].flatMap((set) => [...set]))];
        const words = [...new Set(pairs.map(({ symbol }) => symbol))].flatMap((symbol) => ['-e', symbol]);
        for (let at = 0; at < files.length; at += 500) {
            const part = files.slice(at, at + 500).map((file) => `:(literal)${file}`);
            for (const hit of (git(['grep', '-owF', ...words, sha, '--', ...part]).stdout ?? '').split('\n').map((line) => matchOf(line, sha))) if (hit) add(symbols, hit.match, hit.file);
        }
        return { importers, symbols };
    };
    const laid = (file) => header.get(file) ?? header.set(file, /rt-kit v/.test((git(['show', `${sha}:${file}`]).stdout ?? '').split('\n').slice(0, 3).join('\n'))).get(file);
    return (path, symbol) => {
        read ??= load();
        const importing = new Set(Object.values(nameOf(path)).flatMap((name) => [...(read.importers.get(name) ?? [])]));
        return [...(read.symbols.get(symbol) ?? [])].sort().filter((file) => importing.has(file) && !laid(file));
    };
}

/** The form of an expected exit code, where the caller has no model of the forms. */
const EXIT = { exit: { pattern: '^exit (\\d+)$', compare: 'exit' } };

export function claimsOf({ root, text, sha = 'HEAD', steps, expect = EXIT }) {
    const git = gitIn(root);
    const lines = (path) => {
        const shown = git(['show', `${sha}:${path}`]);
        return shown.status === 0 ? (shown.stdout.match(/\n/g) ?? []).length : null;
    };
    const files = (git(['ls-tree', '-r', '--name-only', sha]).stdout ?? '').split('\n').filter(Boolean);
    // A scenario stands as a heading of a `scenarios.md` anywhere in the tree: the numbers of a prefix are shared by its domains.
    const headings = new Set((git(['grep', '-h', '-o', '-E', '^### SC-[A-Z]{2,4}-[0-9]+', sha, '--', '*scenarios.md']).stdout ?? '').match(/SC-[A-Z]{2,4}-\d+/g) ?? []);
    const taken = (number) => headings.has(number);
    const callers = callersAt(git, sha, symbolsOf(text));
    const known = new Map();
    // The numbers any text names, as written: task folders prove no number, and the archive lists the retired ones.
    const scenarios = (prefix) => {
        if (!known.has(prefix)) {
            const tasks = process.env.RT_FLOW_TASKS_DIR || 'docs/tasks';
            const names = new Set();
            const out = git(['grep', '-hoE', `SC-${prefix}-[0-9]+`, sha, '--', '*.md', `:(exclude)${tasks}/`, `:(exclude)${process.env.RT_ARCHIVE_DIR || 'docs/archive'}/`]).stdout ?? '';
            for (const [, n] of out.matchAll(/SC-[A-Z]+-(\d+)/g)) names.add(n);
            known.set(prefix, names.size ? { names, highest: Math.max(...[...names].map(Number)) } : null);
        }
        return known.get(prefix);
    };
    const paths = new Map(files.map((path) => [path, true]));
    const flagKnown = flagKnownAt(root, sha);
    const scripts = (() => { try { return JSON.parse(git(['show', `${sha}:package.json`]).stdout).scripts ?? {}; } catch { return {}; } })();
    const runsNode = (name) => /^node\s+(?!-)\S+\.[cm]?[jt]s\b/.test(scripts[name] ?? '');
    return claimsFault({ text, steps, expect, lines, coupling: couplingAt(root, sha), paths, taken, callers, scenarios, flagKnown, runsNode });
}
