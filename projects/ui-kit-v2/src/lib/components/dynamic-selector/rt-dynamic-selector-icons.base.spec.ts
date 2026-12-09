import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { createRtFixture, qa } from '../../../testing/rt-kit-testing';
import { IRtKitConfig } from '../../config/rt-kit-config.model';
import { provideRtKit } from '../../config/rt-kit-config.providers';
import { RtIconButtonComponent } from '../icon-button/rt-icon-button.component';
import { RtDynamicInputComponent } from './dynamic-input/rt-dynamic-input.component';
import { RtDynamicSelectorComponent } from './rt-dynamic-selector.component';

interface IPerson {
    readonly id: number;
    readonly name: string;
}

/** Настройки кита дают очистке своё имя кита. */
const SETTINGS: IRtKitConfig.Config = { components: { dynamicSelector: { clearIcon: 'trash-x' } } };

/** Настройки кита дают очистке и имя кита, и строку. */
const GLYPH_SETTINGS: IRtKitConfig.Config = { components: { dynamicSelector: { clearIcon: 'close', clearGlyph: 'backspace' } } };

/** Выбор из списка с записью: кнопка «Очистить» стоит только у непустого списка. */
@Component({
    selector: 'rt-dynamic-selector-icons-host',
    template: `
        <rt-dynamic-selector keyExp="id" displayExp="name" [clearGlyph]="glyph" [entities]="people" [chosenEntities]="people" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtDynamicSelectorComponent],
})
class SelectorHostComponent {
    public glyph: string | null = 'pets';
    public readonly people: IPerson[] = [{ id: 1, name: 'Anna' }];
}

/** Динамическое поле с адресом: очистка рядом со списком. */
@Component({
    selector: 'rt-dynamic-input-icons-host',
    template: `
        <rt-dynamic-input clearGlyph="pets" invitationButtonIcon="ico-plus" invitationButtonGlyph="" invitation />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtDynamicInputComponent],
})
class InputHostComponent {}

/** Настройки кита дают кнопке приглашения строку; имени у неё в настройках нет. */
const INVITATION_SETTINGS: IRtKitConfig.Config = { components: { dynamicSelector: { invitationButtonGlyph: 'ico-copy' } } };

/** Выбор из списка, где очистке имя задано входом и совпадает с умолчанием настроек. */
@Component({
    selector: 'rt-dynamic-selector-explicit-clear-host',
    template: `
        <rt-dynamic-selector keyExp="id" displayExp="name" clearIcon="close" [entities]="people" [chosenEntities]="people" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtDynamicSelectorComponent],
})
class ExplicitClearHostComponent {
    public readonly people: IPerson[] = [{ id: 1, name: 'Anna' }];
}

/** Динамическое поле с приглашением без входов значка кнопки. */
@Component({
    selector: 'rt-dynamic-input-invitation-host',
    template: `
        <rt-dynamic-input invitation />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtDynamicInputComponent],
})
class InvitationHostComponent {}

/** Динамическое поле, где приложение снимает значок кнопки приглашения явным null. */
@Component({
    selector: 'rt-dynamic-input-hidden-invitation-host',
    template: `
        <rt-dynamic-input invitation [invitationButtonIcon]="null" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtDynamicInputComponent],
})
class HiddenInvitationHostComponent {}

function invitationButton<T>(fixture: ComponentFixture<T>): HTMLElement | undefined {
    return qa(fixture, 'dynamic-input-invitation-add')?.nativeElement as HTMLElement | undefined;
}

function clearButton<T>(fixture: ComponentFixture<T>): RtIconButtonComponent | undefined {
    return qa(fixture, 'dynamic-selector-clear')?.componentInstance as RtIconButtonComponent | undefined;
}

describe('RtDynamicSelectorIconsBase — новые входы значков', (): void => {
    it('SC-UKV-2209 — глиф на входе побеждает имя кита из настроек', (): void => {
        const fixture: ComponentFixture<SelectorHostComponent> = createRtFixture(
            SelectorHostComponent,
            {},
            {
                providers: [provideRouter([]), provideRtKit(SETTINGS)],
            }
        );

        expect(clearButton(fixture)?.glyph()).toBe('pets');
        expect(clearButton(fixture)?.icon()).toBeNull();
    });

    it('SC-UKV-2207 — без нового входа очистка рисует имя кита из настроек', (): void => {
        const fixture: ComponentFixture<SelectorHostComponent> = createRtFixture(
            SelectorHostComponent,
            {},
            {
                providers: [provideRouter([]), provideRtKit(SETTINGS)],
                skipInitialDetect: true,
            }
        );
        fixture.componentInstance.glyph = null;
        fixture.detectChanges();

        expect(clearButton(fixture)?.icon()).toBe('trash-x');
        expect(clearButton(fixture)?.glyph()).toBeNull();
    });

    it('SC-UKV-2238 — вход-строка очистки сильнее строки настроек', (): void => {
        const fixture: ComponentFixture<SelectorHostComponent> = createRtFixture(
            SelectorHostComponent,
            {},
            { providers: [provideRouter([]), provideRtKit(GLYPH_SETTINGS)], skipInitialDetect: true }
        );
        fixture.componentInstance.glyph = 'cancel';
        fixture.detectChanges();

        expect(clearButton(fixture)?.glyph()).toBe('cancel');
        expect(clearButton(fixture)?.icon()).toBeNull();
    });

    it('SC-UKV-2238 — без входов очистка берёт строку настроек раньше имени настроек', (): void => {
        const fixture: ComponentFixture<SelectorHostComponent> = createRtFixture(
            SelectorHostComponent,
            {},
            { providers: [provideRouter([]), provideRtKit(GLYPH_SETTINGS)], skipInitialDetect: true }
        );
        fixture.componentInstance.glyph = null;
        fixture.detectChanges();

        expect(clearButton(fixture)?.glyph()).toBe('backspace');
        expect(clearButton(fixture)?.icon()).toBeNull();
    });

    it('SC-UKV-2238 — имя очистки во входе, равное умолчанию, сильнее строки настроек', (): void => {
        const fixture: ComponentFixture<ExplicitClearHostComponent> = createRtFixture(
            ExplicitClearHostComponent,
            {},
            { providers: [provideRouter([]), provideRtKit(GLYPH_SETTINGS)] }
        );

        expect(clearButton(fixture)?.icon()).toBe('close');
        expect(clearButton(fixture)?.glyph()).toBeNull();
    });

    it('SC-UKV-2238 — кнопка приглашения берёт строку настроек, а null во входе её снимает', (): void => {
        const plain: ComponentFixture<InvitationHostComponent> = createRtFixture(
            InvitationHostComponent,
            {},
            { providers: [provideRouter([]), provideRtKit(INVITATION_SETTINGS)] }
        );
        const hidden: ComponentFixture<HiddenInvitationHostComponent> = createRtFixture(
            HiddenInvitationHostComponent,
            {},
            { providers: [provideRouter([]), provideRtKit(INVITATION_SETTINGS)] }
        );

        expect(invitationButton(plain)?.querySelector('use')?.getAttribute('href')).toBe('#rt-icon-ico-copy');
        expect(invitationButton(hidden)).toBeDefined();
        expect(invitationButton(hidden)?.querySelector('rt-icon, use')).toBeNull();
    });

    it('SC-UKV-2209 — входы значков остаются членами класса динамического поля', (): void => {
        const fixture: ComponentFixture<InputHostComponent> = createRtFixture(InputHostComponent, {}, { providers: [provideRouter([])] });
        const input: RtDynamicInputComponent = fixture.debugElement.children[0].componentInstance as RtDynamicInputComponent;

        expect(input.clearGlyph()).toBe('pets');
        expect(input.clearIcon()).toBe('close');
        expect(input.invitationButtonGlyph()).toBe('');
    });

    it('SC-UKV-2214 — кнопка приглашения с invitationButtonGlyph="" не рисует значка', (): void => {
        const fixture: ComponentFixture<InputHostComponent> = createRtFixture(InputHostComponent, {}, { providers: [provideRouter([])] });
        const button: HTMLElement | undefined = qa(fixture, 'dynamic-input-invitation-add')?.nativeElement as HTMLElement | undefined;

        expect(button).toBeDefined();
        expect(button?.querySelector('rt-icon, use')).toBeNull();
    });
});
