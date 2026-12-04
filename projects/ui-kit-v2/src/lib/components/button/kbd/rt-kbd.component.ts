import { ChangeDetectionStrategy, Component, input, InputSignal, ViewEncapsulation } from '@angular/core';

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { RtIconComponent } from '@rt-tools/ui-kit-v2/icon';

const BEM_BLOCK: string = 'rt-kbd';

/**
 * Знак клавиши: рамка с названием клавиши или значком внутри. Внутри `rtButton` встаёт справа от
 * подписи через тот же зазор и берёт цвет подписи. На устройстве без клавиатуры (грубый указатель)
 * не рисуется: нажать такую клавишу там нечем. Знак — подсказка глазу, читалке он не нужен:
 * сочетание кнопке называет `aria-keyshortcuts`.
 *
 * @example
 * ```html
 * <button rtButton label="Отмена" theme="secondary" size="sm" aria-keyshortcuts="Escape">
 *     <rt-kbd key="Esc" />
 * </button>
 * <button rtButton label="Сохранить" size="sm" aria-keyshortcuts="Enter"><rt-kbd icon="enter" /></button>
 * ```
 */
@Component({
    selector: 'rt-kbd',
    templateUrl: './rt-kbd.component.html',
    styleUrl: './rt-kbd.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        BlockDirective,
        ElemDirective,
        RtIconComponent,
    ],
    host: {
        class: BEM_BLOCK,
        'aria-hidden': 'true',
    },
})
export class RtKbdComponent {
    /** Название клавиши текстом: «Esc», «Tab». Не читается, когда задан значок. */
    public readonly key: InputSignal<string> = input<string>('');

    /** Значок кита вместо названия: `enter`. */
    public readonly icon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);
}
