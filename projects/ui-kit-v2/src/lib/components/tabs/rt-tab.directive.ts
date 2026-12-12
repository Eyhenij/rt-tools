import { BooleanInput } from '@angular/cdk/coercion';
import {
    booleanAttribute,
    computed,
    Directive,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    Signal,
    signal,
    TemplateRef,
    WritableSignal,
} from '@angular/core';

import { rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { IRtIconPlace, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { IRtTooltip } from '@rt-tools/ui-kit-v2/tooltip';
import { IRtTabs } from './rt-tabs.model';

/**
 * Декларирует одну вкладку `<rt-tabs>`. Ставится на `<ng-template>`: контент
 * шаблона становится телом панели и рендерится только когда вкладка активна.
 *
 * Метаданные (label, icon, disabled, badge, invalid) — signal-inputs, поэтому
 * шапка вкладки реагирует на их изменение без ручной перерегистрации. Сам
 * список вкладок `rt-tabs` собирает через `contentChildren`.
 */
@Directive({
    selector: '[rtTab]',
})
export class RtTabDirective {
    readonly #t_uiTabInvalid: Signal<string> = rtKitLabel('uiTabInvalid');
    readonly #t_uiClose: Signal<string> = rtKitLabel('uiClose');
    readonly #t_uiEmptyTitle: Signal<string> = rtKitLabel('uiEmptyTitle');

    /** Значок места `emptyIcon`: новый вход `emptyGlyph` побеждает старый. */
    public readonly emptyPlace: Signal<IRtIconPlace | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIconPlace | null => rtIconPlace(this.emptyIcon(), this.emptyGlyph())
    );

    /** Шаблон тела панели — рендерится в области контента при активной вкладке. */
    public readonly templateRef: TemplateRef<unknown> = inject<TemplateRef<unknown>>(TemplateRef);

    /** Стабильный идентификатор вкладки (значение атрибута `rtTab`). */
    public readonly id: InputSignal<IRtTabs.Id> = input<IRtTabs.Id>('', { alias: 'rtTab' });

    /** Текстовый заголовок. Игнорируется, если задан `titleTemplate`. */
    public readonly label: InputSignal<string> = input<string>('');

    /** Кастомный шаблон заголовка — замещает `label`. */
    public readonly titleTemplate: InputSignal<TemplateRef<unknown> | null> = input<TemplateRef<unknown> | null>(null);

    /**
     * Иконка слева от заголовка.
     *
     * @deprecated Задайте `glyph`; вход `icon` снимается задачей RT-3836.
     */
    public readonly icon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /**
     * Имя значка Material вместо `icon` — рисуется так же, как вход `glyph` у `rt-icon`.
     * Задан вместе с `icon` — решает `rt-icon`.
     */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    /** Семантический цвет иконки заголовка. */
    public readonly iconColor: InputSignal<IRtTabs.TitleColor> = input<IRtTabs.TitleColor>('current');

    /**
     * Залитый рисунок иконки — уходит в `fill` у `rt-icon`. Значок Material заливается всегда, имя
     * кита — в материальном наборе: в своём наборе у него один рисунок. Дефолт `false`.
     */
    public readonly iconFill: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Значение бейджа справа от заголовка (число/строка). `null` — без бейджа. */
    public readonly badge: InputSignal<string | number | null> = input<string | number | null>(null);

    /** Где стоит бейдж: после подписи или кружком над углом иконки. Дефолт `'inline'`. */
    public readonly badgePosition: InputSignal<IRtTabs.BadgePosition> = input<IRtTabs.BadgePosition>('inline');

    /**
     * Подсказка при наведении на бейдж. Подсказка самой кнопки занята неверной вкладкой,
     * поэтому у бейджа своя. Пусто — подсказки нет.
     */
    public readonly badgeTitle: InputSignal<string> = input<string>('');

    /**
     * Подпись бейджа для чтения с экрана: точка или число сами по себе не говорят, что значат.
     * Пусто — атрибут не ставится, и озвучивается значение бейджа как есть.
     */
    public readonly badgeAriaLabel: InputSignal<string> = input<string>('');

    /** Заблокированная вкладка: не выбирается и не получает фокус. */
    public readonly disabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Скрытая вкладка: не рендерится ни в шапке, ни в контенте. */
    public readonly hidden: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Вкладка с ошибками: подсвечивается danger-цветом. */
    public readonly invalid: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Подсказка для невалидной вкладки. Пусто — берётся переведённое умолчание. */
    public readonly invalidMessage: InputSignal<string> = input<string>('');

    /**
     * Подсказка при наведении на вкладку — в том числе на отключённую, чтобы объяснить, почему она
     * недоступна. У вкладки без подписи она же становится её именем для чтения с экрана.
     */
    public readonly tooltip: InputSignal<string> = input<string>('');

    /** Вкладку можно закрыть: крестик в шапке и клавиша Delete поднимают `tabClose` у `rt-tabs`. */
    public readonly closable: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Закреплённая вкладка: в режиме «Ещё» стоит первой и в меню не уходит. */
    public readonly pinned: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Пункты меню вкладки по правой кнопке. Нет шаблона — у вкладки остаётся меню браузера. */
    public readonly contextMenu: InputSignal<TemplateRef<IRtTabs.ContextMenuContext> | null> =
        input<TemplateRef<IRtTabs.ContextMenuContext> | null>(null);

    /** Подсказка крестика закрываемой вкладки. Пусто — подсказки нет. */
    public readonly closeTooltip: InputSignal<string> = input<string>('');

    /** Сторона подсказки крестика. Не задана — сторона подсказки по умолчанию. */
    public readonly closeTooltipPlacement: InputSignal<IRtTooltip.Placement | null> = input<IRtTooltip.Placement | null>(null);

    /**
     * Указатель стоит на крестике. Выставляет `rt-tabs`: пока он там, подсказка самой вкладки
     * молчит, и видна только подсказка крестика.
     */
    public readonly closeHovered: WritableSignal<boolean> = signal<boolean>(false);

    /**
     * Показать во вкладке нечего: тело вкладки вместо шаблона показывает заглушку. Полоса вкладок
     * остаётся на месте.
     */
    public readonly empty: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Значок заглушки пустой вкладки; `null` убирает его.
     *
     * @deprecated Задайте `emptyGlyph`; вход `emptyIcon` снимается задачей RT-3836.
     */
    public readonly emptyIcon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>('inbox');

    /** Заголовок заглушки; `null` и пустая строка оставляют подпись кита `uiEmptyTitle`. */
    public readonly emptyTitle: InputSignal<string | null> = input<string | null>(null);

    /** Значок пустого состояния строкой: рисуется по стратегии глифов и побеждает `emptyIcon`; пустая строка снимает значок. */
    public readonly emptyGlyph: InputSignal<string | null> = input<string | null>(null);

    /** Пояснение под заголовком заглушки; `null` — без него. */
    public readonly emptyDescription: InputSignal<string | null> = input<string | null>(null);

    /** Своя заглушка пустой вкладки: шаблон заменяет `rt-empty-state` целиком. */
    public readonly emptyTemplate: InputSignal<TemplateRef<unknown> | null> = input<TemplateRef<unknown> | null>(null);

    /** Заголовок заглушки: свой, а пустой или `null` — подпись кита `uiEmptyTitle`. */
    public readonly emptyTitleText: Signal<string> = computed((): string => this.emptyTitle()?.trim() || this.#t_uiEmptyTitle());

    /** Готовый текст подсказки: своя формулировка важнее умолчания. */
    public readonly invalidTitle: Signal<string> = computed((): string => this.invalidMessage() || this.#t_uiTabInvalid());

    /**
     * Подсказка кнопки вкладки: у неверной — объяснение ошибки, иначе своя подсказка. Пока
     * указатель на крестике, пусто: две подсказки разом читались бы как одна. Крестик, убранный
     * из-под указателя, ухода не сообщает, поэтому признак читается вместе с `showClose`.
     */
    public readonly buttonTooltip: Signal<string> = computed((): string => {
        if (this.closeHovered() && this.showClose()) {
            return '';
        }

        return this.invalid() ? this.invalidTitle() : this.tooltip();
    });

    /**
     * Имя вкладки для чтения с экрана, когда видимой подписи нет: вкладка из одного значка
     * называется своей подсказкой. С подписью или своим заголовком атрибут не ставится.
     */
    public readonly ariaLabel: Signal<string | null> = computed((): string | null =>
        this.label() || this.titleTemplate() ? null : this.tooltip() || null
    );

    /**
     * Имя крестика для чтения с экрана: текст его подсказки, без подсказки — переведённое «Закрыть».
     * Крестик — отдельная кнопка, и без имени диктор назвал бы её просто «кнопка».
     */
    public readonly closeLabel: Signal<string> = computed((): string => this.closeTooltip() || this.#t_uiClose());

    /** Какая иконка рисуется: своя, а у закреплённой без своей — кнопка закрепления. */
    public readonly shownIcon: Signal<IRtIcon.Name | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIcon.Name | null => this.icon() ?? (this.pinned() && !this.glyph() ? 'pin' : null)
    );

    /** У вкладки есть иконка — по имени кита или по значку Material. */
    public readonly hasIcon: Signal<boolean> = computed((): boolean => Boolean(this.shownIcon() || this.glyph()));

    /** Бейдж стоит над иконкой: попросили `overlay`, бейдж есть и есть над чем стоять. */
    public readonly badgeOverlay: Signal<boolean> = computed(
        (): boolean => this.badgePosition() === 'overlay' && this.badge() !== null && this.hasIcon()
    );

    /** Крестик рисуется только у доступной вкладки: отключённую закрыть нельзя. */
    public readonly showClose: Signal<boolean> = computed((): boolean => this.closable() && !this.disabled());
}
