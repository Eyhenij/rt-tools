import { Pipe, PipeTransform } from '@angular/core';

import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { IRtIconPlace, rtGlyphPlace, rtIconPlace } from './rt-icon-place.logic';

/** Место значка пункта данных из старого поля — имени кита — и поля-строки, для шаблона. */
@Pipe({
    name: 'rtIconPlace',
})
export class RtIconPlacePipe implements PipeTransform {
    public transform(
        old: IRtIcon.Name | null | undefined,
        glyph: string | null | undefined,
        emptyHides: boolean = true
    ): IRtIconPlace | null {
        return rtIconPlace(old, glyph, emptyHides);
    }
}

/** Строка значка пункта данных из старого поля-строки и поля-строки `glyph`, для шаблона. */
@Pipe({
    name: 'rtGlyphPlace',
})
export class RtGlyphPlacePipe implements PipeTransform {
    public transform(old: string | null | undefined, glyph: string | null | undefined, emptyHides: boolean = true): string | null {
        return rtGlyphPlace(old, glyph, emptyHides);
    }
}
