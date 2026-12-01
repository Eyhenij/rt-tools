// rt-kit v0.42.4 · task-flow/measure/night.mjs · f69c075b25a4 · правится надстройкой, не здесь
/**
 * The measurer «measure.night» — whether the work runs unattended, by the newest morning list.
 *
 *   current()  `{ list, end, until }` or `{ list, end, order, heard }` while the night runs, otherwise
 *              null; `heard` — the record holds a word of the owner; `endStays` — the end line would
 *              release nothing now
 *   over()     the night runs, and the last line of the list says its work ended
 *
 * The head of a list ends at the first row of the table. A line «Автономно до:» there decides alone:
 * the night runs while its moment lies ahead. With no such line the night is declared by words: the
 * first quote «…» that opens in the paragraph «Граница:» is the order, and the night runs while the
 * owner's last word of the record holds it, or the record holds no word. For `current` a complaint
 * about a stop or a ban on questions after the order keeps the night; for `over` any word without the
 * order ends it. A missing record is day: there is nothing to compare the order with.
 */
import { complains } from './owner.mjs';

/** The words the last line of a list opens with when the night has no work left. */
const END = 'Работа ночи кончилась';

const headOf = (list) => (list ?? '').replace(/\r\n/g, '\n').split(/^\|/m)[0];

/** A moment as the local `ГГГГ-ММ-ДДTЧЧ:ММ`: boundaries compare as text, the way the other guards compare them. */
function localMoment(at) {
    const two = (n) => String(n).padStart(2, '0');
    return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}T${two(at.getHours())}:${two(at.getMinutes())}`;
}

/**
 * The boundary of an autonomous session, from the text of its morning list: `ГГГГ-ММ-ДДTЧЧ:ММ` of the
 * line `Автономно до:` in the head while it lies ahead of `now`, otherwise null. A row of the table
 * that quotes the line is no boundary, and a moment the clock does not have, hour 25 say, is none.
 */
export function boundary(list, now) {
    const until = headOf(list).match(/^Автономно до: *(\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d)\s*$/m)?.[1] ?? null;
    return until && until > localMoment(now) ? until : null;
}

/** The paragraph «Граница:» of a head: up to an empty line or the next field of the head. */
const PARAGRAPH = /^Граница:.*(?:\n(?!\s*$|\p{Lu}[^:«»\n]*:).*)*/mu;

/** A text as it is compared: breaks, runs of spaces and the case tell nothing apart. */
const plain = (text) => text.replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * The order the head quotes: the first quote «…» that opens in the paragraph, read to its own closing
 * mark — nested quotes, an empty line or a field line inside it end nothing; '' with no whole quote.
 */
function orderOf(head) {
    const found = head.match(PARAGRAPH);
    const open = found?.[0].indexOf('«') ?? -1;
    if (open < 0) return '';
    const quote = head.slice(found.index + open);
    let depth = 0;
    for (const { 0: mark, index } of quote.matchAll(/[«»]/g)) {
        depth += mark === '«' ? 1 : -1;
        if (depth === 0) return quote.slice(1, index).replace(/\s+/g, ' ').trim();
    }
    return '';
}

const LETTER = /[\p{L}\p{N}]/u;

/** Whether a word holds the order as whole words: the order «да» is not held by «когда» or «дата». */
function holds(word, order) {
    // No pattern is built of the order: a pattern of a very long quote fails to compile.
    const [text, sought] = [plain(word), plain(order)];
    for (let at = text.indexOf(sought); at >= 0; at = text.indexOf(sought, at + 1)) {
        if (!LETTER.test(text.charAt(at - 1) + text.charAt(at + sought.length))) return true;
    }
    return false;
}

/** `words` of the flow: given, a complaint or a ban on questions is passed over to the word before it. */
function running(found, owner, words) {
    if (!found) return null;
    const head = headOf(found.text);
    const night = { list: found.path, end: END };
    if (/^Автономно до:/m.test(head)) {
        const until = boundary(found.text, new Date());
        return until ? { ...night, until } : null;
    }
    const order = orderOf(head);
    if (!order || !owner.known()) return null;
    const said = owner.words();
    const decides = said.findLast(({ text }) => holds(text, order) || !(words && complains(text, words)));
    // Words that are all complaints and bans give no order: that is day.
    return said.length === 0 || (decides && holds(decides.text, order)) ? { ...night, order, heard: said.length > 0 } : null;
}

export function current({ night, owner }) {
    return (data) => {
        const found = night.list();
        const held = running(found, owner, data?.words);
        // The end line releases only where the night stands without the complaints passed over.
        return held && running(found, owner) === null ? { ...held, endStays: true } : held;
    };
}

export function over({ night, owner }) {
    return () => {
        const found = night.list();
        const last = found?.text.split('\n').map((line) => line.trim()).filter(Boolean).at(-1);
        // The line is read first: the record of the conversation is parsed only where it stands.
        return Boolean(last?.startsWith(END)) && running(found, owner) !== null;
    };
}
