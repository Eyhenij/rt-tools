import { join } from 'node:path';

import * as sass from 'sass';

/**
 * Липкая шапка объявлена стилями: jsdom раскладку и слои не считает, поэтому спека компилирует листы
 * таблицы и читает собранный CSS.
 */

/** Листы компонента таблицы в порядке `styleUrls`: липкая шапка стоит вторым листом. */
const SHEETS: string[] = [join(__dirname, 'rt-table.component.scss'), join(__dirname, 'rt-table-sticky-header.scss')];
const SCOPE: string = '.rt-table--sticky-header:not(.rt-table--cards)';

function compile(): string {
    return SHEETS.map(
        (sheet: string): string => sass.compile(sheet, { style: 'expanded', loadPaths: [join(__dirname, '..', '..', '..')] }).css
    ).join('\n');
}

/** Тело первого правила, в списке селекторов которого стоит `selector`. */
function ruleBody(css: string, selector: string): string {
    const at: number = css.indexOf(selector);
    if (at === -1) {
        return '';
    }
    const open: number = css.indexOf('{', at);

    return css.slice(open + 1, css.indexOf('}', open));
}

describe('липкая шапка таблицы', (): void => {
    it('SC-UKV-2268 — строки шапки и отборов едут по участку и стоят слоем 2 поверх закреплённых ячеек', (): void => {
        const css: string = compile();
        const row: string = ruleBody(css, `${SCOPE} .cdk-header-row`);

        expect(css).toContain(`${SCOPE} .rt-table__filter-row`);
        expect(row).toContain('position: relative');
        expect(row).toContain('z-index: 2');
        expect(row).toContain('translateY(var(--rt-table-head-shift))');
        expect(css).toContain('animation-timeline: scroll(root block)');
    });

    it('SC-UKV-2268 — в WebKit строки шапки едут по `top`, а не по `transform`: его слой рисует шапку ниже полосы', (): void => {
        const css: string = compile();
        const row: string = ruleBody(css, `${SCOPE}.rt-table--sticky-header-top .cdk-header-row`);

        expect(css).toContain(`${SCOPE}.rt-table--sticky-header-top .rt-table__filter-row`);
        expect(row).toContain('top: var(--rt-table-head-shift)');
        expect(row).toContain('animation-name: rt-table-head-stick-top');
        expect(row).toContain('transform: none');
        expect(css).toMatch(/@keyframes rt-table-head-stick-top\s*\{\s*from\s*\{\s*top: var\(--rt-table-head-from-shift\)/);
        expect(css).toContain('animation-range: var(--rt-table-head-from) var(--rt-table-head-to)');
        expect(css).toContain('@keyframes rt-table-head-stick');
    });

    it('SC-UKV-2268 — ячейки шапки рисуют линии сверху, между колонками и снизу внутренней тенью', (): void => {
        const css: string = compile();
        const cell: string = ruleBody(css, `${SCOPE} .cdk-header-cell {`);

        const shadow: string = ruleBody(css, '.rt-table--sticky-header {');

        expect(cell).toContain('border: none');
        expect(cell).toContain('box-shadow: var(--rt-table-head-cell-shadow)');
        expect(shadow).toMatch(/--rt-table-head-cell-shadow:[^;]*inset 0 var\(--rt-table-border-width\) 0/);
        expect(shadow).toMatch(/--rt-table-head-cell-shadow:[^;]*inset var\(--rt-table-border-width\) 0 0/);
        expect(shadow).toMatch(/--rt-table-head-cell-shadow:[^;]*inset 0 calc\(-1 \* var\(--rt-table-border-width\)\) 0/);
    });

    it('SC-UKV-2268 — ни одно правило липкой шапки не берёт `::after` ячеек', (): void => {
        const css: string = compile().replace(/\/\*[\s\S]*?\*\//g, '');
        const selectors: string[] = css
            .split('{')
            .map((chunk: string): string => chunk.slice(chunk.lastIndexOf('}') + 1).trim())
            .filter((selector: string): boolean => selector.includes('sticky-header'));

        expect(selectors.length).toBeGreaterThan(0);
        expect(selectors.filter((selector: string): boolean => /:after/.test(selector))).toEqual([]);
    });
});
