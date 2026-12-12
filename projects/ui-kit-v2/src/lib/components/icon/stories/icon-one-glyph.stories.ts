import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Injector } from '@angular/core';
import { Meta, StoryObj } from '@storybook/angular';

import { StoryPresetsComponent } from '../../../../showcase/story-presets.component';
import { IRtIcon } from '../../../models';
import { RT_ICON_GLYPH_STRATEGY } from '../rt-icon-font.service';
import { TestRtIconOneGlyphPlacesComponent } from './component/test-icon-one-glyph-places.component';

/** Строка истории: стратегия значка и инжектор, который её даёт местам. */
interface IStrategyRow {
    readonly strategy: IRtIcon.GlyphStrategy;
    readonly injector: Injector;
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
    imports: [StoryPresetsComponent, NgComponentOutlet],
    template: `
        <app-story-presets caption="Один глиф в разных местах">
            <ng-template>
                <div [style.display]="'grid'" [style.gap]="'1.5rem'">
                    @for (row of rows; track row.strategy) {
                        <section [style.display]="'grid'" [style.gap]="'0.75rem'">
                            <h4>Стратегия {{ row.strategy }}</h4>
                            <ng-container *ngComponentOutlet="places; injector: row.injector" />
                        </section>
                    }
                </div>
            </ng-template>
        </app-story-presets>
    `,
})
class TestRtIconOneGlyphComponent {
    readonly #injector: Injector = inject(Injector);

    protected readonly places: typeof TestRtIconOneGlyphPlacesComponent = TestRtIconOneGlyphPlacesComponent;
    protected readonly rows: readonly IStrategyRow[] = (['map-first', 'font'] as const).map(
        (strategy: IRtIcon.GlyphStrategy): IStrategyRow => ({
            strategy,
            injector: Injector.create({ providers: [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: strategy }], parent: this.#injector }),
        })
    );
}

export default {
    title: 'Atoms/Icon',
    component: TestRtIconOneGlyphComponent,
    parameters: {
        controls: { disable: true },
    },
} as Meta<TestRtIconOneGlyphComponent>;

/** Один глиф `history` в значке, кнопках, теге, полях и заглушке при стратегиях map-first и font. */
export const OneGlyph: StoryObj<TestRtIconOneGlyphComponent> = {};
