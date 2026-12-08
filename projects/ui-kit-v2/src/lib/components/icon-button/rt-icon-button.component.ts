import { CdkMonitorFocus } from '@angular/cdk/a11y';
import { BooleanInput, NumberInput } from '@angular/cdk/coercion';
import { NgTemplateOutlet } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    ElementRef,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    numberAttribute,
    output,
    OutputEmitterRef,
    Signal,
    signal,
    viewChild,
    ViewEncapsulation,
    WritableSignal,
    contentChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RtIconComponent } from '@rt-tools/ui-kit-v2/icon';
import { IRtIcon, IRtKitConfig, rtKitDefault, RtSlotOutletDirective } from '@rt-tools/ui-kit-v2/core';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';
import { RtRippleDirective } from '@rt-tools/ui-kit-v2/ripple';
import { RtTooltipDirective } from '@rt-tools/ui-kit-v2/tooltip';
import { IRtIconButton } from './rt-icon-button.model';
import { RtIconButtonContentDirective } from './rt-icon-button-content.directive';

const BEM_BLOCK: string = 'rt-icon-button';

/**
 * Универсальная icon-only кнопка кита.
 *
 * Рендерит свой собственный `<button type="...">` внутри template (НЕ host-button), а с входом
 * `link` — ссылку `<a>` с тем же видом: её можно открыть в новой вкладке, и скринридер называет её ссылкой.
 * Все цвета и размеры — через семантические `--rt-*` токены; геометрия квадрата
 * берётся из `--rt-icon-button-size`, а без него — из шага `size`. Свойство, заданное на теге
 * `<rt-icon-button>` или выше, доходит до кнопки; так же и `--rt-icon-button-bg`.
 *
 * Loading state — заменяет иконку на `<rt-icon name="spinner">` и блокирует
 * клики (`button[disabled]`). Active state управляет `aria-pressed` (для toggle-кнопок).
 * Indicator — небольшой dot top-right через BEM-элемент `__indicator`.
 *
 * BEM-разметка — через `rtBlock="rt-icon-button"` + `[rtMod]` объект; камелкейс
 * модификаторов автоматически конвертируется директивой в kebab-case
 * (`hasIndicator` → `rt-icon-button--has-indicator`).
 */
@Component({
    selector: 'rt-icon-button',
    templateUrl: './rt-icon-button.component.html',
    styleUrls: ['./rt-icon-button.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        RtSlotOutletDirective,
        // standalone components / directives
        NgTemplateOutlet,
        RouterLink,
        RtIconComponent,
        RtRippleDirective,
        CdkMonitorFocus,
        RtTooltipDirective,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtIconButtonComponent {
    readonly #radius: RtRadiusDirective = inject(RtRadiusDirective, { self: true });

    /** Вид места, куда значок попал; `null` — значок в своём виде. Ставит его `setPlaceLook`. */
    readonly #placeLook: WritableSignal<IRtIconButton.PlaceLook | null> = signal<IRtIconButton.PlaceLook | null>(null);

    /** Вариант и размер, которые значок рисует: от места, иначе от входов. */
    readonly #variantShown: Signal<IRtIconButton.Variant> = computed(
        (): IRtIconButton.Variant => this.#placeLook()?.variant ?? this.variant()
    );

    readonly #sizeShown: Signal<IRtIconButton.Size> = computed((): IRtIconButton.Size => this.#placeLook()?.size ?? this.size());

    /** Шаблоны своего содержимого: рисуются, только пока у кнопки нет значка и загрузки. */
    protected readonly contents: Signal<readonly RtIconButtonContentDirective[]> = contentChildren(RtIconButtonContentDirective);

    /**
     * Размер дочерней `<rt-icon>`. По умолчанию маппится 1-к-1 от размера кнопки,
     * но потребитель может задать свой: у крупной кнопки-действия (плавающая
     * кнопка чата) иконка во весь диаметр выглядит тяжеловесно, а сама кнопка
     * должна остаться большой — в неё целятся пальцем.
     */
    protected readonly resolvedIconSize: Signal<IRtIcon.Size> = computed((): IRtIcon.Size => {
        const map: Readonly<Record<IRtIconButton.Size, IRtIcon.Size>> = {
            '2xs': 'sm',
            xs: 'sm',
            sm: 'sm',
            md: 'md',
            lg: 'lg',
            xl: 'xl',
            '2xl': '2xl',
        };
        // Вид места задаёт и значок: свой размер значка рисовал бы мелкий значок в круге «×».
        return this.#placeLook() === null ? (this.iconSize() ?? map[this.size()]) : map[this.#sizeShown()];
    });

    protected readonly buttonEl: Signal<ElementRef<HTMLButtonElement> | undefined> = viewChild<ElementRef<HTMLButtonElement>>('buttonEl');

    protected readonly linkEl: Signal<ElementRef<HTMLAnchorElement> | undefined> = viewChild<ElementRef<HTMLAnchorElement>>('linkEl');

    /** Компонент рисует ссылку: задан `link`. */
    protected readonly isLink: Signal<boolean> = computed((): boolean => this.link() !== null);

    /** Адрес ссылки: у недоступной или загружающейся его нет, и ссылка никуда не ведёт. */
    protected readonly linkTarget: Signal<RouterLink['routerLink']> = computed((): RouterLink['routerLink'] =>
        this.isDisabled() ? null : this.link()
    );

    /** Недоступная ссылка выпадает из порядка Tab, как отключённая кнопка. */
    protected readonly linkTabIndex: Signal<number> = computed((): number => (this.isDisabled() ? -1 : this.tabIndex()));

    /** Кнопка отключена, если установлен disabled ИЛИ loading. */
    protected readonly isDisabled: Signal<boolean> = computed((): boolean => this.disabled() || this.loading());

    /**
     * BEM-модификаторы для `[rtMod]`. Собираем в .ts (а не в шаблоне), потому что
     * Angular template-parser не поддерживает computed property keys в inline-объектах.
     * camelCase ключи `hasIndicator` директива автоматически конвертирует в `has-indicator`.
     */
    protected readonly bemMods: Signal<Record<string, boolean>> = computed((): Record<string, boolean> => ({
        [this.#variantShown()]: true,
        [this.#sizeShown()]: true,
        loading: this.loading(),
        active: this.active(),
        hasIndicator: this.indicator(),
    }));

    /**
     * Имя иконки в наборе кита. Нужно оно или `glyph`; когда переданы оба, побеждает имя. Нет ни
     * того ни другого — значок кит не рисует, и кнопка показывает вложенное содержимое: свой
     * рисунок приложения встаёт в кнопку с её размером, формой и состояниями.
     *
     * @deprecated Задайте `glyph`; вход `icon` снимается задачей RT-3836.
     */
    public readonly icon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Имя Material вместо имени кита — рисуется так же, как вход `glyph` у `rt-icon`. */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    /** Доступное имя для screen-reader'ов — обязательно (icon-only кнопка). */
    public readonly ariaLabel: InputSignal<string> = input.required<string>();

    /** Семантическая палитра. */
    public readonly variant: InputSignal<IRtIconButton.Variant> = input<IRtIconButton.Variant>('ghost');

    /**
     * Цвет самой иконки. Default `current` — иконка наследует цвет текста кнопки
     * (поведение по умолчанию). Явное значение нужно, когда иконка должна
     * отличаться от текста кнопки — например крестик-очистка внутри поля,
     * который должен совпадать по цвету с иконками-аффордансами самого поля.
     */
    public readonly iconColor: InputSignal<IRtIcon.Color> = input<IRtIcon.Color>('current');

    /**
     * Залитый рисунок значка вместо контурного — как `fill` у `rt-icon`. Рисует его материальный
     * набор; значок своего набора один и от признака не меняется.
     */
    public readonly iconFill: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Размер квадрата. */
    public readonly size: InputSignal<IRtIconButton.Size> = input<IRtIconButton.Size>('md');

    /** Размер иконки; пусто — берётся от размера кнопки. Вид места (`setPlaceLook`) этот вход перекрывает. */
    public readonly iconSize: InputSignal<IRtIcon.Size | null> = input<IRtIcon.Size | null>(null);

    /** HTML-type для нативного `<button>`. */
    public readonly type: InputSignal<IRtIconButton.Type> = input<IRtIconButton.Type>('button');

    /**
     * Текст styled-tooltip'а (`rtTooltip`), показывается на hover/focus. Пустая
     * строка → tooltip выключен. Для icon-only кнопок обычно дублирует `ariaLabel`.
     */
    public readonly tooltip: InputSignal<string> = input<string>('');

    /**
     * Прячет ли клик открытую подсказку (`rtTooltipHideOnClick`). `false` — у переключателя:
     * подсказка остаётся и показывает новое состояние на месте. Умолчание — из настроек кита
     * `components.tooltip.hideOnClick`, как у самой подсказки: иначе своё `true` кнопки перебивало бы их.
     */
    public readonly tooltipHideOnClick: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(
        rtKitDefault('tooltip', (it: IRtKitConfig.Tooltip): boolean | undefined => it.hideOnClick, true),
        {
            transform: booleanAttribute,
        }
    );

    /**
     * Tabindex внутренней `<button>`. Default `0` (в обычном таб-порядке).
     * Значение `-1` исключает кнопку из таб-навигации, оставляя клик мышью —
     * нужно для вспомогательных аффордансов вроде крестика-очистки внутри поля.
     */
    public readonly tabIndex: InputSignalWithTransform<number, NumberInput> = input<number, NumberInput>(0, { transform: numberAttribute });

    /** Состояние загрузки: показывает spinner вместо иконки + disabled. */
    public readonly loading: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Нативное отключение кнопки. */
    public readonly disabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Toggle-состояние — превращается в `aria-pressed="true"`. */
    public readonly active: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Раскрыта ли панель, которую кнопка открывает, — превращается в `aria-expanded`. `null` —
     * кнопка ничего не раскрывает, и атрибута нет.
     */
    public readonly expanded: InputSignal<boolean | null> = input<boolean | null>(null);

    /**
     * Какую панель открывает кнопка — превращается в `aria-haspopup`: `'menu'` у кнопки, которая
     * раскрывает меню. `null` — атрибута нет.
     */
    public readonly ariaHaspopup: InputSignal<IRtIconButton.HasPopup | null> = input<IRtIconButton.HasPopup | null>(null);

    /**
     * Id узла, который поясняет кнопку, — превращается в `aria-describedby`: диктор читает его после
     * имени. `null` — атрибута нет.
     */
    public readonly ariaDescribedby: InputSignal<string | null> = input<string | null>(null);

    /**
     * Команды маршрута приложения, как у `routerLink`. Задан — компонент рисует ссылку `<a href>` с тем
     * же видом, подсказкой и рябью: Ctrl/Cmd-click, Shift-click, средняя кнопка и контекстное меню
     * браузера открывают её в новой вкладке или окне. `type`, `active` и `aria-pressed` у ссылки не
     * пишутся. `null` — обычная кнопка.
     */
    public readonly link: InputSignal<RouterLink['routerLink']> = input<RouterLink['routerLink']>(null);

    /** Бейдж-индикатор (dot top-right через BEM-модификатор). */
    public readonly indicator: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Эмиттит MouseEvent при клике (только когда не disabled и не loading). */
    public readonly clicked: OutputEmitterRef<MouseEvent> = output<MouseEvent>();

    /**
     * Ставит вид места, куда значок попал, или снимает его (`null`). Вид места сильнее входов
     * `variant`, `size` и `radius`; входы при этом не меняются и вернутся, когда место вид снимет.
     */
    public setPlaceLook(look: IRtIconButton.PlaceLook | null): void {
        this.#placeLook.set(look);
        this.#radius.placeStep.set(look?.radius ?? null);
    }

    /** Фокусирует кнопку или ссылку внутри — например, когда закрылось меню, которое она открыла. */
    public focus(options?: FocusOptions): void {
        (this.linkEl() ?? this.buttonEl())?.nativeElement.focus(options);
    }

    protected onClick(event: MouseEvent): void {
        if (this.isDisabled()) {
            // У недоступной ссылки нет адреса, но клик по `<a>` без `href` всё равно не должен уйти наружу.
            event.preventDefault();
            return;
        }
        this.clicked.emit(event);
    }
}
