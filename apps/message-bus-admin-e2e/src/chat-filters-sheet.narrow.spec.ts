import { expect, Locator, Page, Request, Response, Route, test } from '@playwright/test';

import { openSection, qa } from './support/admin';

/**
 * Отборы списка переписок раздела чата на телефоне — шторка кита по новой раскладке.
 *
 * Касание в шторке только отмечает состояние: список и точка на кнопке отборов меняются по
 * «Применить» в подвале шторки. Сброс — значок в шапке, закрытие без «Применить» возвращает полю
 * применённое. Отбор сайта стоит в месте поиска списка и точку не зажигает.
 */

/** Строки списка переписок. */
function talks(page: Page): Locator {
    return qa(page, 'chat-talk');
}

/** Открытая шторка отборов списка. */
function filtersSheet(page: Page): Locator {
    return page.locator('.rt-popover-sheet > .rt-bottom-sheet--open').first();
}

/** Кнопка отборов списка; на ней горит точка, когда список сужен. */
function filterButton(page: Page): Locator {
    return qa(page, 'chat-talks').locator('[qa-dataid="thread-list-filter"]');
}

function indicator(page: Page): Locator {
    return filterButton(page).locator('.rt-icon-button__indicator');
}

/** Открыть шторку отборов и отметить состояние одним касанием в выборе. */
async function markState(page: Page, name: string): Promise<void> {
    await filterButton(page).click();
    await expect(filtersSheet(page)).toBeVisible();
    await filtersSheet(page).locator('[qa-dataid="chat-state-filter"] [qa-dataid="select-trigger"]').click();
    await page.getByRole('option', { name, exact: true }).click();
}

/** Значок шапки шторки — `rt-icon-button`: нажимается кнопка внутри него. */
function sheetButton(page: Page, anchor: string): Locator {
    return filtersSheet(page).locator(`[qa-dataid="${anchor}"]`).locator('xpath=descendant-or-self::button').first();
}

/** Подпись выбора состояния в шторке. */
function stateShown(page: Page): Locator {
    return filtersSheet(page).locator('[qa-dataid="chat-state-filter"] [qa-dataid="select-trigger"]');
}

/** Запрос списка переписок — не запрос сообщений разговора. */
function isTalksRead(request: Request): boolean {
    return request.method() === 'GET' && new URL(request.url()).pathname.endsWith('/api/chat/conversations');
}

/**
 * Нажать «Применить» и вернуть число строк, которое прислало чтение списка с отбором состояния.
 * Пока ответ не отрисован, на экране стоят прежние строки, поэтому тест ждёт этого числа, а не
 * считает строки сам.
 */
async function applyAndCount(page: Page): Promise<number> {
    const read: Promise<Response> = page.waitForResponse(
        (response: Response): boolean => isTalksRead(response.request()) && new URL(response.url()).searchParams.get('state') !== null
    );
    await filtersSheet(page).locator('[qa-dataid="thread-list-filters-apply"]').click();
    const response: Response = await read;
    expect(response.ok()).toBe(true);
    const body: { rows: unknown[] } = await response.json();

    return body.rows.length;
}

test.describe('отборы списка переписок шторкой на телефоне', () => {
    test('SC-UKV-2074 — состояние сужает список только по «Применить»', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');
        await expect(talks(page).first()).toBeVisible();
        const all: number = await talks(page).count();

        await markState(page, 'Закрытый');

        // до «Применить» список и точка прежние, подписи шторки — русские
        await expect(talks(page)).toHaveCount(all);
        await expect(indicator(page)).toHaveCount(0);
        await expect(filtersSheet(page).locator('[qa-dataid="thread-list-filters-apply"]')).toHaveText('Применить');
        await expect(sheetButton(page, 'thread-list-filters-reset')).toHaveAttribute('aria-label', 'Сбросить');

        const closed: number = await applyAndCount(page);
        expect(closed).toBeGreaterThan(0);
        expect(closed).toBeLessThan(all);

        await expect(filtersSheet(page)).toHaveCount(0);
        await expect(talks(page)).toHaveCount(closed);
        const marks: string[] = (await qa(page, 'chat-talk-state-mark').allTextContents()).map((text: string): string => text.trim());
        expect(marks).toHaveLength(closed);
        expect(new Set(marks).size).toBe(1);
    });

    test('SC-UKV-2085 — точка горит по состоянию, а не по сайту', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');
        await expect(talks(page).first()).toBeVisible();

        // выбор сайта на телефоне — своя шторка поля: касание отмечает, пишет её «Применить»
        await qa(page, 'chat-site-filter').click();
        await page.getByRole('option').nth(1).click();
        await qa(page, 'select-sheet-apply').click();
        await expect(talks(page).first()).toBeVisible();
        await expect(indicator(page)).toHaveCount(0);

        await markState(page, 'Живой');
        await filtersSheet(page).locator('[qa-dataid="thread-list-filters-apply"]').click();

        await expect(indicator(page)).toHaveCount(1);
    });

    test('SC-UKV-2038 — «Не применять» возвращает полю применённое', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');
        await expect(talks(page).first()).toBeVisible();
        const all: number = await talks(page).count();
        // Число строк при пустом состоянии то же и после чтения заново: запись видна только по запросам.
        const asked: string[] = [];
        page.on('request', (request: Request): void => {
            if (isTalksRead(request)) {
                asked.push(new URL(request.url()).searchParams.get('state') ?? '');
            }
        });

        await markState(page, 'Закрытый');
        await sheetButton(page, 'bottom-sheet-close').click();
        await qa(page, 'bottom-sheet-confirm-discard').click();

        await expect(filtersSheet(page)).toHaveCount(0);
        await expect(talks(page)).toHaveCount(all);
        await filterButton(page).click();
        await expect(stateShown(page)).not.toContainText('Закрытый');
        // Запросы проверяются после повторного открытия шторки: запись по отказу ушла бы раньше него.
        expect(asked).not.toContain('closed');
    });

    test('SC-UKV-2071 — сброс, затем закрытие — без вопроса, отбор прежний', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');
        await expect(talks(page).first()).toBeVisible();
        const all: number = await talks(page).count();
        await markState(page, 'Живой');
        const narrowed: number = await applyAndCount(page);
        expect(narrowed).toBeLessThan(all);
        await expect(indicator(page)).toHaveCount(1);
        await expect(talks(page)).toHaveCount(narrowed);

        await filterButton(page).click();
        await sheetButton(page, 'thread-list-filters-reset').click();
        await sheetButton(page, 'bottom-sheet-close').click();

        await expect(qa(page, 'bottom-sheet-confirm')).toHaveCount(0);
        await expect(filtersSheet(page)).toHaveCount(0);
        await expect(indicator(page)).toHaveCount(1);
        await expect(talks(page)).toHaveCount(narrowed);
        await filterButton(page).click();
        await expect(stateShown(page)).toContainText('Живой');
    });

    test('SC-UKV-2086 — отказ чтения после «Применить» оставляет отбор, повтор читает с ним', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');
        await expect(talks(page).first()).toBeVisible();

        const asked: string[] = [];
        let refuse: boolean = true;
        await page.route(
            (url: URL): boolean => url.pathname.endsWith('/api/chat/conversations'),
            async (route: Route): Promise<void> => {
                if (!isTalksRead(route.request())) {
                    await route.continue();
                    return;
                }
                asked.push(new URL(route.request().url()).searchParams.get('state') ?? '');
                if (refuse) {
                    refuse = false;
                    await route.fulfill({ status: 503, body: '' });
                    return;
                }
                await route.continue();
            }
        );

        await markState(page, 'Закрытый');
        await filtersSheet(page).locator('[qa-dataid="thread-list-filters-apply"]').click();

        const retry: Locator = qa(page, 'chat-talks').locator('[qa-dataid="thread-list-retry"]');
        await expect(retry).toBeVisible();
        await expect(indicator(page)).toHaveCount(1);

        await retry.click();
        await expect(talks(page).first()).toBeVisible();
        expect(asked).toEqual(['closed', 'closed']);

        await filterButton(page).click();
        await expect(stateShown(page)).toContainText('Закрытый');
    });
});
