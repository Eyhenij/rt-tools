import { RT_ICON_NO_FONT_SIGN, isKitIconName, kitNameOf, resolveIconGlyph, rtModelGlyph } from './rt-icon-glyph.logic';

/** Имя Material, которого нет в наборе кита. */
const FOREIGN: string = 'arrow_back';

describe('resolveIconGlyph', (): void => {
    it('SC-UKV-540 — имя кита выигрывает у значения glyph, если названы оба', (): void => {
        expect(resolveIconGlyph('close', 'arrow-left', 'map-first')).toEqual({ kind: 'kit', name: 'close' });
        expect(resolveIconGlyph('close', FOREIGN, 'font')).toEqual({ kind: 'kit', name: 'close' });
    });

    it('SC-UKV-541 — по способу map-first имя кита на glyph рисуется рисунком, а другое имя шрифтом', (): void => {
        expect(resolveIconGlyph(null, 'arrow-left', 'map-first')).toEqual({ kind: 'kit', name: 'arrow-left' });
        expect(resolveIconGlyph(null, 'zz_no_such_glyph', 'map-first')).toEqual({ kind: 'font', glyph: 'zz_no_such_glyph' });
        expect(isKitIconName('close')).toBe(true);
        expect(resolveIconGlyph(null, 'close', 'map-first')).toEqual({ kind: 'kit', name: 'close' });
    });

    it.each<[string]>([['arrow_back'], ['delete'], ['add'], ['account_circle']])(
        'SC-UKV-1879 — имя первого кита %s в имя кита не переводится',
        (glyph: string): void => {
            expect(kitNameOf(glyph)).toBeNull();
            expect(resolveIconGlyph(null, glyph, 'map-first')).toEqual({ kind: 'font', glyph });
        }
    );

    it('SC-UKV-542 — по способу font имя кита, совпавшее с лигатурой, рисуется шрифтом', (): void => {
        expect(resolveIconGlyph(null, 'search', 'font')).toEqual({ kind: 'font', glyph: 'search' });
    });

    it('SC-UKV-774 — по способу font имя кита, которое шрифт не нарисует, рисуется рисунком кита', (): void => {
        expect(resolveIconGlyph(null, 'ico-plus', 'font')).toEqual({ kind: 'kit', name: 'ico-plus' });
        expect(resolveIconGlyph(null, 'docBox', 'font')).toEqual({ kind: 'kit', name: 'docBox' });
    });

    it('SC-UKV-2218 — по способу font каждое из 32 имён без знака в шрифте рисуется рисунком кита', (): void => {
        expect(RT_ICON_NO_FONT_SIGN.size).toBe(32);
        for (const name of RT_ICON_NO_FONT_SIGN) {
            expect(isKitIconName(name)).toBe(true);
            expect(resolveIconGlyph(null, name, 'font')).toEqual({ kind: 'kit', name });
        }
        expect(resolveIconGlyph(null, 'info', 'font')).toEqual({ kind: 'font', glyph: 'info' });
    });

    it('без имени и без значения glyph значку нечего рисовать', (): void => {
        expect(resolveIconGlyph(null, null, 'map-first')).toBeNull();
        expect(resolveIconGlyph(undefined, '', 'font')).toBeNull();
    });
});

describe('rtModelGlyph', (): void => {
    it('SC-UKV-2236 — строка от модели берётся, если это имя кита или имя вида лигатуры', (): void => {
        expect(rtModelGlyph('ico-copy')).toBe('ico-copy');
        expect(rtModelGlyph(FOREIGN)).toBe(FOREIGN);
    });

    it('SC-UKV-2236 — строка с дефисом вне набора, с заглавной буквой и null не берутся', (): void => {
        expect(rtModelGlyph('no-such-icon-name')).toBeNull();
        expect(rtModelGlyph('ArrowBack')).toBeNull();
        expect(rtModelGlyph(null)).toBeNull();
    });
});
