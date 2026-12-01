import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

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
import * as core from '../core';
import type { IButton, IRtDataTable, IRtIcon, IRtInput, TRtDataTableFilters, TRtDataTableLook, TRtRadius } from '../core';

interface IRow {
    readonly name: string;
}

/** `true`, только когда оба типа принимают значения друг друга. */
type TSame<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

/** Каталог `src/lib` кита. */
const LIB: string = join(__dirname, '..');

/** Имена выполнения модели таблицы: их отдают четыре входа, и объект обязан быть один. */
const TABLE_NAMES: readonly string[] = [
    'ERtDataTableCellColor',
    'ERtDataTableColumnType',
    'ERtDataTableFilterType',
    'RT_DATA_TABLE_PRESET_FROM_HOST',
];

/** Адреса импортов и переотдач файла, которые ведут в компоненты кита. */
function componentImports(text: string): readonly string[] {
    return [...text.matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)]
        .map((match: RegExpMatchArray): string => match[1])
        .filter((address: string): boolean => /(^|\/)components\//.test(address) || address.startsWith('@rt-tools/ui-kit-v2'));
}

/** Рабочие файлы общего модуля — всё под `src/lib`, кроме компонентов — и модель таблицы. */
function sharedFiles(): readonly string[] {
    return readdirSync(LIB, { recursive: true, encoding: 'utf8' }).filter(
        (path: string): boolean =>
            path.endsWith('.ts') &&
            !path.endsWith('.spec.ts') &&
            (!path.startsWith('components/') || path.startsWith('components/data-table-model/'))
    );
}

/** Имена выполнения, которые корень пакета и вход `core` отдавали до переезда типов. */
const RUNTIME_NAMES: readonly string[] = [
    'ERtDataTableCellColor',
    'ERtDataTableColumnType',
    'ERtDataTableFilterType',
    'RT_DATA_TABLE_PRESET_FROM_HOST',
    'RT_PRESET_MATERIAL_CLASS',
    'RT_RADIUS_DEFAULT',
    'RT_RADIUS_STEPS',
    'iconsName',
];

/* Значения ниже держат типы: пропавшее имя или иное значение останавливает проверку типов кита. */
const appearance: IButton.Appearance & IRootButton.Appearance = 'filled';
const inputSize: IRtInput.Size & IRootInput.Size = 'md';
const radius: TRtRadius & TRootRadius = 'lg';
const iconName: IRtIcon.Name & IRootIcon.Name = 'alarm-clock';
const placement: IRootTooltip.Placement = 'top';
const labelCase: IRootDynamicSelector.LabelCase = 'upper';
const look: IRtDataTable.Look & IRootDataTable.Look = 'material';
const filters: TRtDataTableFilters<IRow> & TRootDataTableFilters<IRow> = [];
const sameLook: TSame<tableModel.IRtDataTable.Look, TRtDataTableLook> = true;

describe('Общие типы кита', (): void => {
    it.each(RUNTIME_NAMES)('SC-UKV-2091 — корень пакета и вход core отдают %s, как до переезда типов', (name: string): void => {
        expect(Reflect.get(core, name)).toBeDefined();
        expect(Reflect.get(root, name)).toBe(Reflect.get(core, name));
    });

    it('SC-UKV-2091 — прежние имена типов собираются из корня пакета и входа core', (): void => {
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

    it.each(TABLE_NAMES)('SC-UKV-2092 — %s из каждого входа один и тот же объект', (name: string): void => {
        const declared: unknown = Reflect.get(tableModel, name);

        expect(declared).toBeDefined();
        expect(Reflect.get(table, name)).toBe(declared);
        expect(Reflect.get(core, name)).toBe(declared);
        expect(Reflect.get(root, name)).toBe(declared);
    });

    it('SC-UKV-2092 — вид таблицы в настройках и в модели принимает одни и те же значения', (): void => {
        expect(sameLook).toBe(true);
    });

    it('SC-UKV-2093 — общий модуль берёт из компонентов только модель таблицы, и только вход core', (): void => {
        const found: readonly string[] = sharedFiles().flatMap((path: string): string[] =>
            componentImports(readFileSync(join(LIB, path), 'utf8')).map((address: string): string => `${path} → ${address}`)
        );

        expect(sharedFiles()).toContain('config/rt-kit-config.model.ts');
        expect(sharedFiles()).toContain('components/data-table-model/rt-data-table.model.ts');
        expect(found).toEqual(['core.ts → @rt-tools/ui-kit-v2/data-table-model']);
    });

    it.each([
        "import { IButton } from '../components/button/rt-button.model';",
        "export * from './components/data-table/rt-data-table.model';",
        "import type { IRtDataTable } from '@rt-tools/ui-kit-v2/data-table';",
        "const lazy = import('@rt-tools/ui-kit-v2/data-table');",
    ])('SC-UKV-2093 — строка «%s» в общем модуле опознаётся как импорт из компонента', (line: string): void => {
        expect(componentImports(line)).toHaveLength(1);
    });
});
