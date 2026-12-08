import { ChangeDetectionStrategy, Component } from '@angular/core';

import { RtSplitButtonComponent } from '../../rt-split-button.component';
import { IRtSplitButton } from '../../rt-split-button.model';

/**
 * Демонстрационная обёртка для витрины: держит изменяемое состояние, на которое
 * Storybook вешает контролы. Входы кита сигнальные и извне не пишутся — поэтому
 * история целится сюда, а не в сам компонент. В пакет обёртка не уезжает.
 */
@Component({
    selector: 'app-split-button',
    template: `
        <rt-split-button
            [label]="label"
            [menuItems]="menuItems"
            [theme]="theme"
            [size]="size"
            [menuAriaLabel]="menuAriaLabel"
            [loading]="loading"
            [disabled]="disabled"
            [sheet]="sheet" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtSplitButtonComponent,
    ],
})
export class TestRtSplitButtonComponent {
    public label: string = 'Сохранить';
    /**
     * Пункты меню — правдоподобные, а не пустой массив: с пустым каретка раскрывала бы полосу
     * без единой строки, то есть показывала отсутствие меню вместо меню.
     */
    public menuItems: readonly IRtSplitButton.MenuItem[] = [
        { value: 'draft', label: 'Сохранить черновик', glyph: 'ico-edit' },
        { value: 'copy', label: 'Сохранить копию', glyph: 'ico-copy' },
        { value: 'template', label: 'Сохранить как шаблон', disabled: true },
    ];
    public theme: IRtSplitButton.Theme = 'primary';
    public size: IRtSplitButton.Size = 'md';
    public menuAriaLabel: string = '';
    public loading: boolean = false;
    public disabled: boolean = false;
    public sheet: boolean = true;
}
