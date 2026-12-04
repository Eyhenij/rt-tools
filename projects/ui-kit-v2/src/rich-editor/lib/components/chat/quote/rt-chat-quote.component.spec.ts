import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../../../testing/rt-kit-testing';
import { RtChatQuoteComponent } from './rt-chat-quote.component';

describe('RtChatQuoteComponent', (): void => {
    it('рисует цитату, а без неё оставляет хост пустым', (): void => {
        const fixture: ComponentFixture<RtChatQuoteComponent> = createRtFixture(RtChatQuoteComponent, {
            quote: { author: 'Анна Смирнова', text: 'Можно заехать на час раньше?' },
        });
        const host: HTMLElement = fixture.nativeElement as HTMLElement;

        expect(qa(fixture, 'chat-message-quote')).not.toBeNull();

        fixture.componentRef.setInput('quote', null);
        fixture.detectChanges();

        // Правило `:empty` прячет хост, и пузырь не держит под него зазор
        expect(host.matches(':empty')).toBe(true);
    });
});
