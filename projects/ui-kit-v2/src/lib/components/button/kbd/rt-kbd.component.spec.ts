import { Provider } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture } from '../../../../testing/rt-kit-testing';
import { RT_ICON_GLYPH_STRATEGY } from '../../icon/rt-icon-font.service';
import { RT_ICON_SPRITE_ID } from '../../icon/rt-icon.const';
import { RtKbdComponent } from './rt-kbd.component';

/** Что нарисовал знак: символ кита по ссылке, лигатуру шрифта и название клавиши. */
function drawn(inputs: Record<string, unknown>, strategy: string): Record<string, string | null> {
    const providers: Provider[] = [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: strategy }];
    const host: HTMLElement = createRtFixture(RtKbdComponent, inputs, { providers }).nativeElement as HTMLElement;
    const href: string | null = host.querySelector('rt-icon use')?.getAttribute('href') ?? null;
    return {
        kit: href ? href.replace('#rt-icon-', '') : null,
        ligature: host.querySelector('.rt-icon__glyph')?.textContent?.trim() || null,
        key: host.querySelector('.rt-kbd__key')?.textContent?.trim() ?? null,
    };
}

describe('RtKbdComponent — вход glyph', (): void => {
    afterEach((): void => {
        document.getElementById(RT_ICON_SPRITE_ID)?.remove();
    });

    it('SC-UKV-2220 — имя кита на glyph под map-first рисует рисунок кита вместо названия', (): void => {
        expect(drawn({ key: '↵', glyph: 'enter' }, 'map-first')).toEqual({ kit: 'enter', ligature: null, key: null });
    });

    it('SC-UKV-2220 — имя кита enter на glyph под font рисует рисунок кита: знака enter в шрифте нет', (): void => {
        expect(drawn({ key: '↵', glyph: 'enter' }, 'font')).toEqual({ kit: 'enter', ligature: null, key: null });
    });

    it('SC-UKV-2220 — имя Material на glyph под map-first рисует лигатуру', (): void => {
        expect(drawn({ key: 'P', glyph: 'pets' }, 'map-first')).toEqual({ kit: null, ligature: 'pets', key: null });
    });

    it('SC-UKV-2220 — glyph побеждает старый вход icon', (): void => {
        expect(drawn({ key: 'P', icon: 'enter', glyph: 'pets' }, 'map-first')).toEqual({ kit: null, ligature: 'pets', key: null });
    });

    it('SC-UKV-2220 — пустая строка на glyph снимает значок, знак рисует название', (): void => {
        expect(drawn({ key: 'Esc', icon: 'enter', glyph: '' }, 'font')).toEqual({ kit: null, ligature: null, key: 'Esc' });
    });

    it('SC-UKV-2220 — без glyph знак рисует то же, что прежде', (): void => {
        expect(drawn({ key: '↵', icon: 'enter' }, 'font')).toEqual({ kit: 'enter', ligature: null, key: null });
        expect(drawn({ key: 'Tab' }, 'font')).toEqual({ kit: null, ligature: null, key: 'Tab' });
    });
});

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
