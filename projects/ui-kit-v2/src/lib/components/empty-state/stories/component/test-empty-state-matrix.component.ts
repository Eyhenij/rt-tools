import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryRowComponent } from '../../../../../showcase/story-row.component';
import { StoryPresetsComponent } from '../../../../../showcase/story-presets.component';
import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { RtButtonDirective } from '../../../button/rt-button.directive';
import { RtEmptyStateComponent } from '../../rt-empty-state.component';

/** Заголовок пустого состояния — один на все ячейки матрицы. */
const EMPTY_TITLE: string = 'Файлов нет';
const EMPTY_DESCRIPTION: string = 'Прикрепите первый документ';

/** Какую матрицу рисовать: у каждой оси своя история, и выбирает её этот вход. */
export type TEmptyStateMatrixPart = 'parts' | 'slots' | 'frame' | 'presets' | 'themes';

/** Случай состава: какие из необязательных частей заполнены. */
interface IEmptyStatePartsCase {
    readonly name: string;
    readonly icon: 'folder' | null;
    readonly title: string;
    readonly description: string | null;
    /** Свойства блока на нём самом; не заданы — умолчания кита. */
    readonly style?: Readonly<Record<string, string>>;
}

/**
 * Матрицы `rt-empty-state` для витрины.
 *
 * Ось здесь — состав: каждая часть необязательна, и «заглушка без единого входа» — законное
 * состояние, а не вырожденный случай. Показывать это надо рядом составов, а не сеткой: части
 * друг на друга не влияют, они просто есть или нет.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-empty-state-matrix',
    template: `
        @switch (part) {
            @case ('parts') {
                <app-story-presets caption="Состав в обоих наборах">
                    <ng-template>
                        <app-story-row [items]="partsCases" [itemLabel]="partsCaseLabel">
                            <ng-template let-partsCase>
                                <rt-empty-state
                                    [glyph]="partsCase.icon"
                                    [title]="partsCase.title"
                                    [description]="partsCase.description"
                                    [style]="partsCase.style ?? {}" />
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('slots') {
                <app-story-presets caption="Слоты проекции в обоих наборах">
                    <ng-template>
                        <app-story-row [items]="slotCases">
                            <ng-template let-slotCase>
                                @switch (slotCase) {
                                    @case ('без проекции') {
                                        <rt-empty-state glyph="folder" title="Файлов нет" description="Прикрепите первый документ" />
                                    }
                                    @case ('действие') {
                                        <rt-empty-state glyph="folder" title="Файлов нет" description="Прикрепите первый документ">
                                            <button type="button" rtButton label="Прикрепить" aria-label="Прикрепить"></button>
                                        </rt-empty-state>
                                    }
                                    @case ('картинка и действие') {
                                        <rt-empty-state title="Файлов нет" description="Прикрепите первый документ">
                                            <img rtEmptyIllustration alt="" width="96" height="72" [src]="illustration" />
                                            <button type="button" rtButton label="Прикрепить" aria-label="Прикрепить"></button>
                                        </rt-empty-state>
                                    }
                                }
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('frame') {
                <app-story-presets caption="Рамка зоны загрузки в обоих наборах">
                    <ng-template>
                        <app-story-row [items]="frameCases">
                            <ng-template let-frameCase>
                                <rt-empty-state glyph="cloud-upload" title="Перетащите файл сюда или" [framed]="frameCase === 'framed'">
                                    <button
                                        type="button"
                                        rtButton
                                        appearance="outlined"
                                        label="Выбрать файл"
                                        aria-label="Выбрать файл"></button>
                                </rt-empty-state>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('presets') {
                <app-story-presets caption="Заглушка в обоих наборах">
                    <ng-template>
                        <rt-empty-state glyph="folder" title="Файлов нет" description="Прикрепите первый документ" />
                    </ng-template>
                </app-story-presets>
            }

            @case ('themes') {
                <app-story-presets caption="Заглушка в обеих темах в обоих наборах">
                    <ng-template>
                        <app-story-themes>
                            <ng-template>
                                <rt-empty-state glyph="folder" title="Файлов нет" description="Прикрепите первый документ" />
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
        RtEmptyStateComponent,

        // directives
        RtButtonDirective,

        // showcase
        StoryPresetsComponent,
        StoryRowComponent,
        StoryThemesComponent,
    ],
})
export class TestRtEmptyStateMatrixComponent {
    public part: TEmptyStateMatrixPart = 'parts';

    /** Картинку витрина рисует своей заглушкой: своих иллюстраций кит не везёт. */
    public readonly illustration: string =
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 72'%3E%3Crect width='96' height='72' rx='8' fill='%23cbd5e1'/%3E%3C/svg%3E";

    public readonly partsCases: readonly IEmptyStatePartsCase[] = [
        { name: 'всё сразу', icon: 'folder', title: EMPTY_TITLE, description: EMPTY_DESCRIPTION },
        { name: 'без описания', icon: 'folder', title: EMPTY_TITLE, description: null },
        { name: 'без иконки', icon: null, title: EMPTY_TITLE, description: EMPTY_DESCRIPTION },
        { name: 'только заголовок', icon: null, title: EMPTY_TITLE, description: null },
        { name: 'без единого входа', icon: null, title: '', description: null },
        {
            name: 'свои поля и зазоры',
            icon: 'folder',
            title: '',
            description: EMPTY_DESCRIPTION,
            style: {
                '--rt-empty-state-padding': 'var(--rt-space-2xs) 0',
                '--rt-empty-state-gap': 'var(--rt-space-md)',
                '--rt-empty-state-icon-offset': '0',
                '--rt-empty-state-description-line-height': 'var(--rt-size-5)',
            },
        },
    ];

    public readonly slotCases: readonly string[] = ['без проекции', 'действие', 'картинка и действие'];

    public readonly frameCases: readonly string[] = ['без рамки', 'framed'];

    public readonly partsCaseLabel: (value: IEmptyStatePartsCase) => string = (value: IEmptyStatePartsCase): string => value.name;
}
