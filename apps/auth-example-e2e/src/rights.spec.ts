import { APIResponse, expect, Page, Request, test } from '@playwright/test';

import { API_ORIGIN, KEYCLOAK_ORIGIN, REALM } from '../stand/stand.mjs';
import { signIn } from './support/example';

test.describe('the rights', () => {
    test('SC-AUTH-51 — a part without the right is not shown', async ({ browser }) => {
        const editor: Page = await browser.newPage();
        await signIn(editor, 'editor');
        await expect(editor.getByTestId('records-new')).toBeVisible();
        await editor.getByTestId('records-new-title').locator('input').fill('A record of the editor');
        await editor.getByTestId('records-new-submit').click();
        await expect(editor.getByTestId('records-item').filter({ hasText: 'A record of the editor' })).toBeVisible();
        await editor.close();

        const reader: Page = await browser.newPage();
        await signIn(reader, 'reader');
        await expect(reader.getByTestId('records-list')).toBeVisible();
        await expect(reader.getByTestId('records-new')).toHaveCount(0);
        await reader.close();

        const outsider: Page = await browser.newPage();
        await signIn(outsider, 'outsider');
        await expect(outsider.getByTestId('records-no-access')).toBeVisible();
        await expect(outsider.getByTestId('records-list')).toHaveCount(0);
        await outsider.close();
    });

    test('SC-AUTH-52 — the server refuses a call without the right', async ({ page, request }) => {
        const listed: Promise<Request> = page.waitForRequest((call: Request): boolean => call.url().endsWith('/api/records'));
        await signIn(page, 'reader');
        const authorization: string | undefined = (await listed).headers()['authorization'];
        expect(authorization).toMatch(/^Bearer /);

        const answer: APIResponse = await request.post(`${API_ORIGIN}/api/records`, {
            headers: { authorization: String(authorization) },
            data: { title: 'A record of the reader' },
        });

        expect(answer.status()).toBe(403);
    });

    test('SC-AUTH-129 — a service client reaches the admin API only with the scope of that API', async ({ request }) => {
        // The secrets are test values of the realm file: the stand is local.
        const asked: (client: string, secret: string) => Promise<number> = async (client: string, secret: string): Promise<number> => {
            const issued: APIResponse = await request.post(`${KEYCLOAK_ORIGIN}/realms/${REALM}/protocol/openid-connect/token`, {
                form: { grant_type: 'client_credentials', client_id: client, client_secret: secret },
            });
            const { access_token: token } = (await issued.json()) as { access_token: string };
            const answer: APIResponse = await request.get(`${KEYCLOAK_ORIGIN}/admin/realms/${REALM}/users?max=1`, {
                headers: { authorization: `Bearer ${token}` },
            });
            return answer.status();
        };

        expect(await asked('rt-user-import', 'rt-user-import-stand')).toBe(200);
        expect(await asked('rt-cargo-tools', 'rt-cargo-tools-stand')).toBe(401);
    });
});
