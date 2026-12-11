/**
 * Раскладка ресурсов пакета в дерево проекта.
 *
 * Порядок один и тот же и для записи, и для проверки: собрать тело, решить судьбу файла, и
 * только потом писать. `sync --check` отличается от `sync` ровно последним шагом — иначе гейт
 * пуша проверял бы не то, что кладёт раскладка.
 */
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

import { collectAssets, IAsset, targetOf } from './assets.js';
import { binaryFault, ILaidBinary, layBinary } from './binary.js';
import { ICascadeCut, IIdleSkip, cascadeCuts, idleSkips, namedButCut } from './cascade.js';
import { brokenLinks, IBrokenLink, IEntryOfCatalog, IGapOfVariant, isExecutable, readCatalog, variantGaps } from './catalog.js';
import {
    agentChecksOf,
    bindAgentChecks,
    driftedAgents,
    IAgentBindResult,
    IAgentCheck,
    IAgentDrift,
    unboundAgentChecks,
} from './agent-checks.js';
import { ICompanion, pathOf, planCompanion } from './companion.js';
import { ambiguousNames, IAmbiguousName } from './integrity.js';
import { IConfig, KINDS, OVERRIDES_DIR, TKind } from './config.js';
import {
    bindDispatch,
    bindingsOf as declaredIn,
    driftedMatchers,
    IBindResult,
    IHookBinding,
    IMatcherDrift,
    IShortTimeout,
    shortInSettings,
    unboundHooks,
} from './hooks-map.js';
import { byText } from './order.js';
import { IPlanned, isPending, isRefusal, planFile } from './plan.js';
import { RETIRED } from './retired.js';
import { mergeDocuments, parseDocument, renderDocument } from './sections.js';
import { readStamped } from './stamp.js';
import { IStartHook, startCeilingProblems } from './start-ceilings.js';
import { IRenderResult, renderVars } from './vars.js';
import { matchesVariant, readAxes, silentOn } from './variants.js';

export interface ISyncResult {
    readonly planned: readonly IPlanned[];
    /** Дырки без значения, по ресурсам. Непустой список — отказ: подставлять нечего. */
    readonly missing: ReadonlyMap<string, readonly string[]>;
    /** Компаньоны разложенных правил: имена этого дерева, которые пишет проект. */
    readonly companions: readonly ICompanion[];
    /**
     * Файлы, лежащие в дереве от ресурсов, от которых проект отказался.
     *
     * Отказ значит «больше не клади», а не «убери»: разложенное коммитится, рядом с правилом
     * лежит написанный проектом компаньон, и стирать это молча пакет не вправе. Но и молчать
     * нельзя — брошенный файл читается как действующее правило, и агент по нему работает.
     */
    readonly abandoned: readonly string[];
    /**
     * Ресурсы, у которых виды есть, а вида под выбор дерева нет.
     *
     * Пропустить такой ресурс молча значит разложить правило и не разложить инструмент, который
     * оно зовёт: дерево получает указание без исполнителя и узнаёт об этом, когда команда из
     * правила не находится. Поэтому непустой список — отказ раскладки наравне с дыркой без
     * значения и с файлом, который правили руками.
     */
    readonly gaps: readonly IGapOfVariant[];
    /**
     * Ресурсы одного рода, сошедшиеся на одном коротком имени.
     *
     * Потомок ищет родителя по этому имени, и при двух одноимённых законах каскад снял бы правила
     * не того родителя — молча, потому что оба имени существуют. Набор с такой парой неисправен
     * сам, у любого дерева разом, поэтому непустой список — отказ раскладки наравне с `gaps`.
     */
    readonly ambiguous: readonly IAmbiguousName[];
    /**
     * Разложенные гарды, которых нет в настройке агента: файл лежит, а позвать его некому.
     *
     * Раскладку это не отбивает: недостающую запись она дописывает сама и говорит, что дописала.
     * Список остаётся тем, что видит планирование и сверка, — они на диск не пишут, — а также
     * деревом, чью настройку не разобрать: там запись по-прежнему делает рука.
     */
    readonly unbound: readonly IHookBinding[];
    /**
     * Гарды, подписанные не на то, что объявляют: их путь в настройке агента назван, а образец
     * вызова разошёлся с объявлением.
     *
     * Хуже неподключённого: снаружи такой гард выглядит работающим, и вызов, ради которого его
     * тело написано, до него не доходит никогда. Гейт правил так и разбирал вызовы браузера
     * веткой, которая не исполнялась ни разу.
     */
    readonly drifted: readonly IMatcherDrift[];
    /**
     * Модельные проверки, чей файл лежит, а записи, зовущей его, в настройке нет. Раскладка
     * дописывает недостающую запись сама; список остаётся тем, что видит сверка, не пишущая на диск.
     */
    readonly agentUnbound: readonly IAgentCheck[];
    /** Стоящие записи модельных проверок, разошедшиеся с объявлением проверки. */
    readonly agentDrifted: readonly IAgentDrift[];
    /**
     * Что отбивает раскладку по выводу старта: хук старта без потолка, сумма потолков сверх предела
     * старта, предел дерева выше предела хоста. Ответ старта сверх предела хост кладёт в файл, и
     * заход видит его голову: правила начала до него не доходят.
     */
    readonly start: readonly string[];
    /**
     * Выбранные ресурсы, чьи требования в дерево не поехали.
     *
     * Предупреждение, а не отказ: дерево вправе закрыть требование своим средством, но обязано
     * знать, что закрывает. Молчание же оставляет его исправным на вид — сверка зелена на любом
     * подмножестве, сколько бы связок ни было разорвано.
     */
    readonly broken: readonly IBrokenLink[];
    /**
     * Строки отказа, которые ничего не снимают.
     *
     * Предупреждение, а не отказ: строка становится лишней сама, обновлением пакета, без единой
     * правки в дереве. Молчание же оставляет её в настройке навсегда — ровно так список отказа и
     * дорастает до полусотни строк, ни одна из которых ни на что не влияет.
     */
    readonly idle: readonly IIdleSkip[];
    /**
     * Разложенные раньше файлы ресурсов, снятых теперь каскадом.
     *
     * Названы отдельно от брошенных: брошенное дерево отвергло само и знает об этом, а снятое
     * каскадом ушло вслед за родителем — искать причину в отказе читатель пойдёт зря.
     */
    readonly cutOnDisk: readonly ICutFound[];
    /**
     * Ресурсы, названные выбором поимённо и снятые каскадом: дерево просило их прямо.
     *
     * Предупреждение, а не отказ: выбор с потомком при невыбранном родителе — состояние
     * настройки, а не промах раскладки, и чинит его дерево у себя.
     */
    readonly namedCut: readonly ICascadeCut[];
    /** Файлы ресурсов, которых в наборе больше нет: их убирает дерево, пакет только называет. */
    readonly retired: readonly IRetiredFound[];
    /**
     * Надстройки, не подобранные ни к одному ресурсу пакета.
     *
     * Подбор идёт по идентификатору ресурса целиком, вместе с приставкой свойства: надстройка,
     * чьё имя приставку потеряло или носит чужую, не привязывается ни к чему, и раскладка
     * молча кладёт пакетный текст. Сверка этого не видит и видеть не может — она сравнивает
     * разложенное с тем, что собирает сама, а неподобранное в сборку не берёт: обе стороны
     * сходятся, и молчание читается как «всё применено».
     */
    readonly strayOverrides: readonly string[];
    readonly written: readonly string[];
    /**
     * Что запись объявления сделала с настройкой агента. `null` — раскладки не было: планирование
     * и сверка на диск не пишут вовсе.
     */
    readonly bound: IBindResult | null;
    /** Записи диспетчера в настройке с пределом меньше нужного: сверка считает их расхождением. */
    readonly short: readonly IShortTimeout[];
    /** Что запись модельных проверок сделала с настройкой. `null` — раскладки не было. */
    readonly agentBound: IAgentBindResult | null;
    /** Бинарник диспетчера, которого нет или чья версия не та; `null` — он на месте или диспетчер не взят. */
    readonly binary: string | null;
}

/** Шаблон черновика компаньона — тот же, что пакет кладёт проекту в шаблоны. */
const COMPANION_TEMPLATE: string = 'templates/implementation.md';

const read: (path: string) => string | null = (path: string): string | null => (existsSync(path) ? readFileSync(path, 'utf8') : null);

/**
 * Тело ресурса: текст пакета, поверх него надстройка проекта, и уже потом подстановка значений.
 *
 * Порядок именно такой. Надстройка тоже пишется с дырками — иначе проект, дописавший раздел про
 * свою главную ветку, зашил бы её имя в двух местах: в конфиге и в тексте.
 */
/**
 * Текст ресурса с наложенной надстройкой дерева — то, что ложится в дерево, без подстановки
 * значений.
 *
 * Экспортируется потому, что о разложенном тексте спрашивает не одна раскладка: счёт долга
 * привязок судит статьи компаньона против правила, и судить их по пакетной редакции значит
 * называть долгом статьи, которых в разложенном правиле нет вовсе.
 */
export function mergedBody(asset: IAsset, root: string): string {
    const override: string | null = read(join(root, OVERRIDES_DIR, asset.id));
    if (!override) {
        return asset.text;
    }
    try {
        return renderDocument(mergeDocuments(parseDocument(asset.text), parseDocument(override)));
    } catch (error: unknown) {
        // Отказ слияния называет ресурс: без него владелец надстройки не найдёт, какой файл чинить.
        throw new Error(`${join(OVERRIDES_DIR, asset.id)}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    }
}

function renderAsset(asset: IAsset, config: IConfig, root: string): IRenderResult {
    return renderVars(mergedBody(asset, root), config.vars);
}

/** Разложенный раньше файл ресурса, снятого теперь каскадом, и причина, по которой он снят. */
export interface ICutFound {
    /** Путь в дереве, где лежит файл. */
    readonly path: string;
    readonly cut: ICascadeCut;
}

/** Что дерево держит от ресурсов, которые больше не раскладываются. */
interface ILeftOnDisk {
    readonly abandoned: readonly string[];
    readonly cut: readonly ICutFound[];
}

/**
 * Что лежит в дереве от ресурсов, которые больше не раскладываются.
 *
 * Ищется по тем же правилам раскладки, что и всё остальное: путь ресурса вычисляется так, будто
 * его кладут, и проверяется, лежит ли там файл с шапкой пакета. Чужой файл на том же пути
 * брошенным не считается — его пакет не клал.
 *
 * Снятое каскадом отделяется здесь же: дерево от него не отказывалось, и, увидев его среди
 * брошенного, читатель пойдёт искать строку отказа, которой нет.
 */
function leftOnDisk(config: IConfig, root: string, assetsDir: string): ILeftOnDisk {
    const taken: ReadonlySet<string> = new Set(collectAssets(config, assetsDir).map((asset: IAsset): string => asset.id));
    const catalog: readonly IEntryOfCatalog[] = readCatalog(assetsDir);
    const cuts: Map<string, ICascadeCut> = new Map(
        cascadeCuts(catalog, config).map((one: ICascadeCut): [string, ICascadeCut] => [one.id, one])
    );

    const abandoned: string[] = [];
    const cut: ICutFound[] = [];
    for (const entry of catalog) {
        const path: string = targetOf(entry, config.layout);
        const existing: string | null = taken.has(entry.id) ? null : read(join(root, path));
        const stamped: boolean = existing !== null && readStamped(existing) !== null;

        if (!stamped || !matchesVariant(entry.variant, config.variants)) {
            continue;
        }

        const found: ICascadeCut | undefined = cuts.get(entry.id);

        if (found) {
            cut.push({ path, cut: found });
        } else {
            abandoned.push(path);
        }
    }

    return { abandoned, cut };
}

/**
 * Что лежит в дереве от ресурсов, которых в наборе больше нет.
 *
 * Брошенным такой файл не назовёт никто: брошенное ищется по каталогу пакета, а снятого в
 * каталоге нет вовсе. Поэтому его ищут по списку снятых имён — там же, где записано, почему
 * ресурс ушёл.
 */
export interface IRetiredFound {
    /** Путь в дереве, где лежит файл снятого ресурса. */
    readonly path: string;
    /** Редакция пакета, в которой ресурс снят. */
    readonly since: string;
    readonly why: string;
}

function retiredOf(config: IConfig, root: string): readonly IRetiredFound[] {
    const found: IRetiredFound[] = [];

    for (const entry of RETIRED) {
        const path: string = targetOf(entry, config.layout);
        const existing: string | null = read(join(root, path));
        if (existing !== null && readStamped(existing) !== null) {
            found.push({ path, since: entry.since, why: entry.why });
        }
    }

    return found;
}

/**
 * Что о себе говорят гарды, которые дерево берёт. Читается у ресурсов, а не у разложенных
 * файлов: карта нужна и до первой раскладки — чтобы было что вставить в настройку.
 */
function bindingsOf(config: IConfig, assetsDir: string): readonly IHookBinding[] {
    const bindings: IHookBinding[] = [];
    for (const asset of collectAssets(config, assetsDir)) {
        if (asset.kind !== 'hooks') {
            continue;
        }
        bindings.push(...declaredIn(asset.text, asset.target));
    }

    return bindings;
}

/** Что о себе говорят модельные проверки, которые дерево берёт. Читается у ресурсов, как и у гардов. */
function agentChecksIn(config: IConfig, assetsDir: string): readonly IAgentCheck[] {
    return collectAssets(config, assetsDir)
        .filter((asset: IAsset): boolean => asset.kind === 'hooks')
        .flatMap((asset: IAsset): readonly IAgentCheck[] => agentChecksOf(asset.text, asset.target, asset.id));
}

/**
 * Надстройки, которым в пакете ничего не отвечает.
 *
 * Ищутся по всему каталогу надстроек, а не по выбранным ресурсам: надстройка над ресурсом,
 * от которого дерево отказалось, названа своей строкой отказа, а эта — про имя, которого у
 * пакета нет вовсе.
 */
function strayOverrides(root: string, assetsDir: string): string[] {
    const dir: string = join(root, OVERRIDES_DIR);
    if (!existsSync(dir)) {
        return [];
    }

    const known: ReadonlySet<string> = new Set(readCatalog(assetsDir).map((entry: IEntryOfCatalog): string => entry.id));
    const found: string[] = [];

    const walk: (at: string) => void = (at: string): void => {
        for (const entry of readdirSync(at, { withFileTypes: true })) {
            const path: string = join(at, entry.name);
            if (entry.isDirectory()) {
                walk(path);
                continue;
            }
            const id: string = relative(dir, path);
            // Файл вне рода ресурсов надстройкой не считается вовсе: рядом с ней законно лежит
            // README каталога, и звать его неприменённым значило бы шуметь на каждой раскладке.
            const kind: string = id.split('/')[0];
            if (KINDS.includes(kind as TKind) && !known.has(id)) {
                found.push(id);
            }
        }
    };

    walk(dir);

    return found.sort(byText);
}

/**
 * Род, у которого право на исполнение решается родом, а не правами файла в пакете.
 *
 * Признак остальных родов читается с диска источника, а бит на диске теряется молча: архив без
 * прав, файловая система без бита, репозиторий с выключенным учётом режима. Потеряв его,
 * раскладка положила бы гард с правами 644 — и он не запустился бы вовсе, выглядя установленным:
 * файл на месте, раскладка отчиталась, а гарды по устройству отказывают в пользу работы, то есть
 * молчат. Хук существует затем, чтобы его запускала оболочка, и права здесь не выбор.
 *
 * Проверкам этого не делается: часть из них зовётся исполнителем, и бит им не нужен.
 */
const HOOKS_KIND: string = 'hooks';

/** Бинарник нужен диспетчеру: дерево, не взявшее его, бинарника не получает и не сверяет. */
const takesDispatcher: (config: IConfig, assetsDir: string) => boolean = (config: IConfig, assetsDir: string): boolean =>
    collectAssets(config, assetsDir).some((asset: IAsset): boolean => asset.id === 'hooks/dispatch.sh');

export function planSync(config: IConfig, root: string, version: string, assetsDir: string): ISyncResult {
    const planned: IPlanned[] = [];
    const missing: Map<string, readonly string[]> = new Map();
    const companions: ICompanion[] = [];
    const template: string | null = read(join(assetsDir, COMPANION_TEMPLATE));

    for (const asset of collectAssets(config, assetsDir)) {
        const rendered: IRenderResult = renderAsset(asset, config, root);
        if (rendered.missing.length) {
            missing.set(asset.id, rendered.missing);
            continue;
        }
        const target: string = join(root, asset.target);
        planned.push(
            planFile({
                version,
                path: asset.target,
                asset: asset.id,
                rendered: rendered.text,
                existing: read(target),
                executable: asset.executable || asset.kind === HOOKS_KIND,
                existingExecutable: isExecutable(target),
            })
        );
        if (asset.kind === 'rules' && template !== null) {
            companions.push(planCompanion(asset, read(join(root, pathOf(asset))), template));
        }
    }

    const left: ILeftOnDisk = leftOnDisk(config, root, assetsDir);

    return {
        planned,
        missing,
        companions,
        abandoned: left.abandoned,
        gaps: variantGaps(readCatalog(assetsDir), config, silentOn(readAxes(assetsDir), config.variants)),
        ambiguous: ambiguousNames(readCatalog(assetsDir)),
        unbound: unboundHooks(bindingsOf(config, assetsDir), root),
        drifted: driftedMatchers(bindingsOf(config, assetsDir), root),
        short: shortInSettings(bindingsOf(config, assetsDir), root),
        agentUnbound: unboundAgentChecks(agentChecksIn(config, assetsDir), root),
        agentDrifted: driftedAgents(agentChecksIn(config, assetsDir), root),
        start: startCeilingProblems(
            collectAssets(config, assetsDir)
                .filter((asset: IAsset): boolean => asset.kind === HOOKS_KIND)
                .map((asset: IAsset): IStartHook => ({ id: asset.id, text: asset.text })),
            config.startLimit
        ),
        broken: brokenLinks(readCatalog(assetsDir), config, silentOn(readAxes(assetsDir), config.variants)),
        idle: idleSkips(readCatalog(assetsDir), config),
        cutOnDisk: left.cut,
        namedCut: namedButCut(readCatalog(assetsDir), config),
        retired: retiredOf(config, root),
        strayOverrides: strayOverrides(root, assetsDir),
        written: [],
        bound: null,
        agentBound: null,
        binary: takesDispatcher(config, assetsDir) ? binaryFault(root, version) : null,
    };
}

/** Один запланированный файл: вернуть право без записи, записать с правом по роду либо не трогать. */
function writePlanned(root: string, entry: IPlanned, executable: ReadonlySet<string>): boolean {
    const path: string = join(root, entry.path);
    // Право возвращается и там, где тело переписывать нечего: у файла со снятым битом
    // содержимое сходится, и без этой ветки раскладка чинила бы только то, что и так пишет.
    if (entry.outcome === 'permission') {
        chmodSync(path, 0o755);
        return true;
    }
    if (entry.content === null) {
        // Отказ и сошедшийся файл: писать нечего, и трогать его нельзя.
        return false;
    }
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, entry.content, 'utf8');
    if (executable.has(entry.asset) || entry.asset.startsWith(`${HOOKS_KIND}/`)) {
        chmodSync(path, 0o755);
    }
    return true;
}

/** Раскладка. Отказ хотя бы по одному файлу не пишет ничего: половина разложенного хуже целого. */
export function runSync(config: IConfig, root: string, version: string, assetsDir: string): ISyncResult {
    const result: ISyncResult = planSync(config, root, version, assetsDir);
    const blocked: boolean = [result.missing.size, result.gaps.length, result.ambiguous.length, result.start.length].some(
        (count: number): boolean => count > 0
    );
    // Бинарник при отказе не судится: раскладка не начата, и класть его ещё не пробовали.
    if (blocked || result.planned.some((entry: IPlanned): boolean => isRefusal(entry.outcome))) {
        return { ...result, binary: null };
    }

    // Право на запуск переносится с файла в пакете. Без него гард отвечает отказом доступа, то
    // есть ненулевым кодом, а ненулевой код у гарда значит «правка отбита»: разложенный набор
    // отбивал бы подряд всё, включая сборку и тесты, и причина при этом нигде не называлась.
    const executable: ReadonlySet<string> = new Set(
        collectAssets(config, assetsDir)
            .filter((asset: IAsset): boolean => asset.executable)
            .map((asset: IAsset): string => asset.id)
    );

    // Бинарник ложится до хуков: диспетчер, легший раньше него, отказывал бы каждому событию.
    const laid: ILaidBinary = takesDispatcher(config, assetsDir) ? layBinary(root, dirname(assetsDir)) : { written: [], fault: null };
    if (laid.fault) {
        return { ...result, binary: laid.fault };
    }
    const written: string[] = [...laid.written];
    for (const entry of result.planned) {
        if (writePlanned(root, entry, executable)) {
            written.push(entry.path);
        }
    }

    // Черновик компаньона кладётся только там, где файла нет вовсе. Он без шапки и без суммы:
    // сверять в нём нечего — с первой правки проекта это его текст, а не текст пакета.
    for (const companion of result.companions) {
        if (companion.content === null) {
            continue;
        }
        const path: string = join(root, companion.path);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, companion.content, 'utf8');
        written.push(companion.path);
    }

    // Объявление кладётся вместе с самим гардом, а не печатается просьбой вставить его рукой:
    // разложенный и никем не зовомый гард снаружи неотличим от работающего. Идёт это последним —
    // после того как файлы легли: запись, зовущая гард, которого на диске ещё нет, обещает
    // больше, чем стоит.
    const bound: IBindResult = bindDispatch(bindingsOf(config, assetsDir), root);
    // Модельная проверка зовётся своей записью, а не диспетчером: дерево, не взявшее диспетчера,
    // получает её запись всё равно.
    const agentBound: IAgentBindResult = bindAgentChecks(agentChecksIn(config, assetsDir), root);

    return { ...result, written, bound, agentBound, binary: null };
}

export const pendingOf: (result: ISyncResult) => readonly IPlanned[] = (result: ISyncResult): readonly IPlanned[] =>
    result.planned.filter((entry: IPlanned): boolean => isPending(entry.outcome));
