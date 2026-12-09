import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryRowComponent } from '../../../../../showcase/story-row.component';
import { StoryPresetsComponent } from '../../../../../showcase/story-presets.component';
import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { RtTabDirective } from '../../rt-tab.directive';
import { RtTabsComponent } from '../../rt-tabs.component';
import { IRtTabs } from '../../rt-tabs.model';
import { TestRtTabsLiveComponent } from './test-tabs-live.component';

/** Какую матрицу рисовать: у каждой оси своя история, и выбирает её этот вход. */
export type TTabsMatrixPart =
    | 'direction'
    | 'title'
    | 'tabState'
    | 'stretch'
    | 'edges'
    | 'scrollArrows'
    | 'compactArrows'
    | 'closable'
    | 'iconOnly'
    | 'iconBadge'
    | 'headerOnly'
    | 'presets'
    | 'themes';

/**
 * Матрицы состояний `rt-tabs` и `[rtTab]` для витрины.
 *
 * Вкладки объявляются разметкой, а не входом-набором, поэтому ось «состояние вкладки» показана
 * одной полосой, где стоят все виды сразу: обычная, активная, отключённая, с ошибкой, со
 * значком. Порознь их не сравнить — вид вкладки читается только рядом с соседями.
 *
 * Скрытая вкладка показана там же отсутствием: `hidden` убирает её из полосы вовсе, и ячейки
 * под неё нет — это и есть её вид.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-tabs-matrix',
    template: `
        @switch (part) {
            @case ('direction') {
                <app-story-presets caption="Раскладка в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="directions" [itemLabel]="directionLabel">
                            <ng-template let-direction>
                                <rt-tabs activeId="overview" [direction]="direction">
                                    <ng-template rtTab="overview" label="Обзор">Сводка по договору</ng-template>
                                    <ng-template rtTab="members" label="Участники">Список участников</ng-template>
                                    <ng-template rtTab="history" label="История">Журнал изменений</ng-template>
                                </rt-tabs>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('title') {
                <app-story-presets caption="Заголовок вкладки в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="titles">
                            <ng-template let-title>
                                @switch (title) {
                                    @case ('только подпись') {
                                        <rt-tabs activeId="a">
                                            <ng-template rtTab="a" label="Обзор">Содержимое</ng-template>
                                            <ng-template rtTab="b" label="Участники">Содержимое</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('с иконкой') {
                                        <rt-tabs activeId="a">
                                            <ng-template rtTab="a" label="Обзор" glyph="ico-listing">Содержимое</ng-template>
                                            <ng-template rtTab="b" label="Участники" glyph="ico-users">Содержимое</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('со значком') {
                                        <rt-tabs activeId="a">
                                            <ng-template rtTab="a" label="Обзор" [badge]="3">Содержимое</ng-template>
                                            <ng-template rtTab="b" label="Участники" badge="99+">Содержимое</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('иконка и значок') {
                                        <rt-tabs activeId="a">
                                            <ng-template rtTab="a" label="Обзор" glyph="ico-listing" [badge]="3">Содержимое</ng-template>
                                            <ng-template rtTab="b" label="Задачи" glyph="list" iconColor="warning" badge="12">
                                                Содержимое
                                            </ng-template>
                                        </rt-tabs>
                                    }
                                }
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('tabState') {
                <app-story-presets caption="Состояния вкладок в обоих наборах">
                    <ng-template>
                        <div style="width: 34rem">
                            <rt-tabs activeId="active">
                                <ng-template rtTab="active" label="Активная">Содержимое активной вкладки</ng-template>
                                <ng-template rtTab="plain" label="Обычная">Содержимое</ng-template>
                                <ng-template rtTab="off" disabled label="Отключённая">Сюда не попасть</ng-template>
                                <ng-template rtTab="bad" invalid label="С ошибкой" invalidMessage="Не заполнено два поля">
                                    Содержимое
                                </ng-template>
                                <ng-template rtTab="badge" label="Со значком" [badge]="7">Содержимое</ng-template>
                                <ng-template rtTab="gone" hidden label="Скрытая — её в полосе нет">Содержимое</ng-template>
                            </rt-tabs>
                        </div>
                    </ng-template>
                </app-story-presets>
            }

            @case ('stretch') {
                <app-story-presets caption="Растяжение по ширине в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="stretches" [itemLabel]="stretchLabel">
                            <ng-template let-value>
                                <rt-tabs activeId="a" [stretch]="value">
                                    <ng-template rtTab="a" label="Обзор">Содержимое</ng-template>
                                    <ng-template rtTab="b" label="Участники">Содержимое</ng-template>
                                    <ng-template rtTab="c" label="История">Содержимое</ng-template>
                                </rt-tabs>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('edges') {
                <app-story-presets caption="Края в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="edges">
                            <ng-template let-edge>
                                @switch (edge) {
                                    @case ('ни одной вкладки') {
                                        <rt-tabs />
                                    }
                                    @case ('одна вкладка') {
                                        <rt-tabs activeId="only">
                                            <ng-template rtTab="only" label="Обзор">Содержимое</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('неизвестный activeId') {
                                        <rt-tabs activeId="нет-такой">
                                            <ng-template rtTab="a" label="Обзор">Откат на первую доступную</ng-template>
                                            <ng-template rtTab="b" label="Участники">Содержимое</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('активная отключена') {
                                        <rt-tabs activeId="off">
                                            <ng-template rtTab="off" disabled label="Отключённая">Активной стать не может</ng-template>
                                            <ng-template rtTab="b" label="Участники">Содержимое</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('вкладок больше ширины') {
                                        <rt-tabs activeId="t1">
                                            @for (index of many; track index) {
                                                <ng-template [rtTab]="'t' + index" [label]="'Раздел ' + index">Содержимое</ng-template>
                                            }
                                        </rt-tabs>
                                    }
                                }
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('scrollArrows') {
                <app-story-presets caption="Стрелки прокрутки переполненной полосы в обоих наборах: поверх вкладок и в своих местах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="arrowPlacements">
                            <ng-template let-placement>
                                <!-- Ширину держит коробка: ячейка ряда — гибкий узел, и полоса в ней встаёт во всю длину
                                     вкладок, вылезая за половину, — переполнения, ради которого стрелки, тогда нет. -->
                                <div style="width: 24rem">
                                    <rt-tabs activeId="t1" [scrollArrows]="placement">
                                        @for (index of many; track index) {
                                            <ng-template [rtTab]="'t' + index" [label]="'Раздел ' + index">Содержимое</ng-template>
                                        }
                                    </rt-tabs>
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('compactArrows') {
                <app-story-presets caption="Компактные стрелки (arrowLook=compact): кнопка 24 поверх гаснущего края и в своих местах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="arrowPlacements">
                            <ng-template let-placement>
                                <div style="width: 24rem">
                                    <rt-tabs activeId="t1" arrowLook="compact" [scrollArrows]="placement">
                                        @for (index of many; track index) {
                                            <ng-template [rtTab]="'t' + index" [label]="'Раздел ' + index">Содержимое</ng-template>
                                        }
                                    </rt-tabs>
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('closable') {
                <app-story-presets caption="Закрываемые вкладки в обоих наборах: крестик или Delete на вкладке в фокусе">
                    <ng-template>
                        <app-tabs-live kind="closable" />
                    </ng-template>
                </app-story-presets>
            }

            @case ('iconOnly') {
                <app-story-presets caption="Вкладки из значка Material с подсказкой; отключённая объясняет, почему">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="iconCases">
                            <ng-template let-iconCase>
                                @switch (iconCase) {
                                    @case ('glyph и подсказка') {
                                        <rt-tabs activeId="home">
                                            <ng-template rtTab="home" glyph="home" tooltip="Главная">Главная</ng-template>
                                            <ng-template rtTab="person" glyph="user" tooltip="Профиль">Профиль</ng-template>
                                            <ng-template rtTab="search" glyph="search" tooltip="Поиск">Поиск</ng-template>
                                            <ng-template rtTab="settings" glyph="cog" tooltip="Настройки" disabled>Настройки</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('glyph и подпись') {
                                        <rt-tabs activeId="home">
                                            <ng-template rtTab="home" glyph="home" label="Главная">Главная</ng-template>
                                            <ng-template rtTab="person" glyph="user" label="Профиль">Профиль</ng-template>
                                            <ng-template
                                                rtTab="settings"
                                                glyph="cog"
                                                label="Настройки"
                                                disabled
                                                tooltip="Нужны права администратора">
                                                Настройки
                                            </ng-template>
                                        </rt-tabs>
                                    }
                                }
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('iconBadge') {
                <!-- Рисунки кита: заливку iconFill берёт материальный набор, свой рисует значок одним рисунком. -->
                <app-story-presets caption="Заливка иконки и бейдж над её углом в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="40rem" [items]="iconBadgeCases">
                            <ng-template let-iconBadgeCase>
                                @switch (iconBadgeCase) {
                                    @case ('иконки контурные') {
                                        <rt-tabs activeId="fav">
                                            <ng-template rtTab="fav" glyph="star" label="Избранное">Избранное</ng-template>
                                            <ng-template rtTab="marks" glyph="bookmark" label="Метки">Метки</ng-template>
                                            <ng-template rtTab="flags" glyph="flag" label="Флаги">Флаги</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('iconFill') {
                                        <rt-tabs activeId="fav">
                                            <ng-template rtTab="fav" glyph="star" iconFill label="Избранное">Избранное</ng-template>
                                            <ng-template rtTab="marks" glyph="bookmark" label="Метки">Метки</ng-template>
                                            <ng-template rtTab="flags" glyph="flag" iconFill label="Флаги">Флаги</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('бейдж после подписи') {
                                        <rt-tabs activeId="fav">
                                            <ng-template rtTab="fav" glyph="star" label="Избранное" [badge]="3">Избранное</ng-template>
                                            <ng-template rtTab="marks" glyph="bookmark" label="Метки" [badge]="12">Метки</ng-template>
                                            <ng-template rtTab="flags" glyph="flag" label="Флаги">Флаги</ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('бейдж над иконкой') {
                                        <rt-tabs activeId="fav">
                                            <ng-template rtTab="fav" glyph="star" label="Избранное" badgePosition="overlay" [badge]="3">
                                                Избранное
                                            </ng-template>
                                            <ng-template rtTab="marks" glyph="bookmark" label="Метки" badgePosition="overlay" [badge]="12">
                                                Метки
                                            </ng-template>
                                            <ng-template rtTab="flags" glyph="flag" label="Флаги">Флаги</ng-template>
                                            <ng-template rtTab="plain" label="Без иконки" badgePosition="overlay" [badge]="5">
                                                Без иконки
                                            </ng-template>
                                        </rt-tabs>
                                    }
                                    @case ('только иконка') {
                                        <rt-tabs activeId="fav">
                                            <ng-template rtTab="fav" glyph="star" tooltip="Избранное" badgePosition="overlay" [badge]="3">
                                                Избранное
                                            </ng-template>
                                            <ng-template
                                                rtTab="marks"
                                                glyph="bookmark"
                                                tooltip="Метки"
                                                badgePosition="overlay"
                                                [badge]="12">
                                                Метки
                                            </ng-template>
                                            <ng-template rtTab="flags" glyph="flag" tooltip="Флаги">Флаги</ng-template>
                                        </rt-tabs>
                                    }
                                }
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('headerOnly') {
                <app-story-presets caption="Только полоса: вкладки в середине панели, без своей панели содержимого">
                    <ng-template>
                        <app-tabs-live kind="headerOnly" />
                    </ng-template>
                </app-story-presets>
            }

            @case ('presets') {
                <app-story-presets caption="Вкладки в обоих наборах">
                    <ng-template>
                        <div style="width: 24rem">
                            <rt-tabs activeId="a">
                                <ng-template rtTab="a" label="Обзор" glyph="ico-listing">Содержимое</ng-template>
                                <ng-template rtTab="b" label="Участники" [badge]="3">Содержимое</ng-template>
                                <ng-template rtTab="c" disabled label="Отключённая">Содержимое</ng-template>
                            </rt-tabs>
                        </div>
                    </ng-template>
                </app-story-presets>
            }

            @case ('themes') {
                <app-story-presets caption="Вкладки в обеих темах в обоих наборах">
                    <ng-template>
                        <app-story-themes>
                            <ng-template>
                                <div style="width: 24rem">
                                    <rt-tabs activeId="a">
                                        <ng-template rtTab="a" label="Обзор" glyph="ico-listing">Содержимое</ng-template>
                                        <ng-template rtTab="b" label="Участники" [badge]="3">Содержимое</ng-template>
                                        <ng-template rtTab="c" disabled label="Отключённая">Содержимое</ng-template>
                                    </rt-tabs>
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
        RtTabsComponent,

        // directives
        RtTabDirective,

        // showcase
        StoryPresetsComponent,
        StoryRowComponent,
        StoryThemesComponent,
        TestRtTabsLiveComponent,
    ],
})
export class TestRtTabsMatrixComponent {
    public part: TTabsMatrixPart = 'direction';

    public readonly directions: readonly string[] = ['horizontal', 'vertical'];
    public readonly titles: readonly string[] = ['только подпись', 'с иконкой', 'со значком', 'иконка и значок'];
    public readonly stretches: readonly boolean[] = [false, true];
    public readonly edges: readonly string[] = [
        'ни одной вкладки',
        'одна вкладка',
        'неизвестный activeId',
        'активная отключена',
        'вкладок больше ширины',
    ];

    public readonly iconCases: readonly string[] = ['glyph и подсказка', 'glyph и подпись'];

    /** Полосы кадра RT-2995 в его порядке: заливка иконки, затем бейдж после подписи и над иконкой. */
    public readonly iconBadgeCases: readonly string[] = [
        'иконки контурные',
        'iconFill',
        'бейдж после подписи',
        'бейдж над иконкой',
        'только иконка',
    ];

    /** Где стоят стрелки прокрутки: поверх вкладок и в своих местах по краям. */
    public readonly arrowPlacements: readonly IRtTabs.ScrollArrows[] = ['overlay', 'inline'];

    /** Полоса, не влезающая в ширину: показывает стрелки прокрутки по краям. */
    public readonly many: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8];

    public readonly directionLabel: (value: string) => string = (value: string): string =>
        value === 'horizontal' ? 'горизонтальная' : 'вертикальная';

    public readonly stretchLabel: (value: boolean) => string = (value: boolean): string =>
        value ? 'stretch — во всю ширину' : 'по содержимому';
}
