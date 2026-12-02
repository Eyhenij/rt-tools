import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryRowComponent } from '../../../../../showcase/story-row.component';
import { StoryPresetsComponent } from '../../../../../showcase/story-presets.component';
import { IStoryState, STORY_STATES, storyStateLabel } from '../../../../../showcase/story-states';
import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { RtNotificationsBellComponent } from '../../rt-notifications-bell.component';

/** Какую матрицу рисовать: у каждой оси своя история, и выбирает её этот вход. */
export type TNotificationsBellMatrixPart = 'unread' | 'icon' | 'states' | 'presets' | 'themes';

/**
 * Матрицы состояний `rt-notifications-bell` для витрины.
 *
 * Осей у колокольчика две: непрочитанное (видно ли точку) и значок — та же кнопка шапки с другим
 * значком, например кнопка помощника. Значок скрещён с непрочитанным: точка стоит за значком и
 * зависит от его ширины. Дальше — состояния указателя и пара тем.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-notifications-bell-matrix',
    template: `
        @switch (part) {
            @case ('unread') {
                <app-story-row caption="Непрочитанное" [items]="unreads" [itemLabel]="unreadLabel">
                    <ng-template let-value>
                        <rt-notifications-bell ariaLabel="Уведомления" unreadLabel="Есть непрочитанные" [unread]="value" />
                    </ng-template>
                </app-story-row>
            }

            @case ('icon') {
                <app-story-themes caption="Значок: колокольчик и помощник, с точкой и без">
                    <ng-template>
                        @for (icon of icons; track icon) {
                            <rt-notifications-bell ariaLabel="Кнопка шапки" [glyph]="icon" />
                            <rt-notifications-bell unread ariaLabel="Кнопка шапки" unreadLabel="Есть непрочитанные" [glyph]="icon" />
                        }
                    </ng-template>
                </app-story-themes>
            }

            @case ('states') {
                <app-story-row caption="Взаимодействие" [items]="states" [itemLabel]="stateLabel">
                    <ng-template let-state>
                        <rt-notifications-bell unread ariaLabel="Уведомления" [attr.data-story-state]="state.state" />
                    </ng-template>
                </app-story-row>
            }

            @case ('presets') {
                <app-story-presets caption="Колокольчик в обоих наборах">
                    <ng-template>
                        <rt-notifications-bell ariaLabel="Уведомления" />
                        <rt-notifications-bell unread ariaLabel="Уведомления" />
                    </ng-template>
                </app-story-presets>
            }

            @case ('themes') {
                <app-story-themes caption="Колокольчик в обеих темах">
                    <ng-template>
                        <rt-notifications-bell ariaLabel="Уведомления" />
                        <rt-notifications-bell unread ariaLabel="Уведомления" />
                    </ng-template>
                </app-story-themes>
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtNotificationsBellComponent,

        // showcase
        StoryPresetsComponent,
        StoryRowComponent,
        StoryThemesComponent,
    ],
})
export class TestRtNotificationsBellMatrixComponent {
    public part: TNotificationsBellMatrixPart = 'unread';

    public readonly unreads: readonly boolean[] = [false, true];

    /** Значки оси `icon`: умолчание и кнопка помощника. */
    public readonly icons: readonly string[] = ['bell', 'sparkle'];

    public readonly states: readonly IStoryState[] = STORY_STATES;
    public readonly stateLabel: (value: IStoryState) => string = storyStateLabel;

    public readonly unreadLabel: (value: boolean) => string = (value: boolean): string =>
        value ? 'есть непрочитанные — точка' : 'всё прочитано';
}
