import { ChangeDetectionStrategy, Component, Provider } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LOCAL_STORAGE, StorageService } from '@rt-tools/core';

import { createRtFixture, el, qa } from '../../../testing/rt-kit-testing';
import { RtKitStorage } from '../../platform/rt-kit-storage.service';
import { RtWorkspaceComponent } from './rt-workspace.component';
import { RtWorkspaceAsideDirective, RtWorkspaceCenterDirective, RtWorkspaceListDirective } from './rt-workspace.directives';

@Component({
    selector: 'rt-workspace-storage-host',
    template: `
        <rt-workspace storageKey="inbox">
            <ng-template rtWorkspaceList>Список</ng-template>
            <ng-template rtWorkspaceCenter>Карточка</ng-template>
            <ng-template rtWorkspaceAside>Подробности</ng-template>
        </rt-workspace>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtWorkspaceComponent, RtWorkspaceListDirective, RtWorkspaceCenterDirective, RtWorkspaceAsideDirective],
})
class WorkspaceStorageHostComponent {}

type THostFixture = ComponentFixture<WorkspaceStorageHostComponent>;

/** Ключ всех выпущенных версий: менять его нельзя, под ним лежат ширины людей. */
const KEY: string = 'rt-workspace:inbox';

function open(providers: Provider[] = []): THostFixture {
    return createRtFixture(WorkspaceStorageHostComponent, {}, { providers });
}

function workspaceNode(fixture: THostFixture): HTMLElement {
    return el(fixture, 'rt-workspace')?.nativeElement as HTMLElement;
}

function listWidth(fixture: THostFixture): string {
    return workspaceNode(fixture).style.getPropertyValue('--rt-workspace-list-size');
}

function savedWidth(width: number): string {
    return JSON.stringify({ listWidth: width, asideWidth: 400, asideCollapsed: false });
}

function saved(): unknown {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
}

function drag(fixture: THostFixture): void {
    const handle: HTMLElement = qa(fixture, 'workspace-handle-list')?.nativeElement as HTMLElement;
    handle.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 100, bubbles: true }));
    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 130 }));
    document.dispatchEvent(new MouseEvent('pointerup'));
    fixture.detectChanges();
}

describe('RtWorkspaceComponent — хранение ширин', (): void => {
    beforeEach((): void => localStorage.clear());

    afterEach((): void => {
        jest.restoreAllMocks();
        localStorage.clear();
    });

    it('SC-UKV-2050 — ширины прежней версии стоят, открытие ничего не пишет', (): void => {
        localStorage.setItem(KEY, savedWidth(300));

        expect(listWidth(open())).toBe('300px');
        expect(localStorage.getItem(KEY)).toBe(savedWidth(300));
        expect(localStorage.length).toBe(1);
    });

    it('SC-UKV-2050 — ширина, которую старая версия записала после обновления, видна новой', (): void => {
        localStorage.setItem(KEY, savedWidth(300));
        drag(open());

        expect(saved()).toEqual({ listWidth: 330, asideWidth: 400, asideCollapsed: false });

        localStorage.setItem(KEY, savedWidth(360));

        expect(listWidth(open())).toBe('360px');
    });

    it('SC-UKV-2051 — ширины, которые держит свой сервис хранения приложения, стоят и пишутся туда же', (): void => {
        const values: Map<string, unknown> = new Map([[KEY, { listWidth: 410, asideWidth: 400, asideCollapsed: false }]]);
        const service: Partial<StorageService> = {
            getItem: <T>(key: string): T | null => (values.get(key) as T) ?? null,
            setItem: (key: string, value: unknown): void => void values.set(key, value),
        };
        const fixture: THostFixture = open([{ provide: StorageService, useValue: service }]);

        expect(listWidth(fixture)).toBe('410px');

        drag(fixture);

        expect(values.get(KEY)).toEqual({ listWidth: 440, asideWidth: 400, asideCollapsed: false });
        expect(localStorage.getItem(KEY)).toBeNull();
    });

    it('SC-UKV-2052 — при полном хранилище тяга меняет ширину и заканчивается', (): void => {
        const fixture: THostFixture = open();
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation((): void => {
            throw new DOMException('full', 'QuotaExceededError');
        });

        drag(fixture);
        document.dispatchEvent(new MouseEvent('pointermove', { clientX: 200 }));
        fixture.detectChanges();

        expect(listWidth(fixture)).toBe('350px');
        expect(workspaceNode(fixture).classList.contains('rt-workspace--resizing')).toBe(false);
    });

    it('SC-UKV-2052 — хранилище, бросающее при получении, не мешает открыть рабочую область', (): void => {
        const fixture: THostFixture = open([
            {
                provide: LOCAL_STORAGE,
                useFactory: (): Storage => {
                    throw new DOMException('closed', 'SecurityError');
                },
            },
        ]);

        expect(listWidth(fixture)).toBe('320px');

        drag(fixture);
        document.dispatchEvent(new MouseEvent('pointermove', { clientX: 200 }));
        fixture.detectChanges();

        expect(listWidth(fixture)).toBe('350px');
        expect(workspaceNode(fixture).classList.contains('rt-workspace--resizing')).toBe(false);
    });

    it('SC-UKV-2052 — сломанная запись читается отсутствием, тяга её заменяет', (): void => {
        jest.spyOn(console, 'error').mockImplementation((): void => undefined);
        localStorage.setItem(KEY, '{oops');
        const fixture: THostFixture = open();

        expect(listWidth(fixture)).toBe('320px');

        drag(fixture);

        expect(saved()).toEqual({ listWidth: 350, asideWidth: 360, asideCollapsed: false });
    });

    it('SC-UKV-2057 — сохранённое не прочиталось: тяга его не затирает', (): void => {
        localStorage.setItem(KEY, savedWidth(300));
        const closed: jest.SpyInstance = jest.spyOn(Storage.prototype, 'getItem').mockImplementation((): string => {
            throw new Error('closed');
        });
        const fixture: THostFixture = open();
        closed.mockRestore();
        drag(fixture);

        expect(listWidth(fixture)).toBe('350px');
        expect(localStorage.getItem(KEY)).toBe(savedWidth(300));
        expect(listWidth(open())).toBe('300px');
    });

    it('SC-UKV-2057 — хранилище ожило пустым: следующая тяга пишет', (): void => {
        const closed: jest.SpyInstance = jest.spyOn(Storage.prototype, 'getItem').mockImplementation((): string => {
            throw new Error('closed');
        });
        const fixture: THostFixture = open();
        closed.mockRestore();
        drag(fixture);

        expect(saved()).toEqual({ listWidth: 350, asideWidth: 360, asideCollapsed: false });
    });

    it('SC-UKV-2058 — после сброса непрочитанной записи новые ширины пишутся', (): void => {
        localStorage.setItem(KEY, savedWidth(300));
        const closed: jest.SpyInstance = jest.spyOn(Storage.prototype, 'getItem').mockImplementation((): string => {
            throw new Error('closed');
        });
        const fixture: THostFixture = open();
        closed.mockRestore();
        TestBed.inject(RtKitStorage).clear();
        drag(fixture);

        expect(saved()).toEqual({ listWidth: 350, asideWidth: 360, asideCollapsed: false });
    });

    it('SC-UKV-2058 — сброс возвращает открытой рабочей области умолчание, и тяга не пишет прежнее', (): void => {
        localStorage.setItem(KEY, JSON.stringify({ listWidth: 400, asideWidth: 400, asideCollapsed: true }));
        localStorage.setItem('rt-workspace:neighbour', savedWidth(410));
        const fixture: THostFixture = open();

        expect(workspaceNode(fixture).style.getPropertyValue('--rt-workspace-aside-size')).not.toBe('360px');

        TestBed.inject(RtKitStorage).clear();
        fixture.detectChanges();

        expect(listWidth(fixture)).toBe('320px');
        expect(workspaceNode(fixture).style.getPropertyValue('--rt-workspace-aside-size')).toBe('360px');
        expect(saved()).toBeNull();
        expect(localStorage.getItem('rt-workspace:neighbour')).toBe(savedWidth(410));

        drag(fixture);

        expect(saved()).toEqual({ listWidth: 350, asideWidth: 360, asideCollapsed: false });
    });

    it('SC-UKV-2058 — рабочую область, которую не открывали, сброс убирает по названному ключу', (): void => {
        localStorage.setItem(KEY, savedWidth(300));
        TestBed.configureTestingModule({ providers: [{ provide: LOCAL_STORAGE, useValue: localStorage }] });

        TestBed.inject(RtKitStorage).clear();

        expect(localStorage.getItem(KEY)).toBe(savedWidth(300));

        TestBed.inject(RtKitStorage).clear(['inbox']);

        expect(localStorage.getItem(KEY)).toBeNull();
        expect(listWidth(open())).toBe('320px');
    });
});
