import { createEnvironmentInjector, EnvironmentInjector, PLATFORM_ID, Provider, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { LOCAL_STORAGE, StorageService } from '@rt-tools/core';

import { RtKitStorageArea } from './rt-kit-storage-area';
import { injectRtKitRecords, injectRtKitStorage, RT_KIT_STORAGE_KEYS, RtKitStorage } from './rt-kit-storage.service';

const MENU: string = 'rt.side-menu';

/** Приложение над хранилищем браузера; `null` — хранилища нет, как вне браузера. */
function launch(storage: Storage | null = localStorage, providers: Provider[] = []): RtKitStorage {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
        providers: [{ provide: LOCAL_STORAGE, useValue: storage }, { provide: RT_KIT_STORAGE_KEYS, useValue: [MENU] }, ...providers],
    });

    return TestBed.inject(RtKitStorage);
}

function area(): RtKitStorageArea {
    return TestBed.runInInjectionContext(injectRtKitStorage);
}

function records(): RtKitStorageArea {
    return TestBed.runInInjectionContext(injectRtKitRecords);
}

/** Сервис хранения, которым приложение подменило свой: значения лежат в памяти, а не в браузере. */
function ownService(values: Map<string, unknown>): Provider {
    return {
        provide: StorageService,
        useValue: {
            getItem: (key: string): unknown => values.get(key) ?? null,
            setItem: (key: string, value: unknown): Map<string, unknown> => values.set(key, value),
            removeItem: (key: string): boolean => values.delete(key),
        },
    };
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

    it('запись рабочей области читается объектом', (): void => {
        localStorage.setItem('rt-workspace:inbox', '{"listWidth":300}');
        launch();

        expect(records().readRecord('rt-workspace:inbox')).toEqual({ listWidth: 300 });
    });

    it('SC-UKV-2051 — записи лежат там, где их держит сервис хранения приложения', (): void => {
        const values: Map<string, unknown> = new Map([['rt-workspace:inbox', { listWidth: 410 }]]);
        const storage: RtKitStorage = launch(localStorage, [ownService(values)]);

        expect(records().readRecord('rt-workspace:inbox')).toEqual({ listWidth: 410 });
        expect(records().write('rt-workspace:inbox', '{"listWidth":420}')).toBe(true);
        expect(values.get('rt-workspace:inbox')).toEqual({ listWidth: 420 });
        expect(localStorage.length).toBe(0);

        storage.clear(['inbox']);

        expect(values.size).toBe(0);
    });

    it.each(['{oops', '[1]', '5', 'null', ''])('SC-UKV-2052 — сломанная запись «%s» читается отсутствием', (raw: string): void => {
        localStorage.setItem('rt-workspace:inbox', raw);
        launch();

        expect(area().readRecord('rt-workspace:inbox')).toBeNull();
    });

    it('SC-UKV-2052 — полное хранилище отвечает отказом и не бросает', (): void => {
        launch();
        fillStorage();

        expect(area().write(MENU, '{}')).toBe(false);
    });

    it('SC-UKV-2052 — хранилище, бросающее при получении, отвечает отказом', (): void => {
        const storage: RtKitStorage = launch(null, [{ provide: LOCAL_STORAGE, useFactory: closedStorage }]);

        expect(area().read(MENU)).toBeUndefined();
        expect(records().read('rt-workspace:inbox')).toBeUndefined();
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
        expect(records().write('rt-workspace:inbox', '{}')).toBe(false);
        expect(localStorage.length).toBe(0);
    });

    it('хранилище, поставленное ниже корня, своё у этого места и не меняет корневого', (): void => {
        const root: RtKitStorage = launch(null);
        const atRoot: RtKitStorageArea = area();
        const parent: EnvironmentInjector = TestBed.inject(EnvironmentInjector);
        const child: EnvironmentInjector = createEnvironmentInjector([{ provide: LOCAL_STORAGE, useValue: localStorage }], parent);
        const below: RtKitStorageArea = runInInjectionContext(child, injectRtKitStorage);
        below.claim(MENU);

        expect(below.write(MENU, '{}')).toBe(true);
        expect(atRoot.read(MENU)).toBeUndefined();
        expect(root.clear()).toBe(true);
        expect(localStorage.getItem(MENU)).toBeNull();
    });

    it('SC-UKV-2055 — отметка первого кита у каждого ключа своя', (): void => {
        launch();

        expect(area().markMigrated(MENU)).toBe(true);
        expect(area().isMigrated(MENU)).toBe(true);
        expect(area().isMigrated('my-menu')).toBe(false);
    });

    it('SC-UKV-2058 — заявленный компонентом ключ сброс убирает', (): void => {
        const storage: RtKitStorage = launch();
        area().claim('claimed');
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

    it('SC-UKV-2058 — сброс убирает занятое и названное, записи соседа и первого кита остаются', (): void => {
        const storage: RtKitStorage = launch();
        const kept: string[] = ['rt.theme', 'rt-workspace:neighbour', 'neighbour-menu', 'rtui-side-menu', 'foreign'];
        const dropped: string[] = [MENU, 'rt-workspace:opened', 'rt-workspace:named'];
        const cleared: jest.Mock = jest.fn();
        [...kept, ...dropped].forEach((key: string): void => localStorage.setItem(key, '{}'));
        records().claim('rt-workspace:opened');
        storage.cleared$.subscribe(cleared);

        expect(storage.clear(['named'])).toBe(true);

        dropped.forEach((key: string): void => expect(localStorage.getItem(key)).toBeNull());
        kept.forEach((key: string): void => expect(localStorage.getItem(key)).toBe('{}'));
        expect(area().isMigrated(MENU)).toBe(true);
        expect(localStorage.length).toBe(kept.length + 1);
        expect(cleared).toHaveBeenCalledTimes(1);

        localStorage.setItem('rt-workspace:named', '{}');
        storage.clear();

        expect(localStorage.getItem('rt-workspace:named')).toBe('{}');
    });

    it('SC-UKV-2058 — приложение без бокового меню не трогает меню соседа', (): void => {
        localStorage.setItem(MENU, '{"main":{"favorites":[1]}}');
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ providers: [{ provide: LOCAL_STORAGE, useValue: localStorage }] });

        expect(TestBed.inject(RtKitStorage).clear()).toBe(true);
        expect(localStorage.getItem(MENU)).toBe('{"main":{"favorites":[1]}}');
        expect(localStorage.length).toBe(1);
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
