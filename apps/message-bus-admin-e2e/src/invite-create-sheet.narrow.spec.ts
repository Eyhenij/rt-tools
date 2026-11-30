import { expect, Locator, Page, test } from '@playwright/test';

import { openSection, qa } from './support/admin';

/**
 * Панель выдачи приглашения на телефоне — шторка с главной кнопкой внизу.
 *
 * До 480 точек главная кнопка подвала панели стоит на всю ширину подвала шторки, а не в шапке; кнопка,
 * которая только закрывает, не видна — её роль у «×». Проверяется по засеянному стенду тем же путём,
 * каким идёт человек: нажать «Выдать приглашение» в полосе раздела.
 */
test.describe('панель выдачи приглашения шторкой на телефоне', () => {
    test('SC-UKV-1995, SC-UKV-2005 — «Выдать» стоит на всю ширину подвала шторки, «Закрыть» не видна', async ({ page }: { page: Page }) => {
        await openSection(page, 'invites');
        await qa(page, 'invites-create').click();

        const panel: Locator = page.locator('rt-aside [qa-dataid="bottom-sheet-panel"]');
        const submit: Locator = panel.locator('[qa-dataid="invite-create-submit"]');

        // сперва положительное: шторка поднята, и главная кнопка в её подвале видна
        await expect(panel.locator('[qa-dataid="aside-sheet-close"]')).toBeVisible();
        await expect(panel.locator('[qa-dataid="bottom-sheet-footer"] [qa-dataid="invite-create-submit"]')).toBeVisible();
        await expect(panel.locator('[qa-dataid="aside-actions"] [qa-dataid="invite-create-submit"]')).toHaveCount(0);
        await expect(panel.locator('[qa-dataid="invite-create-close"]')).toBeHidden();

        // на всю ширину подвала: поля шторки по 20 с каждой стороны
        const viewport: { width: number; height: number } = page.viewportSize() ?? { width: 0, height: 0 };
        const box: { x: number; width: number } = (await submit.boundingBox()) ?? { x: 0, width: 0 };

        expect(Math.round(box.x)).toBe(20);
        expect(Math.round(box.width)).toBe(viewport.width - 40);
    });
});
