import { ChangeDetectionStrategy, Component, Signal, TemplateRef, WritableSignal, signal, viewChild } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { RtSheetMoreDirective } from '../bottom-sheet/rt-sheet-more.directive';
import { RtPopoverSheetOptionsDirective } from './rt-popover-sheet-options.directive';
import { RT_SHEET_TEMPLATES_VIEW, RtSheetTemplatesDirective } from './rt-sheet-templates.directive';

/** Поле: панель с входами шторки в его шаблоне, шаблоны шторки — хост-директивой, содержимое — приложения. */
@Component({
    selector: 'rt-popover-sheet-options-field',
    template: `
        <div
            rtPopoverSheetOptions
            [rtPopoverSheetHeader]="own() ? ownTpl : null"
            [rtPopoverSheetFull]="full()"
            [rtPopoverSheetUnsaved]="unsaved()"></div>
        <ng-template #ownTpl>Шапка панели</ng-template>
        <ng-content />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    viewProviders: [RT_SHEET_TEMPLATES_VIEW],
    hostDirectives: [{ directive: RtSheetTemplatesDirective, inputs: ['sheetHeaderTemplate', 'sheetMoreTemplate'] }],
    imports: [RtPopoverSheetOptionsDirective],
})
class PopoverSheetOptionsFieldComponent {
    public readonly own: WritableSignal<boolean> = signal<boolean>(false);
    public readonly full: WritableSignal<boolean> = signal<boolean>(false);
    public readonly unsaved: WritableSignal<boolean> = signal<boolean>(false);
    public readonly options: Signal<RtPopoverSheetOptionsDirective> = viewChild.required(RtPopoverSheetOptionsDirective);
    public readonly ownRef: Signal<TemplateRef<unknown>> = viewChild.required<TemplateRef<unknown>>('ownTpl');
}

/** Приложение: поле со своими шаблонами шторки и своя панель в его содержимом. */
@Component({
    selector: 'rt-popover-sheet-options-host',
    template: `
        <rt-popover-sheet-options-field [sheetHeaderTemplate]="hostTpl" [sheetMoreTemplate]="more">
            <div rtPopoverSheetOptions></div>
        </rt-popover-sheet-options-field>
        <ng-template #hostTpl>Шапка компонента</ng-template>
        <ng-template rtSheetMore #more="rtSheetMore">Дополнительное</ng-template>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PopoverSheetOptionsFieldComponent, RtPopoverSheetOptionsDirective, RtSheetMoreDirective],
})
class PopoverSheetOptionsHostComponent {
    public readonly field: Signal<PopoverSheetOptionsFieldComponent> = viewChild.required(PopoverSheetOptionsFieldComponent);
    /** Панель приложения в содержимом поля. */
    public readonly inner: Signal<RtPopoverSheetOptionsDirective> = viewChild.required(RtPopoverSheetOptionsDirective);
    public readonly hostRef: Signal<TemplateRef<unknown>> = viewChild.required<TemplateRef<unknown>>('hostTpl');
}

/** Узел-якорь шаблона: Angular выдаёт на каждый запрос новый объект шаблона, а якорь у шаблона один. */
function anchorOf(template: TemplateRef<unknown> | null): unknown {
    return template?.elementRef.nativeElement ?? null;
}

function setup(): ComponentFixture<PopoverSheetOptionsHostComponent> {
    return createRtFixture(PopoverSheetOptionsHostComponent, {});
}

describe('RtPopoverSheetOptionsDirective', (): void => {
    it('без своего шаблона шапку берёт у компонента вокруг панели', (): void => {
        const host: PopoverSheetOptionsHostComponent = setup().componentInstance;

        expect(anchorOf(host.field().options().header())).toBe(anchorOf(host.hostRef()));
        expect(host.field().options().footer()).toBeNull();
    });

    it('свой шаблон шапки панели сильнее шаблона компонента', (): void => {
        const fixture: ComponentFixture<PopoverSheetOptionsHostComponent> = setup();
        const host: PopoverSheetOptionsHostComponent = fixture.componentInstance;

        host.field().own.set(true);
        fixture.detectChanges();

        expect(anchorOf(host.field().options().header())).toBe(anchorOf(host.field().ownRef()));
    });

    it('высота и неприменённый выбор читаются на лету', (): void => {
        const fixture: ComponentFixture<PopoverSheetOptionsHostComponent> = setup();
        const host: PopoverSheetOptionsHostComponent = fixture.componentInstance;

        expect(host.field().options().rtPopoverSheetFull()).toBe(false);
        expect(host.field().options().rtPopoverSheetUnsaved()).toBe(false);

        host.field().full.set(true);
        host.field().unsaved.set(true);
        fixture.detectChanges();

        expect(host.field().options().rtPopoverSheetFull()).toBe(true);
        expect(host.field().options().rtPopoverSheetUnsaved()).toBe(true);
    });

    it('SC-UKV-2112 — панель приложения в содержимом поля его шапку и «⋮» не берёт', (): void => {
        const host: PopoverSheetOptionsHostComponent = setup().componentInstance;

        expect(host.inner().header()).toBeNull();
        expect(host.inner().more()).toBeNull();
        expect(host.field().options().more()).not.toBeNull();
    });
});
