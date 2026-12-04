import { expect, Locator, Page, test } from '@playwright/test';

import { qa } from './support/admin';

/**
 * Очередь вопросов чата ассистента набора на странице стенда.
 *
 * Страницу стенд собирает отдельным приложением и отдаёт с адреса админки, как страницу переписок.
 * Сервера у неё нет: первый вопрос открывает ответ, который не кончается, и каждый следующий
 * вопрос встаёт в очередь. Тест идёт тем путём, каким идёт человек, — полем, кнопками и клавишами.
 */
const PAGE: string = '/kit-queue/';

/** Набрать вопрос в поле чата и отправить его клавишей Enter. */
async function ask(page: Page, text: string): Promise<void> {
    const field: Locator = qa(page, 'ai-prompt-input-field');

    await field.fill(text);
    await field.press('Enter');
}

/** Тексты строк очереди по порядку: ждёт, пока очередь не покажет именно их. */
async function expectQueue(page: Page, texts: string[]): Promise<void> {
    await expect(qa(page, 'ai-prompt-queue-text')).toHaveText(texts);
}

/**
 * Кнопка строки очереди. Под указателем кнопки строки появляются наведением, поэтому сначала
 * указатель встаёт на строку, как у человека с мышью.
 */
async function rowButton(page: Page, text: string, id: string): Promise<Locator> {
    const row: Locator = qa(page, 'ai-prompt-queue-row').filter({ hasText: text });

    await row.hover();

    return row.locator(`[qa-dataid="${id}"]`);
}

/** Открыть правку строки очереди с этим текстом и вернуть её поле. */
async function openEdit(page: Page, text: string): Promise<Locator> {
    await (await rowButton(page, text, 'ai-prompt-queue-edit-button')).click();

    return qa(page, 'ai-prompt-queue-field').locator('textarea');
}

test.describe('очередь вопросов чата ассистента', () => {
    test.beforeEach(async ({ page }: { page: Page }) => {
        await page.goto(PAGE);
        await ask(page, 'Первый вопрос');
        await ask(page, 'Второй вопрос');
        await ask(page, 'Третий вопрос');
        await expectQueue(page, ['Второй вопрос', 'Третий вопрос']);
    });

    test('SC-UKV-2118 — вопрос, заданный во время ответа, встаёт в очередь над полем', async ({ page }: { page: Page }) => {
        await expect(qa(page, 'ai-prompt-input-queue')).toBeVisible();
        await expectQueue(page, ['Второй вопрос', 'Третий вопрос']);
        await expect(qa(page, 'ai-prompt-input-field')).toHaveValue('');
    });

    test('SC-UKV-2113 — Enter сохраняет правку вопроса и закрывает её', async ({ page }: { page: Page }) => {
        const field: Locator = await openEdit(page, 'Второй вопрос');

        await field.fill('  Второй вопрос, уточнённый  ');
        await field.press('Enter');

        await expect(qa(page, 'ai-prompt-queue-edit')).toHaveCount(0);
        await expectQueue(page, ['Второй вопрос, уточнённый', 'Третий вопрос']);
    });

    test('SC-UKV-2115 — Esc закрывает правку и оставляет вопрос прежним', async ({ page }: { page: Page }) => {
        const field: Locator = await openEdit(page, 'Третий вопрос');

        await field.fill('Этого текста в очереди не будет');
        await field.press('Escape');

        await expect(qa(page, 'ai-prompt-queue-edit')).toHaveCount(0);
        await expectQueue(page, ['Второй вопрос', 'Третий вопрос']);
    });

    test('SC-UKV-2111 — корзина убирает вопрос из очереди', async ({ page }: { page: Page }) => {
        await (await rowButton(page, 'Второй вопрос', 'ai-prompt-queue-remove')).click();

        await expect(qa(page, 'ai-prompt-queue-text')).toHaveText(['Третий вопрос']);
    });

    test('SC-UKV-2130 — кнопки правки несут знаки клавиш Esc и Enter', async ({ page }: { page: Page }) => {
        await openEdit(page, 'Второй вопрос');

        await expect(qa(page, 'ai-prompt-queue-cancel')).toHaveAttribute('aria-keyshortcuts', 'Escape');
        await expect(qa(page, 'ai-prompt-queue-save')).toHaveAttribute('aria-keyshortcuts', 'Enter');
        await expect(qa(page, 'ai-prompt-queue-cancel-key')).toBeVisible();
        await expect(qa(page, 'ai-prompt-queue-cancel-key')).toHaveText('Esc');
        await expect(qa(page, 'ai-prompt-queue-save-key').locator('rt-icon')).toBeVisible();
    });
});
