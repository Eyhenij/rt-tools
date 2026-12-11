import { expect, Locator, Response, test } from '@playwright/test';

import { CLIENT, KEYCLOAK_ORIGIN, lateCookieProbe, PEOPLE, REALM, seedRealmPeople, STAND_PASSWORD } from '../stand/stand.mjs';
import { enterOnRealmScreen, expectEntryScreen, signIn } from './support/example';

/** The address typed into the entry form by the counters scenario; no person of the stand has it. */
const TYPED_ADDRESS: string = 'nobody-typed@rt.localhost';
/** The window of the mail catcher of the stand. */
const MAIL_ORIGIN: string = 'http://localhost:58025';
/** The lifetime of the link of a letter, as the realm file names it. */
const LETTER_LIVES_S: number = 86_400;
/** A password that meets the policy of the realm and differs from the seeded one. */
const FRESH_PASSWORD: string = 'Example-fresh-2026';

test.describe('the entry in Russian', () => {
    // Keycloak takes the locale of the page from the languages of the browser
    test.use({ locale: 'ru-RU' });

    test('SC-AUTH-24 — the kit labels follow the page locale', async ({ page }) => {
        await page.goto('/');
        await expectEntryScreen(page);

        // The name of the password eye is a label of the kit, not a message of Keycloak
        const eye: Locator = page.getByTestId('kc-password').getByTestId('input-password-toggle');

        await expect(eye).toHaveAttribute('aria-label', 'Показать пароль');
        await eye.click();
        await expect(eye).toHaveAttribute('aria-label', 'Скрыть пароль');
    });
});

test.describe('the entry', () => {
    test('SC-AUTH-47 — a person enters through Keycloak and sees the records', async ({ page }) => {
        await signIn(page, 'reader');

        await expect(page.getByTestId('records-person')).toHaveText(`${PEOPLE.reader.firstName} ${PEOPLE.reader.lastName}`);
        await expect(page.getByTestId('records-empty').or(page.getByTestId('records-list'))).toBeVisible();
    });

    test('SC-AUTH-121 — the tokens of the kit reach the records screen', async ({ page }) => {
        await signIn(page, 'reader');
        await expect(page.getByTestId('records-person')).toBeVisible();

        // The tokens arrive by the style files of the kit: a part that dropped out of the build leaves
        // the root without them, and the screen is drawn by the defaults of the browser.
        const tokens: Record<string, string> = await page.evaluate((): Record<string, string> => {
            const style: CSSStyleDeclaration = getComputedStyle(document.documentElement);

            return {
                surface: style.getPropertyValue('--rt-color-bg-surface').trim(),
                inputHeight: style.getPropertyValue('--rt-input-height').trim(),
                space: style.getPropertyValue('--rt-space-md').trim(),
            };
        });

        expect(tokens['surface']).not.toBe('');
        expect(tokens['inputHeight']).not.toBe('');
        expect(tokens['space']).not.toBe('');
    });

    test('SC-AUTH-100 — the return from the entry form does not wait for the cookie probe of Keycloak', async ({ page }) => {
        const probe: Awaited<ReturnType<typeof lateCookieProbe>> = await lateCookieProbe(page);
        await page.goto('/');
        await expectEntryScreen(page);
        probe.arm();
        await enterOnRealmScreen(page, PEOPLE.reader.email, STAND_PASSWORD);

        await expect(page.getByTestId('records-person')).toBeVisible();
        expect(probe.calls()).toBe(0);
    });

    test('SC-AUTH-108, SC-AUTH-115 — a stand without numbers loads no counter, and the typed values stay out of the markup', async ({
        page,
    }) => {
        const counters: string[] = [];
        page.on('request', (request: { url(): string }): void => {
            if (/googletagmanager\.com|google-analytics\.com|mc\.yandex\.ru/.test(request.url())) {
                counters.push(request.url());
            }
        });
        await page.goto('/');
        await expectEntryScreen(page);
        // The positive half: the theme declares the property and Keycloak hands it to the page
        // empty — the stand sets no number, so the absence below is not a lost wiring.
        const properties: unknown = await page.evaluate((): unknown => Reflect.get(Reflect.get(window, 'kcContext') ?? {}, 'properties'));
        expect(properties).toMatchObject({ COUNTERS_BY_REALM: '' });
        // An address the realm does not hold: a wrong password for a person of the stand would count
        // towards the brute force lock of the realm and lock their next entries.
        await page.getByTestId('kc-username').locator('input').fill(TYPED_ADDRESS);
        await page.getByTestId('kc-password').locator('input').fill('typed-secret-1!');
        const markup: string = await page.getByTestId('kc-login-form').evaluate((form: Element): string => form.outerHTML);

        expect(markup).toContain('name="username"');
        expect(markup).not.toContain(TYPED_ADDRESS);
        expect(markup).not.toContain('typed-secret-1!');
        await page.getByTestId('kc-login-submit').click();
        // The refusal message is drawn by the page Keycloak answers the form with, so the second page
        // has loaded before the requests are counted.
        await expect(page.getByTestId('kc-message')).toBeVisible();
        expect(counters).toEqual([]);
    });

    test('SC-AUTH-124 — the operator flag in the entry address stores the mark, and the next page keeps it', async ({ page }) => {
        const counters: string[] = [];
        page.on('request', (request: { url(): string }): void => {
            if (/googletagmanager\.com|google-analytics\.com|mc\.yandex\.ru/.test(request.url())) {
                counters.push(request.url());
            }
        });
        const operatorKey: () => Promise<string | null> = (): Promise<string | null> =>
            page.evaluate((): string | null => window.localStorage.getItem('vm.analytics.operator-machine'));
        await page.goto('/');
        await expectEntryScreen(page);
        // The negative half: an entry without the flag stores nothing.
        expect(await operatorKey()).toBeNull();

        await page.goto(`${page.url()}&vm_operator=1`);
        await expectEntryScreen(page);
        expect(await operatorKey()).toBe('true');
        // The flag leaves the address bar: a copied entry address marks no other browser.
        expect(new URL(page.url()).searchParams.get('vm_operator')).toBeNull();
        expect(new URL(page.url()).searchParams.get('client_id')).not.toBeNull();
        // The next page of the entry carries no flag: the answer to a sent form.
        await page.getByTestId('kc-username').locator('input').fill(TYPED_ADDRESS);
        await page.getByTestId('kc-password').locator('input').fill('typed-secret-1!');
        await page.getByTestId('kc-login-submit').click();
        await expect(page.getByTestId('kc-message')).toBeVisible();

        expect(new URL(page.url()).searchParams.get('vm_operator')).toBeNull();
        expect(await operatorKey()).toBe('true');
        expect(counters).toEqual([]);
    });

    test('SC-AUTH-119 — the records screen loads without a page error and without a failed script load', async ({ page }) => {
        // A dependency missing from the build of the kit breaks the screen only at load: the entry
        // form still opens, and the screen behind it is the first to fail.
        const errors: string[] = [];
        page.on('pageerror', (error: Error): void => {
            errors.push(`pageerror: ${error.message}`);
        });
        page.on('requestfailed', (request: { resourceType(): string; url(): string }): void => {
            if (request.resourceType() === 'script') {
                errors.push(`requestfailed: ${request.url()}`);
            }
        });

        await signIn(page, 'reader');
        await expect(page.getByTestId('records-empty').or(page.getByTestId('records-list'))).toBeVisible();

        expect(errors).toEqual([]);
    });

    test('SC-AUTH-117 — the entry page lets the Metrika frame in and keeps the other security headers', async ({ page }) => {
        const entryPage: Promise<{ headers(): Record<string, string> }> = page.waitForResponse(
            // The first answer of the entry address is a redirect without the security headers; the
            // page itself comes with status 200.
            (response: { url(): string; status(): number; request(): { resourceType(): string } }): boolean =>
                response.request().resourceType() === 'document' &&
                response.status() === 200 &&
                response.url().includes('/realms/rt/protocol/openid-connect/auth')
        );
        await page.goto('/');
        await expectEntryScreen(page);
        const headers: Record<string, string> = (await entryPage).headers();
        const frameSources: string[] =
            (headers['content-security-policy'] ?? '')
                .split(';')
                .map((directive: string): string => directive.trim())
                .find((directive: string): boolean => directive.startsWith('frame-src '))
                ?.split(/\s+/)
                .slice(1) ?? [];

        expect(frameSources).toEqual(["'self'", 'https://mc.yandex.ru', 'https://challenges.cloudflare.com']);
        expect(headers['content-security-policy']).toContain("frame-ancestors 'self'");
        expect(headers['x-frame-options']).toBe('SAMEORIGIN');
        expect(headers['x-content-type-options']).toBe('nosniff');
    });

    test('SC-AUTH-48 — a wrong password keeps the person on the entry screen', async ({ page }) => {
        await page.goto('/');
        await enterOnRealmScreen(page, PEOPLE.reader.email, 'not-the-password');

        await expectEntryScreen(page);
        await expect(page.getByTestId('kc-message')).toBeVisible();
        await expect(page.getByTestId('records-person')).toHaveCount(0);
    });

    test('SC-AUTH-50 — sign out ends the session in Keycloak', async ({ page }) => {
        await signIn(page, 'reader');

        await page.getByTestId('records-sign-out').click();
        await expectEntryScreen(page);
        await page.goto('/');

        await expectEntryScreen(page);
    });

    test('SC-AUTH-138 — the logout page of Keycloak says that leaving signs out of every application, on the axis of the card', async ({
        page,
    }) => {
        await signIn(page, 'reader');

        await page.goto(`${KEYCLOAK_ORIGIN}/realms/${REALM}/protocol/openid-connect/logout`);
        const text: Locator = page.getByTestId('kc-logout-text');
        await expect(text).toHaveText('You will be signed out of every application in this browser.');
        await expect(text).toHaveCSS('text-align', 'center');

        // The return to the admin is asked only after Keycloak has taken the logout: a click waits for the start
        // of the navigation alone, and an admin asked earlier enters again by the session still alive.
        const loggedOut: Promise<Response> = page.waitForResponse(
            (response: Response): boolean => response.request().method() === 'POST' && response.url().includes('/logout'),
            { timeout: 15_000 }
        );
        await page.getByTestId('kc-logout-submit').click();
        expect((await loggedOut).ok()).toBe(true);
        await page.goto('/');
        await expectEntryScreen(page);
    });

    test('SC-AUTH-137 — a person sets a new password by the letter of a reset, and its link lives a day', async ({ page, request }) => {
        // A person of this run alone: the passwords of the people of the stand are shared by every spec
        const email: string = `reset-${Date.now()}@rt.localhost`;
        await seedRealmPeople({
            origin: KEYCLOAK_ORIGIN,
            realm: REALM,
            clientId: CLIENT,
            password: STAND_PASSWORD,
            people: [{ email, firstName: 'Reset', lastName: 'Person', rights: ['example:read'] }],
        });
        await page.goto('/');
        await expectEntryScreen(page);
        await page.getByTestId('kc-forgot-password').click();
        await page.getByTestId('kc-username').locator('input').fill(email);
        await page.getByTestId('kc-reset-submit').click();

        let letter: string = '';
        await expect
            .poll(async (): Promise<string> => {
                const found: { messages: { ID: string }[] } = await (
                    await request.get(`${MAIL_ORIGIN}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`)
                ).json();
                letter = found.messages[0]?.ID ?? '';

                return letter;
            })
            .not.toBe('');
        const text: string = (await (await request.get(`${MAIL_ORIGIN}/api/v1/message/${letter}`)).json()).Text;
        const link: string = /http\S+action-token\?key=[^\s"<>)]+/.exec(text)?.[0] ?? '';
        const claims: { exp: number; iat: number } = JSON.parse(
            Buffer.from(new URL(link).searchParams.get('key')?.split('.')[1] ?? '', 'base64url').toString()
        );

        expect(claims.exp - claims.iat).toBe(LETTER_LIVES_S);

        await page.goto(link);
        await page.getByTestId('kc-password-new').locator('input').fill(FRESH_PASSWORD);
        await page.getByTestId('kc-password-confirm').locator('input').fill(FRESH_PASSWORD);
        await page.getByTestId('kc-update-submit').click();

        await expect(page.getByTestId('records-person')).toHaveText('Reset Person');
    });
});
