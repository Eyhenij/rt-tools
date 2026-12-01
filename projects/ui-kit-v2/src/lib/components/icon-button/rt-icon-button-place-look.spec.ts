import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { RtIconComponent } from '../icon/rt-icon.component';
import { RtIconButtonComponent } from './rt-icon-button.component';
import { IRtIconButton } from './rt-icon-button.model';

/** Значок с видом, который приложение задало входами, — как значок панели в шапке асайда. */
@Component({
    selector: 'rt-icon-button-place-look-host',
    template: `
        <rt-icon-button qa-dataid="reset" icon="undo" ariaLabel="Сбросить" variant="danger" size="sm" iconSize="xl" radius="none" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtIconButtonComponent],
})
class PlaceLookHostComponent {}

const CROSS_LOOK: IRtIconButton.PlaceLook = { variant: 'secondary', size: 'md', radius: 'full' };

function hostOf(fixture: ComponentFixture<PlaceLookHostComponent>): HTMLElement {
    return fixture.debugElement.query(By.css('rt-icon-button')).nativeElement as HTMLElement;
}

function controlClasses(fixture: ComponentFixture<PlaceLookHostComponent>): string[] {
    return Array.from(hostOf(fixture).querySelector('button')?.classList ?? []);
}

function iconSizeOf(fixture: ComponentFixture<PlaceLookHostComponent>): unknown {
    return (fixture.debugElement.query(By.directive(RtIconComponent)).componentInstance as RtIconComponent).size();
}

function place(fixture: ComponentFixture<PlaceLookHostComponent>, look: IRtIconButton.PlaceLook | null): void {
    fixture.debugElement.query(By.css('rt-icon-button')).componentInstance.setPlaceLook(look);
    fixture.detectChanges();
}

function setup(): ComponentFixture<PlaceLookHostComponent> {
    const fixture: ComponentFixture<PlaceLookHostComponent> = createRtFixture(PlaceLookHostComponent);
    fixture.detectChanges();

    return fixture;
}

describe('RtIconButtonComponent — вид места', (): void => {
    it('SC-UKV-2060: вид места сильнее входов variant, size и radius', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();

        place(fixture, CROSS_LOOK);

        expect(controlClasses(fixture)).toEqual(expect.arrayContaining(['rt-icon-button--secondary', 'rt-icon-button--md']));
        expect(controlClasses(fixture)).not.toContain('rt-icon-button--danger');
        expect(controlClasses(fixture)).not.toContain('rt-icon-button--sm');
        expect(hostOf(fixture).getAttribute('data-rt-radius')).toBe('full');
        expect(iconSizeOf(fixture)).toBe('md');
    });

    it('SC-UKV-2060: снятый вид места возвращает вид входов', (): void => {
        const fixture: ComponentFixture<PlaceLookHostComponent> = setup();

        place(fixture, CROSS_LOOK);
        place(fixture, null);

        expect(controlClasses(fixture)).toEqual(expect.arrayContaining(['rt-icon-button--danger', 'rt-icon-button--sm']));
        expect(hostOf(fixture).getAttribute('data-rt-radius')).toBe('none');
        expect(iconSizeOf(fixture)).toBe('xl');
    });
});
