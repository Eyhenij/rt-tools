import { ChangeDetectionStrategy, Component } from '@angular/core';

import { INotification } from '../../../../platform/notification.model';
import { StoryGridComponent } from '../../../../../showcase/story-grid.component';
import { StoryPresetsComponent } from '../../../../../showcase/story-presets.component';
import { StoryRowComponent } from '../../../../../showcase/story-row.component';
import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { RtToastComponent } from '../../rt-toast.component';
import { IRtToaster } from '../../rt-toaster.model';
import { TestRtToastRefreshComponent } from './test-toast-refresh.component';

/** Сообщение всплывающей подсказки — одно на все ячейки матрицы. */
const TOAST_MESSAGE: string = 'Договор сохранён';

/** Тёмная подложка и светлый текст — то, во что приложение перекрашивает тост ручками. */
const DARK_SURFACE: string = 'var(--rt-neutral-800)';
const INVERSE_TEXT: string = 'var(--rt-color-text-inverse)';

/** Какую матрицу рисовать: у каждой оси своя история, и выбирает её этот вход. */
export type TToastMatrixPart = 'severity' | 'parts' | 'actions' | 'edges' | 'options' | 'extras' | 'handles' | 'presets' | 'themes';

/**
 * Ничего не делающее действие: в витрине важен вид кнопки, а не её последствие.
 *
 * Плашки показаны с признаком взаимодействия: он держит таймер закрытия на паузе. Без него
 * нулевая длительность закрывает плашку в тот же кадр, в котором она появилась, — в разметке
 * она остаётся, но с признаком «удалена» и нулевой прозрачностью, и все ячейки матрицы
 * выходили пустыми при живой разметке.
 */
const noop: () => void = (): void => undefined;

/**
 * Матрицы состояний `rt-toast` для витрины.
 *
 * **Тосты показываются не входом, а шиной**: стопка `rt-toaster` подписана на шину уведомлений,
 * и других способов показать тост нет. Поэтому матрицы целятся в саму плашку — у неё входы
 * есть, и её вид можно показать без шины, стопки и таймеров.
 *
 * Важность перемножена с заливкой: `filled` меняет читаемость каждой палитры по-своему, и
 * расхождение видно только на этой паре.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-toast-matrix',
    template: `
        @switch (part) {
            @case ('severity') {
                <app-story-presets caption="Важность × заливка в обоих наборах">
                    <ng-template>
                        <app-story-grid slotWidth="22rem" [rows]="severities" [columns]="fills" [columnLabel]="fillLabel">
                            <ng-template let-severity let-filled="col">
                                <div style="position: relative; display: block; min-block-size: 5.5rem; width: 100%">
                                    <rt-toast
                                        [toast]="toastOf(severity, filled)"
                                        [index]="0"
                                        [totalToasts]="1"
                                        [heights]="heights"
                                        [expanded]="false"
                                        [interacting]="true"
                                        [visibleToasts]="3"
                                        [duration]="0" />
                                </div>
                            </ng-template>
                        </app-story-grid>
                    </ng-template>
                </app-story-presets>
            }

            @case ('parts') {
                <app-story-presets caption="Из чего собран в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="22rem" [items]="partCases" [itemLabel]="partLabel">
                            <ng-template let-item>
                                <div style="position: relative; display: block; min-block-size: 5.5rem; width: 100%">
                                    <rt-toast
                                        [toast]="item.toast"
                                        [index]="0"
                                        [totalToasts]="1"
                                        [heights]="heights"
                                        [expanded]="false"
                                        [interacting]="true"
                                        [visibleToasts]="3"
                                        [duration]="0" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('actions') {
                <app-story-presets caption="Кнопки действий в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="22rem" [items]="actionCases" [itemLabel]="partLabel">
                            <ng-template let-item>
                                <div style="position: relative; display: block; min-block-size: 5.5rem; width: 100%">
                                    <rt-toast
                                        [toast]="item.toast"
                                        [index]="0"
                                        [totalToasts]="1"
                                        [heights]="heights"
                                        [expanded]="false"
                                        [interacting]="true"
                                        [visibleToasts]="3"
                                        [duration]="0" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('edges') {
                <app-story-presets caption="Края в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="22rem" [items]="edgeCases" [itemLabel]="partLabel">
                            <ng-template let-item>
                                <div style="position: relative; display: block; min-block-size: 5.5rem; width: 100%">
                                    <rt-toast
                                        [toast]="item.toast"
                                        [index]="0"
                                        [totalToasts]="1"
                                        [heights]="heights"
                                        [expanded]="false"
                                        [interacting]="true"
                                        [visibleToasts]="3"
                                        [duration]="0" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('options') {
                <!-- Полоса срока стоит во всю ширину: плашка матрицы на паузе с первой отрисовки.
                     Как полоса сжимается, показывает Playground стопки. -->
                <app-story-presets caption="Свой значок, без значка и с полосой срока в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="22rem" [items]="optionCases" [itemLabel]="partLabel">
                            <ng-template let-item>
                                <div style="position: relative; display: block; min-block-size: 5.5rem; width: 100%">
                                    <rt-toast
                                        [toast]="item.toast"
                                        [index]="0"
                                        [totalToasts]="1"
                                        [heights]="heights"
                                        [expanded]="false"
                                        [interacting]="true"
                                        [visibleToasts]="3"
                                        [duration]="60000" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('extras') {
                <!-- Подробности здесь свёрнуты: раскрытые и живую долю показывает история Handle стопки. -->
                <app-story-presets caption="Живая доля, подробности и свой компонент в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="22rem" [items]="extraCases" [itemLabel]="partLabel">
                            <ng-template let-item>
                                <div style="position: relative; display: block; min-block-size: 7.5rem; width: 100%">
                                    <rt-toast
                                        [toast]="item.toast"
                                        [index]="0"
                                        [totalToasts]="1"
                                        [heights]="heights"
                                        [expanded]="false"
                                        [interacting]="true"
                                        [visibleToasts]="3"
                                        [duration]="60000" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('handles') {
                <!-- Ручки ставит приложение выше тоста — здесь их несёт ячейка, как нёс бы корень
                     страницы. Пары нет: ручки перекрашивают тост одинаково в обоих наборах. -->
                <app-story-grid slotWidth="22rem" [rows]="severities" [columns]="fills" [columnLabel]="fillLabel">
                    <ng-template let-severity let-filled="col">
                        <div style="position: relative; display: block; min-block-size: 5.5rem; width: 100%" [style]="handleStyle">
                            <rt-toast
                                [toast]="filled ? toastOf(severity, true) : actionToastOf(severity)"
                                [index]="0"
                                [totalToasts]="1"
                                [heights]="heights"
                                [expanded]="false"
                                [interacting]="true"
                                [visibleToasts]="3"
                                [duration]="0" />
                        </div>
                    </ng-template>
                </app-story-grid>
            }

            @case ('presets') {
                <app-story-presets caption="Плашки в обоих наборах">
                    <ng-template>
                        <div style="display: grid; gap: 0.5rem; width: 20rem">
                            @for (severity of severities; track severity) {
                                <div style="position: relative; display: block; min-block-size: 5.5rem; width: 100%">
                                    <rt-toast
                                        [toast]="toastOf(severity, false)"
                                        [index]="0"
                                        [totalToasts]="1"
                                        [heights]="heights"
                                        [expanded]="false"
                                        [interacting]="true"
                                        [visibleToasts]="3"
                                        [duration]="0" />
                                </div>
                            }
                        </div>
                    </ng-template>
                </app-story-presets>
            }

            @case ('themes') {
                <app-story-presets caption="Плашки в обеих темах в обоих наборах">
                    <ng-template>
                        <app-story-themes>
                            <ng-template>
                                <div style="display: grid; gap: 0.5rem; width: 20rem">
                                    @for (severity of severities; track severity) {
                                        <div style="position: relative; display: block; min-block-size: 5.5rem; width: 100%">
                                            <rt-toast
                                                [toast]="toastOf(severity, false)"
                                                [index]="0"
                                                [totalToasts]="1"
                                                [heights]="heights"
                                                [expanded]="false"
                                                [interacting]="true"
                                                [visibleToasts]="3"
                                                [duration]="0" />
                                        </div>
                                    }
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
        RtToastComponent,

        // showcase
        StoryGridComponent,
        StoryPresetsComponent,
        StoryRowComponent,
        StoryThemesComponent,
    ],
})
export class TestRtToastMatrixComponent {
    public part: TToastMatrixPart = 'severity';

    /**
     * Высоты соседей по стопке. Плашка требует их обязательным входом: по ним она считает своё
     * смещение. В матрице стопки нет — каждая ячейка показывает одиночную плашку, — и список
     * пуст. Ссылка на него общая: новый массив на каждой проверке менял бы вход без нужды.
     */
    public readonly heights: IRtToaster.Height[] = [];

    public readonly severities: readonly INotification.Severity[] = ['info', 'success', 'warning', 'danger'];
    public readonly fills: readonly boolean[] = [false, true];

    /** Из чего плашка собрана: всё, кроме сообщения, необязательно. */
    public readonly partCases: readonly { name: string; toast: IRtToaster.Toast }[] = [
        { name: 'только сообщение', toast: { id: 1, severity: 'info', message: TOAST_MESSAGE } },
        {
            name: 'с описанием',
            toast: {
                id: 2,
                severity: 'info',
                message: TOAST_MESSAGE,
                description: 'Изменения увидят все участники после обновления страницы.',
            },
        },
        {
            name: 'с надстрочником',
            toast: { id: 3, severity: 'info', message: TOAST_MESSAGE, meta: 'Иванов И. И. · 14 марта, 16:02' },
        },
        {
            name: 'всё вместе',
            toast: {
                id: 4,
                severity: 'info',
                message: TOAST_MESSAGE,
                meta: 'Иванов И. И. · 14 марта, 16:02',
                description: 'Изменения увидят все участники после обновления страницы.',
            },
        },
    ];

    public readonly actionCases: readonly { name: string; toast: IRtToaster.Toast }[] = [
        { name: 'без действий', toast: { id: 5, severity: 'warning', message: 'Черновик не сохранён' } },
        {
            name: 'одно действие',
            toast: { id: 6, severity: 'warning', message: 'Черновик не сохранён', action: { label: 'Сохранить', handler: noop } },
        },
        {
            name: 'два действия',
            toast: {
                id: 7,
                severity: 'danger',
                message: 'Не удалось отправить',
                action: { label: 'Повторить', handler: noop },
                secondaryAction: { label: 'Отменить', handler: noop },
            },
        },
    ];

    public readonly edgeCases: readonly { name: string; toast: IRtToaster.Toast }[] = [
        {
            name: 'длинное сообщение',
            toast: {
                id: 8,
                severity: 'info',
                message: 'Дополнительное соглашение номер четыре к договору от 14 марта 2024 года сохранено',
            },
        },
        {
            name: 'длинное описание',
            toast: {
                id: 9,
                severity: 'info',
                message: TOAST_MESSAGE,
                description:
                    'Изменения увидят все участники после обновления страницы. Уведомления о правке уйдут на почту, указанную в карточке организации.',
            },
        },
        { name: 'пустое сообщение', toast: { id: 10, severity: 'info', message: '' } },
    ];

    public readonly optionCases: readonly { name: string; toast: IRtToaster.Toast }[] = [
        { name: 'свой значок', toast: { id: 11, severity: 'info', message: 'Новое сообщение в чате', glyph: 'bell' } },
        { name: 'без значка', toast: { id: 12, severity: 'success', message: TOAST_MESSAGE, icon: null } },
        { name: 'с полосой срока', toast: { id: 13, severity: 'warning', message: 'Сессия скоро закончится', progress: true } },
        {
            name: 'залитый со своим значком',
            toast: { id: 14, severity: 'success', message: 'Оплата прошла', filled: true, glyph: 'star' },
        },
    ];

    public readonly extraCases: readonly { name: string; toast: IRtToaster.Toast }[] = [
        {
            name: 'живая доля',
            toast: { id: 31, severity: 'info', message: 'Обновление набора «Продажи»', progressValue: 64, duration: null },
        },
        {
            name: 'подробности',
            toast: {
                id: 32,
                severity: 'danger',
                message: 'Токен отчёта отклонён',
                description: 'Войдите заново, чтобы обновить доступ',
                details: 'HTTP 401 Unauthorized\nrequest-id: 7f3a-91c2',
                duration: null,
            },
        },
        {
            name: 'свой компонент',
            toast: {
                id: 33,
                severity: 'info',
                message: 'Обновление набора',
                component: TestRtToastRefreshComponent,
                data: { dataset: 'Гости' },
                duration: null,
            },
        },
    ];

    /** Ручки приложения: общие для обычного тоста и свои у каждой важности залитого. */
    public readonly handleStyle: Readonly<Record<string, string>> = {
        '--rt-toast-bg': DARK_SURFACE,
        '--rt-toast-color': INVERSE_TEXT,
        '--rt-toast-border-color': DARK_SURFACE,
        '--rt-toast-icon-color': INVERSE_TEXT,
        '--rt-toast-close-color': INVERSE_TEXT,
        '--rt-toast-action-color': 'var(--rt-color-action-success)',
        ...Object.fromEntries(
            this.severities.flatMap((severity: INotification.Severity): [string, string][] => [
                [`--rt-toast-filled-${severity}-bg`, `var(--rt-color-action-${severity})`],
                [`--rt-toast-filled-${severity}-color`, `var(--rt-color-action-on-${severity})`],
                [`--rt-toast-filled-${severity}-border-color`, `var(--rt-color-action-${severity})`],
            ])
        ),
    };

    public readonly fillLabel: (value: boolean) => string = (value: boolean): string => (value ? 'filled' : 'обычная');

    public readonly partLabel: (value: { name: string }) => string = (value: { name: string }): string => value.name;

    /** Обычная плашка с действием — на ней видна ручка заливки действия. */
    public actionToastOf(severity: INotification.Severity): IRtToaster.Toast {
        return { severity, id: 1, message: `Сообщение «${severity}»`, action: { label: 'Открыть', handler: noop } };
    }

    /** Плашка одной важности: заливка приходит признаком `filled` в самом тосте. */
    public toastOf(severity: INotification.Severity, filled: boolean): IRtToaster.Toast {
        return { severity, filled, id: 1, message: `Сообщение «${severity}»` };
    }
}
