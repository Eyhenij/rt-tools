// rt-kit v0.44.0 · checks/plan-claims.mjs · 5ce5cd43060f · правится надстройкой, не здесь
/**
 * The claims of a plan against a tree: what a plan says about the code before the code, checked by the
 * command that measures it. A claim one command refutes is never shown to the owner.
 *
 *   claimsFault({ text, steps, expect, lines, coupling }) → [fault]
 *     a step check that runs a test suite and expects its exit code; a Budget «up to N» below the lines of
 *     the file; a Coupling «was» other than the count; a code file of the footprint row «Code (правится)»
 *     without a coupling number; more absent Modules paths than «new code files: N». `lines(path)` — the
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
import { budgetsOf } from './plan-drift.mjs';

const CODE = /\.(?:[mc]?[jt]sx?|sh|py)$/;
const SUITE = /(?:^|[\s/'"])(?:tests?|__tests__|[\w-]*e2e)\/\S+\.(?:sh|[mc]?[jt]s)\b|[._](?:test|spec|e2e)\.[mc]?[jt]s\b|\b(?:pnpm|npm|yarn)\s+(?:run\s+)?(?:-s\s+)?test\b|\bnx\s+(?:run\s+\S+:)?test\b|\bjest\b|\bvitest\b/;
const ticked = (text) => [...text.matchAll(/`([^`]+)`/g)].map(([, one]) => one);
const exact = (path) => path.includes('/') && !path.endsWith('/') && !path.includes('*') && !path.includes('<');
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

/** The table of the claims: each row reads the plan and the numbers of the tree and names what does not hold. */
const ROWS = [
    ({ steps, expect }) =>
        steps
            .filter(({ command, expected }) => command && expected && SUITE.test(command))
            .filter(({ expected }) => Object.values(expect).some(({ pattern, compare }) => compare === 'exit' && new RegExp(pattern).test(expected.trim())))
            .map(({ number, command }) => `the check of step ${number} runs a test suite and expects its exit code: a test run is expected by its count of passed tests — ${command}`),
    ({ text, lines }) => {
        const row = rowOf(text, 'Budget|Бюджет');
        return budgetsOf(text)
            .filter(({ path, grows, lines: limit }) => {
                const now = grows ? null : lines(path);
                const said = row.slice(row.indexOf(`\`${path}\``)).split(/;|`\s*[,|]/)[0] ?? '';
                return now !== null && now > limit && !/сокращ|shrink/iu.test(said);
            })
            .map(({ path, lines: limit }) => `${DECISION} gives \`${path}\` up to ${limit} lines, and the file has ${lines(path)} now: a budget below the file is no claim — raise it, or say the file «сокращается» («shrinks»)`);
    },
    ({ text, lines, coupling }) =>
        [...couplingNamed(rowOf(text, 'Coupling|Зацепление'), new Map(), { pairs: true })].flatMap(([path, { was }]) => {
            const now = lines(path) === null ? 0 : coupling(path);
            if (now === undefined) return [`${DECISION} names coupling of \`${path}\`, and the coupling command did not answer`];
            return now === null || now === was ? [] : [`${DECISION} gives \`${path}\` outgoing ${was} before the work, and the coupling command counts ${now}`];
        }),
    ({ text, lines, coupling }) => {
        const named = couplingNamed(rowOf(text, 'Coupling|Зацепление'));
        return codeOf(text)
            .filter((path) => !named.has(path) && (lines(path) === null || coupling(path) !== null))
            .map((path) => `${DECISION} names \`${path}\` in the footprint of code and gives it no number in the row Coupling: «\`${path}\` outgoing N → M»`);
    },
    ({ text, lines }) => {
        // A plan that makes no claim of new files is judged by the form check, not here.
        const promised = /(?:new code files|новых файлов кода)\s*:\s*(\d+)/iu.exec(rowOf(text, 'Budget|Бюджет'))?.[1];
        const absent = [...new Set(ticked(rowOf(text, 'Modules|Модули')).map((one) => one.split(':')[0]))].filter((path) => exact(path) && lines(path) === null);
        return promised !== undefined && absent.length > Number(promised) ? [`${DECISION} names ${absent.length} new paths in Modules and promises «new code files: ${promised}»: ${absent.join(', ')}`] : [];
    },
];

export function claimsFault(input) {
    return ROWS.flatMap((row) => row(input));
}

const gitIn = (root) => (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/** The outgoing links of the modules on the tree of `sha`: those it changed since from `--base`, the rest by `--module` now. */
function couplingAt(root, sha) {
    const command = join(root, process.env.RT_CHECKS_DIR || 'tools', 'check-coupling.mjs');
    if (!existsSync(command)) return () => null;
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

/** The form of an expected exit code, where the caller has no model of the forms. */
const EXIT = { exit: { pattern: '^exit (\\d+)$', compare: 'exit' } };

export function claimsOf({ root, text, sha = 'HEAD', steps, expect = EXIT }) {
    const git = gitIn(root);
    const lines = (path) => {
        const shown = git(['show', `${sha}:${path}`]);
        return shown.status === 0 ? (shown.stdout.match(/\n/g) ?? []).length : null;
    };
    return claimsFault({ text, steps, expect, lines, coupling: couplingAt(root, sha) });
}
