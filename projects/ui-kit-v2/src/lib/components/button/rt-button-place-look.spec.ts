import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { classesOf, createRtFixture } from '../../../testing/rt-kit-testing';
import { RtButtonDirective } from './rt-button.directive';
import { IButton } from './rt-button.model';

/** Две кнопки подвала: одна без своего имени, другая с именем приложения. */
@Component({
    selector: 'rt-button-place-look-host',
    template: `
        <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
        <button
            rtButton
            qa-dataid="copy"
            label="Дублировать"
            icon="ico-copy"
            [theme]="theme()"
            [appearance]="appearance()"
            [loading]="loading()"
            (click)="presses.set(presses() + 1)"></button>
        <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
        <button rtButton qa-dataid="archive" label="Архив" icon="box" aria-label="Перенести в архив"></button>
        <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
        <button rtButton qa-dataid="reset" label="Сбросить"></button>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtButtonDirective],
})
class PlaceLookHostComponent {
    public readonly theme: WritableSignal<IButton.Theme> = signal<IButton.Theme>('primary');
    public readonly appearance: WritableSignal<IButton.Appearance> = signal<IButton.Appearance>('outlined');
    public readonly loading: WritableSignal<boolean> = signal<boolean>(false);
    public readonly presses: WritableSignal<number> = signal<number>(0);
}

const ICON_ONLY: IButton.PlaceLook = { iconOnly: true };

function buttonOf(fixture: ComponentFixture<PlaceLookHostComponent>, id: string): HTMLButtonElement {
    return fixture.debugElement.query(By.css(`[qa-dataid="${id}"]`)).nativeElement as HTMLButtonElement;
}

function directiveOf(fixture: ComponentFixture<PlaceLookHostComponent>, id: string): RtButtonDirective {
    return fixture.debugElement.query(By.css(`[qa-dataid="${id}"]`)).injector.get(RtButtonDirective);
}

function place(fixture: ComponentFixture<PlaceLookHostComponent>, id: string, look: IButton.PlaceLook | null): void {
    directiveOf(fixture, id).placeLook.set(look);
    fixture.detectChanges();
}

function setup(): ComponentFixture<PlaceLookHostComponent> {
    const fixture: ComponentFixture<PlaceLookHostComponent> = createRtFixture(PlaceLookHostComponent);
    fixture.detectChanges();

    return fixture;
}

describe('RtButtonDirective — вид места «только значок»', (): void => {
    it('SC-UKV-1997: подпись не рисуется и становится именем кнопки, своё имя кнопки остаётся', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();

        place(fixture, 'copy', ICON_ONLY);
        place(fixture, 'archive', ICON_ONLY);

        const copy: HTMLButtonElement = buttonOf(fixture, 'copy');
        const archive: HTMLButtonElement = buttonOf(fixture, 'archive');
        expect(copy.querySelector('.rt-button__label')).toBeNull();
        expect(copy.querySelector('.rt-button__icon')).not.toBeNull();
        expect(copy.getAttribute('aria-label')).toBe('Дублировать');
        expect(archive.querySelector('.rt-button__label')).toBeNull();
        expect(archive.getAttribute('aria-label')).toBe('Перенести в архив');
    });

    it('SC-UKV-1997: снятый вид места возвращает подпись и снимает поставленное им имя', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();

        place(fixture, 'copy', ICON_ONLY);
        place(fixture, 'archive', ICON_ONLY);
        place(fixture, 'copy', null);
        place(fixture, 'archive', null);

        expect(buttonOf(fixture, 'copy').querySelector('.rt-button__label')?.textContent).toBe('Дублировать');
        expect(buttonOf(fixture, 'copy').hasAttribute('aria-label')).toBe(false);
        expect(buttonOf(fixture, 'archive').getAttribute('aria-label')).toBe('Перенести в архив');
    });

    it('SC-UKV-2015: значок стоит кругом вида «×» без цвета темы и вида кнопки', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();
        fixture.componentInstance.theme.set('danger');
        fixture.detectChanges();

        place(fixture, 'copy', ICON_ONLY);

        const modifiers: string[] = classesOf(buttonOf(fixture, 'copy')).filter((name: string): boolean => name.startsWith('rt-button--'));
        expect(modifiers.sort()).toEqual(['rt-button--icon-only', 'rt-button--place-icon']);
    });

    it('значок места не перебивает свой значок кнопки', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();

        place(fixture, 'copy', { iconOnly: true, icon: 'ico-reset' });

        expect(buttonOf(fixture, 'copy').querySelector('use')?.getAttribute('href')).toBe('#rt-icon-ico-copy');
    });

    it('значок места встаёт кнопке без своего значка', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();

        place(fixture, 'reset', { iconOnly: true, icon: 'ico-reset' });

        const reset: HTMLButtonElement = buttonOf(fixture, 'reset');
        expect(reset.querySelector('use')?.getAttribute('href')).toBe('#rt-icon-ico-reset');
        expect(reset.getAttribute('aria-label')).toBe('Сбросить');
    });

    it('SC-UKV-2016: ожидание ставит спиннер на место значка, нажатие до обработчика не доходит', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();
        place(fixture, 'copy', ICON_ONLY);

        fixture.componentInstance.loading.set(true);
        fixture.detectChanges();
        const copy: HTMLButtonElement = buttonOf(fixture, 'copy');
        copy.click();

        expect(copy.querySelector('.rt-button__spinner')).not.toBeNull();
        expect(copy.querySelector('.rt-button__icon')).toBeNull();
        expect(copy.querySelector('.rt-button__label')).toBeNull();
        expect(copy.getAttribute('aria-label')).toBe('Дублировать');
        expect(fixture.componentInstance.presses()).toBe(0);
    });

    it('SC-UKV-2016: без ожидания нажатие на значок доходит до обработчика кнопки', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();
        place(fixture, 'copy', ICON_ONLY);

        buttonOf(fixture, 'copy').click();

        expect(fixture.componentInstance.presses()).toBe(1);
    });
});
