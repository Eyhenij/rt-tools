/**
 * Ядро кита: настройки, словари, среда исполнения, токены, чистые функции и модели,
 * на которых стоят настройки, и общая работа с вариантами выбора: обход дерева, подсветка
 * совпадений, прокрутка к варианту. Компоненты берут это отсюда, друг у друга — через свои точки
 * входа.
 */
export * from './config';
export * from './i18n';
export * from './models';
export * from './options';
export * from './platform';
export * from './pipes';
export * from './scroll';
export * from './tokens';
export * from './util';

export {
    /** @deprecated Бери из `@rt-tools/ui-kit-v2/data-table` или из корня пакета. */
    ERtDataTableCellColor,
    /** @deprecated Бери из `@rt-tools/ui-kit-v2/data-table` или из корня пакета. */
    ERtDataTableColumnType,
    /** @deprecated Бери из `@rt-tools/ui-kit-v2/data-table` или из корня пакета. */
    ERtDataTableFilterType,
    /** @deprecated Бери из `@rt-tools/ui-kit-v2/data-table` или из корня пакета. */
    RT_DATA_TABLE_PRESET_FROM_HOST,
    /** @deprecated Бери из `@rt-tools/ui-kit-v2/data-table` или из корня пакета. */
    type IRtDataTable,
    /** @deprecated Бери из `@rt-tools/ui-kit-v2/data-table` или из корня пакета. */
    type TRtDataTableFilters,
} from '@rt-tools/ui-kit-v2/data-table-model';
