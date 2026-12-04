import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture } from '../../../../testing/rt-kit-testing';
import { RtKbdComponent } from './rt-kbd.component';

describe('RtKbdComponent', (): void => {
    it('SC-UKV-2130 — знак клавиши рисует название клавиши и скрыт от читалки', (): void => {
        const fixture: ComponentFixture<RtKbdComponent> = createRtFixture(RtKbdComponent, { key: 'Esc' });
        const host: HTMLElement = fixture.nativeElement as HTMLElement;

        expect(host.querySelector('.rt-kbd__key')?.textContent?.trim()).toBe('Esc');
        expect(host.querySelector('rt-icon')).toBeNull();
        expect(host.getAttribute('aria-hidden')).toBe('true');
    });

    it('SC-UKV-2130 — со значком знак рисует значок вместо названия', (): void => {
        const fixture: ComponentFixture<RtKbdComponent> = createRtFixture(RtKbdComponent, { key: '↵', icon: 'enter' });
        const host: HTMLElement = fixture.nativeElement as HTMLElement;

        expect(host.querySelector('rt-icon.rt-kbd__icon')).not.toBeNull();
        expect(host.querySelector('.rt-kbd__key')).toBeNull();
    });
});
