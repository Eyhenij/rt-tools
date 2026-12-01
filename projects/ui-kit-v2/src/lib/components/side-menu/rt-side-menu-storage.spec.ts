import { TestBed } from '@angular/core/testing';

import { LOCAL_STORAGE } from '@rt-tools/core';

import { RtKitStorage } from '../../platform/rt-kit-storage.service';
import { IRtSideMenuSettingsConfig, provideRtSideMenuSettings, RtSideMenuSettingsService } from './rt-side-menu-settings.service';

const KEY: string = 'rt.side-menu';
const OLD_KEY: string = 'rtui-side-menu';
const MARK: string = 'rt.migrated.rt.side-menu';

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

function fillStorage(): jest.SpyInstance {
    return jest.spyOn(Storage.prototype, 'setItem').mockImplementation((): void => {
        throw new DOMException('full', 'QuotaExceededError');
    });
}

/** Место есть под всё, кроме отметок. */
function refuseMarks(): void {
    const write: (key: string, value: string) => void = Storage.prototype.setItem;
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key: string, value: string): void {
        if (key.startsWith('rt.migrated.')) {
            throw new DOMException('full', 'QuotaExceededError');
        }
        write.call(this, key, value);
    });
}

describe('RtSideMenuSettingsService — записи первого кита', (): void => {
    beforeEach((): void => localStorage.clear());

    afterEach((): void => {
        jest.restoreAllMocks();
        localStorage.clear();
    });

    it('SC-UKV-2054 — настройки первого кита видны, default виден и под main, на старте ничего не пишется', (): void => {
        put(OLD_KEY, { default: { favorites: [1, 2] }, user: { subMenuWidth: 300 } });
        const service: RtSideMenuSettingsService = launch();

        expect(service.favoriteIds('')()).toEqual([1, 2]);
        expect(service.favoriteIds('default')()).toEqual([1, 2]);
        expect(service.subMenuWidth('user')()).toBe(300);
        expect(saved(OLD_KEY)).toEqual({ default: { favorites: [1, 2] }, user: { subMenuWidth: 300 } });
        expect(localStorage.length).toBe(1);
    });

    it('SC-UKV-2054 — первая правка пишет настройки первого кита вместе с собой, старая запись цела', (): void => {
        put(OLD_KEY, { default: { favorites: [1] }, user: { favorites: [2] } });
        launch().setSubMenuWidth('user', 300);

        expect(saved()).toEqual({
            default: { favorites: [1] },
            main: { favorites: [1] },
            user: { favorites: [2], subMenuWidth: 300 },
        });
        expect(saved(OLD_KEY)).toEqual({ default: { favorites: [1] }, user: { favorites: [2] } });
        expect(launch().favoriteIds('')()).toEqual([1]);
    });

    it('SC-UKV-2054 — мода и ширина отдельными ключами заполняют то, чего нет в записи первого кита', (): void => {
        put(OLD_KEY, { default: { subMenuWidth: 200 } });
        put('rtui-side-menu-sub-menu-mode', 'pinned');
        put('rtui-side-menu-sub-menu-width', '300');
        const service: RtSideMenuSettingsService = launch();

        expect(service.subMenuMode('')()).toBe('pinned');
        expect(service.subMenuWidth('')()).toBe(200);
    });

    it('SC-UKV-2054 — недопустимые мода и ширина не считаются', (): void => {
        put('rtui-side-menu-sub-menu-mode', 'sideways');
        put('rtui-side-menu-sub-menu-width', 'wide');

        expect(launch().menuIds()).toEqual([]);
    });

    it('SC-UKV-2054 — сломанное меню старой записи не теряет отдельную ширину', (): void => {
        put(OLD_KEY, { default: null });
        put('rtui-side-menu-sub-menu-width', '300');

        expect(launch().subMenuWidth('')()).toBe(300);
    });

    it('SC-UKV-2054 — сломанная запись второго кита читается отсутствием', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        put(KEY, '{oops');

        expect(launch().favoriteIds('user')()).toEqual([1]);
    });

    it.each([
        ['тронутое меню', { main: { subMenuWidth: 300 } }],
        ['пустая запись', {}],
    ])('SC-UKV-2055 — своя запись (%s) не дописывается из первого кита', (_: string, own: object): void => {
        put(OLD_KEY, { default: { favorites: [1], subMenuMode: 'pinned' }, user: { favorites: [2] } });
        put('rtui-side-menu-sub-menu-mode', 'pinned');
        put(KEY, own);
        const service: RtSideMenuSettingsService = launch();

        expect(service.favoriteIds('')()).toEqual([]);
        expect(service.subMenuMode('')()).toBe('hover');
        expect(service.menuIds()).toEqual(Object.keys(own));
        expect(saved()).toEqual(own);
    });

    it('SC-UKV-2055 — удалённое не возвращается', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        launch().deleteSettings('user');

        expect(launch().favoriteIds('user')()).toEqual([]);
    });

    it('SC-UKV-2055 — отметка не встала: удалённое не возвращается и после перезагрузки', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        refuseMarks();
        const service: RtSideMenuSettingsService = launch();
        service.deleteSettings('user');
        service.setSubMenuWidth('b', 300);

        expect(saved()).toEqual({ b: { subMenuWidth: 300 } });
        expect(launch().favoriteIds('user')()).toEqual([]);
    });

    it('SC-UKV-2055 — приложение само убрало запись второго кита: первый кит не оживает', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        put(KEY, { user: { favorites: [9] } });
        launch();
        localStorage.removeItem(KEY);

        expect(launch().favoriteIds('user')()).toEqual([]);
    });

    it('SC-UKV-2055 — без записей первого кита старт не пишет и отметки', (): void => {
        put(KEY, { main: { favorites: [5] } });
        launch();

        expect(localStorage.length).toBe(1);
    });

    it('SC-UKV-2055 — свой default второго кита под общим ключом в main не копируется', (): void => {
        put(KEY, { default: { favorites: [5] } });

        expect(launch().favoriteIds('')()).toEqual([]);
        expect(saved()).toEqual({ default: { favorites: [5] } });
    });

    it('SC-UKV-2056 — под своим ключом default виден и под main, общая запись не читается', (): void => {
        put('my-menu', { default: { favorites: [3] } });
        put(OLD_KEY, { user: { favorites: [1] } });
        const service: RtSideMenuSettingsService = launch({ storageKey: 'my-menu' });

        expect(service.favoriteIds('')()).toEqual([3]);
        expect(service.favoriteIds('default')()).toEqual([3]);
        expect(service.favoriteIds('user')()).toEqual([]);
        expect(saved('my-menu')).toEqual({ default: { favorites: [3] } });
    });

    it('SC-UKV-2056 — под своим ключом убранное main копией default не возвращается', (): void => {
        put('my-menu', { default: { favorites: [3] } });
        launch({ storageKey: 'my-menu' }).deleteSettings('');

        expect(launch({ storageKey: 'my-menu' }).favoriteIds('')()).toEqual([]);
    });

    it('SC-UKV-2056 — удаление default не оставляет его копии под main', (): void => {
        put('my-menu', { default: { favorites: [3] } });
        launch({ storageKey: 'my-menu' }).deleteSettings('default');

        expect(saved('my-menu')).toEqual({});
        expect(launch({ storageKey: 'my-menu' }).menuIds()).toEqual([]);
    });

    it('SC-UKV-2057 — не записалось: правка в памяти, первый кит виден при следующем запуске', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        const full: jest.SpyInstance = fillStorage();
        const service: RtSideMenuSettingsService = launch();
        service.toggleFavorite('user', 2);

        expect(service.favoriteIds('user')()).toEqual([1, 2]);

        full.mockRestore();

        expect(launch().favoriteIds('user')()).toEqual([1]);
        expect(localStorage.length).toBe(1);
    });

    it('SC-UKV-2057 — хранилище не читается и при правке: лежащее цело, следующая правка к нему приходит', (): void => {
        put(KEY, { main: { favorites: [5] }, b: { favorites: [7] } });
        const closed: jest.SpyInstance = jest.spyOn(Storage.prototype, 'getItem').mockImplementation((): string => {
            throw new Error('closed');
        });
        const service: RtSideMenuSettingsService = launch();
        service.setSubMenuWidth('', 300);

        expect(service.subMenuWidth('')()).toBe(300);

        closed.mockRestore();

        expect(saved()).toEqual({ main: { favorites: [5] }, b: { favorites: [7] } });

        service.setSubMenuMode('', 'pinned');

        expect(saved()).toEqual({ main: { favorites: [5], subMenuMode: 'pinned' }, b: { favorites: [7] } });
    });

    it('SC-UKV-2057 — запись прочлась, а повторное чтение отказало: прочитанное не теряется', (): void => {
        put(KEY, { main: { favorites: [5] }, b: { favorites: [7] } });
        const service: RtSideMenuSettingsService = launch();
        const read: (key: string) => string | null = Storage.prototype.getItem;
        let calls: number = 0;
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(function (this: Storage, key: string): string | null {
            calls += key === KEY ? 1 : 0;
            if (key === KEY && calls === 2) {
                throw new Error('closed');
            }

            return read.call(this, key);
        });
        service.setSubMenuWidth('', 300);

        expect(service.favoriteIds('')()).toEqual([5]);

        service.setSubMenuWidth('', 310);

        expect(saved()).toEqual({ main: { favorites: [5], subMenuWidth: 310 }, b: { favorites: [7] } });
    });

    it('SC-UKV-2055 — запись, появившаяся после запуска, не затирается первым китом', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        const service: RtSideMenuSettingsService = launch();

        expect(saved()).toBeNull();

        put(KEY, { user: { favorites: [5, 6] } });
        service.setSubMenuMode('user', 'pinned');

        expect(saved()).toEqual({ user: { favorites: [5, 6], subMenuMode: 'pinned' } });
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

    it('SC-UKV-2058 — сброс убирает свой ключ без создания меню и общую запись не трогает', (): void => {
        put('my-menu', { main: { favorites: [3] } });
        put(KEY, { main: { favorites: [4] } });
        configure({ storageKey: 'my-menu' });
        TestBed.inject(RtKitStorage).clear();

        expect(saved('my-menu')).toBeNull();
        expect(saved()).toEqual({ main: { favorites: [4] } });
        expect(localStorage.getItem(MARK)).toBeNull();
    });

    it('SC-UKV-2058 — ключ назван дважды: сброс убирает последний, общую запись соседа не трогает', (): void => {
        put(KEY, { main: { favorites: [4] } });
        put('my-menu', { main: { favorites: [3] } });
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            providers: [
                provideRtSideMenuSettings(),
                provideRtSideMenuSettings({ storageKey: 'my-menu' }),
                { provide: LOCAL_STORAGE, useValue: localStorage },
            ],
        });
        TestBed.inject(RtKitStorage).clear();

        expect(saved('my-menu')).toBeNull();
        expect(saved()).toEqual({ main: { favorites: [4] } });
        expect(localStorage.getItem(MARK)).toBeNull();
    });

    it('SC-UKV-2058 — сброс очищает и память меню, старые настройки не возвращаются', (): void => {
        put(OLD_KEY, { user: { favorites: [1] } });
        const service: RtSideMenuSettingsService = launch();
        TestBed.inject(RtKitStorage).clear();

        expect(service.favoriteIds('user')()).toEqual([]);

        service.setSubMenuMode('user', 'pinned');

        expect(saved()).toEqual({ user: { subMenuMode: 'pinned' } });
        expect(launch().favoriteIds('user')()).toEqual([]);
        expect(saved(OLD_KEY)).toEqual({ user: { favorites: [1] } });
    });
});
