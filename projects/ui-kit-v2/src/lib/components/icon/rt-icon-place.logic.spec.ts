import { rtGlyphPlace, rtIconPlace } from './rt-icon-place.logic';

describe('rtIconPlace', (): void => {
    it('SC-UKV-2107 — новый вход побеждает старый', (): void => {
        expect(rtIconPlace('close', 'pets')).toEqual({ name: null, glyph: 'pets' });
    });

    it('SC-UKV-2108 — без нового входа старый вход уходит в имя кита', (): void => {
        expect(rtIconPlace('inbox', null)).toEqual({ name: 'inbox', glyph: null });
        expect(rtIconPlace('inbox', undefined)).toEqual({ name: 'inbox', glyph: null });
    });

    it('SC-UKV-2116 — пустой новый вход снимает значок, когда старый вход берёт null', (): void => {
        expect(rtIconPlace('inbox', '')).toBeNull();
        expect(rtIconPlace('inbox', '', true)).toBeNull();
    });

    it('SC-UKV-2118 — пустой новый вход у кнопки считается незаданным', (): void => {
        expect(rtIconPlace('chevron-left', '', false)).toEqual({ name: 'chevron-left', glyph: null });
    });

    it('без обоих входов значка нет', (): void => {
        expect(rtIconPlace(null, null)).toBeNull();
        expect(rtIconPlace(null, '', false)).toBeNull();
    });
});

describe('rtGlyphPlace', (): void => {
    it('SC-UKV-2107 — новый вход побеждает строку старого входа', (): void => {
        expect(rtGlyphPlace('ico-upload', 'pets')).toBe('pets');
    });

    it('SC-UKV-2108 — без нового входа рисуется строка старого входа', (): void => {
        expect(rtGlyphPlace('ico-upload', null)).toBe('ico-upload');
    });

    it('SC-UKV-2116 — пустой новый вход снимает значок, когда старый вход берёт null', (): void => {
        expect(rtGlyphPlace('ico-upload', '')).toBeNull();
    });

    it('SC-UKV-2118 — пустой новый вход у кнопки считается незаданным', (): void => {
        expect(rtGlyphPlace('bars', '', false)).toBe('bars');
        expect(rtGlyphPlace(null, null)).toBeNull();
    });
});
