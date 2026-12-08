import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryRowComponent } from '../../../../../showcase/story-row.component';
import { StoryPresetsComponent } from '../../../../../showcase/story-presets.component';
import { IStoryState, STORY_STATES, storyStateLabel } from '../../../../../showcase/story-states';
import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { RtSectionNavComponent } from '../../rt-section-nav.component';
import { IRtSectionNav } from '../../rt-section-nav.model';

/** Какую матрицу рисовать: у каждой оси своя история, и выбирает её этот вход. */
export type TSectionNavMatrixPart = 'active' | 'length' | 'states' | 'edges' | 'presets' | 'themes';

/** Случай набора плиток: имя для подписи ячейки и сам набор. */
interface ISectionNavCase {
    readonly name: string;
    readonly items: readonly IRtSectionNav.Item[];
}

const ITEMS: readonly IRtSectionNav.Item[] = [
    { id: 'overview', glyph: 'ico-listing', label: 'Обзор', active: true },
    { id: 'members', glyph: 'ico-users', label: 'Участники', active: false },
    { id: 'settings', glyph: 'ico-settings', label: 'Настройки', active: false },
];

/**
 * Матрицы состояний `rt-section-nav` для витрины.
 *
 * Своя ось у компонента одна — активность плитки, — и приходит она снаружи, в самом наборе:
 * компонент состояния не держит. Поэтому ряды сложены из случаев: где стоит подсветка, сколько
 * плиток в наборе, что бывает на краях.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-section-nav-matrix',
    template: `
        @switch (part) {
            @case ('active') {
                <app-story-presets caption="Где стоит подсветка в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="18rem" [items]="actives" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <rt-section-nav [items]="item.items" />
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('length') {
                <app-story-presets caption="Длина набора в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="18rem" [items]="lengths" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <rt-section-nav [items]="item.items" />
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('states') {
                <app-story-presets caption="Взаимодействие в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="18rem" [items]="states" [itemLabel]="stateLabel">
                            <ng-template let-state>
                                <rt-section-nav [items]="itemsPlain" [attr.data-story-state]="state.state" />
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('edges') {
                <app-story-presets caption="Края в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="18rem" [items]="edges" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <rt-section-nav [items]="item.items" />
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('presets') {
                <app-story-presets caption="Навигация в обоих наборах">
                    <ng-template>
                        <div style="width: 18rem">
                            <rt-section-nav [items]="items" />
                        </div>
                    </ng-template>
                </app-story-presets>
            }

            @case ('themes') {
                <app-story-presets caption="Навигация в обеих темах в обоих наборах">
                    <ng-template>
                        <app-story-themes>
                            <ng-template>
                                <div style="width: 18rem">
                                    <rt-section-nav [items]="items" />
                                </div>
                            </ng-template>
                        </app-story-themes>
                    </ng-template>
                </app-story-presets>
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtSectionNavComponent,

        // showcase
        StoryPresetsComponent,
        StoryRowComponent,
        StoryThemesComponent,
    ],
})
export class TestRtSectionNavMatrixComponent {
    public part: TSectionNavMatrixPart = 'active';

    public readonly items: readonly IRtSectionNav.Item[] = ITEMS;

    /** Набор без подсветки: на нём показываются состояния указателя, чтобы активная не мешала. */
    public readonly itemsPlain: readonly IRtSectionNav.Item[] = ITEMS.map((item: IRtSectionNav.Item): IRtSectionNav.Item => ({
        ...item,
        active: false,
    }));

    public readonly states: readonly IStoryState[] = STORY_STATES;
    public readonly stateLabel: (value: IStoryState) => string = storyStateLabel;

    /** Активность приходит снаружи: нажатие только просит открыть раздел, подсветку двигает новый набор. */
    public readonly actives: readonly ISectionNavCase[] = [
        { name: 'первая плитка', items: ITEMS },
        {
            name: 'средняя плитка',
            items: ITEMS.map((item: IRtSectionNav.Item, index: number): IRtSectionNav.Item => ({ ...item, active: index === 1 })),
        },
        { name: 'ни одной активной', items: ITEMS.map((item: IRtSectionNav.Item): IRtSectionNav.Item => ({ ...item, active: false })) },
    ];

    public readonly lengths: readonly ISectionNavCase[] = [
        { name: 'одна плитка', items: ITEMS.slice(0, 1) },
        { name: 'три плитки', items: ITEMS },
        {
            name: 'пять плиток',
            items: [
                ...ITEMS,
                { id: 'billing', glyph: 'wallet', label: 'Оплата', active: false },
                { id: 'logs', glyph: 'list', label: 'Журнал', active: false },
            ],
        },
    ];

    public readonly edges: readonly ISectionNavCase[] = [
        { name: 'пустой набор', items: [] },
        {
            name: 'длинная подпись',
            items: [{ id: 'long', glyph: 'ico-settings', label: 'Настройки уведомлений и рассылок', active: true }],
        },
    ];

    public readonly caseLabel: (value: ISectionNavCase) => string = (value: ISectionNavCase): string => value.name;
}
