import { ChangeDetectionStrategy, Component } from '@angular/core';

import { STORY_TRIGGER_ATTRIBUTE } from '../../../../../showcase/story-overlay';
import { StoryPresetsComponent } from '../../../../../showcase/story-presets.component';
import { StoryRowComponent } from '../../../../../showcase/story-row.component';
import { IStoryState, STORY_STATES, storyStateLabel } from '../../../../../showcase/story-states';
import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { IRtIcon } from '../../../../models';
import { RtMenuItemComponent } from '../../rt-menu-item.component';
import { RtMenuContentDirective } from '../../rt-menu-content.directive';
import { RtMenuComponent } from '../../rt-menu.component';
import { IRtMenu } from '../../rt-menu.model';

/** Какую матрицу рисовать: у каждой оси своя история, и выбирает её этот вход. */
export type TMenuMatrixPart = 'trigger' | 'states' | 'themes' | 'panel';

/** Триггер: иконка и недоступность вместе — недоступный триггер меню не раскрывает. */
interface IMenuTriggerCase {
    readonly name: string;
    readonly icon: IRtIcon.Name;
    readonly disabled: boolean;
}

/**
 * Матрицы состояний `rt-menu` для витрины.
 *
 * **Открытая панель в истории ровно одна.** Панель меню лежит поверх страницы вместе с
 * прозрачным backdrop'ом, и жест по второму триггеру достаётся этому backdrop'у: первое меню
 * закрывается, второе не открывается. Поэтому сторона раскрытия показана двумя историями, а
 * виды пунктов — набором внутри одной панели.
 *
 * Панель уезжает в контейнер оверлеев CDK — за пределы блока истории, поэтому в светло-тёмной
 * паре стоит триггер, а цвет пунктов показывает пара в группе историй `Molecules/Navigation/MenuItem`.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-menu-matrix',
    template: `
        @switch (part) {
            @case ('trigger') {
                <app-story-presets caption="Триггер в обоих наборах">
                    <ng-template>
                        <app-story-row [items]="triggerCases" [itemLabel]="caseLabel">
                            <ng-template let-triggerCase>
                                <rt-menu [glyph]="triggerCase.icon" [disabled]="triggerCase.disabled" [ariaLabel]="triggerCase.name">
                                    <ng-template rtMenuContent>
                                        <rt-menu-item label="Открыть" glyph="ico-eye" />
                                    </ng-template>
                                </rt-menu>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('states') {
                <app-story-presets caption="Взаимодействие с триггером в обоих наборах">
                    <ng-template>
                        <app-story-row [items]="states" [itemLabel]="stateLabel">
                            <ng-template let-state>
                                <rt-menu ariaLabel="Действия" [attr.data-story-state]="state.state">
                                    <ng-template rtMenuContent>
                                        <rt-menu-item label="Открыть" glyph="ico-eye" />
                                    </ng-template>
                                </rt-menu>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('themes') {
                <app-story-presets caption="Триггер в обеих темах в обоих наборах">
                    <ng-template>
                        <app-story-themes>
                            <ng-template>
                                <rt-menu ariaLabel="Действия">
                                    <ng-template rtMenuContent>
                                        <rt-menu-item label="Открыть" glyph="ico-eye" />
                                    </ng-template>
                                </rt-menu>
                                <rt-menu glyph="ico-edit" ariaLabel="Правка">
                                    <ng-template rtMenuContent>
                                        <rt-menu-item label="Изменить" glyph="ico-edit" />
                                    </ng-template>
                                </rt-menu>
                                <rt-menu ariaLabel="Недоступно" [disabled]="true">
                                    <ng-template rtMenuContent>
                                        <rt-menu-item label="Открыть" glyph="ico-eye" />
                                    </ng-template>
                                </rt-menu>
                            </ng-template>
                        </app-story-themes>
                    </ng-template>
                </app-story-presets>
            }

            @case ('panel') {
                <div
                    class="app-menu-matrix__panel-slot"
                    [class.app-menu-matrix__panel-slot--end]="align === 'end'"
                    [class.rt-preset-material]="material">
                    <rt-menu ariaLabel="Действия со строкой" [align]="align" [size]="size" [attr.data-story-trigger]="triggerAttribute">
                        <ng-template rtMenuContent>
                            <rt-menu-item label="Открыть" glyph="ico-eye" />
                            <rt-menu-item label="Изменить" glyph="ico-edit" />
                            <rt-menu-item label="Скопировать" glyph="ico-copy" [disabled]="true" />
                            <rt-menu-item
                                label="Удалить"
                                glyph="ico-trash"
                                confirmMessage="Удалить запись? Действие необратимо."
                                confirmTitle="Удаление"
                                [danger]="true" />
                        </ng-template>
                    </rt-menu>
                </div>
            }
        }
    `,
    styles: `
        /* Панель лежит поверх страницы: без запаса снизу она вышла бы за нижний край окна.
           Правое выравнивание видно только тогда, когда триггеру есть куда прижаться. */
        .app-menu-matrix__panel-slot {
            display: flex;
            padding-bottom: 16rem;
        }

        .app-menu-matrix__panel-slot--end {
            justify-content: flex-end;
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtMenuComponent,
        RtMenuContentDirective,
        RtMenuItemComponent,

        // showcase

        StoryPresetsComponent,
        StoryRowComponent,
        StoryThemesComponent,
    ],
})
export class TestRtMenuMatrixComponent {
    public part: TMenuMatrixPart = 'trigger';
    public align: IRtMenu.Align = 'end';
    public size: IRtMenu.Size = 'md';
    /** Панель открывается из контейнера материального набора: размеры пункта различает только он. */
    public material: boolean = false;

    public readonly triggerAttribute: string = STORY_TRIGGER_ATTRIBUTE;
    public readonly states: readonly IStoryState[] = STORY_STATES;
    public readonly stateLabel: (value: IStoryState) => string = storyStateLabel;

    public readonly triggerCases: readonly IMenuTriggerCase[] = [
        { name: 'умолчание', icon: 'ellipsis-h', disabled: false },
        { name: 'своя иконка', icon: 'ico-edit', disabled: false },
        { name: 'недоступен', icon: 'ellipsis-h', disabled: true },
    ];

    /** Подпись случая: у всех наборов этой матрицы имя лежит в одном поле. */
    public readonly caseLabel: (value: { readonly name: string }) => string = (value: { readonly name: string }): string => value.name;
}
