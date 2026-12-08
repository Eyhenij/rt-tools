import { ComponentFixture } from '@angular/core/testing';

import { QuillMock } from '../../../../../../testing/quill-mock';
import { createRtFixture } from '../../../../../../testing/rt-kit-testing';
import { TestRtChatHeaderLineComponent } from './test-rt-chat-header-line.component';

jest.mock('quill', (): { __esModule: true; default: typeof QuillMock } => ({ __esModule: true, default: QuillMock }));

describe('Обёртка витрины линии шапок', (): void => {
    it('ставит список мессенджера рядом с разговором дважды', (): void => {
        const fixture: ComponentFixture<TestRtChatHeaderLineComponent> = createRtFixture(TestRtChatHeaderLineComponent);
        const host: HTMLElement = fixture.nativeElement as HTMLElement;

        // Тот же путь, что у стиля шапки: без него линия разговора останется на своей высоте
        expect(
            host.querySelectorAll('.rt-workspace__list:has(.rt-thread-list--messenger) ~ .rt-workspace__center .rt-chat--messenger')
        ).toHaveLength(2);
    });
});
