import { DebugElement } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa, qaAll, textOf } from '../../../testing/rt-kit-testing';
import { IRtWorkspaceDetails } from './rt-workspace-details.model';
import { RtWorkspaceDetailsComponent } from './rt-workspace-details.component';

const PERSON: IRtWorkspaceDetails.Profile = {
    sign: { glyph: 'globe', label: 'Сайт' },
    name: 'Анна Смирнова',
    contact: 'anna@example.com',
};

const NOTICE: IRtWorkspaceDetails.Notice = { severity: 'warning', text: 'Возможно, это тот же человек' };

const ROWS: readonly IRtWorkspaceDetails.Row[] = [
    { label: 'Язык', value: 'Русский' },
    { label: 'Почта', value: 'Подтверждена', tag: 'success' },
];

function setup(inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtWorkspaceDetailsComponent> {
    return createRtFixture(RtWorkspaceDetailsComponent, { profile: PERSON, rows: ROWS, ...inputs });
}

function node(fixture: ComponentFixture<unknown>, id: string): HTMLElement {
    return qa(fixture, id)?.nativeElement as HTMLElement;
}

describe('карточка человека в сведениях', (): void => {
    it('SC-UKV-2253 — строка с меткой рисует значение меткой', (): void => {
        const fixture: ComponentFixture<RtWorkspaceDetailsComponent> = setup();
        const rows: readonly HTMLElement[] = qaAll(fixture, 'workspace-details-row').map(
            (row: DebugElement): HTMLElement => row.nativeElement as HTMLElement
        );

        expect(rows[0].querySelector('rt-tag')).toBeNull();
        expect(rows[0].textContent).toContain('Русский');
        expect(rows[1].querySelector('rt-tag')?.textContent).toContain('Подтверждена');
        expect(rows[1].querySelector('.rt-tag--severity--success')).not.toBeNull();
    });

    it('SC-UKV-2254 — плашка стоит между верхом карточки и строками', (): void => {
        const fixture: ComponentFixture<RtWorkspaceDetailsComponent> = setup({ notice: NOTICE });
        const notice: HTMLElement = node(fixture, 'workspace-details-notice');

        expect(textOf(qa(fixture, 'workspace-details-notice'))).toContain('Возможно, это тот же человек');
        expect(notice.previousElementSibling).toBe(node(fixture, 'workspace-details-profile'));
        expect(notice.nextElementSibling?.tagName.toLowerCase()).toBe('rt-detail-list');
        expect(notice.querySelector('[role="status"][data-severity="warning"]')).not.toBeNull();
    });

    it('SC-UKV-2255 — без метки и плашки сведения рисуются как раньше', (): void => {
        const fixture: ComponentFixture<RtWorkspaceDetailsComponent> = setup({ rows: [ROWS[0]] });

        expect(qa(fixture, 'workspace-details-notice')).toBeNull();
        expect((fixture.nativeElement as HTMLElement).querySelector('rt-tag')).toBeNull();
    });
});
