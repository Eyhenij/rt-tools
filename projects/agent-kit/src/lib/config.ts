/**
 * Конфиг проекта — `.claude/rt-kit.json`.
 *
 * Всё, что пакет не может знать сам: значения для дырок, куда класть каждый род ресурса и от
 * чего проект отказался. Конфиг лежит в дереве проекта и коммитится: раскладка обязана
 * повторяться на чужой машине без вопросов, иначе разложенное расходится между разработчиками.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { type IFlowAzure, azureFieldNamed, azureOf } from './config-azure.js';
import { ConfigError, isConfigObject, configText } from './config-value.js';

/** Род ресурса. Он же имя каталога в `assets/` пакета и ключ раскладки. */
export type TKind =
    | 'laws'
    | 'rules'
    | 'patterns'
    | 'skills'
    | 'hooks'
    | 'defaults'
    | 'checks'
    | 'agents'
    | 'commands'
    | 'workflows'
    | 'templates'
    /** Документы дерева, которые читает и человек, и агент: словарь проекта. */
    | 'docs'
    /**
     * Образцы, которые копируют в рабочий файл и заполняют: папка задачи, спек домена.
     *
     * От шаблонов отличаются читателем и местом. Шаблон ложится в каталог слоя правил, и с него
     * пишут ресурс этого слоя; образец ложится туда, где идёт работа, и копирует его тот, кто
     * работу ведёт. Одним родом их не свести: дерево вправе отказаться от одних, оставив
     * другие, и назвать им разные каталоги.
     */
    | 'samples'
    /**
     * Сценарий task flow: описание `flow.js`, его источники и измерители. Ложится каталогом рядом с
     * движком: движок ищет описание возле себя, а измеритель импортирует только соседей по каталогу.
     * Путь внутри рода сохраняется — `source/git.mjs` ложится в `source/`.
     */
    | 'task-flow'
    /**
     * `pitfalls` — холодная часть правила: ловушки и поведение по разборам происшествий. Ложится
     * третьим файлом рядом с правилом и грузится не вместе с ним, а по требованию: при обычном
     * решении она не нужна — она нужна тому, кто разбирает промах или спорит с гардом.
     *
     * От спутника отличается хозяином. Спутник пишет проект, и пакет кладёт его черновиком один
     * раз; холодная часть принадлежит пакету целиком, поэтому перекладывается на каждой
     * раскладке и сверяется наравне с правилом.
     */
    | 'pitfalls';

export const KINDS: readonly TKind[] = [
    'laws',
    'rules',
    'pitfalls',
    'patterns',
    'skills',
    'hooks',
    'defaults',
    'checks',
    'agents',
    'commands',
    'workflows',
    'templates',
    'docs',
    'samples',
    'task-flow',
];

/**
 * Роды, у которых путь внутри рода — место в дереве, а не слой: образец папки задачи и сценарий
 * task flow. Ресурс такого рода зовётся только полным путём, короткого имени у него нет.
 */
export const PATH_KINDS: readonly TKind[] = ['samples', 'task-flow'];

/**
 * Роды, которые ложатся не файлом в каталог, а каталогом по имени ресурса: скил читается как
 * `<имя>/SKILL.md`, и рядом с ним лежит то, что пишет проект.
 *
 * `skills` — скил, у которого нет закона над собой: он не про то, что должно быть верно в
 * продукте, а про то, как здесь делается работа. Правилом его называть нельзя — тогда придётся
 * выдумать ему закон, — а паттерном тем более: паттерн стоит при правиле.
 */
export const SKILL_KINDS: readonly TKind[] = ['rules', 'patterns', 'skills'];

/** Имя файла скила: так его ищет агент, и другого имени у него быть не может. */
export const SKILL_FILE: string = 'SKILL.md';

/**
 * Файл-компаньон правила: чем названо в этом дереве то, о чём правило говорит приёмом.
 *
 * Пакет знает приём, но не знает ни путей, ни имён — их пишет проект. Черновик кладётся один
 * раз и дальше не сверяется: это единственный файл раскладки, который принадлежит проекту.
 */
export const COMPANION_FILE: string = 'implementation.md';

/**
 * Файл холодной части правила. Имя одно на все деревья: правило называет её строкой, и строка
 * эта переносима ровно потому, что имя не выбирается на месте.
 */
export const PITFALLS_FILE: string = 'pitfalls.md';

/**
 * The name of a further cold part: `<rule>.<number>`. A cold part that outgrew the size limit of the
 * text goes on in a second file next to the first, and both belong to the rule named before the dot.
 */
export const COLD_PART: RegExp = /^(.+)\.(\d+)$/;

/** The rule a cold part belongs to: its name without the number of the part. */
export const ruleOfColdPart: (name: string) => string = (name: string): string => COLD_PART.exec(name)?.[1] ?? name;

export interface IConfig {
    /** Значения дырок `{{имя}}`. */
    readonly vars: Readonly<Record<string, string>>;
    /** Куда класть каждый род ресурса, путями от корня проекта. */
    readonly layout: Readonly<Record<TKind, string>>;
    /**
     * Ресурсы, которые проект выбрал, идентификаторами: `laws/access.md`. Пусто — берётся всё.
     * Ограничивает только те роды, которые сам называет; как именно — `isChosen`.
     */
    readonly only: readonly string[];
    /** Ресурсы, от которых проект отказался, идентификаторами: `laws/application/money.md`. */
    readonly skip: readonly string[];
    /**
     * Выбор проекта по осям различия: `{ "host": "gitlab" }`. Оси объявлены пакетом в
     * `assets/variants.json`, а ресурс с вариантом в имени берётся, только если проект выбрал
     * его значение; как именно — `isChosen`.
     */
    readonly variants: Readonly<Record<string, string>>;
    /**
     * Что у дерева есть: `["packages", "app"]`. Свойства объявлены пакетом в `assets/traits.json`,
     * а ресурс, требующий свойства именем файла, дереву без него не кладётся вовсе — ни сам, ни
     * черновик его компаньона. Пусто — дерево о себе ничего не сказало, и помеченного не получает.
     */
    readonly has: readonly string[];
    /**
     * Пишут ли гарды наблюдения о слое правил. Умолчание — да; выключает дерево, и целиком, а
     * не частями. Ключ читают двое: сводка — отсюда, гард — тем же именем прямо из файла, потому
     * что разборщика конфига у него нет.
     */
    readonly observe: boolean;
    /**
     * Уходят ли строки дня сами. Умолчание — да: дерево, заведшее адрес и токен, уже согласилось. `false`
     * останавливает отправку и оставляет запись. Выключенный `observe` гасит и её.
     */
    readonly send: boolean;
    /**
     * Роли слоя правил, которые дерево выключило, именами файлов без расширения:
     * `["strict-teacher"]`. Выключается обязательность вызова, а не сама роль: файл роли
     * остаётся разложенным и зовётся руками, а гард при выключенной роли выходит молча.
     * Ключ читают двое: сводка — отсюда, гард — тем же именем прямо из файла, потому что
     * разборщика конфига у него нет.
     */
    readonly rolesOff: readonly string[];
    /**
     * Адрес приёма, куда уезжает груз: `https://…`. Пусто — отправлять некуда, и отправка
     * отказывает вместо молчания. Зашитый в код адрес назвал бы чужое дерево в текстах пакета.
     */
    readonly intake: string;
    /**
     * Файл с токеном дерева — путь от корня дерева или от домашнего каталога (`~/…`). Сам токен
     * в конфиге не лежит: конфиг коммитится, а токен обязан остаться вне истории.
     */
    readonly token: string;
    /**
     * Признак дерева, когда удалённого репозитория нет. При нём — считается из адреса
     * репозитория: две рабочие копии одного репозитория обязаны дать один признак.
     */
    readonly tree: string;
    /** Где дерево держит разборы происшествий. Путь от корня дерева. */
    readonly postmortems: string;
    /** Предел старта дерева в символах, не выше предела хоста за вычетом запаса; нет ключа — он сам. */
    readonly startLimit: number | null;
    /** Команда установки бинарника, которую называет отказ диспетчера; нет ключа — `npx agent-kit sync`. */
    readonly binaryInstall: string;
    /** Профиль дерева для движка task flow, гардов и проверок: блок `flow`. */
    readonly flow: IFlow;
    /** Поля блока `flow`, которые читает только Azure DevOps; не названы — пусто. */
    readonly flowAzure: IFlowAzure;
}

/** The form of a task branch name. */
export enum EBranchForm {
    KeyNumberSlug = 'key-number-slug',
    TypeKeyNumber = 'type/key-number',
}

/** Where the task folder lives. */
export enum ETaskFolder {
    History = 'history',
    Workcopy = 'workcopy',
}

/**
 * The tree profile of the task flow. The engine and the hooks read the same block from the file
 * themselves; here it is only checked, so a typo refuses the layout instead of falling back silently.
 */
export interface IFlow {
    /** The base branch; empty — `main`. */
    readonly base: string;
    readonly branch: EBranchForm;
    readonly taskFolder: ETaskFolder;
    readonly epics: boolean;
}

const DEFAULT_BINARY_INSTALL: string = 'npx agent-kit sync';

export const CONFIG_PATH: string = '.claude/rt-kit.json';
/** Каталог, в котором дерево держит своё при пакете: надстройки, умолчания, свою карту и профиль. */
export const RT_KIT_DIR: string = '.claude/rt-kit';
export const OVERRIDES_DIR: string = '.claude/rt-kit/overrides';

/**
 * Где разборы происшествий лежат, когда конфиг не сказал иначе. Роды ресурсов сюда не годятся:
 * разборы пишет дерево про себя, пакет их не раскладывает и не сверяет.
 */
export const DEFAULT_POSTMORTEMS_DIR: string = 'docs/postmortems';

/**
 * Карта «что правится — какое правило» и профиль дерева: команды, стенды, пары «правка —
 * документ». Оба лежат в двух видах, и это не дублирование, а разделение ответственности.
 *
 * Умолчание везёт пакет: проекты этой мастерской устроены одинаково — Nx, те же расширения, те
 * же имена каталогов, — и переписывать одну и ту же карту в каждом дереве заново значило бы
 * заводить пятнадцать её редакций, расходящихся молча. Оно разложено, под шапкой, и правится
 * не на месте.
 *
 * Надстройку пишет проект, и она необязательна: витрина, свой род файлов, другой запускатель
 * тестов есть не у всех. Объявленная в ней функция замещает умолчание целиком и вправе позвать
 * его обратно суффиксом `_default` — так дерево дописывает своё, не теряя общего.
 */
/** Каталог правил дерева: законы туда не идут, а правила, паттерны и скилы лежат вместе. */
export const SKILLS_DIR: string = '.claude/skills';

export const DEFAULTS_DIR: string = '.claude/rt-kit/defaults';
export const GATE_MAP_FILE: string = 'gate-map.sh';
export const PROFILE_FILE: string = 'project.sh';

/**
 * Умолчания раскладки. Это не единственно возможные пути, но менять их без нужды не стоит:
 * агент ищет законы в `docs/constitution`, потому что так написано в правилах, которые пакет
 * же и везёт.
 */
export const DEFAULT_LAYOUT: Readonly<Record<TKind, string>> = {
    laws: 'docs/constitution',
    rules: SKILLS_DIR,
    // Холодная часть ложится в каталог своего правила, поэтому путь у неё тот же.
    pitfalls: SKILLS_DIR,
    patterns: SKILLS_DIR,
    skills: SKILLS_DIR,
    hooks: '.claude/hooks',
    defaults: DEFAULTS_DIR,
    checks: 'tools',
    agents: '.claude/agents',
    commands: '.claude/commands',
    workflows: '.claude/workflows',
    templates: '.claude/rt-kit/templates',
    docs: 'docs',
    // Внутри рода путь повторяет раскладку дерева — папки задач и спеки, — поэтому одного
    // умолчания хватает всем образцам сразу.
    samples: 'docs',
    // Движок лежит в каталоге проверок и ищет описание в `task-flow/` рядом с собой.
    'task-flow': 'tools/task-flow',
};

function stringMap(value: unknown, where: string): Record<string, string> {
    if (value === undefined) {
        return {};
    }
    if (!isConfigObject(value)) {
        throw new ConfigError(`${where}: ожидается объект «имя — значение»`);
    }
    const result: Record<string, string> = {};
    for (const [key, entry] of Object.entries(value)) {
        if (typeof entry !== 'string') {
            throw new ConfigError(`${where}.${key}: ожидается строка`);
        }
        result[key] = entry;
    }

    return result;
}

function countOf(value: unknown, where: string): number | null {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
        throw new ConfigError(`${where}: ожидается целое число больше нуля`);
    }

    return value;
}

function idList(value: unknown, where: string): readonly string[] {
    const list: unknown = value ?? [];
    if (!Array.isArray(list) || list.some((entry: unknown): boolean => typeof entry !== 'string')) {
        throw new ConfigError(`${where}: ожидается список идентификаторов ресурсов`);
    }

    return list as string[];
}

function choiceOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T, where: string): T {
    if (value === undefined) {
        return fallback;
    }
    if (!allowed.includes(value as T)) {
        throw new ConfigError(`${where}: «${String(value)}» — допустимо ${allowed.join(', ')}`);
    }

    return value as T;
}

function flowOf(value: unknown): IFlow {
    if (value !== undefined && !isConfigObject(value)) {
        throw new ConfigError('flow: ожидается объект');
    }
    const flow: Record<string, unknown> = isConfigObject(value) ? value : {};
    if (flow['epics'] !== undefined && typeof flow['epics'] !== 'boolean') {
        throw new ConfigError(`flow.epics: «${String(flow['epics'])}» — допустимо true, false`);
    }

    return {
        base: configText(flow['base'], 'flow.base'),
        branch: choiceOf(flow['branch'], Object.values(EBranchForm), EBranchForm.KeyNumberSlug, 'flow.branch'),
        taskFolder: choiceOf(flow['taskFolder'], Object.values(ETaskFolder), ETaskFolder.History, 'flow.taskFolder'),
        epics: flow['epics'] !== false,
    };
}

export function parseConfig(text: string): IConfig {
    let raw: unknown;
    try {
        raw = JSON.parse(text);
    } catch (error: unknown) {
        throw new ConfigError(`${CONFIG_PATH} — не разбирается как JSON: ${(error as Error).message}`);
    }
    if (!isConfigObject(raw)) {
        throw new ConfigError(`${CONFIG_PATH}: ожидается объект`);
    }

    const layout: Record<string, string> = { ...DEFAULT_LAYOUT, ...stringMap(raw['layout'], 'layout') };
    for (const kind of Object.keys(layout)) {
        if (!KINDS.includes(kind as TKind)) {
            throw new ConfigError(`layout.${kind}: такого рода ресурсов нет — есть ${KINDS.join(', ')}`);
        }
    }

    const only: readonly string[] = idList(raw['only'], 'only');
    const skip: readonly string[] = idList(raw['skip'], 'skip');

    // Пути раскладки — тоже значения проекта, и пакет их уже знает. Требовать их вторым списком
    // значило бы держать одно и то же в двух местах: расходятся такие пары молча.
    const derived: Record<string, string> = {};
    for (const kind of KINDS) {
        // Имя переменной — слитное: `task-flow` даёт `taskFlowsDir`, а не дефис внутри имени.
        const word: string = kind.replace(/-(\w)/g, (_: string, letter: string): string => letter.toUpperCase());
        derived[`${word.replace(/s$/, '')}sDir`] = layout[kind];
    }

    const variants: Readonly<Record<string, string>> = stringMap(raw['variants'], 'variants');
    const flow: IFlow = flowOf(raw['flow']);
    const flowAzure: IFlowAzure = azureOf(isConfigObject(raw['flow']) ? raw['flow'] : {});

    return {
        only,
        skip,
        variants,
        flow,
        flowAzure,
        vars: { ...derived, ...stringMap(raw['vars'], 'vars') },
        layout: layout as Record<TKind, string>,
        has: idList(raw['has'], 'has'),
        // Выключателем считается только явное «нет»: ключа нет — запись идёт, как и у гарда.
        observe: raw['observe'] !== false,
        send: raw['send'] !== false,
        rolesOff: idList(raw['rolesOff'], 'rolesOff'),
        intake: configText(raw['intake'], 'intake'),
        token: configText(raw['token'], 'token'),
        tree: configText(raw['tree'], 'tree'),
        postmortems: configText(raw['postmortems'], 'postmortems') || DEFAULT_POSTMORTEMS_DIR,
        startLimit: countOf(raw['startLimit'], 'startLimit'),
        binaryInstall: configText(raw['binaryInstall'], 'binaryInstall') || DEFAULT_BINARY_INSTALL,
    };
}

/**
 * Сочетание профиля, которое раскладка не начинает: хостинг, которого движок не читает; Azure DevOps с
 * эпиками — его чтения не знают связи карточки с эпиком, и движок ждал бы её вечно; поле Azure на
 * дереве GitHub — его ничто не читает, а выглядит оно заданным. Прочие команды такой конфиг читают —
 * `doctor` должен работать.
 */
export function flowFault(config: IConfig): string | null {
    const host: string = config.variants['host'] ?? 'github';
    if (host !== 'github' && host !== 'azure') {
        return `variants.host: «${host}» — движок читает только github и azure`;
    }
    if (host === 'azure' && config.flow.epics) {
        return 'flow.epics: при variants.host «azure» эпики не читаются — впиши "epics": false';
    }
    if (host === 'github') {
        const named: string | undefined = azureFieldNamed(config.flowAzure);
        if (named !== undefined) {
            return `flow.${named}: поле только Azure — на дереве github его ничто не читает`;
        }
    }

    return null;
}

/** Конфиг проекта; его отсутствие — не отказ, а повод сказать про `agent-kit init`. */
export function readConfig(root: string): IConfig | null {
    try {
        return parseConfig(readFileSync(join(root, CONFIG_PATH), 'utf8'));
    } catch (error: unknown) {
        if (error instanceof ConfigError) {
            throw error;
        }

        return null;
    }
}
