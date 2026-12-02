import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Meta, StoryObj } from '@storybook/angular';

import { STORY_FIELD_WIDTH } from '../../../../showcase/story-metrics';
import { StoryPresetsComponent } from '../../../../showcase/story-presets.component';
import { RtButtonDirective } from '../../button/rt-button.directive';
import { RtEmptyStateComponent } from '../../empty-state/rt-empty-state.component';
import { RtIconButtonComponent } from '../../icon-button/rt-icon-button.component';
import { RtAutocompleteComponent } from '../../autocomplete/rt-autocomplete.component';
import { RtInputNumberComponent } from '../../input-number/rt-input-number.component';
import { RtInputComponent } from '../../input/rt-input.component';
import { RtMultiselectComponent } from '../../multiselect/rt-multiselect.component';
import { RtSelectComponent } from '../../select/rt-select.component';
import { RtTagComponent } from '../../tag/rt-tag.component';
import { RT_ICON_GLYPH_STRATEGY } from '../rt-icon-font.service';
import { RtIconComponent } from '../rt-icon.component';

/** Одни и те же места иконки с глифом `history`: значок, кнопки, тег, поля и заглушка. */
const PLACES: string = `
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
`;

/** Места иконки по стратегии `map-first`: имя кита рисуется рисунком кита. */
@Component({
    selector: 'app-icon-one-glyph-map-first',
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
    providers: [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: 'map-first' }],
    template: PLACES,
})
class TestRtIconOneGlyphMapFirstComponent {
    protected readonly width: string = STORY_FIELD_WIDTH;
}

/** Места иконки по стратегии `font`: имя со знаком в шрифте рисуется лигатурой. */
@Component({
    selector: 'app-icon-one-glyph-font',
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
    providers: [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: 'font' }],
    template: PLACES,
})
class TestRtIconOneGlyphFontComponent {
    protected readonly width: string = STORY_FIELD_WIDTH;
}

/**
 * Один глиф в разных местах кита при двух стратегиях.
 *
 * Каждое место берёт значок одним входом-строкой, и стратегия значка решает, чем его рисовать:
 * в одной строке все места рисуют одно и то же. Шрифт Material витрина не подключает, и лигатура
 * стратегии `font` видна словом — так её увидит приложение без шрифта.
 */
@Component({
    selector: 'app-icon-one-glyph',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [StoryPresetsComponent, TestRtIconOneGlyphMapFirstComponent, TestRtIconOneGlyphFontComponent],
    template: `
        <app-story-presets caption="Один глиф в разных местах">
            <ng-template>
                <div [style.display]="'grid'" [style.gap]="'1.5rem'">
                    <section [style.display]="'grid'" [style.gap]="'0.75rem'">
                        <h4>Стратегия map-first</h4>
                        <app-icon-one-glyph-map-first />
                    </section>
                    <section [style.display]="'grid'" [style.gap]="'0.75rem'">
                        <h4>Стратегия font</h4>
                        <app-icon-one-glyph-font />
                    </section>
                </div>
            </ng-template>
        </app-story-presets>
    `,
})
class TestRtIconOneGlyphComponent {}

export default {
    title: 'Atoms/Icon',
    component: TestRtIconOneGlyphComponent,
    parameters: {
        controls: { disable: true },
    },
} as Meta<TestRtIconOneGlyphComponent>;

/** Один глиф `history` в значке, кнопках, теге, полях и заглушке при стратегиях map-first и font. */
export const OneGlyph: StoryObj<TestRtIconOneGlyphComponent> = {};
