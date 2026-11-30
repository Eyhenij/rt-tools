import { inject, Injectable, InjectionToken } from '@angular/core';

import { Observable, Subject } from 'rxjs';

import { LOCAL_STORAGE, PlatformService } from '@rt-tools/core';

import { RtKitStorageArea } from './rt-kit-storage-area';

/**
 * Свои ключи хранилища, которые приложение задало компонентам кита: их тоже убирает сброс.
 *
 * @internal
 */
export const RT_KIT_STORAGE_KEYS: InjectionToken<readonly string[]> = new InjectionToken<readonly string[]>('RT_KIT_STORAGE_KEYS');

/** Хранилище места внедрения; закрытое настройками браузера бросает уже при получении. */
function openStorage(): Storage | null {
    try {
        return inject(PlatformService).isPlatformBrowser ? (inject(LOCAL_STORAGE, { optional: true }) ?? null) : null;
    } catch {
        return null;
    }
}

/**
 * Сохранённое состояние бокового меню и рабочей области. Приложению нужен один вызов — `clear()`.
 *
 * Старые записи сброс не удаляет: ими может пользоваться соседнее приложение адреса. Ключи `rt.*`
 * общие на адрес, и сброс касается соседа на том же ките. Тему и таблицы он не трогает. Свой ключ
 * меню сброс знает, когда `provideRtSideMenuSettings` стоит в корне или меню уже создано.
 */
@Injectable({ providedIn: 'root' })
export class RtKitStorage {
    readonly #clearedSource: Subject<void> = new Subject<void>();
    readonly #ownKeys: Set<string> = new Set(inject(RT_KIT_STORAGE_KEYS, { optional: true }) ?? []);
    readonly #areas: Map<Storage, RtKitStorageArea> = new Map();

    /** Приложение сбросило сохранённое: компонент забывает и то, что держит в памяти. */
    public readonly cleared$: Observable<void> = this.#clearedSource.asObservable();

    constructor() {
        this.area(openStorage());
    }

    /**
     * Одно хранилище — одна область; у каждого места внедрения оно своё.
     *
     * @internal
     */
    public area(storage: Storage | null): RtKitStorageArea {
        const known: RtKitStorageArea | undefined = storage ? this.#areas.get(storage) : undefined;
        const area: RtKitStorageArea = known ?? new RtKitStorageArea(storage);

        if (storage) {
            this.#areas.set(storage, area);
        }

        return area;
    }

    /**
     * Свой ключ компонента: сброс убирает и его.
     *
     * @internal
     */
    public claim(key: string): void {
        this.#ownKeys.add(key);
    }

    /** Сброс сохранённого. `false` — хранилище не дало убрать часть записей или не отвечает. */
    public clear(): boolean {
        const results: boolean[] = [...this.#areas.values()].map((area: RtKitStorageArea): boolean => area.clear(this.#ownKeys));

        this.#clearedSource.next();

        return results.length > 0 && results.every(Boolean);
    }
}

/**
 * Хранилище кита в месте внедрения.
 *
 * @internal
 */
export function injectRtKitStorage(): RtKitStorageArea {
    return inject(RtKitStorage).area(openStorage());
}
