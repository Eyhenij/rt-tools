import { expect, Locator, Page, test } from '@playwright/test';

import { openSection, qa } from './support/admin';

/** Слово состояния, которое выбирается в шторке: то же, что человек читает в отборе. */
const IN_WORK: string = 'В работе';

/**
 * Отбор по состоянию на телефоне.
 *
 * На узком экране список выбора кита открывается нижней шторкой, а не панелью у поля: панель у
 * поля на телефоне закрывает половину экрана и уезжает за его край. Касание состояния его только
 * отмечает, пишет «Применить» на всю ширину подвала. Проверяется по засеянному стенду тем же путём,
 * каким идёт человек: нажать отбор, увидеть шторку, отметить состояние, применить.
 */
test.describe('отбор по состоянию в шторке', () => {
    test('SC-UKV-1608, SC-UKV-1673 — на телефоне список отбора открывается шторкой, касание отмечает, «Применить» пишет и закрывает', async ({
        page,
    }: {
        page: Page;
    }) => {
        await openSection(page, 'postmortems');

        await qa(page, 'list-state-filter').click();

        // панель шторки: у самого блока шторки своего прямоугольника нет
        const sheet: Locator = page.locator('[qa-dataid="popover-sheet"] [qa-dataid="bottom-sheet-panel"]');

        await expect(sheet).toBeVisible();
        await expect(sheet.getByRole('option', { name: IN_WORK, exact: true })).toBeVisible();

        // шторка встаёт к нижнему краю окна, а не у поля; ждётся, пока она доедет
        const viewport: number = page.viewportSize()?.height ?? 0;

        await expect
            .poll(async (): Promise<number> => {
                const box: { y: number; height: number } = (await sheet.boundingBox()) ?? { y: 0, height: 0 };

                return Math.round(box.y + box.height);
            })
            .toBe(viewport);

        await sheet.getByRole('option', { name: IN_WORK, exact: true }).click();

        await expect(sheet).toBeVisible();
        await expect(qa(page, 'list-state-filter')).not.toContainText(IN_WORK);

        await sheet.locator('[qa-dataid="select-sheet-apply"]').click();

        await expect(sheet).toBeHidden();
        await expect(qa(page, 'list-state-filter')).toContainText(IN_WORK);
    });

    test('SC-UKV-1961, SC-UKV-2258 — шторка отбора говорит по-русски: «Применить» в подвале, вопрос перед закрытием, ответы одной жирности', async ({
        page,
    }: {
        page: Page;
    }) => {
        await openSection(page, 'postmortems');
        await qa(page, 'list-state-filter').click();

        const sheet: Locator = page.locator('[qa-dataid="popover-sheet"] [qa-dataid="bottom-sheet-panel"]');

        await sheet.getByRole('option', { name: IN_WORK, exact: true }).click();

        await expect(sheet.locator('[qa-dataid="bottom-sheet-primary"]')).toHaveText('Применить');

        await sheet.locator('[qa-dataid="bottom-sheet-close"] button').click();

        const confirm: Locator = page.locator('[qa-dataid="bottom-sheet-confirm"]');

        await expect(confirm.locator('[qa-dataid="bottom-sheet-confirm-title"]')).toHaveText('Применить изменения?');
        await expect(confirm.locator('[qa-dataid="bottom-sheet-confirm-message"]')).toHaveText('Вы изменили выбор и не применили его.');
        await expect(confirm.locator('[qa-dataid="bottom-sheet-confirm-apply"]')).toHaveText('Применить');
        await expect(confirm.locator('[qa-dataid="bottom-sheet-confirm-discard"]')).toHaveText('Не применять');
        await expect(confirm.locator('[qa-dataid="bottom-sheet-confirm-cancel"]')).toHaveText('Отмена');

        // SC-UKV-2258 — строки ответа одного типа и одной жирности: «Отмена» не выделена своей.
        for (const row of ['apply', 'discard', 'cancel']) {
            await expect(confirm.locator(`[qa-dataid="bottom-sheet-confirm-${row}"]`)).toHaveCSS('font-weight', '400');
        }
    });
});
