/**
 * Разбор документа на разделы `## ` и слияние надстройки проекта с текстом пакета.
 *
 * Пакет везёт общий текст, проект дописывает своё. Заменять файл целиком нельзя — тогда правка
 * пакета до проекта не доедет и этого никто не заметит; не заменять ничего тоже нельзя — общий
 * текст всегда чем-то расходится с местом, куда его положили.
 *
 * Отсюда единица слияния — раздел `## `: он крупнее строки, поэтому слияние не рвёт фразу
 * посередине, и мельче файла, поэтому правка пакета доезжает во все разделы, которых проект не
 * трогал.
 */

/** Раздел документа: заголовок `## …` и всё до следующего заголовка того же уровня. */
export interface ISection {
    /** Строка заголовка целиком, вместе с решётками. */
    readonly heading: string;
    /** Текст под заголовком без краевых пустых строк. */
    readonly body: string;
}

/** Документ: вступление до первого `## ` и разделы по порядку. */
export interface IDocument {
    readonly preamble: string;
    readonly sections: readonly ISection[];
}

const SECTION_HEADING: RegExp = /^##\s+\S/;
/** Ограда блока кода: заголовок внутри неё — часть примера, а не раздел документа. */
const FENCE: RegExp = /^\s*(```|~~~)/;

/**
 * Строки текста вне ограды блоков кода. Строка примера — часть образца, а не утверждение
 * документа о себе: прочитанная наравне с остальными, она заставляет ресурс требовать то, чего
 * он показывает написание.
 */
export function linesOutsideFences(text: string): readonly string[] {
    const kept: string[] = [];
    let fenced: boolean = false;

    for (const line of text.split('\n')) {
        if (FENCE.test(line)) {
            fenced = !fenced;
            continue;
        }
        if (!fenced) {
            kept.push(line);
        }
    }

    return kept;
}

const trimEdges: (lines: readonly string[]) => string = (lines: readonly string[]): string =>
    lines.join('\n').replace(/^\n+/, '').trimEnd();

export function parseDocument(text: string): IDocument {
    const preamble: string[] = [];
    const sections: ISection[] = [];
    let heading: string | null = null;
    let body: string[] = [];
    let fenced: boolean = false;

    const flush: () => void = (): void => {
        if (heading !== null) {
            sections.push({ heading, body: trimEdges(body) });
        }
    };

    for (const line of text.split('\n')) {
        if (FENCE.test(line)) {
            fenced = !fenced;
        }
        if (!fenced && SECTION_HEADING.test(line)) {
            flush();
            heading = line.trimEnd();
            body = [];
            continue;
        }
        if (heading === null) {
            preamble.push(line);
        } else {
            body.push(line);
        }
    }
    flush();

    return { preamble: trimEdges(preamble), sections };
}

export function renderDocument(document: IDocument): string {
    const parts: string[] = document.preamble ? [document.preamble] : [];
    for (const section of document.sections) {
        parts.push(section.body ? `${section.heading}\n\n${section.body}` : section.heading);
    }

    return `${parts.join('\n\n')}\n`;
}

const HEADER_FENCE: string = '---';
const FIELD_START: RegExp = /^([A-Za-z][\w-]*):/;

/** Поле шапки: ключ и его строки — первая с `ключ:` и продолжения под ней. */
interface IField {
    readonly key: string;
    readonly lines: string[];
}

/** Ограда шапки: `---`, хвостовые пробелы и `\r` редактора её не ломают. */
const isFence: (line: string | undefined) => boolean = (line: string | undefined): boolean => line?.trimEnd() === HEADER_FENCE;

/** Шапка `---` в начале строк: её строки и номер закрывающей, или null — шапки нет. */
function headerOf(lines: readonly string[]): { readonly body: readonly string[]; readonly end: number } | null {
    const end: number = isFence(lines[0]) ? lines.findIndex((line: string, at: number): boolean => at > 0 && isFence(line)) : -1;

    return end > 0 ? { body: lines.slice(1, end), end } : null;
}

/** Поля шапки по порядку; строки до первого ключа — пустые и комментарии — идут полем с пустым ключом. */
function fieldsOf(body: readonly string[]): IField[] {
    const fields: IField[] = [];
    for (const line of body) {
        const key: string | undefined = FIELD_START.exec(line)?.[1];
        if (key !== undefined || fields.length === 0) {
            fields.push({ key: key ?? '', lines: [line] });
        } else {
            fields[fields.length - 1].lines.push(line);
        }
    }

    return fields;
}

/** Поля вступления надстройки, которое — одна шапка, или null — вступление с текстом; шапку, которую не понять, — отказ. */
function headerOnlyFields(override: string): IField[] | null {
    const lines: string[] = override.split(/\r?\n/);
    const own: ReturnType<typeof headerOf> = headerOf(lines);
    const loose: string[] = lines.slice(1).filter((line: string): boolean => line.trim() !== '');
    if (isFence(lines[0]) && !own && loose.every((line: string): boolean => FIELD_START.test(line) || /^\s/.test(line))) {
        throw new Error('an override header opens with --- and is never closed');
    }
    if (!own || lines.slice(own.end + 1).some((line: string): boolean => line.trim() !== '')) {
        return null;
    }
    const fields: IField[] = fieldsOf(own.body).filter((field: IField): boolean => field.key !== '');
    const empty: string[] = fields
        .filter((field: IField): boolean => field.lines.length === 1 && /^[A-Za-z][\w-]*:\s*$/.test(field.lines[0]))
        .map((field: IField): string => field.key);
    if (empty.length > 0) {
        throw new Error(`an override header field has no value: ${empty.join(', ')}`);
    }

    return fields;
}

/**
 * Вступление пакета с наложенным вступлением надстройки.
 *
 * Надстройке, которой нужно одно поле шапки — модель роли, — нельзя копировать вводный текст
 * ресурса: копия молча расходится с пакетом. Поэтому вступление из одной шапки сливается с шапкой
 * пакета по полям: одноимённое замещается на месте, новое дописывается в конец шапки, шапка без
 * полей ничего не трогает. Вступление с текстом замещает вступление пакета целиком, как раньше.
 * Отказ, а не молчание, и там, где шапку надстройки не понять: она не закрыта, у поля нет значения,
 * у ресурса нет шапки. Замещение целиком стёрло бы имя роли, и раскладка осталась бы зелёной.
 */
function mergedPreamble(base: string, override: string): string {
    const fields: IField[] | null = headerOnlyFields(override);
    if (!fields) {
        return override || base;
    }
    if (fields.length === 0) {
        return base;
    }

    const baseLines: string[] = base.split(/\r?\n/);
    const theirs: ReturnType<typeof headerOf> = headerOf(baseLines);
    if (!theirs) {
        const keys: string = fields.map((field: IField): string => field.key).join(', ');
        throw new Error(`a header-only override over a resource without a header: ${keys}`);
    }

    const merged: IField[] = fieldsOf(theirs.body);
    for (const field of fields) {
        const at: number = merged.findIndex((one: IField): boolean => one.key === field.key);
        merged.splice(at === -1 ? merged.length : at, at === -1 ? 0 : 1, field);
    }
    const header: string[] = merged.flatMap((field: IField): string[] => field.lines);

    return [HEADER_FENCE, ...header, HEADER_FENCE, ...baseLines.slice(theirs.end + 1)].join('\n');
}

/**
 * Текст пакета с наложенной надстройкой проекта.
 *
 * Три случая, и нужны все три: совпавший заголовок **замещает** раздел пакета, новый —
 * **дописывается** в конец, пустой — **снимает** раздел. Без снятия проект не мог бы отказаться
 * от общего раздела иначе, чем правкой разложенного файла, а такая правка теряется на следующем
 * же `sync`.
 *
 * Вступление надстройки замещает вступление пакета, только если оно не пустое: у надстройки,
 * правящей один раздел, вступления нет вовсе. Вступление из одной шапки `---` сливается с шапкой
 * пакета по полям — `mergedPreamble`.
 */
export function mergeDocuments(base: IDocument, override: IDocument | null): IDocument {
    if (!override) {
        return base;
    }

    const byHeading: Map<string, ISection> = new Map();
    for (const section of override.sections) {
        byHeading.set(section.heading, section);
    }

    const taken: Set<string> = new Set();
    const sections: ISection[] = [];

    for (const section of base.sections) {
        const replacement: ISection | undefined = byHeading.get(section.heading);
        if (!replacement) {
            sections.push(section);
            continue;
        }
        taken.add(section.heading);
        if (replacement.body) {
            sections.push(replacement);
        }
    }

    for (const section of override.sections) {
        if (!taken.has(section.heading) && section.body) {
            sections.push(section);
        }
    }

    return { preamble: mergedPreamble(base.preamble, override.preamble), sections };
}
