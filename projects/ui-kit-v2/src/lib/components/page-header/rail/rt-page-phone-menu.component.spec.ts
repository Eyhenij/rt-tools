import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { createRtFixture, qa, qaAll } from '../../../../testing/rt-kit-testing';
import { toSections, IRtPageHeaderView } from '../rt-page-header.logic';
import { RtPagePhoneMenuComponent } from './rt-page-phone-menu.component';

const SECTIONS: ReadonlyArray<IRtPageHeaderView.Section> = toSections([
    { id: 'home', label: 'Главная', icon: 'home', route: '/home' },
    { id: 'alarms', label: 'Заявки', icon: 'bell', unread: true },
    { id: 'reports', label: 'Отчёты', icon: 'chart-bar', disabled: true },
    {
        id: 'money',
        label: 'Финансы',
        icon: 'folder',
        columns: [
            {
                id: 'c',
                groups: [
                    { id: 'g1', label: 'Счета', glyph: 'wallet', items: [{ id: 'all', label: 'Все счета', route: '/all' }] },
                    { id: 'g2', items: [{ id: 'pay', label: 'Оплаты' }] },
                    { id: 'g3', label: 'Документы', items: [{ id: 'acts', label: 'Акты', route: '/acts' }] },
                ],
            },
        ],
    },
    {
        id: 'docs',
        label: 'Документы',
        icon: 'folder',
        columns: [{ id: 'c', groups: [{ id: 'd1', items: [{ id: 'files', label: 'Файлы', route: '/files' }] }] }],
    },
]);

function setup(activeIds: ReadonlySet<string> = new Set<string>()): ComponentFixture<RtPagePhoneMenuComponent> {
    return createRtFixture(
        RtPagePhoneMenuComponent,
        { sections: SECTIONS, activeIds },
        { providers: [provideRouter([{ path: '**', children: [] }])] }
    );
}

function rows(fixture: ComponentFixture<RtPagePhoneMenuComponent>): HTMLElement[] {
    return qaAll(fixture, 'phone-menu-row').map((node: DebugElement): HTMLElement => node.nativeElement as HTMLElement);
}

function ids(fixture: ComponentFixture<RtPagePhoneMenuComponent>): Array<string | undefined> {
    return rows(fixture).map((row: HTMLElement): string | undefined => row.dataset['id']);
}

function rowOf(fixture: ComponentFixture<RtPagePhoneMenuComponent>, id: string): HTMLElement {
    return rows(fixture).find((row: HTMLElement): boolean => row.dataset['id'] === id) as HTMLElement;
}

function press(fixture: ComponentFixture<RtPagePhoneMenuComponent>, row: HTMLElement): void {
    row.click();
    fixture.detectChanges();
}

function back(fixture: ComponentFixture<RtPagePhoneMenuComponent>): HTMLElement | null {
    return (qa(fixture, 'phone-menu-back')?.nativeElement as HTMLElement | undefined) ?? null;
}

function setActive(fixture: ComponentFixture<RtPagePhoneMenuComponent>, activeIds: ReadonlySet<string>): void {
    fixture.componentRef.setInput('activeIds', activeIds);
    fixture.detectChanges();
}

function titles(fixture: ComponentFixture<RtPagePhoneMenuComponent>): HTMLElement[] {
    return qaAll(fixture, 'phone-menu-group').map((node: DebugElement): HTMLElement => node.nativeElement as HTMLElement);
}

describe('RtPagePhoneMenuComponent', (): void => {
    it('SC-UKV-1202 — the column lists every section in order and holds no logo', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup();

        expect(ids(fixture)).toEqual(['home', 'alarms', 'reports', 'money', 'docs']);
        expect((fixture.nativeElement as HTMLElement).querySelector('[rtRailLogo], img')).toBeNull();
    });

    it('SC-UKV-1203 — a section with a panel opens its items in place, and «Back» returns to the sections', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup();

        press(fixture, rowOf(fixture, 'money'));

        expect(ids(fixture)).toEqual(['all', 'pay', 'acts']);
        expect(titles(fixture)).toHaveLength(2);

        press(fixture, back(fixture) as HTMLElement);

        expect(rows(fixture)).toHaveLength(5);
    });

    it('SC-UKV-1204 — choosing an item closes the column', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup();
        const closed: jest.Mock = jest.fn();
        const clicked: jest.Mock = jest.fn();
        fixture.componentInstance.closed.subscribe(closed);
        fixture.componentInstance.itemClick.subscribe(clicked);

        press(fixture, rowOf(fixture, 'alarms'));

        expect(clicked).toHaveBeenCalledWith('alarms');
        expect(closed).toHaveBeenCalledTimes(1);
    });

    it('SC-UKV-1204 — a disabled item neither reports nor closes', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup();
        const closed: jest.Mock = jest.fn();
        fixture.componentInstance.closed.subscribe(closed);

        press(fixture, rowOf(fixture, 'reports'));

        expect(closed).not.toHaveBeenCalled();
    });

    it('SC-UKV-1202 — a section with an active item is marked, and an unread one carries the dot', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));

        press(fixture, back(fixture) as HTMLElement);

        expect(rowOf(fixture, 'money').classList).toContain('rt-page-phone-menu__row--active');
        expect(qaAll(fixture, 'phone-menu-marker')).toHaveLength(1);
    });

    it('SC-UKV-2255 — a group title draws the group icon and the label', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));
        const first: HTMLElement = titles(fixture)[0];

        expect(first.querySelector('.rt-page-phone-menu__group-icon')).not.toBeNull();
        expect(first.querySelector('.rt-page-phone-menu__group-label')?.textContent?.trim()).toBe('Счета');
    });

    it('SC-UKV-2255 — a group without an icon draws the label alone, and a group without a label no title', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));
        const all: HTMLElement[] = titles(fixture);

        expect(all.map((title: HTMLElement): string | undefined => title.textContent?.trim())).toEqual(['Счета', 'Документы']);
        expect(all[1].querySelector('.rt-page-phone-menu__group-icon')).toBeNull();
    });

    it('SC-UKV-2255 — each group is its own node holding its title and its rows', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));
        const groups: NodeListOf<HTMLElement> = (fixture.nativeElement as HTMLElement).querySelectorAll('.rt-page-phone-menu__group');

        expect(groups).toHaveLength(3);
        expect(groups[0].querySelectorAll('[qa-dataid="phone-menu-row"]')).toHaveLength(1);
        expect(groups[1].querySelector('[qa-dataid="phone-menu-group"]')).toBeNull();
    });

    it('SC-UKV-2256 — the menu opens on the current section with a panel, «Назад» first', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));
        const list: HTMLElement = (qa(fixture, 'phone-menu-list') as DebugElement).nativeElement as HTMLElement;

        expect(ids(fixture)).toEqual(['all', 'pay', 'acts']);
        expect(list.querySelector('button, a[href]')).toBe(back(fixture));
    });

    it('SC-UKV-2256 — the current link of the opened section is marked', async (): Promise<void> => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));

        await TestBed.inject(Router).navigateByUrl('/all');
        fixture.detectChanges();
        await fixture.whenStable();

        expect(rowOf(fixture, 'all').classList).toContain('rt-page-phone-menu__row--active');
        expect(rowOf(fixture, 'acts').classList).not.toContain('rt-page-phone-menu__row--active');
    });

    it('SC-UKV-2256 — «Назад» returns to the sections', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));

        press(fixture, back(fixture) as HTMLElement);

        expect(ids(fixture)).toEqual(['home', 'alarms', 'reports', 'money', 'docs']);
        expect(back(fixture)).toBeNull();
    });

    it('SC-UKV-2256 — «Назад» puts the focus on the row of the section it left', async (): Promise<void> => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));
        document.body.appendChild(fixture.nativeElement as HTMLElement);

        try {
            press(fixture, back(fixture) as HTMLElement);
            await fixture.whenStable();

            expect(document.activeElement).toBe(rowOf(fixture, 'money'));
        } finally {
            (fixture.nativeElement as HTMLElement).remove();
        }
    });

    it('SC-UKV-2256 — a new set with the same current section after «Назад» keeps the sections', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));

        press(fixture, back(fixture) as HTMLElement);
        setActive(fixture, new Set<string>(['money']));

        expect(ids(fixture)).toEqual(['home', 'alarms', 'reports', 'money', 'docs']);
    });

    it('SC-UKV-2256 — a new current section opens it while the menu is open', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['money']));

        setActive(fixture, new Set<string>(['docs']));

        expect(ids(fixture)).toEqual(['files']);
    });

    it('SC-UKV-2256 — two current sections with a panel open the first in order', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['docs', 'money']));

        expect(ids(fixture)).toEqual(['all', 'pay', 'acts']);
    });

    it('SC-UKV-2256 — a current section without a panel opens the sections', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup(new Set<string>(['home']));

        expect(ids(fixture)).toEqual(['home', 'alarms', 'reports', 'money', 'docs']);
        expect(back(fixture)).toBeNull();
    });

    it('SC-UKV-2256 — no current section opens the sections', (): void => {
        const fixture: ComponentFixture<RtPagePhoneMenuComponent> = setup();

        expect(back(fixture)).toBeNull();
        expect(rows(fixture)).toHaveLength(5);
    });
});
