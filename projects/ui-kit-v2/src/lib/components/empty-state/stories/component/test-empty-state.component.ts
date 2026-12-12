import { ChangeDetectionStrategy, Component } from '@angular/core';

import { RtButtonDirective } from '../../../button/rt-button.directive';
import { RtEmptyStateComponent } from '../../rt-empty-state.component';
import { IRtIcon } from '../../../../models';

/**
 * Демонстрационная обёртка для витрины: держит изменяемое состояние, на которое
 * Storybook вешает контролы. Входы кита сигнальные и извне не пишутся — поэтому
 * история целится сюда, а не в сам компонент. В пакет обёртка не уезжает.
 */
@Component({
    selector: 'app-empty-state',
    template: `
        <rt-empty-state
            [glyph]="icon"
            [title]="title"
            [description]="description"
            [danger]="danger"
            [framed]="framed"
            [dragHint]="dragHint">
            @if (action) {
                <button
                    rtButton
                    type="button"
                    appearance="outlined"
                    icon="ico-plus"
                    qa-dataid="empty-state-story-action"
                    [label]="action"></button>
            }
        </rt-empty-state>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtEmptyStateComponent,
        // directives
        RtButtonDirective,
    ],
})
export class TestRtEmptyStateComponent {
    public icon: IRtIcon.Name | null = null;
    public title: string = 'Заголовок';
    public description: string | null = 'Пояснение к полю';
    public danger: boolean = false;
    public framed: boolean = false;
    public dragHint: boolean = false;
    /** Подпись кнопки действия; `null` — без действия. */
    public action: string | null = null;
}
