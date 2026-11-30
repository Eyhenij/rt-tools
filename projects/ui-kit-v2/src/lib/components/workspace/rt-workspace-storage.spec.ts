import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LOCAL_STORAGE } from '@rt-tools/core';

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

const KEY: string = 'rt.workspace.inbox';
const OLD_KEY: string = 'rt-workspace:inbox';

function workspaceNode(fixture: ComponentFixture<WorkspaceStorageHostComponent>): HTMLElement {
    return el(fixture, 'rt-workspace')?.nativeElement as HTMLElement;
}

function listWidth(fixture: ComponentFixture<WorkspaceStorageHostComponent>): string {
    return workspaceNode(fixture).style.getPropertyValue('--rt-workspace-list-size');
}

function savedWidth(width: number): string {
    return JSON.stringify({ listWidth: width, asideWidth: 400, asideCollapsed: false });
}

function drag(fixture: ComponentFixture<WorkspaceStorageHostComponent>): void {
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

    it('SC-UKV-2050 — ширины прежнего ключа стоят и лежат под ключом реестра, старая запись цела', (): void => {
        localStorage.setItem(OLD_KEY, savedWidth(300));

        expect(listWidth(createRtFixture(WorkspaceStorageHostComponent))).toBe('300px');
        expect(localStorage.getItem(KEY)).toBe(savedWidth(300));
        expect(localStorage.getItem(OLD_KEY)).toBe(savedWidth(300));
    });

    it('SC-UKV-2051 — годная новая запись побеждает старую', (): void => {
        localStorage.setItem(OLD_KEY, savedWidth(300));
        localStorage.setItem(KEY, savedWidth(350));

        expect(listWidth(createRtFixture(WorkspaceStorageHostComponent))).toBe('350px');
    });

    it('SC-UKV-2051 — сломанная новая запись уступает старой', (): void => {
        localStorage.setItem(OLD_KEY, savedWidth(300));
        localStorage.setItem(KEY, '{oops');

        expect(listWidth(createRtFixture(WorkspaceStorageHostComponent))).toBe('300px');
    });

    it('SC-UKV-2052 — при полном хранилище тяга меняет ширину и заканчивается', (): void => {
        const fixture: ComponentFixture<WorkspaceStorageHostComponent> = createRtFixture(WorkspaceStorageHostComponent);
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
        const fixture: ComponentFixture<WorkspaceStorageHostComponent> = createRtFixture(
            WorkspaceStorageHostComponent,
            {},
            {
                providers: [
                    {
                        provide: LOCAL_STORAGE,
                        useFactory: (): Storage => {
                            throw new DOMException('closed', 'SecurityError');
                        },
                    },
                ],
            }
        );

        expect(listWidth(fixture)).toBe('320px');
    });

    it('SC-UKV-2057 — не записалось: старые ширины стоят, перенос повторяется при следующем запуске', (): void => {
        localStorage.setItem(OLD_KEY, savedWidth(300));
        const full: jest.SpyInstance = jest.spyOn(Storage.prototype, 'setItem').mockImplementation((): void => {
            throw new DOMException('full', 'QuotaExceededError');
        });

        expect(listWidth(createRtFixture(WorkspaceStorageHostComponent))).toBe('300px');

        full.mockRestore();

        expect(listWidth(createRtFixture(WorkspaceStorageHostComponent))).toBe('300px');
        expect(localStorage.getItem(KEY)).toBe(savedWidth(300));
    });

    it('SC-UKV-2058 — сброс возвращает открытой рабочей области умолчание, и тяга не пишет прежнее', (): void => {
        localStorage.setItem(KEY, savedWidth(400));
        const fixture: ComponentFixture<WorkspaceStorageHostComponent> = createRtFixture(WorkspaceStorageHostComponent);

        TestBed.inject(RtKitStorage).clear();
        fixture.detectChanges();

        expect(listWidth(fixture)).toBe('320px');

        drag(fixture);

        expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({ listWidth: 350, asideWidth: 360, asideCollapsed: false });
    });

    it('SC-UKV-2058 — сброс до первого открытия не даёт старым ширинам вернуться', (): void => {
        localStorage.setItem(OLD_KEY, savedWidth(300));
        TestBed.configureTestingModule({ providers: [{ provide: LOCAL_STORAGE, useValue: localStorage }] });
        TestBed.inject(RtKitStorage).clear();

        expect(listWidth(createRtFixture(WorkspaceStorageHostComponent))).toBe('320px');
    });
});
