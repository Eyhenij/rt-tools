import { TestBed } from '@angular/core/testing';

import { LOCAL_STORAGE } from '@rt-tools/core';

import { RtKitStorage } from '../../platform/rt-kit-storage.service';
import { IRtSideMenuSettingsConfig, provideRtSideMenuSettings, RtSideMenuSettingsService } from './rt-side-menu-settings.service';

const KEY: string = 'rt.side-menu';
const OLD_KEY: string = 'rtui-side-menu';

function configure(config?: IRtSideMenuSettingsConfig): void {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
        providers: [provideRtSideMenuSettings(config), { provide: LOCAL_STORAGE, useValue: localStorage }],
    });
}

/** Сервис над тем же хранилищем — как новый запуск приложения. */
function launch(config?: IRtSideMenuSettingsConfig): RtSideMenuSettingsService {
    configure(config);

    return TestBed.inject(RtSideMenuSettingsService);
}

function put(key: string, value: unknown): void {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
}

function saved(key: string = KEY): unknown {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
}

describe('RtSideMenuSettingsService — записи прежних версий', (): void => {
    beforeEach((): void => localStorage.clear());

    afterEach((): void => {
        jest.restoreAllMocks();
        localStorage.clear();
    });

    it('SC-UKV-2054 — настройки первого кита видны, default лежит и под main, старая запись цела', (): void => {
        put(OLD_KEY, { default: { favorites: [1, 2] }, user: { subMenuWidth: 300 } });
        const service: RtSideMenuSettingsService = launch();

        expect(service.favoriteIds('')()).toEqual([1, 2]);
        expect(service.favoriteIds('default')()).toEqual([1, 2]);
        expect(service.subMenuWidth('user')()).toBe(300);
        expect(saved(OLD_KEY)).toEqual({ default: { favorites: [1, 2] }, user: { subMenuWidth: 300 } });
        expect(saved()).toEqual(expect.objectContaining({ main: { favorites: [1, 2] } }));
    });

    it('SC-UKV-2054 — мода и ширина отдельными ключами дочитаны в main, своё побеждает', (): void => {
        put('rtui-side-menu-sub-menu-mode', 'pinned');
        put('rtui-side-menu-sub-menu-width', '300');
        put(KEY, { main: { subMenuWidth: 200 } });
        const service: RtSideMenuSettingsService = launch();

        expect(service.subMenuMode('')()).toBe('pinned');
        expect(service.subMenuWidth('')()).toBe(200);
    });

    it('SC-UKV-2054 — недопустимые мода и ширина не считаются', (): void => {
        put('rtui-side-menu-sub-menu-mode', 'sideways');
        put('rtui-side-menu-sub-menu-width', 'wide');
        launch();

        expect(saved()).toBeNull();
    });

    it('SC-UKV-2054 — новые меню побеждают, недостающие берутся из старой записи', (): void => {
        put(OLD_KEY, { a: { favorites: [1] }, b: { favorites: [2] } });
        put(KEY, { a: { favorites: [9] } });
        const service: RtSideMenuSettingsService = launch();

        expect(service.favoriteIds('a')()).toEqual([9]);
        expect(service.favoriteIds('b')()).toEqual([2]);
    });

    it('SC-UKV-2054 — меню сливается по полям: ширина своя, избранное из первого кита', (): void => {
        put(OLD_KEY, { default: { favorites: [1, 2], subMenuWidth: 200 } });
        put(KEY, { main: { subMenuWidth: 300 } });
        const service: RtSideMenuSettingsService = launch();

        expect(service.subMenuWidth('')()).toBe(300);
        expect(service.favoriteIds('')()).toEqual([1, 2]);
    });

    it('SC-UKV-2054 — свой default второго кита под общим ключом в main не копируется', (): void => {
        put(KEY, { default: { favorites: [5] } });
        const service: RtSideMenuSettingsService = launch();

        expect(service.favoriteIds('')()).toEqual([]);
        expect(saved()).toEqual({ default: { favorites: [5] } });
    });

    it('SC-UKV-2055 — удалённое после переноса не возвращается', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        launch().deleteSettings('user');

        expect(launch().favoriteIds('user')()).toEqual([]);
    });

    it('SC-UKV-2055 — отметка не встала: удалённое в этой сессии не возвращается', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        const write: (key: string, value: string) => void = Storage.prototype.setItem;
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key: string, value: string): void {
            if (key.startsWith('rt.migrated.')) {
                throw new DOMException('full', 'QuotaExceededError');
            }
            write.call(this, key, value);
        });
        const service: RtSideMenuSettingsService = launch();
        service.deleteSettings('user');
        service.setSubMenuWidth('b', 300);

        expect(saved()).toEqual({ b: { subMenuWidth: 300 } });
    });

    it('SC-UKV-2054 — сломанное меню старой записи не теряет отдельную ширину', (): void => {
        put(OLD_KEY, { default: null });
        put('rtui-side-menu-sub-menu-width', '300');

        expect(launch().subMenuWidth('')()).toBe(300);
    });

    it('SC-UKV-2058 — сброс меню под своим ключом общую запись не трогает', (): void => {
        put('my-menu', { main: { favorites: [3] } });
        put(KEY, { main: { favorites: [4] } });
        configure({ storageKey: 'my-menu' });
        TestBed.inject(RtKitStorage).clear();

        expect(saved('my-menu')).toBeNull();
        expect(saved()).toEqual({ main: { favorites: [4] } });
    });

    it('SC-UKV-2056 — под своим ключом default лежит и под main, общая запись не читается', (): void => {
        put('my-menu', { default: { favorites: [3] } });
        put(OLD_KEY, { user: { favorites: [1] } });
        const service: RtSideMenuSettingsService = launch({ storageKey: 'my-menu' });

        expect(service.favoriteIds('')()).toEqual([3]);
        expect(service.favoriteIds('default')()).toEqual([3]);
        expect(service.favoriteIds('user')()).toEqual([]);
    });

    it('SC-UKV-2057 — не записалось: настройки в памяти, перенос повторяется при следующем запуске', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        const full: jest.SpyInstance = jest.spyOn(Storage.prototype, 'setItem').mockImplementation((): void => {
            throw new DOMException('full', 'QuotaExceededError');
        });
        const service: RtSideMenuSettingsService = launch();

        expect(service.favoriteIds('user')()).toEqual([1]);

        service.toggleFavorite('user', 2);

        expect(service.favoriteIds('user')()).toEqual([1, 2]);

        full.mockRestore();

        expect(launch().favoriteIds('user')()).toEqual([1]);
        expect(saved()).toEqual({ user: { favorites: [1] } });
    });

    it('SC-UKV-2057 — перенос не прошёл, запись соседней вкладки и первая удачная правка старого не теряют', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        const full: jest.SpyInstance = jest.spyOn(Storage.prototype, 'setItem').mockImplementation((): void => {
            throw new DOMException('full', 'QuotaExceededError');
        });
        const service: RtSideMenuSettingsService = launch();
        full.mockRestore();
        put(KEY, { other: { subMenuMode: 'pinned' } });
        window.dispatchEvent(new StorageEvent('storage', { key: KEY }));

        expect(service.favoriteIds('user')()).toEqual([1]);

        service.setSubMenuWidth('user', 300);

        expect(saved()).toEqual({ other: { subMenuMode: 'pinned' }, user: { favorites: [1], subMenuWidth: 300 } });
        expect(launch().favoriteIds('user')()).toEqual([1]);
    });

    it('SC-UKV-2057 — хранилище не прочлось на старте: первая правка дочитывает старое', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        const closed: jest.SpyInstance = jest.spyOn(Storage.prototype, 'getItem').mockImplementation((): string => {
            throw new Error('closed');
        });
        const service: RtSideMenuSettingsService = launch();
        closed.mockRestore();
        service.setSubMenuWidth('user', 300);

        expect(saved()).toEqual({ user: { favorites: [1], subMenuWidth: 300 } });
    });

    it('SC-UKV-2058 — сброс убирает свой ключ без создания меню', (): void => {
        put('my-menu', { main: { favorites: [3] } });
        configure({ storageKey: 'my-menu' });
        TestBed.inject(RtKitStorage).clear();

        expect(saved('my-menu')).toBeNull();
    });

    it('SC-UKV-2058 — сброс очищает и память меню, старые настройки не возвращаются', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        const service: RtSideMenuSettingsService = launch();
        TestBed.inject(RtKitStorage).clear();

        expect(service.favoriteIds('user')()).toEqual([]);

        service.setSubMenuMode('user', 'pinned');

        expect(saved()).toEqual({ user: { subMenuMode: 'pinned' } });
        expect(launch().favoriteIds('user')()).toEqual([]);
    });
});
