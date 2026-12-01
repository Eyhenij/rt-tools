import { ComponentFixture, TestBed } from '@angular/core/testing';

import { kcContextOf, kcNode, renderKcPage } from '../../../testing/kc-page-fixture';
import { RtKcLogoutConfirmComponent } from './rt-kc-logout-confirm.component';

/** The languages the theme ships its own words in, besides English. */
const OTHER_LOCALES: string[] = ['ru', 'de', 'th', 'zh-CN', 'zh-TW'];

/** The logout page in one language; a page drawn before in the same test is dropped first. */
async function logoutPage(languageTag: string): Promise<ComponentFixture<RtKcLogoutConfirmComponent>> {
    TestBed.resetTestingModule();

    return renderKcPage(
        RtKcLogoutConfirmComponent,
        kcContextOf('logout-confirm.ftl', {
            locale: { currentLanguageTag: languageTag, supported: [{ languageTag, label: languageTag, url: `/${languageTag}` }] },
        })
    );
}

/** The text under the title of the logout page. */
function logoutText(fixture: ComponentFixture<unknown>): HTMLElement | null {
    return kcNode(fixture, 'kc-logout-text');
}

describe('the logout page', () => {
    it('SC-AUTH-135 — the logout text says that leaving signs out of every application and stands on the axis of the card', async () => {
        const text: HTMLElement | null = logoutText(await logoutPage('en'));

        expect(text?.textContent?.trim()).toBe('You will be signed out of every application in this browser.');
        expect(text?.classList).toContain('login__text--centered');
    });

    it('SC-AUTH-135 — the Russian page says it in Russian', async () => {
        const text: HTMLElement | null = logoutText(await logoutPage('ru'));

        expect(text?.textContent?.trim()).toBe('Вы выйдете из аккаунта во всех приложениях в этом браузере.');
        expect(text?.classList).toContain('login__text--centered');
    });

    it('SC-AUTH-135 — every language of the theme has a logout text of its own, not the English one', async () => {
        const english: string | undefined = logoutText(await logoutPage('en'))?.textContent?.trim();
        const texts: (string | undefined)[] = [];
        for (const languageTag of OTHER_LOCALES) {
            texts.push(logoutText(await logoutPage(languageTag))?.textContent?.trim());
        }

        expect(texts.every((text: string | undefined): boolean => text !== undefined && text !== '' && text !== english)).toBe(true);
        expect(new Set(texts).size).toBe(OTHER_LOCALES.length);
    });
});
