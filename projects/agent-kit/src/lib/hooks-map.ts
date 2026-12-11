/**
 * Карта хуков: чем разложенные гарды подключаются к агенту.
 *
 * Раскладка кладёт файлы, а зовёт их запись в настройке агента — чужом JSON, которым пакет не
 * владеет. Пока о ней молчали, свежее дерево получало два десятка гардов, ни один из которых не
 * срабатывал, и узнавало об этом, когда что-нибудь проходило мимо.
 *
 * Пакет не пишет в чужую настройку сам: файл держит проект, в нём лежит и то, о чём пакет не
 * знает вовсе, а слияние чужого JSON молча теряет несовпавшее. Вместо этого он собирает готовый
 * кусок и проверяет, что он вставлен. Это дешевле и честнее: правку в свою настройку делает тот,
 * кто за неё отвечает.
 *
 * Событие и образец вызова гард несёт сам — строкой `# rt-hook: <событие> <образец>` во второй
 * строке файла. Карта, выписанная отдельным списком, разошлась бы с набором гардов на первом же
 * добавленном, и заметить это было бы нечем: гард просто не звался бы.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Настройка агента, в которой живёт карта. Путь от корня дерева. */
export const SETTINGS_PATH: string = '.claude/settings.json';
/** Местная настройка рядом: её ключи важнее ключей общей. Путь от корня дерева. */
export const SETTINGS_LOCAL_PATH: string = '.claude/settings.local.json';

const DECLARATION: RegExp = /^#\s*rt-hook:\s*(\S+)(?:[ \t]+(\S.*))?$/gm;

/**
 * Сколько секунд гарду нужно на один вызов. Агент убивает хук без поля `timeout` на своём
 * пределе, и убитый гард решения не отдаёт: вызов проходит, как будто гард промолчал.
 */
const TIMEOUT_DECLARATION: RegExp = /^#\s*rt-hook-timeout:\s*(\d+)\s*$/m;

export interface IHookBinding {
    /** Событие агента: `PreToolUse`, `PostToolUse`, `SessionStart`, `Stop`. */
    readonly event: string;
    /**
     * Образец, по которому событие достаётся этому гарду. Пустой у события, которое не про
     * инструмент: завершение хода приходит целиком, и выбирать в нём нечего.
     */
    readonly matcher: string;
    /** Путь разложенного гарда от корня дерева. */
    readonly path: string;
    /** Предел времени, объявленный гардом строкой `# rt-hook-timeout:`, в секундах. */
    readonly timeout?: number;
}

/**
 * Что гард говорит о себе. Молчит — он не подключается к агенту вовсе.
 *
 * Объявлений бывает несколько: гард, который сперва напоминает, а потом отбивает, стоит на двух
 * событиях сразу. Разводить его по двум файлам значило бы держать два разбора одной записи и
 * два места, где правится один порог.
 */
export function bindingsOf(text: string, path: string): readonly IHookBinding[] {
    const declared: RegExpExecArray | null = TIMEOUT_DECLARATION.exec(text);

    return [...text.matchAll(DECLARATION)].map((found: RegExpMatchArray): IHookBinding => ({
        event: found[1],
        matcher: (found[2] ?? '').trim(),
        path,
        ...(declared === null ? {} : { timeout: Number(declared[1]) }),
    }));
}

/**
 * Раздел `hooks` для настройки агента: событие → образец → команда.
 *
 * Гарды с одинаковым образцом внутри события собираются в одну запись — так же, как это пишут
 * руками, и так же, как читает агент.
 */
/** Диспетчер событий: одна запись в настройке вместо списка гардов. Путь от корня дерева. */
export const DISPATCH_PATH: string = '.claude/hooks/dispatch.sh';

/** Предел команды-хука, который приложение берёт без поля `timeout`, в секундах; у ввода владельца свой. */
const appTimeoutOf: (event: string) => number = (event: string): number => (event === 'UserPromptSubmit' ? 30 : 600);

/**
 * Предел записи диспетчера: объявленные пределы гардов события и сверх них умолчание приложения.
 * Диспетчер зовёт гарды по очереди одним хуком: каждый объявивший вправе занять своё целиком, а
 * остальным остаётся умолчание. По истечении предела записи приложение пропускает вызов без ответа.
 * Гард с двумя объявлениями на одном событии считается один раз. Объявленных нет — поля нет.
 */
function timeoutOf(bindings: readonly IHookBinding[], event: string): number | null {
    const declared: Map<string, number> = new Map(
        bindings
            .filter((binding: IHookBinding): boolean => binding.event === event && binding.timeout !== undefined)
            .map((binding: IHookBinding): [string, number] => [binding.path, binding.timeout ?? 0])
    );

    return declared.size ? [...declared.values()].reduce((sum: number, one: number): number => sum + one, appTimeoutOf(event)) : null;
}

/** Запись диспетчера события в настройке: команда с полем предела, если оно есть. */
function dispatchCommand(event: string, timeout: number | null): Record<string, unknown> {
    return { type: 'command', command: `$CLAUDE_PROJECT_DIR/${DISPATCH_PATH} ${event}`, ...(timeout === null ? {} : { timeout }) };
}

/**
 * Стоит ли в настройке диспетчер этого события. Он зовётся с именем события доводом, поэтому
 * найденный путь без довода — не он: так стояла бы запись, зовущая диспетчер на всём подряд.
 */
function dispatchesEvent(text: string, event: string): boolean {
    return text.includes(`${DISPATCH_PATH} ${event}`);
}

/**
 * Кусок настройки агента: по строке на событие, и каждая зовёт диспетчер с именем события.
 *
 * Прежде здесь стоял список гардов — по записи на образец вызова, — и агент запускал каждый
 * своим процессом, подавая всем один и тот же ввод. Восемнадцать гардов на вызове инструмента
 * разбирали его восемнадцать раз; замер дерева, где это считали, дал восемьсот двадцать шесть
 * миллисекунд на вызов против четырёхсот сорока одной после. Образец вызова никуда не делся:
 * его по-прежнему несёт шапка самого гарда, только сверяет его теперь диспетчер, а не агент.
 */
export function hooksSection(bindings: readonly IHookBinding[]): Record<string, unknown> {
    const events: Set<string> = new Set(bindings.map((binding: IHookBinding): string => binding.event));
    const section: Record<string, unknown> = {};

    for (const event of [...events].sort((left: string, right: string): number => left.localeCompare(right))) {
        section[event] = [{ hooks: [dispatchCommand(event, timeoutOf(bindings, event))] }];
    }

    return section;
}

/** Одна команда гарда в настройке агента: событие, путь и образец, под которым она стоит. */
interface ISettingsHook {
    readonly event: string;
    readonly path: string;
    readonly matcher: string;
}

/** Команды одной записи настройки: у всех у них общий образец — он объявлен записью, а не командой. */
function hooksOfRecord(event: string, record: unknown): readonly ISettingsHook[] {
    const asked: unknown = (record as Record<string, unknown> | null)?.['matcher'];
    const matcher: string = typeof asked === 'string' ? asked.trim() : '';
    const commands: unknown = (record as Record<string, unknown> | null)?.['hooks'];
    const found: ISettingsHook[] = [];

    for (const command of Array.isArray(commands) ? commands : []) {
        const line: unknown = (command as Record<string, unknown> | null)?.['command'];

        if (typeof line === 'string') {
            const at: number = line.indexOf('.claude/');

            found.push({ event, matcher, path: at < 0 ? line : line.slice(at) });
        }
    }

    return found;
}

/** Все команды гардов из настройки агента плоским списком. Текст не разбирается — отказ разбора. */
function hooksInSettings(text: string): readonly ISettingsHook[] {
    const settings: unknown = JSON.parse(text);
    const hooks: unknown = (settings as Record<string, unknown> | null)?.['hooks'];
    const found: ISettingsHook[] = [];

    for (const [event, records] of Object.entries((hooks ?? {}) as Record<string, unknown>)) {
        for (const record of Array.isArray(records) ? records : []) {
            found.push(...hooksOfRecord(event, record));
        }
    }

    return found;
}

/** Ключ, которым гард узнаётся: событие и путь вместе — на двух событиях он стоит дважды. */
function keyOf(hook: ISettingsHook): string {
    return `${hook.event} ${hook.path}`;
}

/** Пути гардов, названные в настройке агента этого дерева. Нет файла — ни одного. */
function boundInSettings(root: string): readonly string[] {
    const path: string = join(root, SETTINGS_PATH);
    if (!existsSync(path)) {
        return [];
    }
    let text: string;
    try {
        text = readFileSync(path, 'utf8');
    } catch {
        return [];
    }

    // Сперва разбором: гард, стоящий на двух событиях, подключается к каждому отдельно, и по
    // одному имени файла этого не увидеть — подключённый к первому событию выглядел бы
    // подключённым и ко второму.
    try {
        return hooksInSettings(text).map(keyOf);
    } catch {
        // Настройку дерево вправе держать так, как ему удобно, — вплоть до комментариев, которых
        // JSON не разбирает. Тогда ищется одно: назван ли путь гарда хоть где-нибудь в ней.
        return [...text.matchAll(/\.claude\/hooks\/[\w.-]+\.sh/g)].map((found: RegExpMatchArray): string => found[0]);
    }
}

/**
 * Разложенные гарды, которых в настройке агента нет: они лежат, но их никто не позовёт.
 *
 * Разбор настройки называет пару «событие и путь», а падение назад — один путь. Поэтому
 * подключённым считается и то, и другое: иначе дерево с настройкой, которую не разобрать,
 * получало бы список из всех гардов разом.
 */
export function unboundHooks(bindings: readonly IHookBinding[], root: string): readonly IHookBinding[] {
    const bound: ReadonlySet<string> = new Set(boundInSettings(root));
    const path: string = join(root, SETTINGS_PATH);
    const text: string = existsSync(path) ? readFileSync(path, 'utf8') : '';

    // Событие, отданное диспетчеру, подключает все свои гарды разом: их пути в настройке не
    // стоят вовсе — диспетчер собирает ветки по объявлениям в шапках. Искать там имя каждого
    // гарда значило бы называть неподключённым весь набор.
    return bindings.filter(
        (binding: IHookBinding): boolean =>
            !dispatchesEvent(text, binding.event) && !bound.has(`${binding.event} ${binding.path}`) && !bound.has(binding.path)
    );
}

/**
 * Образцы, под которыми гарды стоят в настройке агента: ключ — «событие и путь».
 *
 * Настройку, которую не разобрать, читать здесь нечем: образец лежит полем объекта, и вынуть его
 * из текста поиском значило бы гадать. Тогда карта пуста, и расхождений не находится ни одного —
 * это честнее, чем назвать расхождением то, чего не прочитали.
 */
function matchersInSettings(root: string): ReadonlyMap<string, string> {
    const path: string = join(root, SETTINGS_PATH);
    if (!existsSync(path)) {
        return new Map();
    }

    try {
        return new Map(
            hooksInSettings(readFileSync(path, 'utf8')).map((one: ISettingsHook): [string, string] => [keyOf(one), one.matcher])
        );
    } catch {
        return new Map();
    }
}

/** Гард, чьё объявление разошлось с образцом, под которым его зовут. */
export interface IMatcherDrift {
    readonly event: string;
    readonly path: string;
    /** Что гард объявляет о себе строкой `# rt-hook:`. */
    readonly declared: string;
    /** Под чем он на самом деле стоит в настройке агента. */
    readonly bound: string;
}

/**
 * Расхождения объявления гарда с образцом, под которым его зовут.
 *
 * Гард, подписанный не на то, что объявляет, хуже неподключённого: снаружи он выглядит
 * работающим — путь его в настройке назван, файл разложен, набор сценариев зелёный, — а вызов,
 * ради которого его тело и написано, до него не доходит никогда. Так гейт правил и разбирал
 * вызовы браузера веткой, которая не исполнялась ни разу: набор звал гард напрямую с
 * подставленным вводом и объявления не читал вовсе.
 *
 * Судятся только подключённые гарды: о неподключённых говорит своя строка, и назвать их дважды
 * значило бы спрятать настоящее расхождение среди повторов.
 */
export function driftedMatchers(bindings: readonly IHookBinding[], root: string): readonly IMatcherDrift[] {
    const bound: ReadonlyMap<string, string> = matchersInSettings(root);
    const drifts: IMatcherDrift[] = [];

    for (const binding of bindings) {
        const key: string = `${binding.event} ${binding.path}`;
        const inSettings: string | undefined = bound.get(key);
        if (inSettings === undefined || inSettings === binding.matcher) {
            continue;
        }
        drifts.push({ event: binding.event, path: binding.path, declared: binding.matcher, bound: inSettings });
    }

    return drifts;
}

/** Отступ настройки: тот, которым она написана. Угаданный переписал бы файл целиком. */
export function indentOf(text: string): number {
    const found: RegExpExecArray | null = /^([ \t]+)"/m.exec(text);

    return found === null ? 2 : found[1].length;
}

/** Настройка целиком либо `null`, если её не разобрать. Комментарии дерева JSON не читает. */
export function readSettings(text: string): Record<string, unknown> | null {
    try {
        const parsed: unknown = JSON.parse(text);

        return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
    } catch {
        return null;
    }
}

/** Что запись объявления сделала с настройкой дерева. */
export interface IBindResult {
    /** События, записи на которые дописаны. Пусто — настройка уже звала диспетчер на всё. */
    readonly added: readonly string[];
    /**
     * Осталась ли настройка нетронутой не потому, что дописывать было нечего. Настройку, которую
     * не разобрать, пакет не правит: дерево вправе держать её с комментариями, а переписанная
     * своим разбором она их теряет молча.
     */
    readonly unreadable: boolean;
    /**
     * Диспетчера нет на диске: записывать вызов некуда. Настройка, зовущая отсутствующий файл,
     * хуже отсутствующей записи — снаружи она выглядит работающей.
     */
    readonly missing: boolean;
    /**
     * Стоящие записи диспетчера с пределом меньше нужного событию. Запись не переписывается, а
     * называется: поле дописывает дерево.
     */
    readonly short: readonly IShortTimeout[];
}

/** Запись диспетчера, чей предел времени меньше того, что нужен гардам события. */
export interface IShortTimeout {
    readonly event: string;
    readonly need: number;
    /** Предел в записи; `null` — поля нет, и действует предел приложения по умолчанию. */
    readonly have: number | null;
}

/** Предел одной команды записи, если это команда диспетчера события; иначе `undefined`. */
function dispatchTimeoutOf(command: unknown, event: string): number | null | undefined {
    const one: Record<string, unknown> = (command ?? {}) as Record<string, unknown>;
    // Распознаётся тем же признаком, что и подключение: иначе запись с другим началом пути
    // считалась бы подключённой, а её короткий предел оставался невидимым.
    if (typeof one['command'] !== 'string' || !dispatchesEvent(one['command'], event)) {
        return undefined;
    }

    return typeof one['timeout'] === 'number' ? one['timeout'] : null;
}

/** Пределы стоящих записей диспетчера, меньшие нужных. */
function shortTimeouts(bindings: readonly IHookBinding[], settings: Record<string, unknown>): readonly IShortTimeout[] {
    const hooks: Record<string, unknown> = (settings['hooks'] ?? {}) as Record<string, unknown>;
    const short: IShortTimeout[] = [];

    for (const event of [...new Set(bindings.map((binding: IHookBinding): string => binding.event))].sort(
        (left: string, right: string): number => left.localeCompare(right)
    )) {
        const need: number | null = timeoutOf(bindings, event);
        const records: unknown = hooks[event];
        if (need === null || !Array.isArray(records)) {
            continue;
        }
        const commands: unknown[] = records.flatMap((record: unknown): unknown[] => {
            const inner: unknown = (record as Record<string, unknown> | null)?.['hooks'];

            return Array.isArray(inner) ? inner : [];
        });
        for (const command of commands) {
            const have: number | null | undefined = dispatchTimeoutOf(command, event);
            if (have !== undefined && (have ?? appTimeoutOf(event)) < need) {
                short.push({ event, need, have });
            }
        }
    }

    return short;
}

/** Короткие пределы стоящих записей этого дерева. Настройки нет или она не разбирается — ни одного. */
export function shortInSettings(bindings: readonly IHookBinding[], root: string): readonly IShortTimeout[] {
    const path: string = join(root, SETTINGS_PATH);
    const settings: Record<string, unknown> | null = existsSync(path) ? readSettings(readFileSync(path, 'utf8')) : null;

    return settings === null ? [] : shortTimeouts(bindings, settings);
}

/**
 * Запись объявления в настройку агента: событие, которого там нет, встаёт записью к диспетчеру.
 *
 * Прежде раскладка клала файл гарда и печатала готовый кусок, прося вставить его рукой. Свежая
 * установка уезжала с полным набором разложенных гардов, которых не звал никто, и узнавала об
 * этом на первом промахе, прошедшем мимо. Довод, по которому пакет в чужую настройку не писал,
 * назывался прямо: слияние чужого JSON молча теряет несовпавшее. Записан он был тогда, когда
 * куском была карта из двух десятков гардов по образцу вызова; с приходом диспетчера кусок стал
 * строкой на событие, и терять стало нечего — запись только прибавляется.
 *
 * ЧТО ЗДЕСЬ НИКОГДА НЕ ДЕЛАЕТСЯ: ни одна стоящая запись не переписывается и не снимается — ни
 * пакетная, ни чужая. Дерево, снявшее гард своим решением, правкой не наказывается: раскладка о
 * снятом говорит, а не возвращает его.
 */
export function bindDispatch(bindings: readonly IHookBinding[], root: string): IBindResult {
    // Запись дописывается только тому диспетчеру, который лежит на диске. Дерево, не взявшее его
    // в перечень, получало настройку с вызовом отсутствующего файла: снятые рукой записи
    // возвращались следующей же раскладкой.
    if (!existsSync(join(root, DISPATCH_PATH))) {
        return { added: [], unreadable: false, missing: true, short: [] };
    }

    const path: string = join(root, SETTINGS_PATH);
    const text: string = existsSync(path) ? readFileSync(path, 'utf8') : '{}\n';
    const settings: Record<string, unknown> | null = readSettings(text);

    if (settings === null) {
        return { added: [], unreadable: true, missing: false, short: [] };
    }

    const events: readonly string[] = [...new Set(bindings.map((binding: IHookBinding): string => binding.event))]
        .filter((event: string): boolean => !dispatchesEvent(text, event))
        .sort((left: string, right: string): number => left.localeCompare(right));

    const short: readonly IShortTimeout[] = shortTimeouts(bindings, settings);
    if (!events.length) {
        return { added: [], unreadable: false, missing: false, short };
    }

    const hooks: Record<string, unknown> = { ...((settings['hooks'] ?? {}) as Record<string, unknown>) };
    for (const event of events) {
        const records: unknown = hooks[event];
        // Запись дописывается в конец, а не встаёт вместо чужой: у события бывают и свои гарды
        // дерева, и порядок среди них — решение дерева.
        hooks[event] = [...(Array.isArray(records) ? records : []), { hooks: [dispatchCommand(event, timeoutOf(bindings, event))] }];
    }

    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify({ ...settings, hooks }, null, indentOf(text)) + '\n', 'utf8');

    return { added: events, unreadable: false, missing: false, short };
}
