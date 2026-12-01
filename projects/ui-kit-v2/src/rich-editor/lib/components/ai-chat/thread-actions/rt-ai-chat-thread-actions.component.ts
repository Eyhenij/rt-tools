import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    inject,
    input,
    InputSignalWithTransform,
    output,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
} from '@angular/core';
import { BooleanInput } from '@angular/cdk/coercion';

import {
    RT_KIT_LABELS,
    RtIconButtonComponent,
    RtMenuComponent,
    RtMenuContentDirective,
    RtMenuItemComponent,
    TRtKitLabelMap,
} from '@rt-tools/ui-kit-v2';

const BEM_BLOCK: string = 'rt-ai-chat-thread-actions';

/**
 * Действия строки беседы в `rt-ai-chat`: меню «More actions» с «Copy ID» и удалением или одна
 * кнопка удаления. Без удаления в меню остаётся «Copy ID». Своего блока на странице у них нет:
 * кнопки стоят прямо в подложке действий списка бесед.
 */
@Component({
    selector: 'rt-ai-chat-thread-actions',
    templateUrl: './rt-ai-chat-thread-actions.component.html',
    styleUrl: './rt-ai-chat-thread-actions.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        RtIconButtonComponent,
        RtMenuComponent,
        RtMenuContentDirective,
        RtMenuItemComponent,
    ],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtAiChatThreadActionsComponent {
    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    /** Меню «More actions» вместо кнопки удаления. */
    public readonly menu: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Беседу можно удалить. */
    public readonly removable: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /** Удаление отключено: в эту беседу пишется ответ. */
    public readonly removeDisabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    public readonly remove: OutputEmitterRef<void> = output<void>();

    public readonly copyId: OutputEmitterRef<void> = output<void>();
}
