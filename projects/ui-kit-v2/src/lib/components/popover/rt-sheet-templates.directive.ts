import { Directive, ExistingProvider, InjectionToken, input, InputSignal, TemplateRef } from '@angular/core';

import { IRtSheetTemplateContext, RtSheetMoreDirective } from '@rt-tools/ui-kit-v2/bottom-sheet';

/** Шаблоны шторки компонента, в чьём шаблоне стоит панель. Панель внутри его содержимого их не видит. */
export const RT_SHEET_TEMPLATES: InjectionToken<RtSheetTemplatesDirective> = new InjectionToken<RtSheetTemplatesDirective>(
    'RT_SHEET_TEMPLATES'
);

/**
 * Свои шапка и подвал шторки у компонента, который открывает список через `[rtPopover]` внутри
 * себя: поле выбора, выбор нескольких, подсказки, набор отборов, шапка столбца таблицы. Компонент
 * берёт директиву хост-директивой, и панель в его шаблоне читает шаблоны отсюда, когда своих
 * `rtPopoverSheetHeader` и `rtPopoverSheetFooter` ей не задано. Вместе с хост-директивой компонент
 * ставит `viewProviders: [RT_SHEET_TEMPLATES_VIEW]`. На широком экране, где список
 * открыт у поля, шаблоны ничего не меняют.
 *
 * @example
 * ```html
 * <rt-select [sheetHeaderTemplate]="headerTpl" [sheetFooterTemplate]="footerTpl" />
 * <ng-template #headerTpl let-close>…</ng-template>
 * ```
 */
@Directive({
    selector: '[rtSheetTemplates]',
})
export class RtSheetTemplatesDirective {
    /** Своя шапка шторки: встаёт на место кнопки закрытия, заголовка и действия. */
    public readonly sheetHeaderTemplate: InputSignal<TemplateRef<IRtSheetTemplateContext> | null> =
        input<TemplateRef<IRtSheetTemplateContext> | null>(null);

    /** Свой подвал шторки: не прокручивается, стоит под списком. */
    public readonly sheetFooterTemplate: InputSignal<TemplateRef<IRtSheetTemplateContext> | null> =
        input<TemplateRef<IRtSheetTemplateContext> | null>(null);

    /** Шаблон второго экрана «Ещё»: «⋮» встаёт в шапку шторки левее её значков. */
    public readonly sheetMoreTemplate: InputSignal<RtSheetMoreDirective | null> = input<RtSheetMoreDirective | null>(null);
}

/**
 * Строка `viewProviders` компонента, который берёт `RtSheetTemplatesDirective` хост-директивой: отдаёт
 * шаблоны панелям своего шаблона, и только им.
 */
export const RT_SHEET_TEMPLATES_VIEW: ExistingProvider = { provide: RT_SHEET_TEMPLATES, useExisting: RtSheetTemplatesDirective };
