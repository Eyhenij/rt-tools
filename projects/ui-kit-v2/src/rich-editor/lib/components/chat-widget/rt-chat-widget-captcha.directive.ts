import { inject, Directive, TemplateRef } from '@angular/core';

/**
 * Место проверки «я не робот» в форме первого письма: `<ng-template rtChatWidgetCaptcha>`. Саму
 * проверку рисует и читает потребитель — кит знает только, где она стоит: над кнопкой «Отправить».
 */
@Directive({
    selector: 'ng-template[rtChatWidgetCaptcha]',
})
export class RtChatWidgetCaptchaDirective {
    public readonly templateRef: TemplateRef<void> = inject<TemplateRef<void>>(TemplateRef);
}
