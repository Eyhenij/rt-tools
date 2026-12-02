// rt-kit v0.43.0 · task-flow/measure/text.mjs · 3e352db3d3ba · правится надстройкой, не здесь
/**
 * The reading of the task folder texts shared by the measurers: the sections of the grill, the line
 * of the agreement and the rows of the task footprint. Pure functions of text: the data reaches the
 * measurers through their ports, and this file only reads what they pass.
 */

/** The task folder of a branch, from the root of the tree. */
export function taskFolder(branch) {
    return `docs/tasks/${branch}`;
}

/** The lines of the first `## ` section whose heading is one of the names, or null. */
export function section(text, names) {
    const lines = text.split('\n');
    const start = lines.findIndex((line) => names.some((name) => line.trim() === `## ${name}`));
    if (start < 0) return null;
    const end = lines.findIndex((line, i) => i > start && /^##\s/.test(line));
    return lines.slice(start + 1, end < 0 ? lines.length : end);
}

const meaningful = (line) => {
    const bare = line.replace(/^>\s*/, '').replace(/\*\*/g, '').trim();
    return bare !== '' && !bare.startsWith('<');
};

/** The grill holds the owner's request as a quote and at least one answer. */
export function grillAnswered(text) {
    const request = section(text, ['Просьба владельца', 'The owner request']);
    const answers = section(text, ['Вопросы и ответы', 'Questions and answers']);
    if (!request || !answers) return false;
    return request.some((line) => line.startsWith('>') && meaningful(line)) && answers.some(meaningful);
}

/** A fenced sample and a comment are no line of the grill. */
const SHOWN = /^[ \t]*(`{3,}|~{3,})[\s\S]*?^[ \t]*\1[`~]*[ \t\r]*$|^[ \t]*<!--[\s\S]*?-->/gm;

const TASKS_LINE = /^\*\*(?:Задач в разборе|Tasks of the grill):\*\*[ \t]*(.*)$/gm;

/**
 * The count of tasks the grill names: `{ count, line }`, or `{ why }` where it does not name one. The line
 * stands once and holds a number; the engine and the creating command read it here alone.
 */
export function tasksOfGrill(text) {
    const found = [...text.replace(SHOWN, ' ').matchAll(TASKS_LINE)];
    const lines = found.map((m) => m[1].trim());
    if (lines.length === 0) return { why: 'no line «**Задач в разборе:** <число>» (or «**Tasks of the grill:** <number>»)' };
    if (lines.length > 1) return { why: `${lines.length} lines of the count of tasks` };
    if (!/^[1-9]\d*$/.test(lines[0])) return { why: `the count of tasks is not a number: «${lines[0]}»` };
    return { count: Number(lines[0]), line: found[0][0].trim() };
}

// The forms the code-edit hook `facts-flow.sh:rt_fact_agreement` reads too: both readers take one set.
const PATH_LINE = /^\*\*(Описание фичи|Draft|Драфт|Spec|Спек):\*\*[ \t]*`([^`]+)`/gm;
const REASON_LINE = /^\*\*(?:Описание фичи:\*\*[ \t]*не нужно|Behaviour:\*\*[ \t]*unchanged|Поведение:\*\*[ \t]*не меняется)[ \t]*—[ \t]*(.+)$/gm;

/**
 * The agreement lines of a text: the paths it names, the reasons there is none, and the path the hook
 * takes — the first draft line, else the first spec line.
 */
export function agreementLines(text) {
    const named = [...text.matchAll(PATH_LINE)].filter((m) => !m[2].includes('<'));
    const reasons = [...text.matchAll(REASON_LINE)].map((m) => m[1].trim()).filter((r) => [...r].length >= 3 && !r.startsWith('<'));
    const taken = (named.find((m) => !/^Sp|^Сп/.test(m[1])) ?? named[0])?.[2] ?? null;
    return { paths: named.map((m) => m[2]), reasons, taken };
}

/** The rows of the task footprint: whether the row is marked edited, and the paths it names. */
export function footprintRows(text) {
    const lines = section(text, ['След задачи', 'Task footprint']) ?? [];
    return lines
        .filter((line) => /^\|/.test(line) && !/^\|\s*-/.test(line))
        .map((line) => line.split('|').map((cell) => cell.trim()))
        .filter((cells) => cells.length >= 4)
        .map((cells) => ({
            edited: /\((?:правится|edited)\)/.test(cells[1]),
            paths: [...cells[2].matchAll(/`([^`\s]+)`/g)].map((m) => m[1]).filter((p) => /[/.]/.test(p) && !p.includes('<')),
        }))
        .filter((row) => row.paths.length > 0);
}

/** A changed file lies under the path: the file itself or a file inside the directory. */
export function under(file, path) {
    const bare = path.replace(/\/$/, '');
    return file === bare || file.startsWith(`${bare}/`);
}

/**
 * A changed file touches a footprint path: it lies under the path, or the path names its file or
 * its directories anywhere in it (`flow.js`, `source/`, `fixtures/turn-replay/`), as a row writes it
 * after the directory it belongs to. A mask is unfolded: «*» holds no slash, «**» holds any.
 */
export function touches(file, path) {
    const bare = path.replace(/\/$/, '');
    if (bare.includes('*')) return maskOf(bare).test(file);
    return under(file, path) || `/${file}/`.includes(`/${bare}/`);
}

const maskOf = (path) => {
    const parts = path.split(/(\*\*\/|\*\*|\*)/).map((part) => ({ '**/': '(?:.*/)?', '**': '.*', '*': '[^/]*' })[part] ?? part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp(`(?:^|/)${parts.join('')}(?:/|$)`);
};

/** The word that lifts a mismatch in a line of the decisions or of an own commit. */
export const LIFT = /(?<!\p{L})(?:превышени[ея]|отказ от|overruns?|waived)(?!\p{L})/iu;

/** A text set into a regular expression as itself. */
export const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The items of the texts that may lift: the word of a lift and a reason of two words beside it. */
export function liftLines(texts) {
    const items = (text) => text.split(/\n\s*\n|\n(?=\s*[-*]\s)/).map((item) => item.replace(/\s+/g, ' '));
    return texts.flatMap(items).filter((item) => {
        const reason = item.replace(/`[^`]*`/g, '').replace(new RegExp(LIFT, 'giu'), '').replace(/\d+/g, '');
        return LIFT.test(item) && (reason.match(/\p{L}{2,}/gu) ?? []).length >= 2;
    });
}

/** A line of links lifts a mismatch of links alone: a line with outgoing numbers lifts no other key. */
export const LINKS = /(?:исходящ|outgoing)\D*\d+[*\s]*(?:→|->)[*\s]*\d+/iu;

/** A line names the key whole or by its tail after a `/`: a full path of the plan, a short one of the progress. A
 * directory key is named with its closing slash, so a plain word of the reason never names a folder; an empty
 * tail names nothing. */
export const liftsPath = (item, key) => {
    const folder = key.endsWith('/');
    const parts = key.replace(/\/+$/, '').split('/');
    const tails = parts.map((_, at) => escaped(parts.slice(at).join('/'))).filter(Boolean);
    return tails.length > 0 && new RegExp(`(?:^|[\\s\`(«])(?:${tails.join('|')})${folder ? '/' : ''}(?=[\\s\`),.;:»]|$)`, 'iu').test(item);
};

/** Two lists of steps name the same steps in the same order. */
export function sameSteps(planned, got) {
    return planned.length === got.length && planned.every((p, i) => p.number === got[i].number && p.name === got[i].name);
}
