import { inject, Injectable, InjectionToken } from '@angular/core';

import { Observable, Subject } from 'rxjs';

import { LOCAL_STORAGE } from '@rt-tools/core';

import { ERtStorageKeys } from './storage-keys.enum';

/** Свои ключи хранилища, которые приложение задало компонентам кита: их тоже убирает сброс. */
export const RT_KIT_STORAGE_KEYS: InjectionToken<readonly string[]> = new InjectionToken<readonly string[]>('RT_KIT_STORAGE_KEYS');

/** Хранилище из внедрения; закрытое настройками браузера бросает уже при получении. */
function openStorage(): Storage | null {
    try {
        return inject(LOCAL_STORAGE, { optional: true }) ?? null;
    } catch {
        return null;
    }
}

function parseRecord(raw: string | null | undefined): Record<string, unknown> | null {
    if (!raw) {
        return null;
    }

    try {
        const value: unknown = JSON.parse(raw);

        return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
    } catch {
        return null;
    }
}

/**
 * Состояние компонентов кита в `localStorage` под ключами `ERtStorageKeys`.
 *
 * Отказ хранилища не бросает: закрытое, полное или отсутствующее, оно отвечает `undefined` и `false`,
 * и компонент держит состояние в памяти. Ключи `rt.*` общие на адрес.
 */
@Injectable({ providedIn: 'root' })
export class RtKitStorage {
    readonly #clearedSource: Subject<void> = new Subject<void>();
    readonly #ownKeys: Set<string> = new Set(inject(RT_KIT_STORAGE_KEYS, { optional: true }) ?? []);
    #storage: Storage | null = openStorage();

    /** Приложение сбросило сохранённое: компонент забывает и то, что держит в памяти. */
    public readonly cleared$: Observable<void> = this.#clearedSource.asObservable();

    /** Хранилище, поставленное ниже корня, корневой сервис сам не видит — его приносит компонент. */
    public attach(storage: Storage | null): void {
        this.#storage ??= storage;
    }

    /** Свой ключ компонента: сброс убирает и его. */
    public claim(key: string): void {
        this.#ownKeys.add(key);
    }

    /** `null` — записи нет, `undefined` — хранилище не отвечает. */
    public read(key: string): string | null | undefined {
        try {
            return this.#storage?.getItem(key);
        } catch {
            return undefined;
        }
    }

    /** Запись-объект; сломанная и чужого вида читается отсутствием. */
    public readRecord(key: string): Record<string, unknown> | null {
        return parseRecord(this.read(key));
    }

    /** Удалась ли запись. */
    public write(key: string, value: string): boolean {
        try {
            this.#storage?.setItem(key, value);

            return this.#storage !== null;
        } catch {
            return false;
        }
    }

    /** Старые записи этого ключа уже перенесены, и читать их больше нельзя. */
    public isMigrated(key: string): boolean {
        return this.read(`${ERtStorageKeys.MigratedPrefix}${key}`) === '1';
    }

    public markMigrated(key: string): void {
        if (!this.isMigrated(key)) {
            this.write(`${ERtStorageKeys.MigratedPrefix}${key}`, '1');
        }
    }

    /**
     * Сброс сохранённого боковым меню и рабочей областью. Старые записи остаются — ими может
     * пользоваться соседнее приложение адреса, — но отметки переноса не дают им вернуться. Тему и
     * таблицы сброс не трогает.
     */
    public clear(): void {
        const keys: string[] = this.#keys();
        const own: string[] = [ERtStorageKeys.SideMenu, ...this.#ownKeys];

        for (const key of keys) {
            if (own.includes(key) || key.startsWith(ERtStorageKeys.WorkspacePrefix)) {
                this.#remove(key);
            }
        }

        for (const key of keys) {
            if (key.startsWith(ERtStorageKeys.OldWorkspacePrefix)) {
                this.markMigrated(`${ERtStorageKeys.WorkspacePrefix}${key.slice(ERtStorageKeys.OldWorkspacePrefix.length)}`);
            }
        }

        own.forEach((key: string): void => this.markMigrated(key));
        this.#clearedSource.next();
    }

    #keys(): string[] {
        const storage: Storage | null = this.#storage;

        try {
            return Array.from({ length: storage?.length ?? 0 }, (_: unknown, index: number): string => storage?.key(index) ?? '');
        } catch {
            return [];
        }
    }

    #remove(key: string): void {
        try {
            this.#storage?.removeItem(key);
        } catch {
            // хранилище закрыто — убирать нечего
        }
    }
}

/** Хранилище кита для компонента: вместе с `LOCAL_STORAGE` его места внедрения. */
export function injectRtKitStorage(): RtKitStorage {
    const storage: RtKitStorage = inject(RtKitStorage);

    storage.attach(openStorage());

    return storage;
}
