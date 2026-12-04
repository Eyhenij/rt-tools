import { ComponentFixture } from '@angular/core/testing';

import { QuillMock } from '../../../../../../testing/quill-mock';
import { createRtFixture } from '../../../../../../testing/rt-kit-testing';
import { TestRtChatQuoteComponent } from './test-rt-chat-quote.component';

jest.mock('quill', (): { __esModule: true; default: typeof QuillMock } => ({ __esModule: true, default: QuillMock }));

describe('Обёртка витрины цитаты', (): void => {
    it('показывает цитату и отозванную цитату в обоих видах и обеих темах', (): void => {
        const fixture: ComponentFixture<TestRtChatQuoteComponent> = createRtFixture(TestRtChatQuoteComponent);
        const host: HTMLElement = fixture.nativeElement as HTMLElement;

        expect(host.querySelectorAll('[qa-dataid="chat-message-quote"]')).toHaveLength(16);
        expect(host.querySelectorAll('.rt-chat-quote__body--muted')).toHaveLength(8);
    });
});
