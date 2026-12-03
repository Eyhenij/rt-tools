// The engine half of `task-folder-workcopy.test.sh`: one case of a tree with the folder in the working
// copy, run in the root of that tree. The first argument names the case, the second the directory of
// the package assets; the answer is one line the suite compares.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , which, assets] = process.argv;
const load = (path) => import(pathToFileURL(join(assets, 'task-flow', path)).href);
const folderSource = await load('source/folder.mjs');
const marksSource = await load('source/marks.mjs');
const stepsSource = await load('source/steps.mjs');
const frozen = await load('source/frozen.mjs');
const recordsSource = await load('source/records.mjs');
const measure = {
    task: await load('measure/task.mjs'),
    footprint: await load('measure/footprint.mjs'),
    grill: await load('measure/grill.mjs'),
    agreement: await load('measure/agreement.mjs'),
    progress: await load('measure/progress.mjs'),
    folder: await load('measure/folder.mjs'),
    pr: await load('measure/pr.mjs'),
    plan: await load('measure/plan.mjs'),
};
const gitSource = await load('source/git.mjs');
const treeSource = await load('source/tree.mjs');

const BRANCH = 'RT-7-probe';
const FOLDER = `docs/tasks/${BRANCH}`;
const g = (...args) =>
    execFileSync('git', ['-c', 'user.name=probe', '-c', 'user.email=probe@example.com', '-c', 'commit.gpgsign=false', ...args], {
        encoding: 'utf8',
    }).trim();
const write = (path, text) => {
    mkdirSync(join(process.cwd(), path, '..'), { recursive: true });
    writeFileSync(join(process.cwd(), path), text);
};
const commit = (path, text, subject) => {
    write(path, text);
    g('add', path);
    g('commit', '-q', '-m', subject);
};

const PLAN = [
    '# Замысел',
    '',
    '**Draft:** `docs/specs/x/proposed/y/`',
    '',
    '## Task footprint',
    '',
    '| Что | Путь |',
    '| --- | --- |',
    '| Code (правится) | `src/` |',
    '',
    '## Stages',
    '',
    '### 1. Проба',
    '',
    '- **Steps:**',
    '    1. Шаг пробы',
    '       Check: `true` → /ok$/',
    '',
].join('\n');
const GRILL = ['# Разбор', '', '## The owner request', '', '> Сделай пробу.', '', '## Questions and answers', '', '- Да.', ''].join('\n');
const PROGRESS = (mark) => ['# Ход работы', '', '## Steps', '', `- [${mark}] 1.1 Шаг пробы`, ''].join('\n');

// The folder on disk, the approval of the plan as `plan-red` writes it: the frozen copy and the mark.
const marks = marksSource.open();
const dir = marksSource.marksDir();
const lay = (progressMark) => {
    write(`${FOLDER}/grill.md`, GRILL);
    write(`${FOLDER}/plan.md`, PLAN);
    write(`${FOLDER}/progress.md`, PROGRESS(progressMark));
};
const approve = () => {
    const files = frozen.freeze(dir, BRANCH, join(process.cwd(), FOLDER));
    marks.writeApproval(BRANCH, {
        answer: 'Одобряю RT-7',
        branch: BRANCH,
        head: g('rev-parse', 'HEAD'),
        files,
        place: { record: 'r', uuid: 'u' },
    });
};
const ports = () => {
    const git = gitSource.open();
    const tree = treeSource.open();
    const folder = folderSource.of(git, tree, { marks, steps: stepsSource.open(), dir });
    return { git, tree, folder, marks, steps: stepsSource.open(), records: recordsSource.open() };
};
// What the host remembers outlives one run, as the memory of the engine does: kept in a file of the tree.
const MEMORY = join(process.cwd(), '.git', 'walk-remembered');
const remembered = new Set(existsSync(MEMORY) ? readFileSync(MEMORY, 'utf8').split('\n').filter(Boolean) : []);
const host = (card) => ({
    issue: () => card,
    recalled: (key) => remembered.has(key),
    remember: (key) => {
        remembered.add(key);
        writeFileSync(MEMORY, [...remembered].join('\n'));
    },
    remoteContains: () => true,
    pulls: () => [{ reviewers: ['owner'] }],
});

const cases = {
    // SC-AK-2121 — the task is taken by the folder on disk and stays taken without it
    taken() {
        lay(' ');
        const p = ports();
        const taken = measure.task.taken({ ...p, host: host({ open: true, status: 'in-progress' }) });
        const first = taken();
        rmSync(join(process.cwd(), 'docs'), { recursive: true, force: true });
        return `${first} ${taken()} ${g('ls-files', 'docs').length === 0}`;
    },
    // SC-AK-2125 — the footprint counts the commits after the approval head
    footprint() {
        lay(' ');
        commit('src/a.ts', 'export const a = 1;\n', 'feat: до одобрения');
        approve();
        const before = measure.footprint.touched(ports())();
        commit('src/b.ts', 'export const b = 2;\n', 'feat: после одобрения');
        return `${before} ${measure.footprint.touched(ports())()}`;
    },
    // SC-AK-2126 — the measures outlive the folder
    outlive() {
        write('docs/specs/x/proposed/y/spec.md', '# Проба\n');
        lay('x');
        approve();
        marks.writeStep(BRANCH, '1.1', { matched: true });
        rmSync(join(process.cwd(), FOLDER), { recursive: true, force: true });
        const p = ports();
        return [
            measure.grill.written(p)(),
            measure.agreement.named(p)(),
            measure.progress.mirrors(p)(),
            measure.progress.done(p)(),
            p.folder.current(BRANCH, 'plan.md') === PLAN,
        ].join(' ');
    },
    // SC-AK-2127 — the folder is taken apart by its removal, and the work is handed
    archived() {
        lay('x');
        approve();
        marks.writeStep(BRANCH, '1.1', { matched: true });
        const p = ports();
        const kept = measure.folder.archived(p)();
        rmSync(join(process.cwd(), FOLDER), { recursive: true, force: true });
        const q = ports();
        const archive = g('ls-files', 'docs/archive').length > 0;
        return `${kept} ${measure.folder.archived(q)()} ${measure.pr.handed({ ...q, host: host({ open: true, status: 'review' }) })()} ${archive}`;
    },
    // SC-AK-2075 — the exits of the scenario on the tree as it stands, in the order of the states:
    // a digit each, 1 for met. The tree is built by the suite; here it is only measured.
    walk() {
        const p = ports();
        const card = host({ open: true, status: 'in-progress' });
        const plan = planApproved(p);
        return [
            measure.grill.written(p)(),
            measure.agreement.named(p)(),
            measure.task.taken({ ...p, host: card })(),
            plan,
            measure.progress.mirrors(p)(),
            measure.progress.done(p)(),
            measure.footprint.touched(p)(),
            measure.folder.archived(p)(),
            measure.pr.handed({ ...p, host: host({ open: true, status: 'review' }) })(),
        ]
            .map((met) => (met === true ? 1 : 0))
            .join('');
    },
};

function planApproved(p) {
    return measure.plan.approved(p)({ expect: { regex: { pattern: '^/(.*)/$' } } });
}

console.log(cases[which]());
