import { createEnvironmentInjector, EnvironmentInjector, PLATFORM_ID, Provider, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { LOCAL_STORAGE } from '@rt-tools/core';

import { RtKitStorageArea } from './rt-kit-storage-area';
import { injectRtKitStorage, RT_KIT_STORAGE_KEYS, RtKitStorage } from './rt-kit-storage.service';

const MENU: string = 'rt.side-menu';

/** Приложение над хранилищем браузера; `null` — хранилища нет, как вне браузера. */
function launch(storage: Storage | null = localStorage, providers: Provider[] = []): RtKitStorage {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
        providers: [
            { provide: LOCAL_STORAGE, useValue: storage },
            { provide: RT_KIT_STORAGE_KEYS, useValue: 'my-menu', multi: true },
            { provide: RT_KIT_STORAGE_KEYS, useValue: MENU, multi: true },
            ...providers,
        ],
    });

    return TestBed.inject(RtKitStorage);
}

function area(): RtKitStorageArea {
    return TestBed.runInInjectionContext(injectRtKitStorage);
}

function fillStorage(): void {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation((): void => {
        throw new DOMException('full', 'QuotaExceededError');
    });
}

function closedStorage(): Storage {
    throw new DOMException('closed', 'SecurityError');
}

describe('RtKitStorage', (): void => {
    beforeEach((): void => localStorage.clear());

    afterEach((): void => {
        jest.restoreAllMocks();
        localStorage.clear();
    });

    it('записанное читается, ненаписанное — нет', (): void => {
        launch();

        expect(area().write(MENU, '{"main":{}}')).toBe(true);
        expect(area().read(MENU)).toBe('{"main":{}}');
        expect(area().read('rt.other')).toBeNull();
    });

    it('SC-UKV-2050 — запись рабочей области читается объектом', (): void => {
        localStorage.setItem('rt.workspace.inbox', '{"listWidth":300}');
        launch();

        expect(area().readRecord('rt.workspace.inbox')).toEqual({ listWidth: 300 });
    });

    it.each(['{oops', '[1]', '5', 'null', ''])('SC-UKV-2051 — сломанная запись «%s» читается отсутствием', (raw: string): void => {
        localStorage.setItem('rt.workspace.inbox', raw);
        launch();

        expect(area().readRecord('rt.workspace.inbox')).toBeNull();
    });

    it('SC-UKV-2052 — полное хранилище отвечает отказом и не бросает', (): void => {
        launch();
        fillStorage();

        expect(area().write(MENU, '{}')).toBe(false);
    });

    it('SC-UKV-2052 — хранилище, бросающее при получении, отвечает отказом', (): void => {
        const storage: RtKitStorage = launch(null, [{ provide: LOCAL_STORAGE, useFactory: closedStorage }]);

        expect(area().read(MENU)).toBeUndefined();
        expect(area().write(MENU, '{}')).toBe(false);
        expect(storage.clear()).toBe(false);
    });

    it('SC-UKV-2053 — без хранилища чтение, запись и сброс отказывают', (): void => {
        const storage: RtKitStorage = launch(null);

        expect(area().read(MENU)).toBeUndefined();
        expect(area().write(MENU, '{}')).toBe(false);
        expect(storage.clear()).toBe(false);
    });

    it('SC-UKV-2053 — на сервере хранилище не трогается, даже когда оно есть', (): void => {
        launch(localStorage, [{ provide: PLATFORM_ID, useValue: 'server' }]);

        expect(area().write(MENU, '{}')).toBe(false);
        expect(localStorage.length).toBe(0);
    });

    it('SC-UKV-2054 — хранилище, поставленное ниже корня, своё у этого места и не меняет корневого', (): void => {
        const root: RtKitStorage = launch(null);
        const atRoot: RtKitStorageArea = area();
        const parent: EnvironmentInjector = TestBed.inject(EnvironmentInjector);
        const child: EnvironmentInjector = createEnvironmentInjector([{ provide: LOCAL_STORAGE, useValue: localStorage }], parent);

        expect(runInInjectionContext(child, injectRtKitStorage).write(MENU, '{}')).toBe(true);
        expect(atRoot.read(MENU)).toBeUndefined();
        expect(root.clear()).toBe(true);
        expect(localStorage.getItem(MENU)).toBeNull();
    });

    it('SC-UKV-2055 — отметка переноса у каждого ключа своя', (): void => {
        launch();

        expect(area().markMigrated(MENU)).toBe(true);
        expect(area().isMigrated(MENU)).toBe(true);
        expect(area().isMigrated('rt.workspace.inbox')).toBe(false);
    });

    it('SC-UKV-2056 — заявленный компонентом ключ сброс убирает', (): void => {
        const storage: RtKitStorage = launch();
        storage.claim('claimed');
        area().write('claimed', '{}');
        storage.clear();

        expect(area().read('claimed')).toBeNull();
    });

    it('SC-UKV-2057 — при отказе записи и при нечитаемом хранилище отметка не встаёт', (): void => {
        launch();
        const spy: jest.SpyInstance = jest.spyOn(Storage.prototype, 'getItem').mockImplementation((): string => {
            throw new Error('closed');
        });

        expect(area().markMigrated(MENU)).toBe(false);

        spy.mockRestore();
        fillStorage();

        expect(area().markMigrated(MENU)).toBe(false);
        expect(area().isMigrated(MENU)).toBe(false);
    });

    it('SC-UKV-2058 — сброс убирает записи меню и рабочей области, остальное остаётся, старое не вернётся', (): void => {
        const storage: RtKitStorage = launch();
        const kept: string[] = ['rt.theme', 'rt-workspace:inbox', 'rtui-side-menu', 'foreign'];
        const dropped: string[] = [MENU, 'rt.workspace.a', 'rt.workspace.b', 'my-menu'];
        const cleared: jest.Mock = jest.fn();
        [...kept, ...dropped].forEach((key: string): void => localStorage.setItem(key, '{}'));
        storage.cleared$.subscribe(cleared);

        expect(storage.clear()).toBe(true);

        dropped.forEach((key: string): void => expect(localStorage.getItem(key)).toBeNull());
        kept.forEach((key: string): void => expect(localStorage.getItem(key)).toBe('{}'));
        expect(area().isMigrated('rt.workspace.inbox')).toBe(true);
        expect(area().isMigrated(MENU)).toBe(true);
        expect(cleared).toHaveBeenCalledTimes(1);
    });

    it('SC-UKV-2058 — сброс отвечает отказом, когда запись не убралась', (): void => {
        const storage: RtKitStorage = launch();
        localStorage.setItem(MENU, '{}');
        jest.spyOn(Storage.prototype, 'removeItem').mockImplementation((): void => {
            throw new Error('closed');
        });

        expect(storage.clear()).toBe(false);
    });
});
