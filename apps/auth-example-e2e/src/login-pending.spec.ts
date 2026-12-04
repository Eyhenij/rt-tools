import { expect, Locator, Page, test } from '@playwright/test';

import { PEOPLE, STAND_PASSWORD } from '../stand/stand.mjs';
import { expectEntryScreen } from './support/example';

/** The count of sends the page keeps: a listener on the document counts the form's submits. */
const SUBMITS_KEY: string = '__rtLoginSubmits';

/**
 * The entry button of the realm is a kit button. While the form is sent it waits, and a second press —
 * a click or Enter — does not send the form again.
 *
 * A browser that posts a form leaves the page, and the old page cannot be pressed again while the post
 * is in flight. So the document counts the submits and keeps the page: its listener runs after the
 * form's own, and the button has gone waiting by then, as on a real post.
 */
test.describe('the waiting entry button', () => {
    test('SC-UKV-2016 — a second press on the waiting button sends no second form', async ({ page }: { page: Page }) => {
        await page.goto('/');
        await expectEntryScreen(page);
        await page.evaluate((key: string): void => {
            Reflect.set(window, key, 0);
            document.addEventListener('submit', (event: Event): void => {
                Reflect.set(window, key, Number(Reflect.get(window, key)) + 1);
                event.preventDefault();
            });
        }, SUBMITS_KEY);
        await page.getByTestId('kc-username').locator('input').fill(PEOPLE.reader.email);
        await page.getByTestId('kc-password').locator('input').fill(STAND_PASSWORD);
        const submits: () => Promise<number> = (): Promise<number> =>
            page.evaluate((key: string): number => Number(Reflect.get(window, key)), SUBMITS_KEY);

        const submit: Locator = page.getByTestId('kc-login-submit');
        await submit.click();
        // first the positive: the form went once, and the button shows that it waits
        await expect.poll(submits).toBe(1);
        await expect(submit).toHaveClass(/rt-button--loading/);

        await submit.dispatchEvent('click');
        await submit.focus();
        await page.keyboard.press('Enter');

        expect(await submits()).toBe(1);
    });
});
