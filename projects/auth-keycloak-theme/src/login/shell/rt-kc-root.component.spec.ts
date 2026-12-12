import { ComponentFixture, TestBed } from '@angular/core/testing';

import { kcContextOf, kcNode, renderKcPage } from '../../testing/kc-page-fixture';
import { conversationAnswer, KcSupportServiceFake, messageAnswer, SUPPORT_PROPERTIES } from '../../testing/kc-support-service';
import { TKcPageId } from '../kc-context';
import { themePageOf } from '../kc-pages';
import { TThemeProperties } from '../kc-realm-entry';
import { RtKcLoginComponent } from '../pages/login/rt-kc-login.component';
import { RtKcRegisterComponent } from '../pages/register/rt-kc-register.component';
import { RtKcRootComponent } from './rt-kc-root.component';

jest.mock('quill', (): unknown => ({ __esModule: true, default: jest.fn() }));

describe('RtKcRootComponent', () => {
    it('SC-AUTH-64 — the language list and the theme switch stand beside the card, not inside its glass', async () => {
        const fixture: ComponentFixture<RtKcRootComponent> = await renderKcPage(
            RtKcRootComponent,
            kcContextOf('login.ftl'),
            RtKcLoginComponent
        );
        const chrome: HTMLElement | null = kcNode(fixture, 'kc-chrome');
        const card: HTMLElement | null = kcNode(fixture, 'kc-card');

        expect(card).not.toBeNull();
        expect(chrome).not.toBeNull();
        expect(chrome?.parentElement).toBe(card?.parentElement);
        expect(card?.contains(chrome)).toBe(false);
        expect(chrome?.querySelector('rt-theme-toggle')).not.toBeNull();
    });

    it('SC-AUTH-61 — the dot field stands behind the card', async () => {
        const fixture: ComponentFixture<RtKcRootComponent> = await renderKcPage(
            RtKcRootComponent,
            kcContextOf('login.ftl'),
            RtKcLoginComponent
        );
        const field: HTMLElement | null = kcNode(fixture, 'kc-dot-field');
        const card: HTMLElement | null = kcNode(fixture, 'kc-card');

        expect(field?.tagName.toLowerCase()).toBe('rt-dot-field');
        expect(card).not.toBeNull();
        expect(field?.parentElement).toBe(card?.parentElement);
    });

    it('SC-AUTH-57 — the language is chosen from a drop-down list, not a row of buttons', async () => {
        const fixture: ComponentFixture<RtKcRootComponent> = await renderKcPage(
            RtKcRootComponent,
            kcContextOf('login.ftl', {
                locale: {
                    currentLanguageTag: 'en',
                    supported: [
                        { languageTag: 'en', label: 'English', url: '/login?kc_locale=en' },
                        { languageTag: 'ru', label: 'Русский', url: '/login?kc_locale=ru' },
                    ],
                },
            }),
            RtKcLoginComponent
        );
        const chooser: HTMLElement | null = kcNode(fixture, 'kc-locales');

        expect(chooser?.tagName.toLowerCase()).toBe('rt-select');
        expect((fixture.nativeElement as HTMLElement).querySelectorAll('[qa-dataid="kc-locale"]').length).toBe(0);
    });
    it('SC-AUTH-83 — the card head shows the realm logo, or the realm name without one', async () => {
        const plain: ReturnType<typeof kcContextOf<'login.ftl'>> = kcContextOf('login.ftl');
        const branded: ReturnType<typeof kcContextOf<'login.ftl'>> = kcContextOf('login.ftl');
        Object.assign(branded, { realm: { ...branded.realm, displayNameHtml: '<img src="https://rt.localhost/logo.svg" alt="Rent">' } });
        const withLogo: ComponentFixture<RtKcRootComponent> = await renderKcPage(RtKcRootComponent, branded, RtKcLoginComponent);
        const logo: HTMLImageElement | null = kcNode<HTMLImageElement>(withLogo, 'kc-logo');

        expect(logo?.getAttribute('src')).toBe('https://rt.localhost/logo.svg');
        expect(logo?.getAttribute('alt')).toBe('Rent');
        expect(kcNode(withLogo, 'kc-brand')).toBeNull();

        TestBed.resetTestingModule();
        Object.assign(plain, { realm: { ...plain.realm, displayNameHtml: 'Rent' } });
        const withName: ComponentFixture<RtKcRootComponent> = await renderKcPage(RtKcRootComponent, plain, RtKcLoginComponent);

        expect(kcNode(withName, 'kc-logo')).toBeNull();
        expect(kcNode(withName, 'kc-brand')?.textContent).toBe(plain.realm.displayName || plain.realm.name);
    });

    it('SC-AUTH-87 — the frame loads the scripts Keycloak lists for the page, after the page content', async () => {
        const address: string = 'https://www.google.com/recaptcha/api.js?hl=en';
        const context: ReturnType<typeof kcContextOf<'register.ftl'>> = kcContextOf('register.ftl');
        Object.assign(context, { scripts: [address], recaptchaRequired: true, recaptchaVisible: true, recaptchaSiteKey: 'site-key' });
        let widgetOnLoad: boolean = false;
        const append: jest.SpyInstance = jest
            .spyOn(document.head, 'appendChild')
            .mockImplementation(<NODE extends Node>(node: NODE): NODE => {
                widgetOnLoad = document.querySelector('[qa-dataid="kc-recaptcha"]') !== null;

                return HTMLElement.prototype.appendChild.call(document.head, node) as NODE;
            });
        await renderKcPage(RtKcRootComponent, context, RtKcRegisterComponent);
        const added: HTMLScriptElement[] = Array.from(document.scripts).filter(
            (script: HTMLScriptElement): boolean => script.getAttribute('src') === address
        );
        append.mockRestore();
        added.forEach((script: HTMLScriptElement): void => script.remove());

        expect(added.length).toBe(1);
        expect(widgetOnLoad).toBe(true);
    });

    describe('the support chat', () => {
        const machine: typeof window.matchMedia = window.matchMedia;
        let service: KcSupportServiceFake;

        /** The width of the window: the kit asks for it by media queries. */
        function setNarrow(narrow: boolean): void {
            window.matchMedia = (query: string): MediaQueryList => ({
                ...machine(query),
                matches: narrow && query.startsWith('(max-width: 1079'),
            });
        }

        async function drawn(pageId: TKcPageId, properties: TThemeProperties): Promise<ComponentFixture<RtKcRootComponent>> {
            const context: ReturnType<typeof kcContextOf> = kcContextOf(pageId);
            Object.assign(context, { properties, realm: { ...context.realm, name: 'rt' } });
            const fixture: ComponentFixture<RtKcRootComponent> = await renderKcPage(
                RtKcRootComponent,
                context,
                themePageOf(pageId) ?? undefined
            );
            // The chat comes by its own piece of the build.
            await new Promise<void>((done: () => void): unknown => setTimeout(done));
            await fixture.whenStable();

            return fixture;
        }

        /** Presses the native button under an anchor. */
        async function press(fixture: ComponentFixture<unknown>, anchor: string): Promise<void> {
            const node: HTMLElement | null = kcNode(fixture, anchor);
            (node?.querySelector('button') ?? node)?.click();
            await fixture.whenStable();
        }

        function isOpen(fixture: ComponentFixture<unknown>): boolean {
            const panel: HTMLElement | null = kcNode(fixture, 'chat-widget-panel');

            return panel !== null && !panel.hasAttribute('inert');
        }

        beforeEach(() => {
            service = new KcSupportServiceFake();
            setNarrow(false);
        });

        afterEach(() => {
            window.matchMedia = machine;
        });

        it.each<[TKcPageId, TThemeProperties]>([
            ['login.ftl', {}],
            ['login.ftl', { SUPPORT_API_BY_REALM: SUPPORT_PROPERTIES['SUPPORT_API_BY_REALM'] }],
            ['login.ftl', { SUPPORT_CAPTCHA_BY_REALM: SUPPORT_PROPERTIES['SUPPORT_CAPTCHA_BY_REALM'] }],
            ['register.ftl', {}],
            ['login-reset-password.ftl', SUPPORT_PROPERTIES],
            ['error.ftl', SUPPORT_PROPERTIES],
        ])(
            'SC-AUTH-145 — %s without the settings, or a page of another kind, holds no chat and calls no service',
            async (pageId, properties) => {
                for (const narrow of [false, true]) {
                    TestBed.resetTestingModule();
                    setNarrow(narrow);
                    const fixture: ComponentFixture<RtKcRootComponent> = await drawn(pageId, properties);

                    expect(kcNode(fixture, 'kc-card')).not.toBeNull();
                    expect(kcNode(fixture, 'kc-support-open')).toBeNull();
                    expect(kcNode(fixture, 'chat-widget-panel')).toBeNull();
                }
                expect(service.calls).toEqual([]);
            }
        );

        async function checkWide(pageId: TKcPageId): Promise<void> {
            const fixture: ComponentFixture<RtKcRootComponent> = await drawn(pageId, SUPPORT_PROPERTIES);

            expect(kcNode(fixture, 'kc-support-open')).toBeNull();
            expect(isOpen(fixture)).toBe(false);
            await press(fixture, 'chat-widget-launcher');
            expect(isOpen(fixture)).toBe(true);
        }

        async function checkNarrow(pageId: TKcPageId): Promise<void> {
            setNarrow(true);
            service.take(
                'GetSupportConversation',
                conversationAnswer([messageAnswer('m-1', 'Сколько стоит?', '2026-12-10T09:41:00Z', true)])
            );
            const fixture: ComponentFixture<RtKcRootComponent> = await drawn(pageId, SUPPORT_PROPERTIES);
            const button: HTMLElement | null = kcNode(fixture, 'kc-support-open');

            expect(kcNode(fixture, 'kc-chrome')?.contains(button)).toBe(true);
            expect(button?.previousElementSibling ?? button?.parentElement?.previousElementSibling).toBe(kcNode(fixture, 'kc-theme'));
            expect(kcNode(fixture, 'chat-widget-launcher')).toBeNull();
            expect(isOpen(fixture)).toBe(false);
            expect(button?.querySelector('[qa-dataid="icon-button-indicator"]')).not.toBeNull();
            expect(button?.querySelector('button')?.getAttribute('aria-label')).toBe('Open chat. Unread replies: 1');

            await press(fixture, 'kc-support-open');
            expect(isOpen(fixture)).toBe(true);
            expect(button?.querySelector('[qa-dataid="icon-button-indicator"]')).toBeNull();
            expect(button?.querySelector('button')?.getAttribute('aria-label')).toBe('Open chat');
        }

        it('SC-AUTH-147 — the round button in the corner opens the chat of the sign-in page', () => checkWide('login.ftl'));

        it('SC-AUTH-147 — the round button in the corner opens the chat of the registration page', () => checkWide('register.ftl'));

        it('SC-AUTH-148 — the headset in the card opens the chat of the sign-in page', () => checkNarrow('login.ftl'));

        it('SC-AUTH-148 — the headset in the card opens the chat of the registration page', () => checkNarrow('register.ftl'));
    });
});
