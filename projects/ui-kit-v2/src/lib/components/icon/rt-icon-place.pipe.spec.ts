import { RtGlyphPlacePipe, RtIconPlacePipe } from './rt-icon-place.pipe';

describe('RtIconPlacePipe', (): void => {
    const pipe: RtIconPlacePipe = new RtIconPlacePipe();

    it('поле-строка побеждает старое поле пункта', (): void => {
        expect(pipe.transform('search', 'pets')).toEqual({ name: null, glyph: 'pets' });
    });

    it('без поля-строки старое поле уходит в имя кита', (): void => {
        expect(pipe.transform('search', undefined)).toEqual({ name: 'search', glyph: null });
    });

    it('пустое поле-строка снимает значок пункта', (): void => {
        expect(pipe.transform('search', '')).toBeNull();
    });

    it('пустое поле-строка у кнопки считается незаданным', (): void => {
        expect(pipe.transform('search', '', false)).toEqual({ name: 'search', glyph: null });
    });
});

describe('RtGlyphPlacePipe', (): void => {
    const pipe: RtGlyphPlacePipe = new RtGlyphPlacePipe();

    it('старая строка без поля-строки рисуется как прежде', (): void => {
        expect(pipe.transform('manage_search', undefined)).toBe('manage_search');
    });

    it('поле-строка побеждает старую строку, пустое снимает значок', (): void => {
        expect(pipe.transform('manage_search', 'pets')).toBe('pets');
        expect(pipe.transform('manage_search', '')).toBeNull();
    });
});
