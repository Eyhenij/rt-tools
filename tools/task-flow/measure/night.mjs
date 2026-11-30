// rt-kit v0.42.3 · task-flow/measure/night.mjs · 943b5d5e522d · правится надстройкой, не здесь
/**
 * The measurer «measure.night» — whether the work runs unattended, by the newest morning list.
 *
 *   current()  `{ list, end, until }` or `{ list, end, order }` while the night runs, otherwise null
 *   over()     the night runs, and the last line of the list says its work ended
 *
 * The head of a list ends at the first row of the table. A line «Автономно до:» there decides alone:
 * the night runs while its moment lies ahead. With no such line the night is declared by words: the
 * first quote «…» of the paragraph «Граница:» is the order, and the night runs while the owner's last
 * word of the record holds it, or the record holds no word. A record that cannot be read is day:
 * there is nothing to compare the order with.
 */

/** The words the last line of a list opens with when the night has no work left. */
const END = 'Работа ночи кончилась';

const headOf = (list) => (list ?? '').split(/^\|/m)[0];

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
const paragraph = (head) => head.match(/^Граница:.*(?:\n(?!\s*$|\p{Lu}[^:«»\n]*:).*)*/mu)?.[0] ?? '';

/** A text as it is compared: breaks, runs of spaces and the case tell nothing apart. */
const plain = (text) => text.replace(/\s+/g, ' ').trim().toLowerCase();

/** The order the head quotes: the first quote of its paragraph, nested quotes included, or ''. */
const orderOf = (head) => (paragraph(head).match(/«((?:[^«»]|«[^«»]*»)*)»/)?.[1] ?? '').replace(/\s+/g, ' ').trim();

function running(found, owner) {
    if (!found) return null;
    const head = headOf(found.text);
    const night = { list: found.path, end: END };
    if (/^Автономно до:/m.test(head)) {
        const until = boundary(found.text, new Date());
        return until ? { ...night, until } : null;
    }
    const order = orderOf(head);
    if (!order || !owner.known()) return null;
    const word = owner.words().at(-1)?.text;
    return word === undefined || plain(word).includes(plain(order)) ? { ...night, order } : null;
}

export function current({ night, owner }) {
    return () => running(night.list(), owner);
}

export function over({ night, owner }) {
    return () => {
        const found = night.list();
        const last = found?.text.split('\n').map((line) => line.trim()).filter(Boolean).at(-1);
        // The line is read first: the record of the conversation is parsed only where it stands.
        return Boolean(last?.startsWith(END)) && running(found, owner) !== null;
    };
}
