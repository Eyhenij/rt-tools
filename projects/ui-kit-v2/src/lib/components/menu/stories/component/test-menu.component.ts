import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IRtIcon } from '../../../../models';
import { RtMenuItemComponent } from '../../rt-menu-item.component';
import { RtMenuContentDirective } from '../../rt-menu-content.directive';
import { RtMenuComponent } from '../../rt-menu.component';
import { IRtMenu } from '../../rt-menu.model';

/**
 * Демонстрационная обёртка для витрины: держит изменяемое состояние, на которое
 * Storybook вешает контролы. Входы кита сигнальные и извне не пишутся — поэтому
 * история целится сюда, а не в сам компонент. В пакет обёртка не уезжает.
 *
 * Пункты положены проекцией: без них меню раскрывалось пустой панелью — то есть показывало
 * отсутствие пунктов вместо меню.
 */
@Component({
    selector: 'app-menu',
    template: `
        <rt-menu [glyph]="icon" [ariaLabel]="ariaLabel" [align]="align" [disabled]="disabled" [sheet]="sheet">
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
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtMenuComponent,
        RtMenuContentDirective,
        RtMenuItemComponent,
    ],
})
export class TestRtMenuComponent {
    public icon: IRtIcon.Name = 'ellipsis-h';
    public ariaLabel: string = '';
    public align: IRtMenu.Align = 'end';
    public disabled: boolean = false;
    public sheet: boolean = true;
}
