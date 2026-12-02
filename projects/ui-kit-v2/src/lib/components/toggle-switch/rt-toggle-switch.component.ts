import {
    ChangeDetectionStrategy,
    Component,
    computed,
    forwardRef,
    input,
    InputSignal,
    Signal,
    signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ValidatorFn, Validators } from '@angular/forms';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { IRtIcon, rtAnnounceChange, rtRegisterControlValue } from '@rt-tools/ui-kit-v2/core';
import { RtFieldControl } from '@rt-tools/ui-kit-v2/form-control';
import { IRtIconPlace, RtIconComponent, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';
import { IRtToggleSwitch } from './rt-toggle-switch.model';

const BEM_BLOCK: string = 'rt-toggle-switch';

/** Счётчик для авто-id (связка подписи с кнопкой, когда `inputId` не задан). */
let uidSeed: number = 0;

function nextAutoId(): string {
    uidSeed += 1;
    return `rt-toggle-switch-${uidSeed}`;
}

/**
 * On/off switch с `role="switch"` + `aria-checked` — более правильный a11y
 * pattern чем `<input type="checkbox">` для toggle (screen readers произносят
 * "switch off/on" вместо "checkbox checked/unchecked").
 *
 * Реализует `ControlValueAccessor` для `boolean` value через
 * `useExisting: forwardRef(...)` — `useClass` на self-reference вызывает
 * NG0200 cycle при boot'е.
 *
 * Отключение складывается из двух независимых источников: входа `disabled` и
 * слова формы (CVA `setDisabledState`). Отключено, если так сказал любой из
 * них. Сводить их в один signal нельзя: форма зовёт `setDisabledState` при
 * связывании контрола, то есть раньше, чем переключатель впервые обновит своё
 * вью, и мирроринг входа затирал бы её слово — контрол, созданный отключённым,
 * оказывался бы кликабельным.
 *
 * Опциональные иконки `iconOff` / `iconOn` рисуются внутри трека статично:
 * off-иконка в начальной половине, on-иконка в конечной. Бегунок непрозрачен
 * и наезжает на иконку активного состояния, так что видна всегда иконка того
 * состояния, куда переключится контрол.
 *
 * Вход `label` рисует подпись после кнопки — элементом `<label>`, связанным с
 * кнопкой: нажатие на подпись переключает, и она же называет переключатель
 * скринридеру через `aria-labelledby`.
 *
 * Размер и отключение выводятся модификаторами и на хост: свойства размеров
 * объявлены на хосте, чтобы правило приложения на теге их переопределяло, а
 * прозрачность отключения гасит переключатель вместе с подписью.
 *
 * ViewEncapsulation.None — стили таргетируют имя элемента и BEM-класс блока.
 */
@Component({
    selector: 'rt-toggle-switch',
    templateUrl: './rt-toggle-switch.component.html',
    styleUrl: './rt-toggle-switch.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        RtIconComponent,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef((): typeof RtToggleSwitchComponent => RtToggleSwitchComponent),
            multi: true,
        },
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
        '[class.rt-toggle-switch--md]': "size() === 'md'",
        '[class.rt-toggle-switch--lg]': "size() === 'lg'",
        '[class.rt-toggle-switch--on]': 'isOn()',
        '[class.rt-toggle-switch--disabled]': 'isDisabled()',
    },
})
export class RtToggleSwitchComponent extends RtFieldControl<boolean> {
    readonly #autoId: string = nextAutoId();

    protected readonly isOn: WritableSignal<boolean> = signal<boolean>(false);

    /** Id кнопки: заданный входом или свой — на него указывает подпись. */
    protected readonly controlId: Signal<string> = computed((): string => this.inputId() ?? this.#autoId);

    protected readonly labelId: string = `${this.#autoId}-label`;

    /**
     * BEM-модификаторы для `[rtMod]`. Собираем в .ts, потому что
     * Angular template-parser не поддерживает computed property keys
     * в inline-объектах, а размер приходит ключом.
     */
    protected readonly bemMods: Signal<Record<string, boolean>> = computed((): Record<string, boolean> => ({
        [this.size()]: true,
        on: this.isOn(),
        disabled: this.isDisabled(),
        invalid: this.invalid(),
        withIcons: this.offPlace() !== null || this.onPlace() !== null,
    }));

    /** Значок места `iconOff`: новый вход `offGlyph` побеждает старый. */
    protected readonly offPlace: Signal<IRtIconPlace | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIconPlace | null => rtIconPlace(this.iconOff(), this.offGlyph())
    );

    /** Значок места `iconOn`: новый вход `onGlyph` побеждает старый. */
    protected readonly onPlace: Signal<IRtIconPlace | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIconPlace | null => rtIconPlace(this.iconOn(), this.onGlyph())
    );

    public readonly inputId: InputSignal<string | null> = input<string | null>(null);

    public readonly ariaLabel: InputSignal<string | null> = input<string | null>(null);

    /** Подпись после переключателя. Пусто — без подписи, как раньше. */
    public readonly label: InputSignal<string | null> = input<string | null>(null);

    /** Размерный тир трека. */
    public readonly size: InputSignal<IRtToggleSwitch.Size> = input<IRtToggleSwitch.Size>('sm');

    /**
     * Иконка выключенного состояния — в начальной половине трека. Пусто — без иконки.
     *
     * @deprecated Задайте `offGlyph`; вход `iconOff` снимается задачей RT-3836.
     */
    public readonly iconOff: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /**
     * Иконка включённого состояния — в конечной половине трека. Пусто — без иконки.
     *
     * @deprecated Задайте `onGlyph`; вход `iconOn` снимается задачей RT-3836.
     */
    public readonly iconOn: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Значок выключенного состояния строкой: побеждает `iconOff`; пустая строка снимает значок. */
    public readonly offGlyph: InputSignal<string | null> = input<string | null>(null);

    /** Значок включённого состояния строкой: побеждает `iconOn`; пустая строка снимает значок. */
    public readonly onGlyph: InputSignal<string | null> = input<string | null>(null);

    constructor() {
        super();
        rtRegisterControlValue(this.element, (): boolean => this.isOn());
    }

    public override writeValue(value: boolean | null | undefined): void {
        this.isOn.set(value === true);
    }

    protected override requiredValidator(): ValidatorFn {
        return Validators.requiredTrue;
    }

    protected toggle(): void {
        if (this.isDisabled()) {
            return;
        }
        const next: boolean = !this.isOn();
        this.isOn.set(next);
        this.emitChange(next);
        rtAnnounceChange(this.element, next, !next);
        this.markTouched();
    }
}
