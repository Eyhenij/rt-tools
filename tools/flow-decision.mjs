// rt-kit v0.50.0 · checks/flow-decision.mjs · 00c8ff73c049 · правится надстройкой, не здесь
/**
 * The section «Decision» of a plan: what the plan says about the code before the code. The reading
 * and the judgement take a text alone — no file and no repository.
 *
 * Judged are a row, a place, a number and a suite; the quality is read by the roles. A change that adds
 * no symbol writes one line instead of the table: «No decision: <reason>».
 */
import { namedOf } from './coupling-plan.mjs';

const HEADING = /^##\s+(?:Решение|Decision)\s*$/iu;
const NONE = /^\s*(?:Решения нет|No decision)(?:\s*[:—–-]\s*(.*))?$/iu;
const SYMBOL = /`([^`\s:]+\.\w+|(?:[^`\s:]*\/)?[A-Z]\w*file):((?:--|[#.$\p{L}_])[\p{L}\p{N}_$.#-]*)(?:[<(][^`]*)?`/gu;
const DROPPED = /(?<!\p{L})(?:отброшен[аоы]?|dropped)(?!\p{L})/iu;
/** The word right after the place, or after the list of places it ends. */
const REMOVED = /^(?:(?:,\s*|\s+(?:и|and)\s+)`[^`]+`)*\s+(?:[—–-]\s+|\()?(?:удаля(?:ет|ют)ся|удал[её]н[аоы]?|(?:is|are) removed)(?!\p{L})/iu;
const MOVED = /(?<!\p{L})(?:переезжа(?:ет|ют) в|moves? to)(?!\p{L})/iu;
const LIMIT = /`([^`\s]+)`[^`;]*?(?<!\p{L})(до|плюс|up to|plus)\s+(\d+)/giu;
const NEW_FILES = /(?:новых файлов кода|new code files):\s*(\d+)/iu;
const NEW_DEPENDENCIES = /(?:новых зависимостей|new dependencies):\s*(\d+)/iu;
/** A number, or a range «SC-X-A…SC-X-B», «SC-X-A…B», «SC-X-A–B», «SC-X-A — SC-X-B». */
const SCENARIO = /\bSC-([A-Z]{2,4})-(\d+)(?:\s*(?:…|\.\.\.?|–)\s*(?:SC-([A-Z]{2,4})-)?|\s+—\s+SC-([A-Z]{2,4})-)(\d+)\b|\bSC-([A-Z]{2,4})-(\d+)\b/g;

/** The numbers of a text, every range spelled out; a reversed one, one over 100 numbers or ends of two prefixes give the two ends. */
export function scenariosOf(text) {
    return [...String(text ?? '').matchAll(SCENARIO)].flatMap((m) => {
        if (m[6]) return [`SC-${m[6]}-${m[7]}`];
        const [prefix, from, other, to] = [m[1], Number(m[2]), m[3] ?? m[4] ?? m[1], Number(m[5])];
        if (other !== prefix || to < from || to - from > 100) return [`SC-${prefix}-${from}`, `SC-${other}-${to}`];
        return Array.from({ length: to - from + 1 }, (_, n) => `SC-${prefix}-${from + n}`);
    });
}

/** The numbers a plan declares new: after «новые:» («new:»), up to «;» or the end of the cell. */
export const newScenariosOf = (text) => [...String(text ?? '').matchAll(/(?<!\p{L})(?:новые|new)\s*:([^;|]*)/giu)].flatMap(([, part]) => scenariosOf(part));

const isBlank = (text) => /^<[^<>]+>$/.test(text.trim());
const isReason = (text) => !isBlank(text) && (text.match(/\p{L}{2,}/gu) ?? []).length >= 2;
/** Whether the cell opens with the words «there is none» and gives the reason. */
const isAbsent = (text, words) => isReason(new RegExp(`^(?:${words})\\s*[:—–-]\\s*(.*)$`, 'iu').exec(text)?.[1] ?? '');
/** A suite by its folder or by the last part of its name: `check-specs.mjs` and `test-setup.ts` are none. */
const isSuite = (path) => /(?:^|\/)(?:tests?|__tests__|[\w-]*e2e)\/.*\.(?!mdx?$)\w+$|[._](?:test|spec|e2e)\.\w+$|[a-z](?:Tests?|Spec)\.\w+$/.test(path);
const sentencesOf = (text) => text.split(/<br\s*\/?>|(?<=[.!?])\s+(?=(?:\d+\)\s*)?[*_`«"]*\p{Lu})/u);

/**
 * The symbols of a text: the path, the name and the fate — `dropped` after the word to the end of its
 * sentence, `removed` right before its word, `moved` before the target of its part, otherwise empty.
 */
function symbolsOf(text) {
    return sentencesOf(text).flatMap((sentence) => {
        const cut = sentence.search(DROPPED);
        const [before, after] = cut < 0 ? [sentence, ''] : [sentence.slice(0, cut), sentence.slice(cut)];
        const places = (part, fateOf) =>
            [...part.matchAll(SYMBOL)].map((found) => ({ path: found[1], symbol: found[2], fate: fateOf(part.slice(found.index + found[0].length)) }));
        const kept = (rest) => (REMOVED.test(rest) ? 'removed' : MOVED.test(rest) ? 'moved' : '');
        return [...before.split(';').flatMap((part) => places(part, kept)), ...places(after, () => 'dropped')];
    });
}

/** A point has a dash after its name, opens a sentence or stands after «;» with a capital, and goes on to the end of its sentence or to «dropped». */
function patternsFault({ text }) {
    const absent = isAbsent(text, 'паттерн(?:а|ов) нет|no patterns?');
    const points = sentencesOf(text).flatMap((sentence, nth) =>
        sentence.split(DROPPED)[0].split(';').reduce((found, part, at) => {
            const opens = at === 0 ? !absent || nth > 0 : /^[\s\d)*_`«"-]*\p{Lu}/u.test(part);
            if (opens && /\s[—–]\s+\S/.test(part)) return [...found, part];
            return found.length > 0 ? [...found.slice(0, -1), `${found.at(-1)};${part}`] : found;
        }, []));
    if (points.length === 0) return absent ? null : 'names no pattern: «<name> — `<path>:<symbol>`», or «паттерна нет: <reason>» («no pattern»)';
    const bare = points.find((point) => !symbolsOf(point).some(({ fate }) => fate === ''));
    return bare ? `names no place «\`<path>:<symbol>\`» for «${bare.replace(/^[\s\d)*_`«"-]+/, '').split(/[*_`»"]*\s[—–]\s/)[0]}»` : null;
}

function inputFault({ text, scenarios, suites }) {
    if (isAbsent(text, 'ввода нет|no input')) return null;
    const numberless = isReason(/(?:номера нет|no number)\s*[:—–-]\s*([^;.]*)/iu.exec(text)?.[1] ?? '');
    const lacks = [scenarios.length > 0 || numberless ? '' : 'a scenario number', suites.length > 0 ? '' : 'a test suite in backticks'].filter(Boolean);
    return lacks.length > 0 ? `does not name ${lacks.join(' and ')}; a row without input says «ввода нет: <reason>» («no input»)` : null;
}

function budgetFault({ limits, newFiles, newDependencies }) {
    const lacks = [
        limits.length > 0 ? '' : 'a path with «до N» or «плюс N» («up to N», «plus N»)',
        newFiles !== null ? '' : '«новых файлов кода: N» («new code files: N»)',
        newDependencies !== null ? '' : '«новых зависимостей: N» («new dependencies: N»)',
    ].filter(Boolean);
    return lacks.length > 0 ? `does not name ${lacks.join(', ')}` : null;
}

/** The rows of the decision: the name in both languages and what the cell must hold past two words. */
const ROWS = [
    {
        label: '«Модули» (Modules)',
        name: /^(?:модул|module)/iu,
        fault: ({ symbols }) => (symbols.some(({ path, fate }) => fate !== 'dropped' && !isSuite(path)) ? null : 'names no place «`<path>:<symbol>`»'),
    },
    { label: '«Зависимости» (Dependencies)', name: /^(?:зависимост|dependenc)/iu },
    {
        label: '«Зацепление» (Coupling)',
        name: /^(?:зацеплен|coupling)/iu,
        fault: ({ text }) =>
            namedOf(text).size > 0 || isAbsent(text, 'кода нет|no code') ? null : 'names no number «`<path>` исходящие N → M» («outgoing»), nor «кода нет: <reason>» («no code»)',
    },
    { label: '«Паттерны» (Patterns)', name: /^(?:паттерн|pattern)/iu, fault: patternsFault },
    { label: '«Термины» (Terms)', name: /^(?:термин|term)/iu },
    { label: '«Данные» (Input)', name: /^(?:данны|input)/iu, fault: inputFault },
    { label: '«Границы» (Bounds)', name: /^(?:границ|bound)/iu },
    { label: '«Приоритет» (Priority)', name: /^(?:приоритет|priorit)/iu },
    { label: '«Бюджет» (Budget)', name: /^(?:бюджет|budget)/iu, fault: budgetFault },
];

/** The lines of a text outside its blocks of code. */
const plainLines = (text) => text.replace(/\r\n?/g, '\n').replace(/^[ \t]*(`{3,}|~{3,})[^`\n]*\n[^]*?^[ \t]*\1[`~]*[ \t]*$/gm, '').split('\n');

function rowOf(line) {
    const [name, ...cells] = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/);
    const text = cells.join('|').replaceAll('\\|', '|').trim();
    const tokens = [...text.matchAll(/`([^`\s]+)`/g)].map(([, token]) => token.replace(/:.*$/, ''));
    // The numbers of the budget stand in its row only: another row may quote an example of them.
    const budget = /^(?:бюджет|budget)/iu.test(name.replace(/[*`]/g, '').trim()) ? text : '';
    return {
        name: name.replace(/[*`]/g, '').trim(),
        text,
        symbols: symbolsOf(text),
        limits: [...budget.matchAll(LIMIT)].map(([, path, word, lines]) => ({ path, grows: /плюс|plus/iu.test(word), lines: Number(lines) })),
        newFiles: NEW_FILES.test(budget) ? Number(NEW_FILES.exec(budget)[1]) : null,
        newDependencies: NEW_DEPENDENCIES.test(budget) ? Number(NEW_DEPENDENCIES.exec(budget)[1]) : null,
        suites: tokens.filter(isSuite),
        scenarios: scenariosOf(text),
    };
}

/**
 * The decision of a plan: `state` — `absent`, `twice`, `none` for the one line instead of the table,
 * with its `reason`, and `table`; `rows` — the table as written and what each cell names.
 */
export function decisionRows(text) {
    const lines = plainLines(text);
    const heads = lines.flatMap((line, at) => (HEADING.test(line) ? [at] : []));
    if (heads.length !== 1) return { state: heads.length === 0 ? 'absent' : 'twice', reason: null, rows: [] };
    const rest = lines.slice(heads[0] + 1);
    const end = rest.findIndex((line) => /^##?\s/.test(line));
    const body = end < 0 ? rest : rest.slice(0, end);
    const isRule = (line) => /^\s*\|[\s|:-]+$/.test(line ?? '');
    const rows = body.filter((line, at) => /^\s*\|/.test(line) && !isRule(line) && !isRule(body[at + 1])).map(rowOf);
    const none = body.map((line) => NONE.exec(line)).find(Boolean);
    if (none && !rows.some(({ name }) => ROWS.some((row) => row.name.test(name)))) return { state: 'none', reason: (none[1] ?? '').trim(), rows: [] };
    return { state: 'table', reason: null, rows };
}

/** The paragraph of the cause line in the header — up to the first «##», or in the whole text — from the line to a blank one or the next header line. */
function causeOf(text, whole = false) {
    const head = whole ? plainLines(text) : plainLines(text).slice(0, Math.max(0, plainLines(text).findIndex((line) => /^##\s/.test(line))) || undefined);
    const at = head.findIndex((line) => /^\*\*(?:Причина|Cause):\*\*/iu.test(line));
    if (at < 0) return null;
    const end = head.findIndex((line, n) => n > at && (!line.trim() || /^(?:\*\*[^*]+:\*\*|#)/u.test(line)));
    return head.slice(at, end < 0 ? undefined : end).join(' ').replace(/^\*\*[^*]+:\*\*\s*/u, '');
}

const PATHS = /`([^`\s<>]*\/[^`\s<>:]+\.\w+)(?::[\d-]+)?`/g;
/** The `.md` paths the source of the cause line names, after its first dash: the analyses the roles of an epic read. */
export const causeSources = (text) => [...(causeOf(text) ?? '').split(/(?:^|\s)[—–]\s/).slice(1).join(' — ').matchAll(PATHS)].map(([, path]) => path).filter((path) => path.endsWith('.md'));

/** Why the plan header fails its cause line, or null. The cause stands before the first dash and its source after it: a path with a folder on disk (`exists` answers), «#N», a task key or the owner's word in «». */
export function causeProblem(text, exists, { whole = false } = {}) {
    const cause = causeOf(text, whole);
    if (cause === null) return `the ${whole ? 'grill' : 'plan header'} carries no cause line «**Причина:** <what is broken at the root> — <source>» («**Cause:**»)`;
    const [head, ...rest] = cause.split(/(?:^|\s)[—–]\s/);
    const [tail, paths] = [rest.join(' — '), [...rest.join(' — ').matchAll(PATHS)].map(([, path]) => path)];
    const lost = paths.find((path) => !exists(path));
    if (lost) return `the cause line names \`${lost}\`, and there is no such file on disk`;
    const source = paths.length > 0 || /(?:[Сс]лов[оа] владельца|[Oo]wner['’]s word)[^«»]{0,30}«[^«»<>]+»|(?<![\w&/])#\d+\b|(?<![\w-])[A-Z]{2,}-\d+\b/u.test(tail.replace(/<[^<>]*>/g, ''));
    if (!/\p{L}{2,}/u.test(head) || isBlank(head) || !source) return 'the cause line names no source: the cause stands before the first « — », the source after the first « — » — a path in backticks to a file on disk, «#N», a task key «RT-N», or the owner\'s word in «»; a placeholder is none';
    return null;
}

/** What the decision of a plan does not name, all of it; an empty list — it is complete. */
export function decisionProblems(text) {
    const { state, reason, rows } = decisionRows(text);
    const absent = state === 'absent' ? ['the section «Решение» («Decision») is not there'] : [];
    if (state === 'twice') return ['the section «Решение» («Decision») stands more than once'];
    if (state === 'none') return isReason(reason) ? [] : ['«Решения нет» («No decision») gives no reason in words'];
    const missing = ROWS.filter((row) => !rows.some(({ name }) => row.name.test(name))).map(({ label }) => label);
    const faults = rows.flatMap((row) => {
        const known = ROWS.find(({ name }) => name.test(row.name));
        if (!known) return [];
        const fault = !isReason(row.text) ? 'says nothing; a row that does not apply says why' : known.fault?.(row);
        return fault ? [`the row «${row.name}» ${fault}`] : [];
    });
    return [...absent, ...(missing.length > 0 ? [`no row ${missing.join(', ')}`] : []), ...faults];
}
