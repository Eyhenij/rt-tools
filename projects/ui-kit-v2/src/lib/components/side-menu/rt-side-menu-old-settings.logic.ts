import { isRecord } from '@rt-tools/utils';

import { RT_SIDE_MENU_DEFAULT_ID, TRtSideMenuSettingsRecord } from './rt-side-menu-settings.logic';

/** Номер меню без своего номера в первом ките. */
const OLD_DEFAULT_ID: string = 'default';

/** Что первый кит и его помощники оставили в хранилище. */
export interface IRtSideMenuOldSettings {
    readonly record: TRtSideMenuSettingsRecord;
    readonly mode: string | null | undefined;
    readonly width: string | null | undefined;
}

/** Меню без номера лежало под `default`, теперь — под `main`; сам `default` остаётся. */
export function withDefaultCopied(record: TRtSideMenuSettingsRecord): TRtSideMenuSettingsRecord {
    return OLD_DEFAULT_ID in record && !(RT_SIDE_MENU_DEFAULT_ID in record)
        ? { ...record, [RT_SIDE_MENU_DEFAULT_ID]: record[OLD_DEFAULT_ID] }
        : record;
}

/** Мода и ширина отдельными ключами; недопустимые не считаются. */
function separateFields(old: IRtSideMenuOldSettings): Record<string, unknown> {
    const width: number = old.width?.trim() ? Number(old.width) : NaN;

    return {
        ...(old.mode === 'hover' || old.mode === 'pinned' ? { subMenuMode: old.mode } : {}),
        ...(Number.isFinite(width) ? { subMenuWidth: width } : {}),
    };
}

/** Настройки первого кита одной записью: отдельные мода и ширина заполняют то, чего нет в `main`. */
export function mergeOldSideMenuSettings(old: IRtSideMenuOldSettings): TRtSideMenuSettingsRecord {
    const menus: TRtSideMenuSettingsRecord = withDefaultCopied(old.record);
    const fields: Record<string, unknown> = separateFields(old);
    const main: unknown = menus[RT_SIDE_MENU_DEFAULT_ID];

    return Object.keys(fields).length ? { ...menus, [RT_SIDE_MENU_DEFAULT_ID]: { ...fields, ...(isRecord(main) ? main : {}) } } : menus;
}
