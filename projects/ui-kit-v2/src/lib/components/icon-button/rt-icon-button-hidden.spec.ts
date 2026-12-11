import { join } from 'node:path';

import * as sass from 'sass';

/** jsdom раскладку не считает, поэтому спека компилирует файл кнопки и читает собранный CSS. */
const STYLES: string = join(__dirname, 'rt-icon-button.component.scss');
const STYLES_ROOT: string = join(__dirname, '../../../styles');

describe('спрятанная кнопка-значок', (): void => {
    it('SC-UKV-2257 — кнопка с `hidden` на своём теге не рисуется', (): void => {
        const css: string = sass.compile(STYLES, { style: 'expanded', loadPaths: [STYLES_ROOT] }).css;

        expect(css).toMatch(/rt-icon-button\[hidden\] \{\s+display: none;/);
    });
});
