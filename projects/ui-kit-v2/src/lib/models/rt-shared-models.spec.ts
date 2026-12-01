import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

import * as root from '../../public-api';
import type {
    IButton as IRootButton,
    IRtDataTable as IRootDataTable,
    IRtDynamicSelector as IRootDynamicSelector,
    IRtIcon as IRootIcon,
    IRtInput as IRootInput,
    IRtTooltip as IRootTooltip,
    TRtDataTableFilters as TRootDataTableFilters,
    TRtRadius as TRootRadius,
} from '../../public-api';
import * as table from '../components/data-table';
import * as tableModel from '../components/data-table-model';
import type { IRtTooltip } from '../components/tooltip';
import * as core from '../core';
import type { IButton, IRtDataTable, IRtIcon, IRtInput, TRtDataTableFilters, TRtDataTableLook, TRtRadius } from '../core';

interface IRow {
    readonly name: string;
}

/** `true`, только когда оба типа принимают значения друг друга. */
type TSame<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

/** Каталог `src/lib` кита. */
const LIB: string = join(__dirname, '..');

const PACKAGE: string = '@rt-tools/ui-kit-v2';

const TABLE_MODEL: string = 'components/data-table-model/';

/** Имена выполнения модели таблицы: их отдают четыре входа, и объект обязан быть один. */
const TABLE_NAMES: readonly string[] = [
    'ERtDataTableCellColor',
    'ERtDataTableColumnType',
    'ERtDataTableFilterType',
    'RT_DATA_TABLE_PRESET_FROM_HOST',
];

/** Имена выполнения, которые корень пакета и вход `core` отдавали до переезда типов. */
const RUNTIME_NAMES: readonly string[] = [...TABLE_NAMES, 'RT_PRESET_MATERIAL_CLASS', 'RT_RADIUS_DEFAULT', 'RT_RADIUS_STEPS', 'iconsName'];

/** Ведёт ли путь от `src/lib` туда, куда файлу общего модуля нельзя. */
function forbidden(path: string, address: string): boolean {
    const target: string = address
        .replace(/\/$/, '')
        .replace(/\.[jt]s$/, '')
        .replace(/\/index$/, '');
    const home: string | undefined = [TABLE_MODEL, 'models/'].find((folder: string): boolean => path.startsWith(folder));

    if (home !== undefined) {
        return `${target}/` !== home && !target.startsWith(home);
    }

    return target.startsWith('..') || target === 'core' || target === 'components' || target.startsWith('components/');
}

/** Адреса импортов и переотдач файла, которые ведут в компоненты, обратно во вход `core` или из каталога вон. */
function upwardImports(path: string, text: string): readonly string[] {
    return [...text.replace(/\/\*[\s\S]*?\*\//g, ' ').matchAll(/(?:\bfrom|\bimport|\brequire)\s*\(?\s*['"`]([^'"`]+)['"`]/g)]
        .map((match: RegExpMatchArray): string => match[1])
        .filter((address: string): boolean =>
            address.startsWith('.')
                ? forbidden(path, normalize(join(dirname(path), address)))
                : address === PACKAGE || address.startsWith(`${PACKAGE}/`)
        );
}

/** Рабочие файлы общего модуля — всё под `src/lib`, кроме компонентов и историй — и модель таблицы. */
function sharedFiles(): readonly string[] {
    return readdirSync(LIB, { recursive: true, encoding: 'utf8' }).filter(
        (path: string): boolean =>
            path.endsWith('.ts') &&
            !/\.spec\.ts$|\/stories\//.test(path) &&
            (!path.startsWith('components/') || path.startsWith(TABLE_MODEL))
    );
}

/* Значения ниже держат имена типов: пропавшее имя останавливает проверку типов кита. */
const appearance: IButton.Appearance & IRootButton.Appearance = 'filled';
const inputSize: IRtInput.Size & IRootInput.Size = 'md';
const radius: TRtRadius & TRootRadius = 'lg';
const iconName: IRtIcon.Name & IRootIcon.Name = 'alarm-clock';
const placement: IRtTooltip.Placement & IRootTooltip.Placement = 'top';
const labelCase: IRootDynamicSelector.LabelCase = 'upper';
const look: IRtDataTable.Look & IRootDataTable.Look = 'material';
const filters: TRtDataTableFilters<IRow> & TRootDataTableFilters<IRow> = [];
const sameLook: TSame<tableModel.IRtDataTable.Look, TRtDataTableLook> = true;

describe('Общие типы кита', (): void => {
    it.each(RUNTIME_NAMES)('SC-UKV-2091 — корень пакета и вход core отдают %s, как до переезда типов', (name: string): void => {
        expect(Reflect.get(core, name)).toBeDefined();
        expect(Reflect.get(root, name)).toBe(Reflect.get(core, name));
    });

    it('SC-UKV-2091 — прежние имена типов собираются из корня пакета и прежних входов', (): void => {
        expect([appearance, inputSize, radius, iconName, placement, labelCase, look, filters]).toEqual([
            'filled',
            'md',
            'lg',
            'alarm-clock',
            'top',
            'upper',
            'material',
            [],
        ]);
    });

    it('SC-UKV-2091 — значения перечислений таблицы прежние: ими записаны колонки в настройках людей', (): void => {
        expect(Object.values(root.ERtDataTableColumnType)).toEqual(['date', 'percent', 'array', 'boolean', 'text', 'currency', 'custom']);
        expect(Object.values(root.ERtDataTableFilterType)).toEqual(['text', 'number', 'select', 'date']);
        expect(Object.values(root.ERtDataTableCellColor)).toEqual(['neutral', 'danger', 'warning', 'success', 'empty']);
    });

    it.each(TABLE_NAMES)('SC-UKV-2092 — %s из каждого входа один и тот же объект', (name: string): void => {
        const declared: unknown = Reflect.get(tableModel, name);

        expect(declared).toBeDefined();
        expect(Reflect.get(table, name)).toBe(declared);
        expect(Reflect.get(core, name)).toBe(declared);
        expect(Reflect.get(root, name)).toBe(declared);
    });

    it('SC-UKV-2092 — вид таблицы в настройках и в модели принимает одни и те же значения: расхождение останавливает проверку типов', (): void => {
        expect(sameLook).toBe(true);
    });

    it('SC-UKV-2093 — общий модуль берёт из компонентов только модель таблицы, и только вход core', (): void => {
        const found: readonly string[] = sharedFiles().flatMap((path: string): string[] =>
            upwardImports(path, readFileSync(join(LIB, path), 'utf8')).map((address: string): string => `${path} → ${address}`)
        );

        expect(sharedFiles()).toContain('config/rt-kit-config.model.ts');
        expect(sharedFiles()).toContain(`${TABLE_MODEL}rt-data-table.model.ts`);
        expect(found).toEqual([`core.ts → ${PACKAGE}/data-table-model`]);
    });

    it.each([
        ['config/a.ts', "import { IButton } from '../components/button/rt-button.model';"],
        ['config/a.ts', 'import { IButton } from "../components/button";'],
        ['config/a.ts', "import '../components/badge';"],
        ['config/a.ts', "import type { IRtDataTable } from '@rt-tools/ui-kit-v2/data-table';"],
        ['config/a.ts', "const lazy = import('@rt-tools/ui-kit-v2/data-table');"],
        ['config/a.ts', "const lazy = require('../components');"],
        ['config/a.ts', "import {\n    IButton,\n} from\n    '../core';"],
        ['core.ts', "export * from './components/data-table/rt-data-table.model';"],
        ['models/a.ts', "export * from '../platform';"],
        ['models/a.ts', "export * from '../core';"],
        ['models/a.ts', "import { x } from '../../public-api';"],
        ['config/a.ts', "import { x } from '../core.js';"],
        ['config/a.ts', "import { x } from /* вход */ '../components/index.ts';"],
        ['config/a.ts', "import { x } from '@rt-tools/ui-kit-v2';"],
        [`${TABLE_MODEL}a.ts`, "import { x } from '../data-table';"],
        [`${TABLE_MODEL}a.ts`, "import { x } from '../../core';"],
    ])('SC-UKV-2093 — в файле %s отвергнута строка «%s»', (path: string, line: string): void => {
        expect(upwardImports(path, line)).toHaveLength(1);
    });

    it.each([
        ['config/a.ts', "import { IButton } from '../models';"],
        ['models/a.ts', "import { iconsName } from './rt-icon-names';"],
        ['models/a.ts', "import { iconsName } from '.';"],
        ['models/a.ts', "import { iconsName } from '../models/index';"],
        ['config/a.ts', "import { x } from '@rt-tools/ui-kit-v2-extra';"],
        [`${TABLE_MODEL}a.ts`, "import { ISortModel } from '@rt-tools/utils';"],
    ])('SC-UKV-2093 — в файле %s принята строка «%s»', (path: string, line: string): void => {
        expect(upwardImports(path, line)).toEqual([]);
    });

    it('SC-UKV-2094 — строка с именами таблицы во входе core помечена устаревшей и отдаёт ровно эти имена', (): void => {
        const text: string = readFileSync(join(LIB, 'core.ts'), 'utf8');
        const mark: string =
            /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export \* from '@rt-tools\/ui-kit-v2\/data-table-model';/.exec(text)?.[1] ?? '';
        const declared: readonly string[] = [
            ...readFileSync(join(LIB, TABLE_MODEL, 'rt-data-table.model.ts'), 'utf8').matchAll(
                /^export (?:enum|const|type|namespace) (\w+)/gm
            ),
        ].map((match: RegExpMatchArray): string => match[1]);

        expect(mark).toMatch(/@deprecated .*`@rt-tools\/ui-kit-v2\/data-table`/);
        expect([...declared].sort()).toEqual([...TABLE_NAMES, 'IRtDataTable', 'TRtDataTableFilters'].sort());
    });
});
