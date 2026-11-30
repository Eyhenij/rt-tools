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

/** Поля одного меню: своё побеждает, сломанное своё уступает целому старому. */
function mergeMenu(old: unknown, current: unknown): unknown {
    if (isRecord(old) && isRecord(current)) {
        return { ...old, ...current };
    }

    return current === undefined || (isRecord(old) && !isRecord(current)) ? old : current;
}

/**
 * Запись вместе с тем, чего в ней нет, а в старых есть, — меню и поля меню. Своё побеждает.
 */
export function mergeOldSideMenuSettings(record: TRtSideMenuSettingsRecord, old: IRtSideMenuOldSettings): TRtSideMenuSettingsRecord {
    const menus: TRtSideMenuSettingsRecord = { ...record };

    for (const [id, settings] of Object.entries(withDefaultCopied(old.record))) {
        menus[id] = mergeMenu(settings, record[id]);
    }

    const fields: Record<string, unknown> = separateFields(old);

    return Object.keys(fields).length ? { ...menus, [RT_SIDE_MENU_DEFAULT_ID]: mergeMenu(fields, menus[RT_SIDE_MENU_DEFAULT_ID]) } : menus;
}
