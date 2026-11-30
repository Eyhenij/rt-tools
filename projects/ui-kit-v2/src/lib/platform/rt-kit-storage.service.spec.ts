import { createEnvironmentInjector, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { LOCAL_STORAGE } from '@rt-tools/core';

import { injectRtKitStorage, RT_KIT_STORAGE_KEYS, RtKitStorage } from './rt-kit-storage.service';

/** Адаптер над хранилищем браузера; `null` — хранилища нет, как вне браузера. */
function createStorage(storage: Storage | null = localStorage): RtKitStorage {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
        providers: [
            { provide: LOCAL_STORAGE, useValue: storage },
            { provide: RT_KIT_STORAGE_KEYS, useValue: 'my-menu', multi: true },
        ],
    });

    return TestBed.inject(RtKitStorage);
}

function fillStorage(): void {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation((): void => {
        throw new DOMException('full', 'QuotaExceededError');
    });
}

describe('RtKitStorage', (): void => {
    beforeEach((): void => localStorage.clear());

    afterEach((): void => {
        jest.restoreAllMocks();
        localStorage.clear();
    });

    it('записанное читается, ненаписанное — нет', (): void => {
        const storage: RtKitStorage = createStorage();

        expect(storage.write('rt.side-menu', '{"main":{}}')).toBe(true);
        expect(storage.read('rt.side-menu')).toBe('{"main":{}}');
        expect(storage.read('rt.other')).toBeNull();
    });

    it('SC-UKV-2050 — запись рабочей области читается объектом', (): void => {
        localStorage.setItem('rt.workspace.inbox', '{"listWidth":300}');

        expect(createStorage().readRecord('rt.workspace.inbox')).toEqual({ listWidth: 300 });
    });

    it.each(['{oops', '[1]', '5', 'null', ''])('SC-UKV-2051 — сломанная запись «%s» читается отсутствием', (raw: string): void => {
        localStorage.setItem('rt.workspace.inbox', raw);

        expect(createStorage().readRecord('rt.workspace.inbox')).toBeNull();
    });

    it('SC-UKV-2052 — полное хранилище отвечает отказом и не бросает', (): void => {
        const storage: RtKitStorage = createStorage();
        fillStorage();

        expect(storage.write('rt.side-menu', '{}')).toBe(false);
    });

    it('SC-UKV-2052 — хранилище, бросающее при получении, отвечает отказом', (): void => {
        TestBed.configureTestingModule({
            providers: [
                {
                    provide: LOCAL_STORAGE,
                    useFactory: (): Storage => {
                        throw new DOMException('closed', 'SecurityError');
                    },
                },
            ],
        });
        const storage: RtKitStorage = TestBed.runInInjectionContext(injectRtKitStorage);

        expect(storage.read('rt.side-menu')).toBeUndefined();
        expect(storage.write('rt.side-menu', '{}')).toBe(false);
        expect((): void => storage.clear()).not.toThrow();
    });

    it('SC-UKV-2053 — без хранилища чтение и запись отказывают, сброс не бросает', (): void => {
        const storage: RtKitStorage = createStorage(null);

        expect(storage.read('rt.side-menu')).toBeUndefined();
        expect(storage.write('rt.side-menu', '{}')).toBe(false);
        expect((): void => storage.clear()).not.toThrow();
    });

    it('SC-UKV-2054 — хранилище, поставленное ниже корня, приносит компонент', (): void => {
        const parent: EnvironmentInjector = TestBed.inject(EnvironmentInjector);
        const child: EnvironmentInjector = createEnvironmentInjector([{ provide: LOCAL_STORAGE, useValue: localStorage }], parent);

        expect(runInInjectionContext(child, injectRtKitStorage).write('rt.side-menu', '{}')).toBe(true);
    });

    it('SC-UKV-2055 — отметка переноса у каждого ключа своя', (): void => {
        const storage: RtKitStorage = createStorage();
        storage.markMigrated('rt.side-menu');

        expect(storage.isMigrated('rt.side-menu')).toBe(true);
        expect(storage.isMigrated('rt.workspace.inbox')).toBe(false);
    });

    it('SC-UKV-2056 — заявленный компонентом ключ сброс убирает', (): void => {
        const storage: RtKitStorage = createStorage();
        storage.claim('claimed');
        storage.write('claimed', '{}');
        storage.clear();

        expect(storage.read('claimed')).toBeNull();
    });

    it('SC-UKV-2057 — при отказе записи отметка не встаёт', (): void => {
        const storage: RtKitStorage = createStorage();
        fillStorage();
        storage.markMigrated('rt.side-menu');

        expect(storage.isMigrated('rt.side-menu')).toBe(false);
    });

    it('SC-UKV-2058 — сброс убирает записи меню и рабочей области, остальное остаётся, старое не вернётся', (): void => {
        const storage: RtKitStorage = createStorage();
        const kept: string[] = ['rt.theme', 'rt-workspace:inbox', 'rtui-side-menu', 'foreign'];
        const dropped: string[] = ['rt.side-menu', 'rt.workspace.a', 'rt.workspace.b', 'my-menu'];
        const cleared: jest.Mock = jest.fn();
        [...kept, ...dropped].forEach((key: string): void => localStorage.setItem(key, '{}'));
        storage.cleared$.subscribe(cleared);

        storage.clear();

        dropped.forEach((key: string): void => expect(localStorage.getItem(key)).toBeNull());
        kept.forEach((key: string): void => expect(localStorage.getItem(key)).toBe('{}'));
        expect(storage.isMigrated('rt.workspace.inbox')).toBe(true);
        expect(storage.isMigrated('rt.side-menu')).toBe(true);
        expect(cleared).toHaveBeenCalledTimes(1);
    });
});
