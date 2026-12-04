import { booleanAttribute, inject, input, Directive, InputSignalWithTransform, TemplateRef } from '@angular/core';

/** Отбор страницы. Шаблон один, а встаёт он в ряд, под кнопку «Ещё отборы» или в шторку телефона. */
@Directive({ selector: '[rtPageBarFilter]' })
export class RtPageBarFilterDirective {
    public readonly templateRef: TemplateRef<unknown> = inject<TemplateRef<unknown>>(TemplateRef);
    /** Отбор второго экрана: в шторке телефона он стоит за «⋮», шире — обычным отбором. */
    public readonly rtPageBarFilterSecond: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });
}

/** Поиск страницы: поле занимает свободное место ряда, а на телефоне встаёт в шторку над отборами. */
@Directive({ selector: '[rtPageBarSearch]' })
export class RtPageBarSearchDirective {
    public readonly templateRef: TemplateRef<unknown> = inject<TemplateRef<unknown>>(TemplateRef);
}
