/**
 * Ключи браузерного хранилища, которые кит занимает под себя. Единый реестр
 * вместо констант, разбросанных по компонентам: так видно весь занятый
 * неймспейс и не возникает двух ключей на одно и то же. Меню и рабочую область
 * читает и пишет `RtKitStorage`, тему — `StorageService`, таблицы —
 * `IDBStorageService` из `@rt-tools/core`.
 *
 * Неймспейс `rt.` отделяет их от ключей приложения-потребителя. Ключи `Old…`
 * остались от прежних версий: их только читают, один раз.
 */
export enum ERtStorageKeys {
    /** Выбранная тема оформления: переживает перезагрузку и смену пользователя */
    Theme = 'rt.theme',

    /** Префикс, а не полный ключ: итоговый вид — `rt.table.columns.<tableId>`. */
    TableColumnsPrefix = 'rt.table.columns.',

    /**
     * Префикс настроек `rt-data-table`: итоговый вид — `rt.data-table.config.<ключ приложения>`.
     * Свой, а не `TableColumnsPrefix`: форма записи другая, и один ключ на обе таблицы дал бы
     * одной прочитать чужое.
     */
    DataTableConfigPrefix = 'rt.data-table.config.',

    /** Настройки боковых меню: один объект, в нём каждое меню под своим номером. */
    SideMenu = 'rt.side-menu',

    /** Префикс ширин рабочей области: итоговый вид — `rt.workspace.<ключ приложения>`. */
    WorkspacePrefix = 'rt.workspace.',

    /** Префикс отметки «старые записи перенесены»: итоговый вид — `rt.migrated.<ключ>`. */
    MigratedPrefix = 'rt.migrated.',

    /** Ширины рабочей области до реестра: `rt-workspace:<ключ приложения>`. */
    OldWorkspacePrefix = 'rt-workspace:',

    /** Настройки боковых меню первого кита. */
    OldSideMenu = 'rtui-side-menu',

    /** Мода подменю первого кита, до общей записи. */
    OldSideMenuMode = 'rtui-side-menu-sub-menu-mode',

    /** Ширина подменю первого кита, до общей записи. */
    OldSideMenuWidth = 'rtui-side-menu-sub-menu-width',
}
