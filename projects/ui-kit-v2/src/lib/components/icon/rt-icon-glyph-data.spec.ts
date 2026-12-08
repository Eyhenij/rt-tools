import { Provider } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../testing/rt-kit-testing';
import { RtActionBarComponent } from '../action-bar/rt-action-bar.component';
import { RtAsideHeaderComponent } from '../aside/header/rt-aside-header.component';
import { RtPageBarComponent } from '../page-header/bar/rt-page-bar.component';
import { RtPageActionsComponent } from '../page-header/rail/rt-page-actions.component';
import { RtSectionNavComponent } from '../section-nav/rt-section-nav.component';
import { RtSpeedMenuComponent } from '../speed-menu/rt-speed-menu.component';
import { RtToastComponent } from '../toast/rt-toast.component';
import { IRtToaster, RT_TOAST_SEVERITY_GLYPHS, RT_TOAST_SEVERITY_ICONS } from '../toast/rt-toaster.model';
import { RtToggleButtonGroupComponent } from '../toggle-button-group/rt-toggle-button-group.component';
import { RT_ICON_GLYPH_STRATEGY } from './rt-icon-font.service';

const FONT: Provider[] = [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: 'font' }];

/** Что нарисовал первый значок под корнем: символ кита по ссылке или лигатуру шрифта. */
interface IDrawn {
    readonly kit: string | null;
    readonly ligature: string | null;
}

/** Карта имён severity по умолчанию: подмена меняет в ней одно значение. */
const NAMES: Readonly<Record<string, string>> = {
    info: 'info-circle',
    success: 'check-circle',
    warning: 'exclamation-circle',
    danger: 'times-circle',
};

function toast(value: IRtToaster.Toast, providers: Provider[] = []): ComponentFixture<RtToastComponent> {
    return createRtFixture(
        RtToastComponent,
        { toast: value, index: 0, totalToasts: 1, heights: [], expanded: false, duration: 0 },
        { providers }
    );
}

function drawn(root: Element | null): IDrawn {
    const icon: Element | null = root?.matches('rt-icon') ? root : (root?.querySelector('rt-icon') ?? null);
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

    it('SC-UKV-2222 — поле-строка действия полосы страницы побеждает его имя кита', (): void => {
        const fixture: ComponentFixture<RtPageBarComponent> = createRtFixture(
            RtPageBarComponent,
            { pageTitle: 'Отчёты', actions: [{ id: 'find', label: 'Найти', icon: 'search', glyph: 'pets' }] },
            { providers: FONT }
        );

        expect(drawn(document.querySelector('[qa-dataid="page-bar-action"]'))).toEqual({ kit: null, ligature: 'pets' });
        expect(fixture.componentInstance.actions()).toHaveLength(1);
    });

    it('SC-UKV-2223 — строка пункта шапки с именем кита рисуется по стратегии значка', (): void => {
        const fixture: ComponentFixture<RtPageActionsComponent> = createRtFixture(
            RtPageActionsComponent,
            { items: [{ id: 'find', label: 'Найти', glyph: 'search' }] },
            { providers: FONT }
        );

        expect(drawn(fixture.nativeElement as HTMLElement)).toEqual({ kit: null, ligature: 'search' });
    });

    it('SC-UKV-2224 — пункт шапки без строки рисует имя кита, как прежде', (): void => {
        const fixture: ComponentFixture<RtPageActionsComponent> = createRtFixture(
            RtPageActionsComponent,
            { items: [{ id: 'find', label: 'Найти', icon: 'search' }] },
            { providers: FONT }
        );

        expect(drawn(fixture.nativeElement as HTMLElement)).toEqual({ kit: 'search', ligature: null });
    });

    it('SC-UKV-2225 — пустая строка метки шапки шторки снимает её значок', (): void => {
        const withGlyph: ComponentFixture<RtAsideHeaderComponent> = createRtFixture(RtAsideHeaderComponent, {
            title: 'Договор',
            badges: [{ value: 'Новый', icon: 'search', glyph: '' }],
        });

        expect((withGlyph.nativeElement as HTMLElement).querySelector('rt-tag rt-icon')).toBeNull();
    });

    it('SC-UKV-2225 — без строки метка шапки шторки рисует своё имя кита', (): void => {
        const withName: ComponentFixture<RtAsideHeaderComponent> = createRtFixture(RtAsideHeaderComponent, {
            title: 'Договор',
            badges: [{ value: 'Новый', icon: 'search' }],
        });

        expect(drawn((withName.nativeElement as HTMLElement).querySelector('rt-tag'))).toEqual({ kit: 'search', ligature: null });
    });

    it('SC-UKV-2226 — действие полосы действий с обоими полями рисует строку', (): void => {
        createRtFixture(
            RtActionBarComponent,
            { config: { selected: 1, total: 2, actions: [{ label: 'Найти', icon: 'search', glyph: 'pets' }] } },
            { providers: FONT }
        );

        expect(drawn(document.querySelector('.rt-action-bar__action-icon'))).toEqual({ kit: null, ligature: 'pets' });
    });

    it('SC-UKV-2227 — вариант группы переключателей с обоими полями рисует строку', (): void => {
        const fixture: ComponentFixture<RtToggleButtonGroupComponent<string>> = createRtFixture(
            RtToggleButtonGroupComponent<string>,
            { options: [{ value: 'find', label: 'Найти', icon: 'search', glyph: 'pets' }], value: 'find' },
            { providers: FONT }
        );

        expect(drawn(fixture.nativeElement as HTMLElement)).toEqual({ kit: null, ligature: 'pets' });
    });

    it('SC-UKV-2231 — тост с icon: null и без строки рисуется без значка', (): void => {
        const fixture: ComponentFixture<RtToastComponent> = toast({ id: 1, severity: 'danger', message: 'Ошибка', icon: null });

        expect(qa(fixture, 'toast-icon')).toBeNull();
    });

    it('SC-UKV-2232 — токен строк severity сильнее подменённого токена имён', (): void => {
        const fixture: ComponentFixture<RtToastComponent> = toast({ id: 1, severity: 'danger', message: 'Ошибка' }, [
            ...FONT,
            { provide: RT_TOAST_SEVERITY_ICONS, useValue: { ...NAMES, danger: 'bell' } },
            { provide: RT_TOAST_SEVERITY_GLYPHS, useValue: { danger: 'pets' } },
        ]);

        expect(drawn(fixture.nativeElement as HTMLElement)).toEqual({ kit: null, ligature: 'pets' });
    });

    it('SC-UKV-2233 — без токена строк severity рисуется подменённый токен имён', (): void => {
        const fixture: ComponentFixture<RtToastComponent> = toast({ id: 1, severity: 'danger', message: 'Ошибка' }, [
            ...FONT,
            { provide: RT_TOAST_SEVERITY_ICONS, useValue: { ...NAMES, danger: 'bell' } },
        ]);

        expect(drawn(fixture.nativeElement as HTMLElement)).toEqual({ kit: 'bell', ligature: null });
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
