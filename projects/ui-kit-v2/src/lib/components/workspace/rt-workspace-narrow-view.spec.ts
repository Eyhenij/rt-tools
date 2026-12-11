import { ChangeDetectionStrategy, Component, signal, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, el, qa } from '../../../testing/rt-kit-testing';
import { BreakpointsService } from '../../platform';
import { RtWorkspaceComponent } from './rt-workspace.component';
import { RtWorkspaceAsideDirective, RtWorkspaceCenterDirective, RtWorkspaceListDirective } from './rt-workspace.directives';
import { IRtWorkspace } from './rt-workspace.model';

@Component({
    selector: 'rt-workspace-narrow-view-host',
    template: `
        <rt-workspace hasActive [narrowView]="view()" [singleColumnBreakpoint]="threshold">
            <ng-template rtWorkspaceList><span qa-dataid="slot-list">Список</span></ng-template>
            <ng-template rtWorkspaceCenter><input qa-dataid="slot-center" /></ng-template>
            @if (withAside) {
                <ng-template rtWorkspaceAside><span qa-dataid="slot-aside">Карточка</span></ng-template>
            }
        </rt-workspace>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtWorkspaceComponent, RtWorkspaceListDirective, RtWorkspaceCenterDirective, RtWorkspaceAsideDirective],
})
class NarrowViewHostComponent {
    public readonly view: WritableSignal<IRtWorkspace.NarrowView | null> = signal<IRtWorkspace.NarrowView | null>(null);
    public threshold: number | null = 600;
    public withAside: boolean = true;
}

interface ISetup {
    readonly width: number;
    readonly view: IRtWorkspace.NarrowView | null;
    readonly withAside?: boolean;
    readonly threshold?: number | null;
}

/** Ширина места страницы задаётся тестом: jsdom страницу не раскладывает. */
function setup({ width, view, withAside = true, threshold = 600 }: ISetup): ComponentFixture<NarrowViewHostComponent> {
    const fixture: ComponentFixture<NarrowViewHostComponent> = createRtFixture(
        NarrowViewHostComponent,
        {},
        {
            skipInitialDetect: true,
            providers: [
                {
                    provide: BreakpointsService,
                    useValue: {
                        placeWidth: signal<number | null>(width),
                        narrow: signal<boolean>(width <= 1080),
                        phone: signal<boolean>(false),
                    },
                },
            ],
        }
    );
    fixture.componentInstance.withAside = withAside;
    fixture.componentInstance.threshold = threshold;
    fixture.componentInstance.view.set(view);
    fixture.detectChanges();

    return fixture;
}

function workspace(fixture: ComponentFixture<unknown>): RtWorkspaceComponent {
    return el(fixture, 'rt-workspace')?.componentInstance as RtWorkspaceComponent;
}

function center(fixture: ComponentFixture<unknown>): HTMLElement {
    return qa(fixture, 'workspace-center')?.nativeElement as HTMLElement;
}

/** Слот разговора, который виден: спрятанный под сведениями не считается. */
function talkShown(fixture: ComponentFixture<unknown>): boolean {
    return center(fixture).querySelector('[qa-dataid="slot-center"]')?.closest('.rt-workspace__view--hidden') === null;
}

describe('середина рабочего стола на узком месте', (): void => {
    it('SC-UKV-2249 — на узком месте разговор стоит в середине без полосы кнопок', (): void => {
        const fixture: ComponentFixture<NarrowViewHostComponent> = setup({ width: 768, view: 'center' });

        expect(talkShown(fixture)).toBe(true);
        expect(qa(fixture, 'workspace-back')).toBeNull();
        expect(qa(fixture, 'workspace-open-details')).toBeNull();
        expect(qa(fixture, 'workspace-aside')).toBeNull();
        expect(qa(fixture, 'workspace-handle-aside')).toBeNull();
        expect(workspace(fixture).asideButtonInHeader()).toBe(true);
        expect(workspace(fixture).asideOverlay()).toBe(false);

        workspace(fixture).openAside();
        fixture.detectChanges();
        expect(document.querySelector('.rt-aside-overlay')).toBeNull();
    });

    it('SC-UKV-2250 — сведения встают в середину, а разговор под ними остаётся жив', (): void => {
        const fixture: ComponentFixture<NarrowViewHostComponent> = setup({ width: 768, view: 'center' });
        const field: HTMLInputElement = qa(fixture, 'slot-center')?.nativeElement as HTMLInputElement;
        field.value = 'Набранный ответ';

        fixture.componentInstance.view.set('aside');
        fixture.detectChanges();
        expect(center(fixture).querySelector('[qa-dataid="slot-aside"]')).not.toBeNull();
        expect(talkShown(fixture)).toBe(false);

        fixture.componentInstance.view.set('center');
        fixture.detectChanges();
        expect(qa(fixture, 'slot-aside')).toBeNull();
        expect(talkShown(fixture)).toBe(true);
        expect(qa(fixture, 'slot-center')?.nativeElement).toBe(field);
        expect(field.value).toBe('Набранный ответ');
    });

    it('SC-UKV-2250 — в одной колонке сведения тоже встают в середину', (): void => {
        const fixture: ComponentFixture<NarrowViewHostComponent> = setup({ width: 375, view: 'aside' });

        expect(center(fixture).querySelector('[qa-dataid="slot-aside"]')).not.toBeNull();
        expect(qa(fixture, 'workspace-back')).toBeNull();
    });

    it('SC-UKV-2251 — шире 1080 вид середины ничего не меняет', (): void => {
        const fixture: ComponentFixture<NarrowViewHostComponent> = setup({ width: 1440, view: 'aside' });

        expect(talkShown(fixture)).toBe(true);
        expect(center(fixture).querySelector('[qa-dataid="slot-aside"]')).toBeNull();
        expect(qa(fixture, 'workspace-aside')?.nativeElement.querySelector('[qa-dataid="slot-aside"]')).not.toBeNull();
        expect(workspace(fixture).asideButtonInHeader()).toBe(false);
    });

    it('SC-UKV-2252 — без шаблона сведений вид середины ничего не меняет', (): void => {
        const fixture: ComponentFixture<NarrowViewHostComponent> = setup({ width: 768, view: 'aside', withAside: false });

        expect(talkShown(fixture)).toBe(true);
        expect(qa(fixture, 'workspace-back')).not.toBeNull();
    });

    it('без входа рабочий стол рисуется как раньше', (): void => {
        const fixture: ComponentFixture<NarrowViewHostComponent> = setup({ width: 768, view: null });

        expect(center(fixture).querySelector('.rt-workspace__view')).toBeNull();
        expect(qa(fixture, 'workspace-back')).not.toBeNull();
        expect(qa(fixture, 'workspace-aside')).not.toBeNull();
        expect(workspace(fixture).asideOverlay()).toBe(true);
    });
});
