import { ERtStorageKeys } from './storage-keys.enum';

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
 * Одно хранилище браузера глазами кита. Отказ не бросает: закрытое, полное или отсутствующее, оно
 * отвечает `undefined` и `false`, и компонент держит состояние в памяти.
 *
 * @internal
 */
export class RtKitStorageArea {
    readonly #storage: Storage | null;

    constructor(storage: Storage | null) {
        this.#storage = storage;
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

    /** Стоит ли отметка. Хранилище, которое не читается, её не получает: старое могло быть не видно. */
    public markMigrated(key: string): boolean {
        const mark: string = `${ERtStorageKeys.MigratedPrefix}${key}`;
        const current: string | null | undefined = this.read(mark);

        return current === '1' || (current !== undefined && this.write(mark, '1'));
    }

    /** Убирает состояние меню и рабочей области, отметки не дают старому вернуться. Удалось ли всё. */
    public clear(ownKeys: ReadonlySet<string>): boolean {
        const keys: string[] = this.#keys();
        // меню под своим ключом общей записи не касается: она может быть соседнего приложения
        const own: string[] = ownKeys.size ? [...ownKeys] : [ERtStorageKeys.SideMenu];
        const migrated: string[] = keys
            .filter((key: string): boolean => key.startsWith(ERtStorageKeys.OldWorkspacePrefix))
            .map((key: string): string => `${ERtStorageKeys.WorkspacePrefix}${key.slice(ERtStorageKeys.OldWorkspacePrefix.length)}`);
        const removed: boolean[] = keys
            .filter((key: string): boolean => own.includes(key) || key.startsWith(ERtStorageKeys.WorkspacePrefix))
            .map((key: string): boolean => this.#remove(key));
        const marked: boolean[] = [...own, ...migrated].map((key: string): boolean => this.markMigrated(key));

        return [...removed, ...marked].every(Boolean);
    }

    #keys(): string[] {
        const storage: Storage | null = this.#storage;

        try {
            return Array.from({ length: storage?.length ?? 0 }, (_: unknown, index: number): string => storage?.key(index) ?? '');
        } catch {
            return [];
        }
    }

    #remove(key: string): boolean {
        try {
            this.#storage?.removeItem(key);

            return true;
        } catch {
            return false;
        }
    }
}
