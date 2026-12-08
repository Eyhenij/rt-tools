import { Provider } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../testing/rt-kit-testing';
import { RtSectionNavComponent } from '../section-nav/rt-section-nav.component';
import { RtSpeedMenuComponent } from '../speed-menu/rt-speed-menu.component';
import { RT_ICON_GLYPH_STRATEGY } from './rt-icon-font.service';

const FONT: Provider[] = [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: 'font' }];

/** Что нарисовал первый значок под корнем: символ кита по ссылке или лигатуру шрифта. */
interface IDrawn {
    readonly kit: string | null;
    readonly ligature: string | null;
}

function drawn(root: Element | null): IDrawn {
    const icon: Element | null = root?.querySelector('rt-icon') ?? null;
    const href: string | null = icon?.querySelector('use')?.getAttribute('href') ?? null;
    const glyph: string | null = icon?.querySelector('.rt-icon__glyph')?.textContent?.trim() ?? null;
    return { kit: href ? href.replace('#rt-icon-', '') : null, ligature: glyph || null };
}

describe('поля-строки значков в данных кита', (): void => {
    it('SC-UKV-2221 — пункт навигации по разделам задаётся одной строкой', (): void => {
        const fixture: ComponentFixture<RtSectionNavComponent> = createRtFixture(
            RtSectionNavComponent,
            { items: [{ id: 'pets', glyph: 'pets', label: 'Питомцы', active: false }] },
            { providers: FONT }
        );

        expect(drawn(fixture.nativeElement as HTMLElement)).toEqual({ kit: null, ligature: 'pets' });
    });

    it('SC-UKV-2234 — действие быстрого меню с именем Material в icon рисуется как прежде', (): void => {
        const fixture: ComponentFixture<RtSpeedMenuComponent> = createRtFixture(RtSpeedMenuComponent, {
            actions: [{ value: 'find', icon: 'manage_search', label: 'Найти' }],
        });
        (qa(fixture, 'speed-menu-trigger')?.nativeElement.querySelector('button') as HTMLButtonElement).click();
        fixture.detectChanges();

        expect(drawn(document.querySelector('[qa-dataid="speed-menu-action"]'))).toEqual({ kit: null, ligature: 'manage_search' });
    });
});
