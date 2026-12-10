/**
 * Цена контекста: чем заход платит за слой правил.
 *
 * Проверка длины считает строки одного файла, сводка наблюдений — загрузки и отбития. Сколько
 * весит то, что заход получает целиком, не считает ничто, а окно кончается именно на этом.
 *
 * Считается не файл, а то, что заход получает: описание правила приходит ему полем, а не файлом
 * целиком, и словарь с картой хода — выводом хуков, а не своими исходниками. Вес файла назвал
 * бы не ту цену.
 *
 * Меряется в символах и байтах — тем, что считается на месте, без сети и без платы. Точный счёт
 * токенов живёт у модели и стоит денег; работа его не требует. Цена этого решения названа
 * прямо: число сравнимо только само с собой, и вопрос «дешевле ли та же мысль на другой
 * письменности» этим счётом не решается — в символах письменности равны.
 */
import { Dirent, existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import { IStartOutput, startOutput } from './entry-start.js';
import { readSettings, SETTINGS_LOCAL_PATH, SETTINGS_PATH } from './hooks-map.js';

/** Чем считано. Стоит рядом с числами: снятое иначе с этим несравнимо. */
const COUNTED_BY: string = 'символы и байты, счёт на месте';

/** Строка списка правил и команд по значению `skillOverrides`: что хост показывает заходу. */
const LISTED: Readonly<Record<string, (name: string, description: string) => string>> = {
    on: (name: string, description: string): string => `${name}: ${description}`,
    'name-only': (name: string): string => name,
    'user-invocable-only': (): string => '',
    off: (): string => '',
};

/** Части входа: `CLAUDE.md` корня, правила и команды по `skillOverrides`, роли, ответ хуков старта. */
interface IEntryParts {
    readonly claudeMd: number;
    readonly rules: number;
    readonly agents: number;
    readonly start: number;
}

type TEntryPart = keyof IEntryParts;

export interface IWeighed {
    /** Что взвешено — строкой для человека. */
    readonly what: string;
    /** Сколько в этом символов. */
    readonly chars: number;
    /** Сколько в этом байтов: у кириллицы их вдвое больше, чем символов. */
    readonly bytes: number;
}

/** Вход в работу вместе с весом каждой его части в символах. */
interface IEntry extends IWeighed {
    readonly parts: IEntryParts;
}

export interface ICost {
    /** Чем считано: без этого имени число несравнимо со снятым вчера. */
    readonly countedBy: string;
    /** Что заход получает до первой своей правки. */
    readonly entry: IEntry;
    /** Одно правило вместе со спутником — столько стоит решение, которое его задело. */
    readonly rule: IWeighed;
    /** Все законы, правила и паттерны разом. Ни один заход столько не грузит; число про рост. */
    readonly layer: IWeighed;
}

/** Отказ, который команда печатает вместо чисел: сказано, чего нет. */
export class CostUnavailableError extends Error {
    constructor(reason: string) {
        super(`цену посчитать не на чем: ${reason}`);
        this.name = 'CostUnavailableError';
    }
}

/** Каталог разложенных правил этого дерева. */
function skillsDir(root: string): string {
    return join(root, '.claude', 'skills');
}

/** Каталог законов этого дерева. */
function lawsDir(root: string): string {
    return join(root, 'docs', 'constitution');
}

/** Все файлы разметки под каталогом. Каталога нет — считать нечего, и это не отказ. */
function markdownUnder(dir: string): readonly string[] {
    const found: string[] = [];
    const walk: (current: string) => void = (current: string): void => {
        let entries: readonly Dirent[];
        try {
            entries = readdirSync(current, { withFileTypes: true });
        } catch {
            return;
        }
        for (const entry of entries) {
            const path: string = join(current, entry.name);
            if (entry.isDirectory()) {
                walk(path);
            } else if (entry.name.endsWith('.md')) {
                found.push(path);
            } else {
                continue;
            }
        }
    };
    walk(dir);
    return found;
}

/** Имена разложенных правил. Каталога нет — слой не разложен, и считать нечего. */
function ruleNames(root: string): readonly string[] {
    try {
        return readdirSync(skillsDir(root));
    } catch {
        throw new CostUnavailableError('слой правил в дереве не разложен');
    }
}

/** Значение поля шапки, однострочное или блоком, в одну строку. Поля нет — пусто. */
function fieldOf(text: string, key: string): string {
    const found: RegExpExecArray | null = new RegExp(`^${key}:(.*(?:\\n[ \\t]+.*)*)`, 'm').exec(text);
    return found === null
        ? ''
        : found[1]
              .replace(/^\s*[>|][-+]?/, '')
              .replace(/\s+/g, ' ')
              .trim();
}

/** Строка списка по значению настройки; неизвестное значение хост читает как `on`. */
export function listedRule(name: string, description: string, value: unknown): string {
    const row: (name: string, description: string) => string =
        typeof value === 'string' && Object.hasOwn(LISTED, value) ? LISTED[value] : LISTED['on'];
    return row(name, description);
}

/** Объект настройки или пустой, если по ключу лежит не объект. */
function sectionOf(value: unknown): Readonly<Record<string, unknown>> {
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

/** Обе настройки, местная поверх общей по каждому ключу; сломанный JSON — отказ. */
function settingsOf(root: string): {
    readonly overrides: Readonly<Record<string, unknown>>;
    readonly env: Readonly<Record<string, string>>;
} {
    const layers: readonly Readonly<Record<string, unknown>>[] = [SETTINGS_PATH, SETTINGS_LOCAL_PATH].map(
        (path: string): Readonly<Record<string, unknown>> => {
            const file: string = join(root, path);
            if (!existsSync(file)) {
                return {};
            }
            const parsed: Record<string, unknown> | null = readSettings(readFileSync(file, 'utf8'));
            if (parsed === null) {
                throw new CostUnavailableError(`настройка ${path} не разбирается как JSON`);
            }
            return parsed;
        }
    );
    const merged: (key: string) => Readonly<Record<string, unknown>> = (key: string): Readonly<Record<string, unknown>> =>
        Object.assign(
            {},
            ...layers.map((layer: Readonly<Record<string, unknown>>): Readonly<Record<string, unknown>> => sectionOf(layer[key]))
        );
    const env: readonly [string, string][] = Object.entries(merged('env')).filter(
        (entry: [string, unknown]): entry is [string, string] => typeof entry[1] === 'string'
    );
    return { overrides: merged('skillOverrides'), env: Object.fromEntries(env) };
}

/** Части входа текстами: то, что хост кладёт в заход до первой правки. */
export function entryParts(root: string): Readonly<Record<TEntryPart, readonly string[]>> {
    const { overrides, env } = settingsOf(root);
    const listed: (name: string, file: string) => string = (name: string, file: string): string =>
        listedRule(name, fieldOf(readFileSync(file, 'utf8'), 'description'), overrides[name]);
    const rules: readonly string[] = [
        ...ruleNames(root)
            .map((name: string): readonly [string, string] => [name, join(skillsDir(root), name, 'SKILL.md')])
            .filter(([, file]: readonly [string, string]): boolean => existsSync(file)),
        ...markdownUnder(join(root, '.claude', 'commands')).map((file: string): readonly [string, string] => [basename(file, '.md'), file]),
    ].map(([name, file]: readonly [string, string]): string => listed(name, file));
    const agents: readonly string[] = markdownUnder(join(root, '.claude', 'agents')).map((file: string): string => {
        const text: string = readFileSync(file, 'utf8');
        const tools: string = fieldOf(text, 'tools');
        const listedTools: string = tools === '' ? '' : ' (Tools: ' + tools + ')';
        return `${fieldOf(text, 'name') || basename(file, '.md')}: ${fieldOf(text, 'description')}${listedTools}`;
    });
    const claudeMd: string = join(root, 'CLAUDE.md');
    const start: IStartOutput = startOutput(root, env);
    if (start.failed.length > 0) {
        throw new CostUnavailableError(`хуки старта упали: ${start.failed.join(', ')}`);
    }
    if (start.declared > 0 && start.text === '') {
        throw new CostUnavailableError(`хуков старта ${start.declared}, и ни один не ответил`);
    }
    return { rules, agents, claudeMd: existsSync(claudeMd) ? [readFileSync(claudeMd, 'utf8')] : [], start: [start.text] };
}

/** Что заход получает до первой правки: все части входа одним списком. */
export function entryTexts(parts: Readonly<Record<TEntryPart, readonly string[]>>): readonly string[] {
    return Object.values(parts)
        .flat()
        .filter((text: string): boolean => text.length > 0);
}

/** Правило вместе со спутником — столько стоит одна его загрузка. */
function ruleTexts(root: string, rule: string): readonly string[] {
    const dir: string = join(skillsDir(root), rule);
    if (!existsSync(join(dir, 'SKILL.md'))) {
        throw new CostUnavailableError(`правила «${rule}» в дереве нет`);
    }
    return ['SKILL.md', 'implementation.md']
        .map((name: string): string => join(dir, name))
        .filter((file: string): boolean => existsSync(file))
        .map((file: string): string => readFileSync(file, 'utf8'));
}

/** Весь слой разом: законы, правила и паттерны. Ни один заход столько не грузит. */
function layerTexts(root: string): readonly string[] {
    return [...markdownUnder(lawsDir(root)), ...markdownUnder(skillsDir(root))].map((file: string): string => readFileSync(file, 'utf8'));
}

/** Правило с самым тяжёлым файлом — то, что берётся, когда имя не названо. */
function heaviestRule(root: string): string {
    let heaviest: string = '';
    let weight: number = -1;
    for (const name of ruleNames(root)) {
        const file: string = join(skillsDir(root), name, 'SKILL.md');
        if (!existsSync(file)) {
            continue;
        }
        const size: number = readFileSync(file, 'utf8').length;
        if (size > weight) {
            weight = size;
            heaviest = name;
        }
    }
    if (heaviest === '') {
        throw new CostUnavailableError('слой правил в дереве не разложен');
    }
    return heaviest;
}

/** Вес набора текстов: символы и байты. Байты считаются кодировкой, в которой файлы и лежат. */
export function weigh(what: string, texts: readonly string[]): IWeighed {
    let chars: number = 0;
    let bytes: number = 0;
    for (const text of texts) {
        chars += text.length;
        bytes += Buffer.byteLength(text, 'utf8');
    }
    return { what, chars, bytes };
}

/** Вес входа целиком и по частям. */
function weighEntry(root: string): IEntry {
    const parts: Readonly<Record<TEntryPart, readonly string[]>> = entryParts(root);
    const chars: (part: TEntryPart) => number = (part: TEntryPart): number => weigh(part, parts[part]).chars;
    return {
        ...weigh('вход в работу', entryTexts(parts)),
        parts: { claudeMd: chars('claudeMd'), rules: chars('rules'), agents: chars('agents'), start: chars('start') },
    };
}

/**
 * Печать цены: таблица человеку либо разбор машине.
 *
 * Обе живут здесь, а не в строке запуска: числа кладут в замысел эпика и в разбор закрытой
 * работы, и та половина, что никем не покрыта, расходится с другой молча.
 */
export function costLines(cost: ICost, json: boolean): readonly string[] {
    if (json) {
        return [JSON.stringify(cost, null, 2)];
    }
    const row: (weighed: IWeighed) => string = (weighed: IWeighed): string =>
        `  ${weighed.what.padEnd(34)} ${String(weighed.chars).padStart(9)} симв. ${String(weighed.bytes).padStart(10)} байт`;
    return [`цена контекста — считано: ${cost.countedBy}`, '', row(cost.entry), row(cost.rule), row(cost.layer)];
}

/** Три числа цены: вход в работу, одно правило и весь слой. */
export function costOf(root: string, rule: string | null): ICost {
    const named: string = rule ?? heaviestRule(root);
    return {
        countedBy: COUNTED_BY,
        entry: weighEntry(root),
        rule: weigh(`правило «${named}»`, ruleTexts(root, named)),
        layer: weigh('весь слой', layerTexts(root)),
    };
}
