import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryGridComponent } from '../../../../../showcase/story-grid.component';
import { StoryPresetsComponent } from '../../../../../showcase/story-presets.component';
import { StoryRowComponent } from '../../../../../showcase/story-row.component';
import { IStoryState, STORY_STATES, storyStateLabel } from '../../../../../showcase/story-states';
import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { RtIconButtonComponent } from '../../../icon-button/rt-icon-button.component';
import { RtKbdComponent } from '../../kbd/rt-kbd.component';
import { RtButtonDirective } from '../../rt-button.directive';
import { RT_RADIUS_STEPS, TRtRadius } from '../../../radius/rt-radius.model';
import { IButton } from '../../rt-button.model';

/** Какую матрицу рисовать: у каждой оси своя история, и выбирает её этот вход. */
export type TButtonMatrixPart =
    | 'appearance'
    | 'disabled'
    | 'pressed'
    | 'size'
    | 'icon'
    | 'shortcut'
    | 'radius'
    | 'loading'
    | 'loading-label'
    | 'states'
    | 'presets'
    | 'themes'
    | 'focus-origin'
    | 'icon-only'
    | 'icon-only-states';

/** Состояние кнопки без подписи: взаимодействие из общего набора витрины, отключение и загрузка. */
interface IButtonStateCase {
    readonly name: string;
    readonly state: string | null;
    readonly disabled: boolean;
    readonly loading: boolean;
}

/** Случай иконки — не значение оси, а различимая комбинация подписи и стороны. */
interface IButtonIconCase {
    readonly name: string;
    readonly label: string | null;
    readonly icon: string | null;
    readonly iconPos: IButton.IconPos;
}

/**
 * Матрицы состояний `[rtButton]` для витрины.
 *
 * Перемножены только оси, которые влияют друг на друга: палитра с внешним видом (у `text`
 * и `outlined` цвет уходит в подпись и контур, а не в заливку) и палитра с отключённостью.
 * Размер, скругление и позиция иконки от палитры не зависят — они идут рядами.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-button-matrix',
    template: `
        @switch (part) {
            @case ('appearance') {
                <app-story-presets caption="Палитра × внешний вид в обоих наборах">
                    <ng-template>
                        <app-story-grid [rows]="themes" [columns]="appearances">
                            <ng-template let-theme let-appearance="col">
                                <button
                                    type="button"
                                    rtButton
                                    [attr.aria-label]="theme"
                                    [label]="theme"
                                    [theme]="theme"
                                    [appearance]="appearance"></button>
                            </ng-template>
                        </app-story-grid>
                    </ng-template>
                </app-story-presets>
            }

            @case ('disabled') {
                <app-story-presets caption="Палитра × отключённость в обоих наборах">
                    <ng-template>
                        <app-story-grid [rows]="themes" [columns]="appearances">
                            <ng-template let-theme let-appearance="col">
                                <button
                                    type="button"
                                    rtButton
                                    disabled
                                    [attr.aria-label]="theme"
                                    [label]="theme"
                                    [theme]="theme"
                                    [appearance]="appearance"></button>
                            </ng-template>
                        </app-story-grid>
                    </ng-template>
                </app-story-presets>
            }

            @case ('pressed') {
                <app-story-presets caption="Оформление × положение в обоих наборах">
                    <ng-template>
                        <app-story-grid [rows]="appearances" [columns]="pressedCases" [columnLabel]="pressedLabel">
                            <ng-template let-appearance let-pressedCase="col">
                                <button
                                    type="button"
                                    rtButton
                                    [attr.aria-label]="appearance"
                                    [label]="appearance"
                                    [appearance]="appearance"
                                    [pressed]="pressedCase.value"></button>
                            </ng-template>
                        </app-story-grid>
                    </ng-template>
                </app-story-presets>
            }

            @case ('size') {
                <app-story-presets caption="Размер × внешний вид в обоих наборах">
                    <ng-template>
                        <app-story-grid [rows]="sizes" [columns]="appearances">
                            <ng-template let-size let-appearance="col">
                                <button
                                    type="button"
                                    rtButton
                                    label="Сохранить"
                                    aria-label="Сохранить"
                                    [size]="size"
                                    [appearance]="appearance"></button>
                            </ng-template>
                        </app-story-grid>
                    </ng-template>
                </app-story-presets>
            }

            @case ('icon') {
                <app-story-presets caption="Иконка в обоих наборах">
                    <ng-template>
                        <app-story-row [items]="iconCases" [itemLabel]="iconCaseLabel">
                            <ng-template let-iconCase>
                                <button
                                    type="button"
                                    rtButton
                                    [attr.aria-label]="iconCase.name"
                                    [label]="iconCase.label"
                                    [icon]="iconCase.icon"
                                    [iconPos]="iconCase.iconPos"></button>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('radius') {
                <app-story-presets caption="Шаги скругления в обоих наборах">
                    <ng-template>
                        <app-story-row [items]="radii" [itemLabel]="radiusLabel">
                            <ng-template let-value>
                                <button type="button" rtButton label="Сохранить" aria-label="Сохранить" [radius]="value"></button>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('loading') {
                <app-story-presets caption="Загрузка в обоих наборах">
                    <ng-template>
                        <app-story-row [items]="appearances">
                            <ng-template let-appearance>
                                <button
                                    type="button"
                                    rtButton
                                    loading
                                    label="Сохранение…"
                                    aria-label="Сохранение"
                                    [appearance]="appearance"></button>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('loading-label') {
                <app-story-presets caption="Подпись в загрузке × загрузка в обоих наборах">
                    <ng-template>
                        <app-story-grid [rows]="loadingLabels" [columns]="loadingStates" [columnLabel]="loadingStateLabel">
                            <ng-template let-mode let-busy="col">
                                <button
                                    type="button"
                                    rtButton
                                    icon="check"
                                    label="Сохранить изменения"
                                    aria-label="Сохранить изменения"
                                    [loading]="busy"
                                    [loadingLabel]="mode"></button>
                            </ng-template>
                        </app-story-grid>
                    </ng-template>
                </app-story-presets>
            }

            @case ('states') {
                <app-story-presets caption="Взаимодействие и отключение в обоих наборах">
                    <ng-template>
                        <app-story-row caption="Взаимодействие" [items]="states" [itemLabel]="stateLabel">
                            <ng-template let-state>
                                <button
                                    type="button"
                                    rtButton
                                    label="Сохранить"
                                    aria-label="Сохранить"
                                    [attr.data-story-state]="state.state"></button>
                            </ng-template>
                        </app-story-row>

                        <app-story-row caption="Отключение" [items]="appearances">
                            <ng-template let-appearance>
                                <button
                                    type="button"
                                    rtButton
                                    disabled
                                    label="Отключена"
                                    aria-label="Отключена"
                                    [appearance]="appearance"></button>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('icon-only') {
                <app-story-presets caption="Только значок: палитра × размер у каждого вида в обоих наборах">
                    <ng-template>
                        @for (appearance of appearances; track appearance) {
                            <app-story-grid [caption]="appearance" [rows]="themes" [columns]="sizes">
                                <ng-template let-theme let-size="col">
                                    <button
                                        type="button"
                                        rtButton
                                        icon="ico-plus"
                                        aria-label="Добавить"
                                        [appearance]="appearance"
                                        [theme]="theme"
                                        [size]="size"></button>
                                </ng-template>
                            </app-story-grid>
                        }
                    </ng-template>
                </app-story-presets>
            }

            @case ('icon-only-states') {
                <app-story-presets caption="Только значок: вид × состояние в обоих наборах">
                    <ng-template>
                        <app-story-grid [rows]="appearances" [columns]="iconOnlyStates" [columnLabel]="iconOnlyStateLabel">
                            <ng-template let-appearance let-stateCase="col">
                                <button
                                    type="button"
                                    rtButton
                                    icon="ico-plus"
                                    aria-label="Добавить"
                                    theme="secondary"
                                    size="sm"
                                    [appearance]="appearance"
                                    [disabled]="stateCase.disabled"
                                    [loading]="stateCase.loading"
                                    [attr.data-story-state]="stateCase.state"></button>
                            </ng-template>
                        </app-story-grid>
                    </ng-template>
                </app-story-presets>
            }

            @case ('focus-origin') {
                <!--
                    Кнопка слева переводит фокус на соседнюю из кода — как окно, открытое кликом,
                    фокусирует свою кнопку. Мышью кольца у соседней нет, с клавиатуры (Tab, Enter) —
                    есть. Вторая строка — то же для кнопки-иконки.
                -->
                <app-story-presets caption="Фокус из кода после мыши и после клавиатуры в обоих наборах">
                    <ng-template>
                        <app-story-row caption="Кнопка" [items]="focusOriginCases">
                            <ng-template>
                                <button
                                    type="button"
                                    rtButton
                                    qa-dataid="story-focus-trigger"
                                    label="Открыть окно"
                                    appearance="outlined"
                                    (click)="discard.focus()"></button>
                                <button
                                    #discard
                                    type="button"
                                    rtButton
                                    qa-dataid="story-focus-target"
                                    label="Отменить изменения"
                                    appearance="text"></button>
                            </ng-template>
                        </app-story-row>

                        <app-story-row caption="Кнопка-иконка" [items]="focusOriginCases">
                            <ng-template>
                                <button
                                    type="button"
                                    rtButton
                                    qa-dataid="story-focus-icon-trigger"
                                    label="Открыть окно"
                                    appearance="outlined"
                                    (click)="closeBox.querySelector('button')?.focus()"></button>
                                <span #closeBox>
                                    <rt-icon-button qa-dataid="story-focus-icon-target" icon="ico-close" ariaLabel="Закрыть" />
                                </span>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('presets') {
                <app-story-presets caption="Взаимодействие по видам оформления в обоих наборах">
                    <ng-template>
                        @for (appearance of appearances; track appearance) {
                            <app-story-row [caption]="appearance" [items]="states" [itemLabel]="stateLabel">
                                <ng-template let-state>
                                    <button
                                        type="button"
                                        rtButton
                                        label="Сохранить"
                                        aria-label="Сохранить"
                                        [appearance]="appearance"
                                        [attr.data-story-state]="state.state"></button>
                                </ng-template>
                            </app-story-row>
                        }
                    </ng-template>
                </app-story-presets>
            }

            @case ('shortcut') {
                <app-story-themes caption="Знак клавиши справа от подписи: название и значок, в обеих темах">
                    <ng-template>
                        <app-story-grid [rows]="shortcutThemes" [columns]="appearances">
                            <ng-template let-theme let-appearance="col">
                                <button
                                    type="button"
                                    rtButton
                                    size="sm"
                                    aria-keyshortcuts="Escape"
                                    [attr.aria-label]="theme + ' ' + appearance"
                                    [label]="theme === 'secondary' ? 'Отмена' : 'Сохранить'"
                                    [theme]="theme"
                                    [appearance]="appearance">
                                    @if (theme === 'secondary') {
                                        <rt-kbd key="Esc" />
                                    } @else {
                                        <rt-kbd icon="enter" />
                                    }
                                </button>
                            </ng-template>
                        </app-story-grid>
                    </ng-template>
                </app-story-themes>
            }

            @case ('themes') {
                <app-story-presets caption="Палитра в обеих темах и обоих наборах">
                    <ng-template>
                        <app-story-themes>
                            <ng-template>
                                @for (theme of themes; track theme) {
                                    <button type="button" rtButton [attr.aria-label]="theme" [label]="theme" [theme]="theme"></button>
                                }
                            </ng-template>
                        </app-story-themes>
                    </ng-template>
                </app-story-presets>
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // directives
        RtButtonDirective,
        RtIconButtonComponent,
        RtKbdComponent,

        // showcase
        StoryGridComponent,
        StoryPresetsComponent,
        StoryRowComponent,
        StoryThemesComponent,
    ],
})
export class TestRtButtonMatrixComponent {
    public part: TButtonMatrixPart = 'appearance';

    /** Одна ячейка на строку: пара «кнопка, переводящая фокус, и кнопка, принимающая его». */
    public readonly focusOriginCases: readonly string[] = ['фокус из кода'];

    /** Строки — режим подписи, столбцы — покой и загрузка: у `hide` ширина в обоих столбцах одна. */
    public readonly loadingLabels: readonly IButton.LoadingLabel[] = ['keep', 'hide'];
    public readonly loadingStates: readonly boolean[] = [false, true];

    /**
     * Три положения кнопки: нажата, отжата и положения нет вовсе. Третье — не то же, что отжатое:
     * обычная кнопка о положении не говорит вспомогательным средствам ничего, а отжатая говорит,
     * что у неё есть второе положение.
     */
    public readonly pressedCases: ReadonlyArray<{ readonly label: string; readonly value: boolean | null }> = [
        { label: 'положения нет', value: null },
        { label: 'отжата', value: false },
        { label: 'нажата', value: true },
    ];

    public readonly themes: readonly IButton.Theme[] = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];
    public readonly shortcutThemes: readonly IButton.Theme[] = ['primary', 'secondary'];
    public readonly appearances: readonly IButton.Appearance[] = ['filled', 'outlined', 'text'];
    public readonly sizes: readonly IButton.Size[] = ['sm', 'md', 'lg', 'xl', '2xl'];
    public readonly radii: readonly (TRtRadius | null)[] = [null, ...RT_RADIUS_STEPS];
    public readonly states: readonly IStoryState[] = STORY_STATES;
    public readonly stateLabel: (value: IStoryState) => string = storyStateLabel;

    /** Иконка — не ось значений, а четыре различимых случая: без неё, слева, справа, без подписи. */
    public readonly iconCases: readonly IButtonIconCase[] = [
        { name: 'без иконки', label: 'Сохранить', icon: null, iconPos: 'left' },
        { name: 'слева', label: 'Скачать', icon: 'ico-download', iconPos: 'left' },
        { name: 'справа', label: 'Далее', icon: 'arrow-right', iconPos: 'right' },
        { name: 'без подписи', label: null, icon: 'pencil', iconPos: 'left' },
    ];

    /** Кнопка без подписи во всех состояниях: квадрат обязан держать сторону и в загрузке. */
    public readonly iconOnlyStates: readonly IButtonStateCase[] = [
        ...STORY_STATES.map((one: IStoryState): IButtonStateCase => ({
            name: one.name,
            state: one.state,
            disabled: false,
            loading: false,
        })),
        { name: 'отключена', state: null, disabled: true, loading: false },
        { name: 'загрузка', state: null, disabled: false, loading: true },
    ];

    public readonly iconOnlyStateLabel: (value: IButtonStateCase) => string = (value: IButtonStateCase): string => value.name;

    public readonly radiusLabel: (value: TRtRadius | null) => string = (value: TRtRadius | null): string => value ?? 'по умолчанию';

    public readonly iconCaseLabel: (value: IButtonIconCase) => string = (value: IButtonIconCase): string => value.name;

    public readonly pressedLabel: (value: { readonly label: string }) => string = (value: { readonly label: string }): string =>
        value.label;

    public readonly loadingStateLabel: (value: boolean) => string = (value: boolean): string => (value ? 'загрузка' : 'покой');
}
