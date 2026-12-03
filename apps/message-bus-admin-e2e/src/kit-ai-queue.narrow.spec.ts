import { expect, Locator, Page, test } from '@playwright/test';

import { qa } from './support/admin';

/**
 * Очередь вопросов чата ассистента набора на телефоне.
 *
 * Проект узкого экрана эмулирует телефон с касанием, и указатель у него грубый. Знаки клавиш на
 * кнопках правки нужны тому, у кого есть клавиатура; на касании их нет, а сами кнопки остаются.
 * Кнопки строки очереди под касанием видны всегда, наводить на строку не нужно.
 */
const PAGE: string = '/kit-queue/';

/** Набрать вопрос в поле чата и отправить его клавишей Enter. */
async function ask(page: Page, text: string): Promise<void> {
    await qa(page, 'ai-prompt-input-field').fill(text);
    await qa(page, 'ai-prompt-input-field').press('Enter');
}

test.describe('очередь вопросов чата ассистента на телефоне', () => {
    test('SC-UKV-2130 — на касании кнопки правки остаются, а знаков клавиш на них нет', async ({ page }: { page: Page }) => {
        await page.goto(PAGE);
        await ask(page, 'Первый вопрос');
        await ask(page, 'Второй вопрос');
        await expect(qa(page, 'ai-prompt-queue-text')).toHaveText(['Второй вопрос']);

        const edit: Locator = qa(page, 'ai-prompt-queue-row')
            .filter({ hasText: 'Второй вопрос' })
            .locator('[qa-dataid="ai-prompt-queue-edit-button"]');

        await edit.tap();

        await expect(qa(page, 'ai-prompt-queue-cancel')).toBeVisible();
        await expect(qa(page, 'ai-prompt-queue-save')).toBeVisible();
        await expect(qa(page, 'ai-prompt-queue-cancel-key')).toBeHidden();
        await expect(qa(page, 'ai-prompt-queue-save-key')).toBeHidden();
    });
});
