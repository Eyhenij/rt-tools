import { ERtStorageKeys } from './storage-keys.enum';

/** Что области нужно от хранилища. */
export type TRtKitStorageBackend = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Запись-объект из сырого значения; сломанная и чужого вида — `null`.
 *
 * @internal
 */
export function parseRtKitRecord(raw: string | null | undefined): Record<string, unknown> | null {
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
 * Одно хранилище глазами кита. Отказ не бросает: закрытое, полное или отсутствующее, оно отвечает
 * `undefined` и `false`, и компонент держит состояние в памяти.
 *
 * @internal
 */
export class RtKitStorageArea {
    readonly #backend: TRtKitStorageBackend | null;
    /** Занятые ключи: их убирает сброс. `true` — за ключом стоят записи первого кита. */
    readonly #claimed: Map<string, boolean> = new Map();

    constructor(backend: TRtKitStorageBackend | null) {
        this.#backend = backend;
    }

    /** `null` — записи нет, `undefined` — хранилище не отвечает. */
    public read(key: string): string | null | undefined {
        try {
            return this.#backend?.getItem(key);
        } catch {
            return undefined;
        }
    }

    /** Запись-объект; сломанная и чужого вида читается отсутствием. */
    public readRecord(key: string): Record<string, unknown> | null {
        return parseRtKitRecord(this.read(key));
    }

    /** Удалась ли запись. */
    public write(key: string, value: string): boolean {
        return this.#attempt((backend: TRtKitStorageBackend): void => backend.setItem(key, value));
    }

    /** Записи первого кита за этим ключом больше не читаются. */
    public isMigrated(key: string): boolean {
        return this.read(`${ERtStorageKeys.MigratedPrefix}${key}`) === '1';
    }

    /** Стоит ли отметка. Хранилище, которое не читается, её не получает: старое могло быть не видно. */
    public markMigrated(key: string): boolean {
        const mark: string = `${ERtStorageKeys.MigratedPrefix}${key}`;
        const current: string | null | undefined = this.read(mark);

        return current === '1' || (current !== undefined && this.write(mark, '1'));
    }

    /** Ключ занят этим приложением: сброс убирает его, а прочие не трогает. */
    public claim(key: string, hasOld: boolean = false): void {
        this.#claimed.set(key, hasOld);
    }

    /** Убирает занятое и названное; отметка не даёт записям первого кита вернуться. Удалось ли всё. */
    public clear(named: readonly string[] = []): boolean {
        const keys: Set<string> = new Set([...this.#claimed.keys(), ...named]);

        return [...keys].map((key: string): boolean => this.#forget(key, this.#claimed.get(key) ?? false)).every(Boolean);
    }

    #forget(key: string, hasOld: boolean): boolean {
        const removed: boolean = this.#attempt((backend: TRtKitStorageBackend): void => backend.removeItem(key));

        return (!hasOld || this.markMigrated(key)) && removed;
    }

    #attempt(action: (backend: TRtKitStorageBackend) => void): boolean {
        try {
            if (this.#backend) {
                action(this.#backend);
            }

            return this.#backend !== null;
        } catch {
            return false;
        }
    }
}
