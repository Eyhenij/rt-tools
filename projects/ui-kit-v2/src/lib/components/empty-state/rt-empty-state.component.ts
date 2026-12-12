import { BooleanInput } from '@angular/cdk/coercion';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    input,
    InputSignal,
    InputSignalWithTransform,
    ViewEncapsulation,
} from '@angular/core';

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { RtIconComponent } from '@rt-tools/ui-kit-v2/icon';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';

const BEM_BLOCK: string = 'rt-empty-state';

/**
 * Заглушка пустого состояния: центрированная иконка в круглой подложке, заголовок,
 * опциональное описание и проецируемый слот для действия (кнопка «Прикрепить»,
 * «Выбрать» и т.п.). Применяется в пустых вкладках/списках и зонах загрузки, когда
 * сущностей ещё нет.
 *
 * Иконка опциональна (`icon`), действие — через `<ng-content />` (если ничего не
 * спроецировано, слот скрыт `:empty`). Громких severity-цветов нет — приглушённая
 * палитра, как у `rt-note`.
 */
@Component({
    selector: 'rt-empty-state',
    templateUrl: './rt-empty-state.component.html',
    styleUrl: './rt-empty-state.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        RtIconComponent,
        BlockDirective,
        ElemDirective,
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
        '[class.rt-empty-state--framed]': 'framed()',
        '[class.rt-empty-state--danger]': 'danger()',
        '[class.rt-empty-state--drag-hint]': 'dragHint()',
    },
})
export class RtEmptyStateComponent {
    /** @deprecated Задайте `glyph`; вход `icon` снимается задачей RT-3836. */
    public readonly icon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Имя Material вместо `icon` — рисуется так же, как вход `glyph` у `rt-icon`. */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    public readonly title: InputSignal<string> = input<string>('');

    public readonly description: InputSignal<string | null> = input<string | null>(null);

    /** Пунктирная рамка вокруг заглушки — так она читается как зона, куда бросают файл. */
    public readonly framed: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Заглушка ошибки: значок цвета danger на подложке danger. Чат, список и виджет включают её этим входом. */
    public readonly danger: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Заголовок просит перетащить файл: на касании (`pointer: coarse`) он скрыт, остаются значок и действие.
     * Только для зоны с действием выбора файла: без него на касании останется один значок.
     */
    public readonly dragHint: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
}
