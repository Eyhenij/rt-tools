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
function withDefaultCopied(record: TRtSideMenuSettingsRecord): TRtSideMenuSettingsRecord {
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

/**
 * Запись вместе с тем, чего в ней нет, а в старых есть. Своё побеждает: меню берётся старое, только
 * когда нового нет, поле — только когда его нет у `main`. Добавить нечего — та же запись.
 */
export function mergeOldSideMenuSettings(record: TRtSideMenuSettingsRecord, old: IRtSideMenuOldSettings): TRtSideMenuSettingsRecord {
    const menus: TRtSideMenuSettingsRecord = withDefaultCopied({ ...withDefaultCopied(old.record), ...record });
    const main: unknown = menus[RT_SIDE_MENU_DEFAULT_ID];
    const fields: Record<string, unknown> = { ...separateFields(old), ...(isRecord(main) ? main : {}) };
    const merged: TRtSideMenuSettingsRecord = Object.keys(fields).length ? { ...menus, [RT_SIDE_MENU_DEFAULT_ID]: fields } : menus;

    return JSON.stringify(merged) === JSON.stringify(record) ? record : merged;
}
