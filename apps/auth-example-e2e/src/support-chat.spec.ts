import { expect, Locator, Page, Request, Route, test } from '@playwright/test';

import { KEYCLOAK_ORIGIN } from '../stand/stand.mjs';
import { expectEntryScreen } from './support/example';

/** Where the chat of the page looks for the support service; the requests there are answered here. */
const SERVICE: string = 'https://support.rt.localhost/support.v1.SupportService';
const TURNSTILE: string = 'https://challenges.cloudflare.com/turnstile/v0/api.js*';

/** A call the page made of the support service. */
interface ICall {
    readonly method: string;
    readonly body: unknown;
}

/** The support service of one test: what it answers to a call, or a refusal. */
interface IService {
    readonly calls: ICall[];
    readonly messages: unknown[];
    started: boolean;
}

/** One frame of the feed: a byte of flags, four of the length, the body. */
function frame(body: unknown, flags: number = 0): Buffer {
    const text: Buffer = Buffer.from(JSON.stringify(body));
    const head: Buffer = Buffer.alloc(5);
    head.writeUInt8(flags, 0);
    head.writeUInt32BE(text.length, 1);

    return Buffer.concat([head, text]);
}

/** Puts both settings of the chat on the page, as the login node of a product would. */
async function configure(page: Page): Promise<void> {
    await page.addInitScript((service: string): void => {
        let context: { properties?: Record<string, string> } | undefined;
        Object.defineProperty(window, 'kcContext', {
            configurable: true,
            get: (): unknown => context,
            set: (value: { properties?: Record<string, string> }): void => {
                context = value;
                Object.assign((context.properties ??= {}), {
                    SUPPORT_API_BY_REALM: `rt=${service}`,
                    SUPPORT_CAPTCHA_BY_REALM: 'rt=site-key',
                });
            },
        });
    }, SERVICE);
}

/** Answers the support service and the robot check on the page; a browser without a conversation is refused or answered empty. */
async function raiseService(page: Page, messages: unknown[] = [], none: 'refused' | 'empty' = 'refused'): Promise<IService> {
    const service: IService = { calls: [], messages, started: messages.length > 0 };
    const headers: Record<string, string> = {
        'access-control-allow-origin': KEYCLOAK_ORIGIN,
        'access-control-allow-credentials': 'true',
        'access-control-allow-headers': 'content-type',
        'access-control-allow-methods': 'POST',
    };
    const conversation: () => unknown = (): unknown => ({
        conversation: { email: 'anna@example.com', emailConfirmed: true, messages: service.messages },
    });
    await page.route(`${SERVICE}/**`, async (route: Route): Promise<void> => {
        const request: Request = route.request();
        if (request.method() === 'OPTIONS') {
            return route.fulfill({ status: 204, headers });
        }
        const method: string = request.url().split('/').at(-1) ?? '';
        const body: unknown = method === 'StreamSupportConversation' ? null : request.postDataJSON();
        service.calls.push({ method, body });
        if (method === 'StartSupportConversation') {
            service.started = true;
            service.messages.push({ id: 'm-1', text: (body as { message: string }).message, createdAt: new Date().toISOString() });
        }
        if (method === 'StreamSupportConversation') {
            return route.fulfill({
                headers: { ...headers, 'content-type': 'application/connect+json' },
                body: Buffer.concat([frame({}), frame({}, 2)]),
            });
        }
        if (!service.started) {
            return none === 'empty'
                ? route.fulfill({ headers, json: {} })
                : route.fulfill({ status: 401, headers, json: { code: 'unauthenticated' } });
        }

        return route.fulfill({ headers, json: method === 'MarkSupportRead' ? {} : conversation() });
    });
    await page.route(TURNSTILE, (route: Route): Promise<void> =>
        route.fulfill({
            contentType: 'application/javascript',
            body: 'window.turnstile = { render: (node, params) => { setTimeout(() => params.callback("passed")); return "w"; }, remove: () => undefined };',
        })
    );

    return service;
}

/** The sign-in page with the chat. */
async function openEntry(page: Page): Promise<void> {
    await configure(page);
    await page.goto('/');
    await expectEntryScreen(page);
}

/** A reply of the support, written now. */
function reply(text: string): unknown {
    return { id: `r-${text}`, text, fromSupport: true, createdAt: new Date().toISOString() };
}

/** Opens the chat from the headset in the card and checks what the window covers. */
async function openFromCard(page: Page, width: number): Promise<void> {
    await page.setViewportSize({ width, height: 900 });
    await raiseService(page, [reply('Hello')]);
    await openEntry(page);
    const headset: Locator = page.getByTestId('kc-support-open');
    await expect(headset).toBeVisible();
    await expect(page.getByTestId('chat-widget-launcher')).toHaveCount(0);
    await expect(headset.getByTestId('icon-button-indicator')).toBeVisible();

    await headset.click();
    const panel: Locator = page.getByTestId('chat-widget-panel');
    await expect.poll(async (): Promise<number> => (await panel.boundingBox())?.width ?? 0).toBe(width);
    await expect(panel).toContainText('Hello');
    await expect(headset.getByTestId('icon-button-indicator')).toHaveCount(0);
}

test.describe('the support chat of the entry screens', () => {
    test('SC-AUTH-145 — a page without the settings of the chat carries no chat and asks nothing', async ({ page }) => {
        const asked: string[] = [];
        page.on('request', (request: Request): void => {
            if (request.url().includes('Support') || request.url().includes('challenges.cloudflare.com')) {
                asked.push(request.url());
            }
        });
        await page.goto('/');
        await expectEntryScreen(page);
        // The positive half: the theme declares both properties, and the stand leaves them empty.
        const properties: unknown = await page.evaluate((): unknown => Reflect.get(Reflect.get(window, 'kcContext') ?? {}, 'properties'));
        expect(properties).toMatchObject({ SUPPORT_API_BY_REALM: '', SUPPORT_CAPTCHA_BY_REALM: '' });
        await expect(page.getByTestId('kc-support-widget')).toHaveCount(0);
        await expect(page.getByTestId('kc-support-open')).toHaveCount(0);
        expect(asked).toEqual([]);
    });

    test('SC-AUTH-147 — on a wide screen the chat opens from the round button in the corner', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await raiseService(page);
        await openEntry(page);
        const launcher: Locator = page.getByTestId('kc-support-widget').getByTestId('chat-widget-launcher');
        await expect(launcher).toBeVisible();
        await expect(page.getByTestId('kc-support-open')).toHaveCount(0);

        await launcher.click();
        const panel: Locator = page.getByTestId('chat-widget-panel');
        await expect(panel).toBeVisible();
        const box: { x: number; y: number; width: number; height: number } | null = await panel.boundingBox();
        expect((box?.x ?? 0) + (box?.width ?? 0)).toBeGreaterThan(1440 - 60);
        expect(box?.width ?? 0).toBeLessThan(500);
    });

    test('SC-AUTH-148 — on a tablet the headset in the card opens the chat over the whole screen', async ({ page }) => {
        await openFromCard(page, 768);
    });

    test('SC-AUTH-148 — on a phone the headset in the card opens the chat over the whole screen', async ({ page }) => {
        await openFromCard(page, 375);
    });

    test('SC-AUTH-150 — the first letter opens a conversation', async ({ page }) => {
        const service: IService = await raiseService(page);
        await openEntry(page);
        await page.getByTestId('chat-widget-launcher').click();
        await page.getByTestId('chat-widget-name').locator('input').fill('Anna');
        await page.getByTestId('chat-widget-email').locator('input').fill('anna@example.com');
        await page.getByTestId('chat-widget-message').locator('textarea').fill('How much does it cost?');
        await page.getByTestId('chat-widget-submit').click();

        await expect(page.getByTestId('chat-message').filter({ hasText: 'How much does it cost?' })).toBeVisible();
        expect(service.calls.find((call: ICall): boolean => call.method === 'StartSupportConversation')?.body).toEqual({
            name: 'Anna',
            email: 'anna@example.com',
            message: 'How much does it cost?',
            locale: 'en',
            captchaToken: 'passed',
        });
    });

    test('SC-AUTH-155, SC-UKV-2257 — a reply appears without a reload after the feed broke, and the hidden attach button takes no place', async ({
        page,
    }) => {
        const service: IService = await raiseService(page, [reply('Hello')]);
        await openEntry(page);
        await page.getByTestId('chat-widget-launcher').click();
        await expect(page.getByTestId('chat-message').filter({ hasText: 'Hello' })).toBeVisible();
        await expect(page.getByTestId('chat-composer-tools-attach')).toBeHidden();

        service.messages.push(reply('We can do it today'));
        await expect(page.getByTestId('chat-message').filter({ hasText: 'We can do it today' })).toHaveCount(1);
    });

    test('SC-AUTH-158 — the window does not call to sign in', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await raiseService(page);
        await openEntry(page);
        await page.getByTestId('chat-widget-launcher').click();

        await expect(page.getByTestId('chat-widget-name')).toBeVisible();
        await expect(page.getByTestId('chat-widget-sign-in')).toHaveCount(0);
    });

    test('SC-AUTH-164 — a service that answers without a conversation gives the form, not a refusal', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        const service: IService = await raiseService(page, [], 'empty');
        await openEntry(page);
        await page.getByTestId('chat-widget-launcher').click();

        await expect(page.getByTestId('chat-widget-name')).toBeVisible();
        await expect(page.getByTestId('chat-widget-retry')).toHaveCount(0);
        expect(service.calls.map((call: { method: string }): string => call.method)).toContain('GetSupportConversation');
    });
});
