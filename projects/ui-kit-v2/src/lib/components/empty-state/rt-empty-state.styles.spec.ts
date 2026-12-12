import { join } from 'node:path';

import * as sass from 'sass';

/**
 * Скрытие подсказки перетаскивания объявлено медиаправилом: jsdom его не вычисляет, поэтому спека
 * компилирует лист заглушки и читает собранный CSS.
 */

function compile(): string {
    return sass.compile(join(__dirname, 'rt-empty-state.component.scss'), {
        style: 'expanded',
        loadPaths: [join(__dirname, '..', '..', '..')],
    }).css;
}

/** Медиаблоки собранного листа с их телами. */
function mediaBlocks(css: string): { query: string; body: string }[] {
    const blocks: { query: string; body: string }[] = [];
    const at: RegExp = /@media\s*([^{]+)\{/g;
    let found: RegExpExecArray | null = at.exec(css);
    while (found) {
        let depth: number = 1;
        let i: number = at.lastIndex;
        while (depth > 0 && i < css.length) {
            depth += css[i] === '{' ? 1 : css[i] === '}' ? -1 : 0;
            i += 1;
        }
        blocks.push({ query: found[1].trim(), body: css.slice(at.lastIndex, i - 1) });
        found = at.exec(css);
    }
    return blocks;
}

describe('подсказка перетаскивания у заглушки', (): void => {
    it('SC-UKV-2274 — заголовок помеченной заглушки скрыт только при грубом указателе', (): void => {
        const css: string = compile();
        const hiding: { query: string; body: string }[] = mediaBlocks(css).filter(({ body }: { body: string }): boolean =>
            /\.rt-empty-state--drag-hint\s+\.rt-empty-state__title\s*\{[^}]*display:\s*none/.test(body)
        );

        expect(hiding).toHaveLength(1);
        expect(hiding[0].query).toBe('(pointer: coarse)');
    });

    it('SC-UKV-2274 — заголовок без пометки не скрывается ни при каком условии', (): void => {
        const css: string = compile();
        const unmarked: string = css.replace(/\.rt-empty-state--drag-hint\s+\.rt-empty-state__title/g, '');

        expect(unmarked).not.toMatch(/\.rt-empty-state__title\s*\{[^}]*display:\s*none/);
        expect(css.match(/display:\s*none/g)?.length ?? 0).toBe((css.match(/:empty\s*\{[^}]*display:\s*none/g)?.length ?? 0) + 1);
    });
});
