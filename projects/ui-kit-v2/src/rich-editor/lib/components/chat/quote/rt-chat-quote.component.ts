import { ChangeDetectionStrategy, Component, input, InputSignal, ViewEncapsulation } from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { IRtChat } from '../rt-chat.model';

const BEM_BLOCK: string = 'rt-chat-quote';

/**
 * Цитата над текстом реплики: сообщение, на которое она отвечает. Часть ленты `rt-chat`, наружу
 * не отдаётся. Без цитаты хост пуст и места не занимает.
 */
@Component({
    selector: 'rt-chat-quote',
    templateUrl: './rt-chat-quote.component.html',
    styleUrl: './rt-chat-quote.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [BlockDirective, ElemDirective, ModDirective],
    host: { class: BEM_BLOCK },
})
export class RtChatQuoteComponent {
    public readonly quote: InputSignal<IRtChat.Quote | null | undefined> = input<IRtChat.Quote | null | undefined>(null);
}
