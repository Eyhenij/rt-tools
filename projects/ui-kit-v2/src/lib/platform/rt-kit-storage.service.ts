import { inject, InjectionToken, Service } from '@angular/core';

import { Observable, Subject } from 'rxjs';

import { LOCAL_STORAGE, PlatformService, StorageService } from '@rt-tools/core';

import { RtKitStorageArea, TRtKitStorageBackend } from './rt-kit-storage-area';
import { ERtStorageKeys } from './storage-keys.enum';

/**
 * Ключи меню, известные до его создания: их тоже убирает сброс.
 *
 * @internal
 */
export const RT_KIT_STORAGE_KEYS: InjectionToken<readonly string[]> = new InjectionToken<readonly string[]>('RT_KIT_STORAGE_KEYS');

/** Хранилище браузера места внедрения; закрытое настройками бросает уже при получении. */
function openStorage(): Storage | null {
    try {
        return inject(PlatformService).isPlatformBrowser ? (inject(LOCAL_STORAGE, { optional: true }) ?? null) : null;
    } catch {
        return null;
    }
}

/** Сервис хранения приложения: оно могло подменить его своим, и записи рабочей области лежат там. */
function openService(): StorageService | null {
    try {
        return inject(PlatformService).isPlatformBrowser ? inject(StorageService, { optional: true }) : null;
    } catch {
        return null;
    }
}

/** Сервис приложения хранит значения, область — строки. */
function serviceBackend(service: StorageService): TRtKitStorageBackend {
    return {
        getItem: (key: string): string | null => {
            const value: unknown = service.getItem<unknown>(key);

            return value === null || value === undefined ? null : JSON.stringify(value);
        },
        setItem: (key: string, value: string): void => service.setItem(key, JSON.parse(value)),
        removeItem: (key: string): void => service.removeItem(key),
    };
}

/**
 * Сохранённое состояние бокового меню и рабочей области. Приложению нужен один вызов — `clear()`.
 *
 * Сброс трогает только ключи этого приложения: ключ меню, который назвал
 * `provideRtSideMenuSettings` в корне или создало меню, и ключи открытых с запуска рабочих областей.
 * Рабочую область, которую ещё не открывали, приложение называет само: её запись ищется в сервисе
 * хранения корня. Тему, таблицы и записи
 * первого кита сброс не трогает.
 */
@Service()
export class RtKitStorage {
    readonly #clearedSource: Subject<void> = new Subject<void>();
    readonly #areas: Map<object, RtKitStorageArea> = new Map();
    readonly #records: RtKitStorageArea;

    /** Приложение сбросило сохранённое: компонент забывает и то, что держит в памяти. */
    public readonly cleared$: Observable<void> = this.#clearedSource.asObservable();

    constructor() {
        const root: RtKitStorageArea = this.area(openStorage());

        (inject(RT_KIT_STORAGE_KEYS, { optional: true }) ?? []).forEach((key: string): void => root.claim(key, true));
        this.#records = this.records(openService()) ?? root;
    }

    /**
     * Одно хранилище — одна область; у каждого места внедрения оно своё.
     *
     * @internal
     */
    public area(storage: Storage | null): RtKitStorageArea {
        return storage ? this.#known(storage, storage) : new RtKitStorageArea(null);
    }

    /**
     * Область над сервисом хранения приложения.
     *
     * @internal
     */
    public records(service: StorageService | null): RtKitStorageArea | null {
        return service ? this.#known(service, serviceBackend(service)) : null;
    }

    /**
     * Сброс сохранённого. `workspaces` — ключи рабочих областей, которые с запуска не открывали.
     * `false` — хранилище не дало убрать часть записей или не отвечает.
     */
    public clear(workspaces: readonly string[] = []): boolean {
        const named: string[] = workspaces.map((key: string): string => `${ERtStorageKeys.WorkspacePrefix}${key}`);
        const results: boolean[] = [...this.#areas.values()].map((area: RtKitStorageArea): boolean =>
            area.clear(area === this.#records ? named : [])
        );

        this.#clearedSource.next();

        return results.length > 0 && results.every(Boolean);
    }

    #known(owner: object, backend: TRtKitStorageBackend): RtKitStorageArea {
        const area: RtKitStorageArea = this.#areas.get(owner) ?? new RtKitStorageArea(backend);

        this.#areas.set(owner, area);

        return area;
    }
}

/**
 * Хранилище браузера в месте внедрения.
 *
 * @internal
 */
export function injectRtKitStorage(): RtKitStorageArea {
    return inject(RtKitStorage).area(openStorage());
}

/**
 * Хранилище записей в месте внедрения: через сервис приложения, а без него — хранилище браузера.
 *
 * @internal
 */
export function injectRtKitRecords(): RtKitStorageArea {
    const storage: RtKitStorage = inject(RtKitStorage);

    return storage.records(openService()) ?? storage.area(openStorage());
}
