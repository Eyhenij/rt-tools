import { computed, Directive, input, InputSignal, InputSignalWithTransform, signal, Signal, WritableSignal } from '@angular/core';

import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { RtFormControlBase } from '@rt-tools/ui-kit-v2/form-control';
import { IRtIconPlace, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';

import { IRtDynamicSelectorDefaults, rtDynamicSelectorDefaults } from './rt-dynamic-selector-defaults';

/**
 * Входы значков выбора из списка и динамического поля: приглашение, его кнопка и очистка списка.
 *
 * Общий класс, а не две копии: оба компонента принимают одни и те же входы, а файл выбора из списка
 * упирается в предел длины. Входы остаются членами классов компонентов — обращение приложения к
 * `component.clearIcon()` собирается, как прежде.
 *
 * Настройки кита доходят до компонента умолчанием старого входа, поэтому порядок такой: новый вход,
 * старый вход, строка настроек, имя настроек, которое старый вход несёт умолчанием (RT-3872).
 * Строка настроек берётся, только пока приложение не задало старый вход: имя во входе, даже равное
 * умолчанию, сильнее настроек, а `null` на старом входе снимает значок, как и раньше. Задан ли вход,
 * отмечает его преобразование: Angular зовёт его только для значения из привязки, не для умолчания.
 */
@Directive()
export abstract class RtDynamicSelectorIconsBase<TValue> extends RtFormControlBase<TValue> {
    readonly #iconDefaults: IRtDynamicSelectorDefaults = rtDynamicSelectorDefaults();
    readonly #invitationButtonIconGiven: WritableSignal<boolean> = signal(false);
    readonly #clearIconGiven: WritableSignal<boolean> = signal(false);

    /** Значок кнопки приглашения: новый вход побеждает старый, пустая строка снимает значок. */
    protected readonly invitationButtonPlace: Signal<IRtIconPlace | null> = computed((): IRtIconPlace | null => {
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        const old: IRtIcon.Name | null = this.invitationButtonIcon();
        const settings: string | null = this.#invitationButtonIconGiven() ? null : this.#iconDefaults.invitationButtonGlyph;
        return rtIconPlace(old, this.invitationButtonGlyph() ?? settings);
    });

    /** Значок кнопки «Очистить список»: новый вход побеждает старый, пустая строка — не задан. */
    protected readonly clearPlace: Signal<IRtIconPlace | null> = computed((): IRtIconPlace | null => {
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        const old: IRtIcon.Name = this.clearIcon();
        const settings: string | null = this.#clearIconGiven() ? null : this.#iconDefaults.clearGlyph;
        return rtIconPlace(old, this.clearGlyph() || settings, false);
    });

    /** Значок заглушки приглашения; рядом с `invitationGlyph` побеждает он. @deprecated Задайте `invitationGlyph`; снимается задачей RT-3836. */
    public readonly invitationIcon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Имя Material вместо `invitationIcon` — уходит во вход `glyph` заглушки приглашения. */
    public readonly invitationGlyph: InputSignal<string | null> = input<string | null>(null);

    /** Значок кнопки приглашения; null — кнопка без значка. @deprecated Задайте `invitationButtonGlyph`; снимается задачей RT-3836. */
    public readonly invitationButtonIcon: InputSignalWithTransform<IRtIcon.Name | null, IRtIcon.Name | null> = input<
        IRtIcon.Name | null,
        IRtIcon.Name | null
    >(this.#iconDefaults.invitationButtonIcon, {
        transform: (name: IRtIcon.Name | null): IRtIcon.Name | null => {
            this.#invitationButtonIconGiven.set(true);
            return name;
        },
    });

    /** Значок кнопки приглашения строкой: побеждает `invitationButtonIcon`; пустая строка — кнопка без значка. */
    public readonly invitationButtonGlyph: InputSignal<string | null> = input<string | null>(null);

    /** Значок кнопки «Очистить список». @deprecated Задайте `clearGlyph`; снимается задачей RT-3836. */
    public readonly clearIcon: InputSignalWithTransform<IRtIcon.Name, IRtIcon.Name> = input<IRtIcon.Name, IRtIcon.Name>(
        this.#iconDefaults.clearIcon,
        {
            transform: (name: IRtIcon.Name): IRtIcon.Name => {
                this.#clearIconGiven.set(true);
                return name;
            },
        }
    );

    /** Значок кнопки «Очистить список» строкой: побеждает `clearIcon`. */
    public readonly clearGlyph: InputSignal<string | null> = input<string | null>(null);
}
