import { APIRequestContext, APIResponse, expect, Locator, Page, test } from '@playwright/test';

import { API_ORIGIN, CHAT, PEOPLE, SECTIONS } from '../stand/stand.mjs';
import { openSection, qa, SECTION, signIn } from './support/admin';
import { expectScreen } from './support/shot';

/**
 * Раздел чата: список переписок своих сайтов, лента выбранного разговора и ответ посетителю.
 *
 * Раздел закрыт правом, а что видно внутри — решает запись оператора чата: набор входит записью,
 * которая отвечает за первый сайт стенда и не отвечает за соседский. Наблюдатель права на чат не
 * имеет вовсе, и им проверяется закрытый адрес.
 *
 * Отправленная реплика проверяется на экране, а не ответом сервиса: обещано именно то, что она
 * видна до ответа, и ответом сервиса это не отличить от обычной ленты.
 *
 * Приход реплики посетителя в открытую ленту идёт тем же приёмом, каким её кладёт виджет: запись
 * мимо приёма события подписчикам не рассылает и отвечала бы на другой вопрос.
 */

/** Реплики посетителя, приходящие в открытую ленту: первая заводит разговор, вторая идёт потоком. */
const ARRIVED_FIRST: string = 'Пишу из набора';
const ARRIVED_NEXT: string = 'И вторая реплика следом';

/** Признаки заведённой переписки посетителя. */
interface ITalkSigns {
    readonly conversation: string;
    readonly visitor: string;
}

/** Завести переписку посетителя приёмом и вернуть её признаки. */
async function startTalk(request: APIRequestContext): Promise<ITalkSigns> {
    const started: APIResponse = await request.post(`${API_ORIGIN}/api/chat/conversations`, {
        headers: { origin: CHAT.own.origin },
        data: { site: CHAT.own.key },
    });

    expect(started.ok()).toBe(true);

    const body: { conversationId: string; visitorToken: string } = await started.json();

    return { conversation: body.conversationId, visitor: body.visitorToken };
}

/** Положить реплику посетителя приёмом — так же, как её кладёт виджет. */
async function visitorSays(request: APIRequestContext, talk: ITalkSigns, text: string): Promise<void> {
    const taken: APIResponse = await request.post(`${API_ORIGIN}/api/chat/messages`, {
        headers: { origin: CHAT.own.origin },
        data: { site: CHAT.own.key, visitor: talk.visitor, conversation: talk.conversation, text },
    });

    expect(taken.ok()).toBe(true);
}

/** Строки списка переписок. */
function talks(page: Page): Locator {
    return qa(page, 'chat-talk');
}

/** Тексты сообщений открытой ленты. */
async function feedTexts(page: Page): Promise<string[]> {
    return (await qa(page, 'chat-message-text').allTextContents()).map((text: string): string => text.trim());
}

/** Действие над разговором в панели подробностей: его подписью и находят. */
function talkAction(page: Page, name: string): Locator {
    return qa(page, 'workspace-details-action').filter({ hasText: name });
}

/** Выбрать значение отбора по его подписи. */
async function pick(page: Page, filter: string, name: string): Promise<void> {
    await qa(page, filter).click();
    await page.getByRole('option', { name, exact: true }).click();
}

/** Выбрать состояние разговора: этот отбор кит держит в поповере под иконкой в шапке списка. */
async function pickState(page: Page, name: string): Promise<void> {
    await qa(page, 'thread-list-filter').click();
    await pick(page, 'chat-state-filter', name);

    // поповер накрывает список собой: пока он открыт, по строке не нажать
    await page.keyboard.press('Escape');
    await expect(qa(page, 'thread-list-filters-panel')).toHaveCount(0);
}

test.describe('раздел чата', () => {
    test('SC-CH-36, SC-CH-38 — оператор видит раздел и в нём разговоры своих сайтов', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');

        await expect(page.getByRole('link', { name: SECTION.chat.title })).toBeVisible();
        await expect(talks(page)).toHaveCount(CHAT.talks.length);

        const shown: string[] = await qa(page, 'chat-talk').allTextContents();

        // положительная пара к утверждению об отсутствии: свои разговоры на экране есть
        expect(shown.join(' ')).toContain(CHAT.talks[0].text);
        expect(shown.join(' ')).not.toContain(CHAT.foreignTalk);

        await talks(page).first().click();
        await expect(qa(page, 'chat-message-text').first()).toBeVisible();
        await expectScreen(page, 'chat-section');
    });

    test('SC-CH-97 — раздел разложен рабочим столом: список, лента, подробности разговора', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');
        await talks(page).first().click();

        // три колонки стола: список слева, лента в середине, свойства разговора справа
        await expect(qa(page, 'chat-talks')).toBeVisible();
        await expect(qa(page, 'chat-feed')).toBeVisible();
        await expect(qa(page, 'chat-talk-details')).toBeVisible();

        // свойства называют площадку и состояние, а действие стоит здесь же, не в ленте
        const details: string = (await qa(page, 'chat-talk-details').textContent()) ?? '';

        expect(details).toContain('Площадка');
        expect(details).toContain('Состояние');

        // действие над разговором ровно одно, и подписано оно по состоянию выбранного
        await expect(qa(page, 'workspace-details-action')).toHaveCount(1);
        await expect(qa(page, 'workspace-details-action')).toHaveText(/Закрыть разговор|Открыть снова/);
        await expect(qa(page, 'chat-feed').locator('[qa-dataid="workspace-details-action"]')).toHaveCount(0);

        // ширины колонок стол помнит сам: ручки между колонками — полноценные разделители
        await expect(page.getByRole('separator')).toHaveCount(2);
    });

    test('SC-UKV-2059 — выставленная ширина списка остаётся после перезагрузки страницы', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');

        const handle: Locator = qa(page, 'workspace-handle-list');
        await expect(handle).toBeVisible();

        const initial: number = Number(await handle.getAttribute('aria-valuenow'));

        // дважды: вторая запись идёт поверх первой
        await handle.press('ArrowRight');
        await expect(handle).not.toHaveAttribute('aria-valuenow', String(initial));
        const once: number = Number(await handle.getAttribute('aria-valuenow'));
        await handle.press('ArrowRight');
        await expect(handle).not.toHaveAttribute('aria-valuenow', String(once));

        const chosen: number = Number(await handle.getAttribute('aria-valuenow'));
        expect(once).toBeGreaterThan(initial);
        expect(chosen).toBeGreaterThan(once);

        await page.reload();
        await expect(handle).toHaveAttribute('aria-valuenow', String(chosen));

        const keys: string[] = await page.evaluate((): string[] => Object.keys(localStorage));
        expect(keys.some((key: string): boolean => key.startsWith('rt-workspace:'))).toBe(true);
    });

    test('SC-CH-37 — без единого права раздела чата нет в шапке, и адрес его не открывается', async ({ page }: { page: Page }) => {
        await page.goto(SECTIONS.chat);
        await signIn(page, PEOPLE.entrant);

        // положительная пара к утверждению об отсутствии: вход состоялся, экран показан
        await expect(qa(page, 'container-no-sections')).toBeVisible();
        await expect(page.getByRole('link', { name: SECTION.chat.title })).toHaveCount(0);
        await expect(qa(page, 'chat-talks')).toHaveCount(0);
    });

    test('SC-CH-40 — выбранный разговор показывает ленту обеих сторон, старые первыми', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');

        await talks(page).first().click();

        await expect(qa(page, 'chat-message-text').first()).toBeVisible();

        const shown: string[] = await feedTexts(page);
        const sides: string[] = await qa(page, 'chat-message-author').allTextContents();

        // свежий разговор стоит первым: у третьего разговора стенда время позже остальных
        expect(shown[0]).toBe(CHAT.talks[2].text);
        expect(sides[0]).toBe('Посетитель');
    });

    test('SC-CH-41, SC-CH-81, SC-UKV-2256 — отправленная реплика видна в ленте до ответа сервиса, и статус назван словом', async ({
        page,
    }: {
        page: Page;
    }) => {
        await openSection(page, 'chat');

        await talks(page).first().click();
        await expect(qa(page, 'chat-message-text').first()).toBeVisible();

        // ответ сервиса придерживается: спека проверяет именно то, что реплика видна раньше него
        await page.route('**/api/chat/conversations/*/messages', async (route): Promise<void> => {
            await new Promise((done): void => {
                setTimeout(done, 1500);
            });

            await route.continue();
        });

        await qa(page, 'message-composer-input').fill('Ответ набора');
        await qa(page, 'message-composer-send').click();

        await expect(qa(page, 'chat-message-text').last()).toHaveText('Ответ набора');
        const status: Locator = qa(page, 'chat-message-status').last();
        await expect(status).toHaveAttribute('data-status', 'sending');
        await expect(status).toHaveAttribute('role', 'img');
        await expect(status).toHaveAttribute('aria-label', 'Уходит');
    });

    test('SC-UKV-2090 — отказ первого чтения списка показан с повтором, повтор читает список', async ({ page }: { page: Page }) => {
        let refuse: boolean = true;
        await page.route(
            (url: URL): boolean => url.pathname.endsWith('/api/chat/conversations'),
            async (route): Promise<void> => {
                if (refuse && route.request().method() === 'GET') {
                    refuse = false;
                    await route.fulfill({ status: 503, body: '' });
                    return;
                }
                await route.continue();
            }
        );

        await openSection(page, 'chat');

        const retry: Locator = qa(page, 'chat-talks').locator('[qa-dataid="thread-list-retry"]');
        await expect(retry).toBeVisible();
        await expect(qa(page, 'chat-talks')).toContainText('Прочитать не удалось');
        await expect(qa(page, 'chat-talks')).toContainText('Проверьте соединение');
        await expect(retry).toHaveText('Повторить');
        await expect(talks(page)).toHaveCount(0);

        await retry.click();

        await expect(talks(page).first()).toBeVisible();
        await expect(retry).toHaveCount(0);
    });

    test('SC-UKV-2179 — отказ чтения списка нарисован заглушкой ошибки кита: знак danger на подложке danger', async ({
        page,
    }: {
        page: Page;
    }) => {
        await page.route(
            (url: URL): boolean => url.pathname.endsWith('/api/chat/conversations'),
            async (route): Promise<void> => {
                if (route.request().method() === 'GET') {
                    await route.fulfill({ status: 503, body: '' });
                    return;
                }
                await route.continue();
            }
        );

        await openSection(page, 'chat');

        const error: Locator = qa(page, 'chat-talks').locator('[qa-dataid="thread-list-error"]');
        await expect(error).toBeVisible();
        await expect(error).toHaveClass(/\brt-empty-state--danger\b/);

        const tones: { wrap: string; danger: string } = await error.evaluate((host: Element): { wrap: string; danger: string } => {
            const wrap: Element | null = host.querySelector('.rt-empty-state__icon-wrap');
            const probe: HTMLElement = document.createElement('span');
            probe.style.backgroundColor = 'var(--rt-color-state-danger-bg)';
            host.appendChild(probe);
            const danger: string = getComputedStyle(probe).backgroundColor;
            probe.remove();
            return { wrap: wrap === null ? '' : getComputedStyle(wrap).backgroundColor, danger };
        });
        expect(tones.wrap).toBe(tones.danger);
    });

    test('SC-CH-80 — лента и поле ответа раздела нарисованы готовым чатом кита', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');

        await talks(page).first().click();

        await expect(qa(page, 'chat-thread')).toBeVisible();
        await expect(qa(page, 'message-composer-input')).toBeVisible();

        // положительная пара к отсутствию: реплики в ленте есть, и нарисованы они метками кита
        await expect(qa(page, 'chat-message').first()).toBeVisible();
        await expect(qa(page, 'chat-message-side')).toHaveCount(0);

        // раздел ничего не кладёт в слот над полем, и пустой слот места не занимает
        await expect(qa(page, 'chat-composer-bar')).toBeHidden();
    });

    test('SC-CH-82 — отбитая реплика уходит заново из ленты, и второй рядом не встаёт', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');

        await talks(page).first().click();
        await expect(qa(page, 'chat-message-text').first()).toBeVisible();

        const before: number = await qa(page, 'chat-message').count();
        let refuse: boolean = true;

        // первая отправка отбита сетью, вторая доходит: обещан уход той же реплики
        await page.route('**/api/chat/conversations/*/messages', async (route): Promise<void> => {
            if (refuse) {
                refuse = false;

                await route.abort();

                return;
            }

            await route.continue();
        });

        await qa(page, 'message-composer-input').fill('Реплика со второго захода');
        await qa(page, 'message-composer-send').click();

        await expect(qa(page, 'chat-message-status').last()).toHaveAttribute('data-status', 'failed');
        await expect(qa(page, 'chat-message')).toHaveCount(before + 1);

        await qa(page, 'chat-message-retry').click();

        await expect(qa(page, 'chat-message-status').last()).toHaveAttribute('data-status', 'sent');
        await expect(qa(page, 'chat-message')).toHaveCount(before + 1);
    });

    test('SC-CH-39, SC-CH-45 — отбор по сайту и состоянию, закрытый разговор уходит из живых', async ({ page }: { page: Page }) => {
        await openSection(page, 'chat');

        await pick(page, 'chat-site-filter', CHAT.own.id);

        await expect(talks(page)).toHaveCount(CHAT.talks.length);

        await pickState(page, 'Живой');

        await expect(talks(page)).toHaveCount(CHAT.talks.filter((talk): boolean => !talk.closed).length);

        await talks(page).first().click();
        await talkAction(page, 'Закрыть разговор').click();

        await expect(talks(page)).toHaveCount(CHAT.talks.filter((talk): boolean => !talk.closed).length - 1);

        await pickState(page, 'Закрытый');

        // положительная пара к уходу из живых: закрытый разговор виден по своему отбору
        await expect(talks(page)).toHaveCount(2);
    });

    test('SC-CH-43 — реплика посетителя приходит в открытую ленту без перезагрузки страницы', async ({
        page,
        request,
    }: {
        page: Page;
        request: APIRequestContext;
    }) => {
        const talk: ITalkSigns = await startTalk(request);

        await visitorSays(request, talk, ARRIVED_FIRST);
        await openSection(page, 'chat');

        // самый свежий разговор стоит первым: его реплика принята только что
        await talks(page).first().click();
        await expect(qa(page, 'chat-message-text').first()).toHaveText(ARRIVED_FIRST);

        await visitorSays(request, talk, ARRIVED_NEXT);

        await expect(qa(page, 'chat-message-text').last()).toHaveText(ARRIVED_NEXT);
    });

    test('SC-UKV-2248 — длинная реплика раздела не шире 480 и не сжата до ширины виджета', async ({ page }: { page: Page }) => {
        // окно шире обычного: лента шире 600, и ширину реплики держит предел 480, а не доля ленты
        await page.setViewportSize({ width: 1600, height: 900 });
        await openSection(page, 'chat');
        await talks(page).first().click();
        await expect(qa(page, 'chat-message-text').first()).toBeVisible();

        const long: string = 'Реплика длиннее одной строки переписки. '.repeat(8).trim();
        await qa(page, 'message-composer-input').fill(long);
        await qa(page, 'message-composer-send').click();
        await expect(qa(page, 'chat-message-text').last()).toHaveText(long);

        const thread: number = (await qa(page, 'chat-thread').boundingBox())?.width ?? 0;
        expect(thread * 0.8).toBeGreaterThan(480);
        await expect
            .poll(async (): Promise<number> => Math.round((await qa(page, 'chat-message').last().boundingBox())?.width ?? 0))
            .toBe(480);
    });

    test('SC-CH-44 — вошедший с правом, но не оператор чата, видит пустой список, а не отказ', async ({ page }: { page: Page }) => {
        await page.goto(SECTIONS.chat);
        await signIn(page, PEOPLE.watcher);

        // положительная пара к пустоте: раздел открылся, и пустота названа словами
        await expect(qa(page, 'chat-talks')).toBeVisible();
        await expect(qa(page, 'thread-list-empty')).toBeVisible();
        await expect(qa(page, 'chat-talk')).toHaveCount(0);
    });
});
