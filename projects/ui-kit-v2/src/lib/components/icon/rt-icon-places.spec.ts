import { Provider, Type } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { RtIconButtonComponent } from '../icon-button/rt-icon-button.component';
import { RtSelectComponent } from '../select/rt-select.component';
import { RT_ICON_GLYPH_STRATEGY } from './rt-icon-font.service';
import { RT_ICON_SPRITE_ID } from './rt-icon.const';

const FONT: Provider[] = [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: 'font' }];

/** Что нарисовал первый значок узла: символ кита по ссылке или лигатуру шрифта. */
interface IDrawn {
    readonly kit: string | null;
    readonly ligature: string | null;
}

function drawn(fixture: ComponentFixture<unknown>): IDrawn {
    const icon: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector('rt-icon');
    const href: string | null = icon?.querySelector('use')?.getAttribute('href') ?? null;
    const glyph: string | null = icon?.querySelector('.rt-icon__glyph')?.textContent?.trim() ?? null;
    return { kit: href ? href.replace('#rt-icon-', '') : null, ligature: glyph || null };
}

function mount<T>(component: Type<T>, inputs: Readonly<Record<string, unknown>>, providers: Provider[] = []): ComponentFixture<T> {
    return createRtFixture(component, inputs, { providers });
}

describe('Места иконки — один вход', (): void => {
    afterEach((): void => {
        document.getElementById(RT_ICON_SPRITE_ID)?.remove();
    });

    it('SC-UKV-2105 — старый вход под стратегией font рисует рисунок кита', (): void => {
        const select: ComponentFixture<RtSelectComponent<string>> = mount(
            RtSelectComponent<string>,
            { options: [], iconLeft: 'search' },
            FONT
        );

        expect(drawn(select)).toEqual({ kit: 'search', ligature: null });
    });

    it('SC-UKV-2115 — строчное имя кита со знаком в шрифте под font рисуется лигатурой', (): void => {
        const button: ComponentFixture<RtIconButtonComponent> = mount(RtIconButtonComponent, { glyph: 'info', ariaLabel: 'i' }, FONT);

        expect(drawn(button)).toEqual({ kit: null, ligature: 'info' });
    });

    it('SC-UKV-2119 — у прежнего входа-глифа имя кита по-прежнему побеждает', (): void => {
        const button: ComponentFixture<RtIconButtonComponent> = mount(RtIconButtonComponent, {
            icon: 'search',
            glyph: 'pets',
            ariaLabel: 'i',
        });

        expect(drawn(button)).toEqual({ kit: 'search', ligature: null });
    });

    it('SC-UKV-2120 — имя кита без знака в шрифте под font рисуется рисунком кита', (): void => {
        const button: ComponentFixture<RtIconButtonComponent> = mount(RtIconButtonComponent, { glyph: 'users', ariaLabel: 'i' }, FONT);

        expect(drawn(button)).toEqual({ kit: 'users', ligature: null });
    });
});
