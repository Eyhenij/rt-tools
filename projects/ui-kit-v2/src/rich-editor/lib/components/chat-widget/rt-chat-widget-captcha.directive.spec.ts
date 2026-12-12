import { ChangeDetectionStrategy, Component } from '@angular/core';

import { createRtFixture } from '../../../../testing/rt-kit-testing';
import { RtChatWidgetCaptchaDirective } from './rt-chat-widget-captcha.directive';
import { RtChatWidgetComponent } from './rt-chat-widget.component';

@Component({
    selector: 'rt-captcha-slot-host',
    template: `
        <rt-chat-widget [open]="true">
            <ng-template rtChatWidgetCaptcha><span qa-dataid="captcha-probe">проверка</span></ng-template>
        </rt-chat-widget>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtChatWidgetComponent, RtChatWidgetCaptchaDirective],
})
class CaptchaSlotHostComponent {}

describe('RtChatWidgetCaptchaDirective — место проверки «я не робот»', (): void => {
    it('SC-UKV-2138: проверка потребителя стоит в форме над кнопкой «Отправить»', (): void => {
        createRtFixture(CaptchaSlotHostComponent);
        // Узлы в порядке документа: проверка идёт первой, кнопка за ней.
        const order: string[] = Array.from(document.querySelectorAll('[qa-dataid="captcha-probe"], .rt-chat-widget__submit')).map(
            (node: Element): string => (node.matches('[qa-dataid="captcha-probe"]') ? 'captcha' : 'submit')
        );

        expect(order).toEqual(['captcha', 'submit']);
    });
});
