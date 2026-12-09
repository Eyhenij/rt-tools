import { IRtIcon } from '@rt-tools/ui-kit-v2/core';

/** Что место иконки отдаёт значку: имя кита из старого входа или глиф из нового. */
export interface IRtIconPlace {
    readonly name: IRtIcon.Name | null;
    readonly glyph: string | null;
}

/**
 * Пункт данных, чей значок раньше задавался обязательным полем `icon`: теперь он задаётся любым
 * из двух полей. `TOld` — прежний тип поля, так что старые данные собираются, как прежде.
 */
export type TRtIconBy<TOld> =
    | {
          /** @deprecated Задайте `glyph`; поле снимается не раньше следующей минорной версии после выпуска с RT-3872. */
          icon: TOld;
          glyph?: string;
      }
    | {
          glyph: string;
          /** @deprecated Задайте `glyph`; поле снимается не раньше следующей минорной версии после выпуска с RT-3872. */
          icon?: TOld;
      };

/**
 * Значок места, у которого старый вход — имя кита, а новый — глиф.
 *
 * Новый вход, если задан, побеждает старый. Пустая строка на новом входе снимает значок там, где
 * старый вход берёт `null` (`emptyHides`); где не берёт — кнопка без значка не видна, и пустая
 * строка считается незаданной. Старый вход уходит в `name`: имя кита рисуется рисунком кита при
 * любой стратегии, как до появления нового входа. `null` — значка нет.
 */
export function rtIconPlace(
    old: IRtIcon.Name | null | undefined,
    glyph: string | null | undefined,
    emptyHides: boolean = true
): IRtIconPlace | null {
    if (glyph) {
        return { name: null, glyph };
    }
    if (glyph === '' && emptyHides) {
        return null;
    }
    return old ? { name: old, glyph: null } : null;
}

/**
 * Значок места, у которого старый вход — строка без типа: она и до нового входа рисовалась по
 * стратегии, как глиф. Правило нового входа и пустой строки то же, что у `rtIconPlace`.
 */
export function rtGlyphPlace(old: string | null | undefined, glyph: string | null | undefined, emptyHides: boolean = true): string | null {
    if (glyph) {
        return glyph;
    }
    if (glyph === '' && emptyHides) {
        return null;
    }
    return old || null;
}
