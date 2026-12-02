import { ChangeDetectionStrategy, Component } from '@angular/core';

import { STORY_FIELD_WIDTH } from '../../../../../showcase/story-metrics';
import { RtAutocompleteComponent } from '../../../autocomplete/rt-autocomplete.component';
import { RtButtonDirective } from '../../../button/rt-button.directive';
import { RtEmptyStateComponent } from '../../../empty-state/rt-empty-state.component';
import { RtIconButtonComponent } from '../../../icon-button/rt-icon-button.component';
import { RtInputNumberComponent } from '../../../input-number/rt-input-number.component';
import { RtInputComponent } from '../../../input/rt-input.component';
import { RtMultiselectComponent } from '../../../multiselect/rt-multiselect.component';
import { RtSelectComponent } from '../../../select/rt-select.component';
import { RtTagComponent } from '../../../tag/rt-tag.component';
import { RtIconComponent } from '../../rt-icon.component';

/**
 * Одни и те же места иконки с глифом `history`: значок, кнопки, тег, пять полей и заглушка.
 *
 * Стратегию значка места берут из инжектора, которым история рисует этот компонент.
 */
@Component({
    selector: 'app-icon-one-glyph-places',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RtIconComponent,
        RtIconButtonComponent,
        RtButtonDirective,
        RtTagComponent,
        RtSelectComponent,
        RtMultiselectComponent,
        RtAutocompleteComponent,
        RtInputNumberComponent,
        RtInputComponent,
        RtEmptyStateComponent,
    ],
    template: `
        <div [style.display]="'flex'" [style.flexWrap]="'wrap'" [style.alignItems]="'center'" [style.gap]="'1rem'">
            <rt-icon size="lg" glyph="history" />
            <rt-icon-button ariaLabel="История" glyph="history" />
            <button rtButton type="button" glyph="history" label="История"></button>
            <rt-tag value="История" glyph="history" />
        </div>
        <div [style.display]="'grid'" [style.gap]="'1rem'" [style.width]="width">
            <rt-select ariaLabel="Выбор" placeholder="Выберите" startGlyph="history" [options]="[]" />
            <rt-multiselect ariaLabel="Несколько" placeholder="Выберите" startGlyph="history" [options]="[]" />
            <rt-autocomplete ariaLabel="Поиск" placeholder="Найдите" startGlyph="history" />
            <rt-input-number ariaLabel="Число" placeholder="0" startGlyph="history" />
            <rt-input ariaLabel="Поле" placeholder="Введите" startGlyph="history" />
        </div>
        <rt-empty-state title="Пусто" glyph="history" />
    `,
})
export class TestRtIconOneGlyphPlacesComponent {
    protected readonly width: string = STORY_FIELD_WIDTH;
}
