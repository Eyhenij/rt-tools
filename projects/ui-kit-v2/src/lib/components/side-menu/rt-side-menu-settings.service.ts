import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
    computed,
    DestroyRef,
    EnvironmentProviders,
    inject,
    Injectable,
    InjectionToken,
    makeEnvironmentProviders,
    Signal,
    signal,
    WritableSignal,
} from '@angular/core';

import { PlatformService, WINDOW } from '@rt-tools/core';

import { ERtStorageKeys, injectRtKitStorage, RT_KIT_STORAGE_KEYS, RtKitStorage, RtKitStorageArea } from '@rt-tools/ui-kit-v2/core';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { moveVisibleSideMenuFavorite, normalizeSideMenuFavorites } from './rt-side-menu-favorites.logic';
import { mergeOldSideMenuSettings } from './rt-side-menu-old-settings.logic';
import {
    normalizeSideMenuId,
    normalizeSideMenuSettings,
    omitSideMenuSettings,
    parseSideMenuSettingsRecord,
    patchSideMenuSettings,
    readSideMenuSettings,
    TRtSideMenuSettingsRecord,
} from './rt-side-menu-settings.logic';
import { clampSideMenuWidth } from './rt-side-menu.logic';
import { IRtSideMenu } from './rt-side-menu.model';

/** Значки кнопок строки избранного: «убрать» и ручка перетаскивания. */
export interface IRtSideMenuFavoritesIcons {
    readonly remove: IRtIcon.Name;
    readonly drag: IRtIcon.Name;
}

export interface IRtSideMenuSettingsConfig {
    /** Свой ключ хранилища, если приложению нужен не общий ключ кита. */
    readonly storageKey?: string;
    /** Свои значки кнопок избранного; не названный берётся из набора кита. */
    readonly icons?: Partial<IRtSideMenuFavoritesIcons>;
}

/** Корзина и вертикальная двойная стрелка — те же знаки, что у первого кита. */
const DEFAULT_FAVORITES_ICONS: IRtSideMenuFavoritesIcons = { remove: 'trash', drag: 'arrows-v' };

export const RT_SIDE_MENU_SETTINGS_CONFIG: InjectionToken<IRtSideMenuSettingsConfig> = new InjectionToken<IRtSideMenuSettingsConfig>(
    'RT_SIDE_MENU_SETTINGS_CONFIG'
);

/** Сигнал на номер меню один: повторный вызов отдаёт тот же. */
function cached<T>(cache: Map<string, Signal<T>>, menuId: string, read: (menuId: string) => T): Signal<T> {
    const id: string = normalizeSideMenuId(menuId);
    let value: Signal<T> | undefined = cache.get(id);

    if (!value) {
        value = computed((): T => read(id));
        cache.set(id, value);
    }

    return value;
}

/**
 * Настройки боковых меню в хранилище браузера: режим и ширина подменю, избранное и свёрнутые блоки
 * избранного под номером каждого меню.
 *
 * Перед каждой записью ключ читается заново: соседняя вкладка или приложение могли записать своё,
 * и запись из копии затёрла бы их. Правится одно поле одного меню, остальное уходит как лежало.
 * Изменения из других вкладок приходят событием `storage` и обновляют сигналы.
 *
 * Запись идёт через хранилище кита: оно отвечает, удалась ли она. Без хранилища, вне браузера,
 * закрытое или полное — настройки живут в памяти, и ни чтение, ни запись не бросают. Настройки
 * первого кита дочитываются один раз, сами они остаются.
 *
 * Сервис ставится провайдером окружения — `provideRtSideMenuSettings()`, — а меню берёт его
 * необязательно: не поставлен — меню ничего не хранит, режим и ширина приходят входами.
 */
@Injectable()
export class RtSideMenuSettingsService {
    readonly #config: IRtSideMenuSettingsConfig = inject(RT_SIDE_MENU_SETTINGS_CONFIG, { optional: true }) ?? {};
    readonly #storage: RtKitStorageArea = injectRtKitStorage();
    readonly #kitStorage: RtKitStorage = inject(RtKitStorage);
    readonly #key: string = this.#config.storageKey?.trim() || ERtStorageKeys.SideMenu;
    readonly #menus: Map<string, Signal<IRtSideMenu.Settings>> = new Map();
    readonly #modes: Map<string, Signal<IRtSideMenu.SubMenuMode>> = new Map();
    readonly #widths: Map<string, Signal<number | null>> = new Map();
    readonly #favorites: Map<string, Signal<ReadonlyArray<IRtSideMenu.FavoriteId>>> = new Map();
    readonly #collapsed: Map<string, Signal<ReadonlyArray<IRtSideMenu.Item['id']>>> = new Map();
    /** Последняя запись в хранилище не удалась — оно полно, и правда лежит в памяти. */
    #unsaved: boolean = false;
    /** Старое уже в записи или сброшено: отметка могла не встать, но в этой сессии оно не читается. */
    #oldRead: boolean = false;
    /** Последняя известная запись: ею сервис живёт, пока хранилище недоступно. */
    #record: TRtSideMenuSettingsRecord = this.#start();
    readonly #settings: WritableSignal<Readonly<Record<string, IRtSideMenu.Settings>>> = signal(readSideMenuSettings(this.#record));

    /** Значки кнопок избранного: из настроек провайдера, иначе из набора кита. */
    public readonly favoritesIcons: IRtSideMenuFavoritesIcons = { ...DEFAULT_FAVORITES_ICONS, ...this.#config.icons };

    /** Номера меню, чьи настройки лежат в хранилище. */
    public readonly menuIds: Signal<string[]> = computed((): string[] => Object.keys(this.#settings()));

    constructor() {
        this.#kitStorage.claim(this.#key);
        this.#kitStorage.cleared$.pipe(takeUntilDestroyed()).subscribe((): void => {
            this.#unsaved = false;
            this.#oldRead = true;
            this.#apply({});
        });

        if (!inject(PlatformService).isPlatformBrowser) {
            return;
        }

        const view: Window = inject(WINDOW);
        const onStorage: (event: StorageEvent) => void = (event: StorageEvent): void => {
            if (event.key === this.#key || event.key === null) {
                this.#unsaved = false;
                this.#apply(this.#fresh());
            }
        };

        view.addEventListener('storage', onStorage);
        inject(DestroyRef).onDestroy((): void => view.removeEventListener('storage', onStorage));
    }

    /** Настройки одного меню целиком, с незнакомыми полями; не сохранены — пустой объект. */
    public settings(menuId: string): Signal<IRtSideMenu.Settings> {
        return cached(this.#menus, menuId, (id: string): IRtSideMenu.Settings => this.#settings()[id] ?? {});
    }

    public subMenuMode(menuId: string): Signal<IRtSideMenu.SubMenuMode> {
        return cached(this.#modes, menuId, (id: string): IRtSideMenu.SubMenuMode => this.#settings()[id]?.subMenuMode ?? 'hover');
    }

    public subMenuWidth(menuId: string): Signal<number | null> {
        return cached(this.#widths, menuId, (id: string): number | null => this.#settings()[id]?.subMenuWidth ?? null);
    }

    /** Избранное меню в порядке списка; пусто — пустой список. */
    public favoriteIds(menuId: string): Signal<ReadonlyArray<IRtSideMenu.FavoriteId>> {
        return cached(
            this.#favorites,
            menuId,
            (id: string): ReadonlyArray<IRtSideMenu.FavoriteId> => this.#settings()[id]?.favorites ?? []
        );
    }

    /** Пункты полосы, чей блок избранного свёрнут; ничего не свёрнуто — пустой список. */
    public favoritesCollapsed(menuId: string): Signal<ReadonlyArray<IRtSideMenu.Item['id']>> {
        return cached(
            this.#collapsed,
            menuId,
            (id: string): ReadonlyArray<IRtSideMenu.Item['id']> => this.#settings()[id]?.favoritesCollapsed ?? []
        );
    }

    /** Сворачивает или разворачивает блок одного раздела; остальные разделы остаются как были. */
    public setFavoritesCollapsed(menuId: string, sectionId: IRtSideMenu.Item['id'], collapsed: boolean): void {
        const current: ReadonlyArray<IRtSideMenu.Item['id']> = this.#freshSettings(menuId).favoritesCollapsed ?? [];
        const others: Array<IRtSideMenu.Item['id']> = current.filter((id: IRtSideMenu.Item['id']): boolean => id !== sectionId);

        this.#update(menuId, { favoritesCollapsed: collapsed ? [...others, sectionId] : others });
    }

    /** Звезда: нет в списке — встаёт последним, есть — уходит. */
    public toggleFavorite(menuId: string, id: IRtSideMenu.FavoriteId): void {
        this.#updateFavorites(menuId, (ids: IRtSideMenu.FavoriteId[]): IRtSideMenu.FavoriteId[] =>
            ids.includes(id) ? ids.filter((kept: IRtSideMenu.FavoriteId): boolean => kept !== id) : [...ids, id]
        );
    }

    public removeFavorite(menuId: string, id: IRtSideMenu.FavoriteId): void {
        this.#updateFavorites(menuId, (ids: IRtSideMenu.FavoriteId[]): IRtSideMenu.FavoriteId[] =>
            ids.filter((kept: IRtSideMenu.FavoriteId): boolean => kept !== id)
        );
    }

    /** Перенос строки блока: места в блоке, скрытые номера остаются на своих. */
    public moveVisibleSideMenuFavorite(menuId: string, visibleIds: ReadonlyArray<IRtSideMenu.FavoriteId>, from: number, to: number): void {
        this.#updateFavorites(menuId, (ids: IRtSideMenu.FavoriteId[]): IRtSideMenu.FavoriteId[] =>
            moveVisibleSideMenuFavorite(ids, visibleIds, from, to)
        );
    }

    /** Список целиком: приложение заводит избранное само, например по умолчанию для роли. */
    public setFavorites(menuId: string, ids: ReadonlyArray<IRtSideMenu.FavoriteId>): void {
        this.#updateFavorites(menuId, (): IRtSideMenu.FavoriteId[] => normalizeSideMenuFavorites(ids));
    }

    public setSubMenuMode(menuId: string, mode: IRtSideMenu.SubMenuMode): void {
        this.#update(menuId, { subMenuMode: mode });
    }

    public setSubMenuWidth(menuId: string, width: number): void {
        this.#update(menuId, { subMenuWidth: clampSideMenuWidth(width) });
    }

    /** Настройки меню уходят только по вызову приложения: кит сам ничего не удаляет. */
    public deleteSettings(menuId: string): void {
        this.#commit(omitSideMenuSettings(this.#fresh(), normalizeSideMenuId(menuId)));
    }

    /** Прочитать хранилище → поправить поля одного меню → записать. */
    #update(menuId: string, patch: Partial<IRtSideMenu.Settings>): void {
        const record: TRtSideMenuSettingsRecord = this.#fresh();
        const id: string = normalizeSideMenuId(menuId);

        this.#commit(patchSideMenuSettings(record, id, { ...normalizeSideMenuSettings(record[id]), ...patch }));
    }

    /** Список правится по свежей записи хранилища: соседняя вкладка могла его поменять. */
    #updateFavorites(menuId: string, next: (ids: IRtSideMenu.FavoriteId[]) => IRtSideMenu.FavoriteId[]): void {
        this.#update(menuId, { favorites: next([...(this.#freshSettings(menuId).favorites ?? [])]) });
    }

    #freshSettings(menuId: string): IRtSideMenu.Settings {
        return normalizeSideMenuSettings(this.#fresh()[normalizeSideMenuId(menuId)]);
    }

    #commit(record: TRtSideMenuSettingsRecord): void {
        this.#apply(record);

        // хранилище закрыто или полно — настройки живут в памяти до перезагрузки
        this.#unsaved = !this.#save(record);
    }

    #apply(record: TRtSideMenuSettingsRecord): void {
        this.#record = record;
        this.#settings.set(readSideMenuSettings(record));
    }

    /** Запись из хранилища, а если оно недоступно или не приняло прошлую запись — последняя известная. */
    #fresh(): TRtSideMenuSettingsRecord {
        return this.#unsaved ? this.#record : (this.#load() ?? this.#record);
    }

    /**
     * Запись вместе с настройками первого кита, пока их перенос не отмечен. Пусто — хранилища нет или
     * оно не отвечает. Сломанная запись читается пустой, но читается.
     */
    #load(): TRtSideMenuSettingsRecord | null {
        const raw: string | null | undefined = this.#storage.read(this.#key);

        return raw === undefined ? null : this.#withOld(parseSideMenuSettingsRecord(raw));
    }

    /** Запись на старте. Старое дописывается в неё; не записалось — живёт в памяти и читается снова. */
    #start(): TRtSideMenuSettingsRecord {
        const merged: TRtSideMenuSettingsRecord = this.#load() ?? {};
        const current: TRtSideMenuSettingsRecord = parseSideMenuSettingsRecord(this.#storage.read(this.#key) ?? null);

        if (JSON.stringify(merged) !== JSON.stringify(current)) {
            this.#unsaved = !this.#save(merged);
        }

        return merged;
    }

    /** Удачная запись закрывает перенос: она уже со старым, а удалённое после неё не вернётся. */
    #save(record: TRtSideMenuSettingsRecord): boolean {
        const saved: boolean = this.#storage.write(this.#key, JSON.stringify(record));

        if (saved) {
            this.#oldRead = true;
            this.#storage.markMigrated(this.#key);
        }

        return saved;
    }

    /** Под своим ключом общие записи первого кита не читаются: они могут быть соседнего приложения. */
    #withOld(record: TRtSideMenuSettingsRecord): TRtSideMenuSettingsRecord {
        if (this.#oldRead || this.#storage.isMigrated(this.#key)) {
            return record;
        }

        const shared: boolean = this.#key === ERtStorageKeys.SideMenu;

        return mergeOldSideMenuSettings(record, {
            record: shared ? parseSideMenuSettingsRecord(this.#storage.read(ERtStorageKeys.OldSideMenu) ?? null) : record,
            mode: shared ? this.#storage.read(ERtStorageKeys.OldSideMenuMode) : null,
            width: shared ? this.#storage.read(ERtStorageKeys.OldSideMenuWidth) : null,
        });
    }
}

/**
 * Сервис настроек бокового меню для приложения.
 *
 * ```ts
 * bootstrapApplication(App, { providers: [provideRtSideMenuSettings()] });
 * ```
 */
export function provideRtSideMenuSettings(config: IRtSideMenuSettingsConfig = {}): EnvironmentProviders {
    const key: string = config.storageKey?.trim() || ERtStorageKeys.SideMenu;

    return makeEnvironmentProviders([
        { provide: RT_SIDE_MENU_SETTINGS_CONFIG, useValue: config },
        // в корне сброс знает ключ меню, даже если меню ещё не создано
        { provide: RT_KIT_STORAGE_KEYS, useValue: key, multi: true },
        RtSideMenuSettingsService,
    ]);
}
