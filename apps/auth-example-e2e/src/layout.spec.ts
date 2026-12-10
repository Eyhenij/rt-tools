import { expect, Locator, test } from '@playwright/test';

import { PEOPLE } from '../stand/stand.mjs';
import { expectEntryScreen, signIn } from './support/example';

/** A title longer than any line of the column, without a space to break at. */
const LONG_TITLE: string = `record-${'x'.repeat(140)}`;

/** The rectangle of an element on the page. */
async function boxOf(locator: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
    const box: { x: number; y: number; width: number; height: number } | null = await locator.boundingBox();
    expect(box).not.toBeNull();
    return box ?? { x: 0, y: 0, width: 0, height: 0 };
}

test.describe('the layout of the records screen', () => {
    test('a long title wraps inside the column, and the header and the form keep their lines centred', async ({ page }) => {
        await signIn(page, 'editor');
        await page.getByTestId('records-new-title').locator('input').fill(LONG_TITLE);
        await page.getByTestId('records-new-submit').click();
        const item: Locator = page.getByTestId('records-item').filter({ hasText: LONG_TITLE });
        await expect(item).toBeVisible();

        const widths: { document: number; window: number } = await page.evaluate(() => ({
            document: document.documentElement.scrollWidth,
            window: window.innerWidth,
        }));
        expect(widths.document).toBeLessThanOrEqual(widths.window);
        expect((await boxOf(item)).height).toBeGreaterThan(30);

        const person: { y: number; height: number } = await boxOf(page.getByTestId('records-person'));
        const signOut: { y: number; height: number } = await boxOf(page.getByTestId('records-sign-out'));
        expect(Math.abs(person.y + person.height / 2 - (signOut.y + signOut.height / 2))).toBeLessThan(4);

        const field: { y: number; height: number } = await boxOf(page.getByTestId('records-new-title'));
        const add: { y: number; height: number } = await boxOf(page.getByTestId('records-new-submit'));
        expect(Math.abs(field.y + field.height / 2 - (add.y + add.height / 2))).toBeLessThan(2);
    });
});

test.describe('the account row of the records screen', () => {
    test('SC-AUTH-97 — the name and the email stand on two lines', async ({ page }) => {
        await signIn(page, 'reader');
        const value: Locator = page.getByTestId('records-account').getByTestId('detail-row-value');

        await expect(value).toHaveCSS('white-space', 'pre-line');
        await expect
            .poll((): Promise<string> => value.innerText())
            .toBe(`${PEOPLE.reader.firstName} ${PEOPLE.reader.lastName}\n${PEOPLE.reader.email}`);
    });
});

test.describe('the correspondence of the records screen', () => {
    test('SC-AUTH-104 — the ready-reply button puts its text into the reply field', async ({ page }) => {
        await signIn(page, 'reader');
        const field: Locator = page.getByTestId('chat-composer-prompt').locator('textarea');
        const text: string = 'Thank you for writing. We will answer today.';
        await expect(page.getByTestId('records-chat')).toContainText('Can I check out at two?');

        await page.getByTestId('records-quick-reply').click();

        await expect(field).toHaveValue(text);
        await expect(field).toBeFocused();
        expect(await field.evaluate((node: HTMLTextAreaElement): number | null => node.selectionStart)).toBe(text.length);
        await expect(page.getByTestId('records-chat')).not.toContainText(text);
    });

    test('SC-AUTH-118 — every icon button of the records screen draws its glyph', async ({ page }) => {
        await signIn(page, 'reader');
        await expect(page.getByTestId('records-chat')).toContainText('Can I check out at two?');
        const buttons: string[] = ['records-quick-reply', 'records-read-draft'];
        // The area of the glyph inside a button: an empty frame without a glyph gives zero.
        const glyphArea: (id: string) => Promise<number> = async (id: string): Promise<number> =>
            page
                .getByTestId(id)
                .locator('rt-icon svg')
                .evaluate((node: Element): number => {
                    const box: DOMRect = (node as SVGGraphicsElement).getBBox();

                    return box.width * box.height;
                });

        for (const id of buttons) {
            await expect.poll(async (): Promise<number> => glyphArea(id)).toBeGreaterThan(0);
        }

        // The glyphs stay after the screen changed: a ready reply went into the field.
        await page.getByTestId('records-quick-reply').click();
        await expect(page.getByTestId('chat-composer-prompt').locator('textarea')).not.toHaveValue('');

        for (const id of buttons) {
            await expect.poll(async (): Promise<number> => glyphArea(id)).toBeGreaterThan(0);
        }
    });

    test('SC-AUTH-122 — every icon of the records screen points to a symbol of the sprite', async ({ page }) => {
        await signIn(page, 'reader');
        await expect(page.getByTestId('records-chat')).toContainText('Can I check out at two?');
        // A name the kit does not have leaves a reference to a symbol that never arrives. Every icon
        // of the screen is walked, not only the icons inside buttons.
        const icons: () => Promise<{ total: number; empty: string[] }> = async () =>
            page.locator('svg use').evaluateAll((nodes: Element[]) => {
                const hrefs: string[] = nodes.map((node: Element): string => node.getAttribute('href') ?? '');

                return {
                    total: hrefs.length,
                    empty: hrefs.filter((href: string): boolean => !document.getElementById(href.slice(1))),
                };
            });

        await expect.poll(async (): Promise<number> => (await icons()).total).toBeGreaterThan(2);
        await expect.poll(async (): Promise<string[]> => (await icons()).empty).toEqual([]);
    });

    test('SC-AUTH-120 —the sprite symbols of the records screen carry SVG shapes and nothing that runs', async ({ page }) => {
        await signIn(page, 'reader');
        await expect(page.getByTestId('records-chat')).toContainText('Can I check out at two?');
        // The symbols arrive by request after the screen is drawn: the two buttons of the screen
        // bring at least two of them.
        const symbols: () => Promise<{ count: number; shapes: number; foreign: number; scripted: number }> = async () =>
            page.evaluate(() => {
                const sprite: Element | null = document.getElementById('rt-icon-sprite');
                const all: Element[] = Array.from(sprite?.querySelectorAll('symbol *') ?? []);

                return {
                    count: sprite?.querySelectorAll('symbol').length ?? 0,
                    shapes: all.filter((node: Element): boolean => ['path', 'circle', 'rect', 'polygon'].includes(node.localName)).length,
                    foreign: all.filter((node: Element): boolean => node.namespaceURI !== 'http://www.w3.org/2000/svg').length,
                    scripted: all.filter((node: Element): boolean =>
                        Array.from(node.attributes).some((attribute: Attr): boolean => attribute.name.startsWith('on'))
                    ).length,
                };
            });

        await expect.poll(async (): Promise<number> => (await symbols()).count).toBeGreaterThanOrEqual(2);
        const drawn: { count: number; shapes: number; foreign: number; scripted: number } = await symbols();

        expect(drawn.shapes).toBeGreaterThan(0);
        expect([drawn.foreign, drawn.scripted]).toEqual([0, 0]);
    });

    test('SC-AUTH-107 — the send button of the correspondence is named by the kit dictionary', async ({ page }) => {
        await signIn(page, 'reader');
        const send: Locator = page.getByTestId('records-chat').getByRole('button', { name: 'Send message' });

        await expect(page.getByTestId('records-chat').getByTestId('ai-prompt-input-send')).toBeVisible();
        await expect(send).toBeVisible();
    });

    test('SC-UKV-2108 — without a queue the reply frame draws no queue strip, and the field stands at its top', async ({ page }) => {
        await signIn(page, 'reader');
        const box: Locator = page.getByTestId('records-chat').getByTestId('ai-prompt-input-box');
        const field: Locator = page.getByTestId('chat-composer-prompt').locator('textarea');

        // the positive pair of the absence: the frame and its field are drawn
        await expect(box).toBeVisible();
        await expect(field).toBeVisible();
        await expect(box.getByTestId('ai-prompt-input-queue')).toHaveCount(0);
        expect((await boxOf(field)).y - (await boxOf(box)).y).toBeLessThan(24);
    });

    test('SC-UKV-2248 — on a phone a long reply of the messenger correspondence takes 85% of the thread', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 });
        await signIn(page, 'reader');
        // The scheduled reply is longer than one line of a phone: the limit of the bubble decides its width.
        const reply: Locator = page.getByTestId('chat-message').filter({ hasText: 'Yes, a late check-out is confirmed.' });
        await expect(reply).toBeVisible();

        const widths: { line: number; row: number; bubble: number } = await reply.evaluate((row: Element) => {
            const thread: Element = row.parentElement ?? row;
            const style: CSSStyleDeclaration = getComputedStyle(thread);

            return {
                line: thread.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
                row: row.getBoundingClientRect().width,
                bubble: row.querySelector('.rt-chat__message')?.getBoundingClientRect().width ?? 0,
            };
        });
        expect(widths.line).toBeGreaterThan(100);
        expect(Math.abs(widths.row - widths.line)).toBeLessThan(1);
        expect(Math.abs(widths.bubble - widths.line * 0.85)).toBeLessThan(1);
    });

    test('SC-AUTH-106 — a scheduled reply shows its label, and the bar repeats the draft above the field', async ({ page }) => {
        await signIn(page, 'reader');
        const field: Locator = page.getByTestId('chat-composer-prompt').locator('textarea');
        const bar: Locator = page.getByTestId('records-draft-preview');
        await expect(page.getByTestId('chat-message-date').nth(1)).toHaveText('Goes out on 8 November at 10:00');
        await expect(page.getByTestId('chat-message-date-icon')).toBeVisible();
        await expect(page.getByTestId('chat-composer-bar')).toBeHidden();

        await field.fill('First draft');
        await page.getByTestId('records-read-draft').click();
        await expect(bar).toHaveText('Draft: First draft');

        await field.fill('Second draft');
        await page.getByTestId('records-read-draft').click();
        await expect(bar).toHaveText('Draft: Second draft');
        await expect(field).toHaveValue('Second draft');
        expect((await boxOf(bar)).y).toBeLessThan((await boxOf(field)).y);
    });
});

test.describe('the layout of the entry screen', () => {
    test('SC-AUTH-55 — an error under a field does not move the form', async ({ page }) => {
        await page.goto('/');
        await expectEntryScreen(page);
        const before: { y: number } = await boxOf(page.getByTestId('kc-login-submit'));

        await page.getByTestId('kc-username').locator('input').fill('reader@example.test');
        await page.getByTestId('kc-login-submit').click();
        await expect(page.getByTestId('kc-password').locator('xpath=ancestor::rt-field').getByTestId('field-error')).toBeVisible();

        const after: { y: number } = await boxOf(page.getByTestId('kc-login-submit'));
        expect(Math.abs(after.y - before.y)).toBeLessThan(1);
    });

    test('SC-AUTH-58 — the entry card has an outline and a shadow', async ({ page }) => {
        await page.goto('/');
        await expectEntryScreen(page);

        const edge: { border: number; shadow: string } = await page.getByTestId('kc-card').evaluate((card: Element) => {
            const style: CSSStyleDeclaration = getComputedStyle(card);
            return { border: parseFloat(style.borderTopWidth), shadow: style.boxShadow };
        });
        expect(edge.border).toBeGreaterThan(0);
        expect(edge.shadow).not.toBe('none');
    });

    test('SC-AUTH-62 — the entry card is glass over a moving field', async ({ page }) => {
        await page.goto('/');
        await expectEntryScreen(page);

        const scene: { blur: string; alpha: number; gradient: string; canvas: number; under: boolean } = await page
            .getByTestId('kc-card')
            .evaluate((card: Element) => {
                const style: CSSStyleDeclaration = getComputedStyle(card);
                const viewport: Element | null = card.parentElement;
                const canvas: HTMLCanvasElement | null = viewport?.querySelector('rt-dot-field canvas') ?? null;
                const alpha: RegExpMatchArray | null = style.backgroundColor.match(/[\d.]+(?=\)$)/);
                const field: Element | null = canvas?.parentElement?.closest('rt-dot-field') ?? null;
                return {
                    blur: style.backdropFilter,
                    alpha: style.backgroundColor.startsWith('rgba') || style.backgroundColor.includes('/') ? Number(alpha?.[0] ?? 1) : 1,
                    gradient: viewport ? getComputedStyle(viewport).backgroundImage : '',
                    canvas: canvas ? canvas.width * canvas.height : 0,
                    under: field ? Number(getComputedStyle(field).zIndex) < Number(style.zIndex) : false,
                };
            });
        expect(scene.blur).toContain('blur');
        expect(scene.alpha).toBeLessThan(1);
        expect(scene.gradient).toContain('radial-gradient');
        expect(scene.canvas).toBeGreaterThan(0);
        expect(scene.under).toBe(true);
    });
});
