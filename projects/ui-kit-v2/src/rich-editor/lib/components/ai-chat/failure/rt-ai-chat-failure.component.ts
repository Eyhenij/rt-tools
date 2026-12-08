import { BooleanInput } from '@angular/cdk/coercion';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    output,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
} from '@angular/core';

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { RT_KIT_LABELS, RtButtonDirective, RtIconComponent, TRtKitLabelMap } from '@rt-tools/ui-kit-v2';

import { IRtAiChat } from '../rt-ai-chat.model';

const BEM_BLOCK: string = 'rt-ai-chat-failure';

/**
 * Строка сбоя под вопросом `rt-ai-chat`: значок, причина и, если вопрос можно задать снова,
 * «Ask again». На узкой ширине кнопка уходит на вторую строку вправо.
 */
@Component({
    selector: 'rt-ai-chat-failure',
    templateUrl: './rt-ai-chat-failure.component.html',
    styleUrl: './rt-ai-chat-failure.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        BlockDirective,
        ElemDirective,
        RtButtonDirective,
        RtIconComponent,
    ],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtAiChatFailureComponent {
    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    /** Сбой вопроса: причина и можно ли спросить ещё раз. */
    public readonly failure: InputSignal<IRtAiChat.QuestionFailure> = input.required<IRtAiChat.QuestionFailure>();

    /** Идёт отправка: «Ask again» недоступна. */
    public readonly disabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Режим чтения: в беседу писать нельзя, причина остаётся, «Ask again» не рисуется. */
    public readonly readonly: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Нажато «Ask again». */
    public readonly retried: OutputEmitterRef<void> = output<void>();
}
