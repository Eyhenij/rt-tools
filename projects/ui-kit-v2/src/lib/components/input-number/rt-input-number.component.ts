import { BooleanInput } from '@angular/cdk/coercion';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    ElementRef,
    forwardRef,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    LOCALE_ID,
    signal,
    Signal,
    viewChild,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RT_KIT_LABELS, TRtKitLabelMap } from '@rt-tools/ui-kit-v2/core';
import { RtFormControlBase, rtBoundOrNull } from '@rt-tools/ui-kit-v2/form-control';
import { IRtInput } from '@rt-tools/ui-kit-v2/core';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { IRtIconPlace, RtIconComponent, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';

const BEM_BLOCK: string = 'rt-input-number';

/** Значок стрелки шага в поле `sm`: в шкале значков такой ступени нет. */
const SMALL_STEP_ICON_PX: number = 10;

/**
 * Парсит строку в `number | null` по разделителям локали: `groupSep` и любые
 * пробелы удаляются, оставшийся разделитель дробной части приводится к точке.
 *
 * Разбор обязан знать локаль, иначе он расходится с показом: в `en-US` разряды
 * группируются запятой, и набранное `1000` показывалось как `1,000`, а в форму
 * уходила `1` — безусловная замена первой запятой на точку читала разделитель
 * разрядов как десятичный.
 *
 * Пустая строка / NaN → null.
 */
function parseNumber(text: string, groupSep: string): number | null {
    const withoutSpaces: string = text.replace(/\s/g, '');
    // Пробельный разделитель разрядов (ru) уже снят предыдущей строкой.
    const withoutGroups: string = groupSep.trim() === '' ? withoutSpaces : withoutSpaces.split(groupSep).join('');
    const cleaned: string = withoutGroups.replace(/,/g, '.');
    if (cleaned === '') {
        return null;
    }
    const parsed: number = parseFloat(cleaned);
    return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Клампит `value` в диапазон `[min, max]`. `null` границы игнорируются —
 * соответствующая сторона остаётся неограниченной.
 */
function clamp(value: number, min: number | null, max: number | null): number {
    let result: number = value;
    if (min !== null && result < min) {
        result = min;
    }
    if (max !== null && result > max) {
        result = max;
    }
    return result;
}

/** Число знаков после точки в записи числа: у 0,25 — два, у 3 — ноль. */
function fractionDigitsOf(value: number): number {
    const text: string = String(value);
    const dot: number = text.indexOf('.');
    return dot < 0 ? 0 : Math.min(20, text.length - dot - 1);
}

/**
 * Значение после шага стрелкой. Пустое поле шагает от нуля, как числовое поле
 * браузера. Сумма округляется до знаков шага и значения — иначе 0,1 + 0,2 даёт
 * 0,30000000000000004, — и зажимается в диапазон.
 */
function stepValue(current: number | null, delta: number, min: number | null, max: number | null): number {
    const base: number = current ?? 0;
    const digits: number = Math.max(fractionDigitsOf(base), fractionDigitsOf(delta));
    return clamp(Number((base + delta).toFixed(digits)), min, max);
}

/**
 * Форматирует `number | null` в строку с группировкой разрядов (неразрывный
 * пробел) и заданным fractionDigits diapason. `value === null` → "".
 * `maxFractionDigits` ограничивается сверху 20 (лимит Intl). Итоговый
 * precision = `max(min, min(max, 20))` и фиксирует одинаковую нижнюю/верхнюю
 * границу дробной части (как прежний `toFixed`), меняется только группировка
 * и десятичный разделитель — их даёт `locale`.
 *
 * `grouped === false` снимает разделители разрядов: у года, номера дома и кода
 * разряды значения не несут, и `2026` показывалось как `2 026`.
 */
function formatNumber(
    value: number | null,
    minFractionDigits: number,
    maxFractionDigits: number,
    locale: string,
    grouped: boolean
): string {
    if (value === null) {
        return '';
    }
    const cappedMax: number = Math.min(maxFractionDigits, 20);
    const precision: number = Math.min(20, Math.max(minFractionDigits, cappedMax));
    return value.toLocaleString(locale, {
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
        useGrouping: grouped,
    });
}

/**
 * Numeric input с parse/format/clamp logic. Использует native
 * `<input type="text" inputmode="decimal">` (НЕ `type="number"` — избегаем
 * browser spinner quirks: scroll-wheel value changes, locale-specific decimal
 * separators, inconsistent step rounding).
 *
 * CVA через общий `RtFormControlBase` — авто-подсветка invalid, `clearable`
 * (крестик при непустом display). Parser принимает `,`/`.`, невалидный ввод
 * (NaN) не эмитится во время набора; на blur невалидное → null, валидное —
 * clamp + format.
 *
 * Визуально и по токенам идентичен rt-input (`--rt-input-*`): host — box,
 * `<input>` — прозрачный `__field`.
 */
@Component({
    selector: 'rt-input-number',
    templateUrl: './rt-input-number.component.html',
    styleUrl: './rt-input-number.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        RtIconButtonComponent,
        RtIconComponent,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    providers: [
        // Алиас базового токена — для contentChild(RtFormControlBase) в rt-field.
        { provide: RtFormControlBase, useExisting: forwardRef(() => RtInputNumberComponent) },
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
        '[class.rt-input-number--disabled]': 'isDisabled()',
        '[class.rt-input-number--invalid]': 'isInvalid()',
        '[class.rt-input-number--readonly]': 'isReadonly()',
        '[class.rt-input-number--borderless]': '!bordered()',
        '[class.rt-input-number--appearance--fill]': "appearance() === 'fill'",
        '[class.rt-input-number--appearance--pill]': "appearance() === 'pill'",
        '[class.rt-input-number--size--sm]': "size() === 'sm'",
        '[class.rt-input-number--size--lg]': "size() === 'lg'",
        '(mousedown)': 'onHostMousedown($event)',
    },
})
export class RtInputNumberComponent extends RtFormControlBase<number | null> {
    readonly #locale: string = inject(LOCALE_ID);

    // Символ группировки разрядов из локали (для ru — неразрывный пробел). Берём
    // тот же, что отдаёт toLocaleString на blur — тогда live и blur выглядят
    // одинаково, а parseNumber (стрипает \s) парсит обратно обе формы.
    readonly #groupSep: string = (1000).toLocaleString(this.#locale).replace(/\d/g, '') || ' ';

    /**
     * Что в этой локали можно набрать как разделитель дробной части: всё из
     * «.,», кроме того, чем локаль разделяет разряды. В `ru` разряды разделяет
     * неразрывный пробел, поэтому годятся оба знака; в `en-US` запятая — это
     * разряды, и десятичной остаётся только точка. Иначе набранное `1,5`
     * значило бы в показе одно, а в разборе другое.
     */
    readonly #decimalSepPattern: RegExp = new RegExp(`[${['.', ','].filter((char: string): boolean => char !== this.#groupSep).join('')}]`);

    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    protected readonly fieldEl: Signal<ElementRef<HTMLInputElement> | undefined> = viewChild<ElementRef<HTMLInputElement>>('fieldEl');

    protected readonly displayValue: WritableSignal<string> = signal<string>('');

    // Крестик показываем только при непустом и ненулевом значении: 0 — это и
    // есть результат очистки, поэтому при нём кнопка сброса не нужна.
    protected readonly hasValue: Signal<boolean> = computed(
        (): boolean => this.displayValue() !== '' && this.value() !== null && this.value() !== 0
    );

    /** Значок стрелки: в поле `sm` он 10 px, как в макете, в остальных — ступень `xs` (12 px). */
    protected readonly stepIconSize: Signal<IRtIcon.SizeInput> = computed((): IRtIcon.SizeInput =>
        this.size() === 'sm' ? SMALL_STEP_ICON_PX : 'xs'
    );

    /** Шаг вверх возможен, пока значение не дошло до `max`; пустое поле шагает всегда. */
    protected readonly canStepUp: Signal<boolean> = computed((): boolean => {
        const value: number | null = this.value();
        const max: number | null = this.max();
        return !this.isDisabled() && (value === null || max === null || value < max);
    });

    /** Шаг вниз возможен, пока значение не дошло до `min`. */
    protected readonly canStepDown: Signal<boolean> = computed((): boolean => {
        const value: number | null = this.value();
        const min: number | null = this.min();
        return !this.isDisabled() && (value === null || min === null || value > min);
    });

    /** Значок начала поля: новый вход `startGlyph` побеждает `iconLeft`. */
    protected readonly startPlace: Signal<IRtIconPlace | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIconPlace | null => rtIconPlace(this.iconLeft(), this.startGlyph())
    );

    public override readonly fieldLabelInside: boolean = true;
    /** Вид рамки: `outline` — рамка со всех сторон, `fill` — залитое поле с чертой снизу. */
    public readonly appearance: InputSignal<IRtInput.Appearance> = input<IRtInput.Appearance>('outline');

    public readonly displayText: Signal<string> = computed((): string => this.displayValue());

    /** @deprecated Задайте `startGlyph`; вход `iconLeft` снимается задачей RT-3836. */
    public readonly iconLeft: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Значок начала поля строкой: имя Material или имя кита, побеждает `iconLeft`; пустая строка снимает значок. */
    public readonly startGlyph: InputSignal<string | null> = input<string | null>(null);
    /** Текстовый префикс слева от значения (напр. «₽» для рублёвых сумм). */
    public readonly prefix: InputSignal<string | null> = input<string | null>(null);
    public readonly placeholder: InputSignal<string> = input<string>('');
    /** Нижняя граница. `undefined` — сигнальная форма не задала границу: границы нет. */
    public readonly min: InputSignalWithTransform<number | null, number | null | undefined> = input<
        number | null,
        number | null | undefined
    >(null, { transform: rtBoundOrNull });
    /** Верхняя граница. `undefined` — сигнальная форма не задала границу: границы нет. */
    public readonly max: InputSignalWithTransform<number | null, number | null | undefined> = input<
        number | null,
        number | null | undefined
    >(null, { transform: rtBoundOrNull });
    public readonly minFractionDigits: InputSignal<number> = input<number>(0);
    public readonly maxFractionDigits: InputSignal<number> = input<number>(2);
    /**
     * Группировать ли разряды. Снимается у чисел, которые разрядами не читаются:
     * год, номер дома, код. У года разделитель превращает `2026` в `2 026`.
     */
    public readonly grouped: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /** Сколько прибавляет и вычитает одна стрелка или клавиша «вверх» и «вниз». */
    public readonly step: InputSignal<number> = input<number>(1);

    /** Показывать ли стрелки шага справа в поле. Клавиши шагают и без них. */
    public readonly stepper: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    public override writeValue(value: number | null): void {
        super.writeValue(value);
        this.displayValue.set(formatNumber(this.value(), this.minFractionDigits(), this.maxFractionDigits(), this.#locale, this.grouped()));
    }

    protected getEmptyValue(): number | null {
        return null;
    }

    protected focusAfterClear(): void {
        this.fieldEl()?.nativeElement.focus();
    }

    /**
     * Падинг/гэп рамки принадлежат host-контейнеру, а не `<input>`, поэтому клик
     * по этой зоне сам по себе не фокусирует поле. Перехватываем mousedown и
     * переводим фокус в input — но только если клик не пришёлся на само поле
     * (там нужно нативное позиционирование курсора) и не на интерактивный
     * постфикс (крестик-очистка со своим обработчиком). Стрелки шага фокус не
     * забирают: нажатие на них оставляет его в поле, как в макете.
     */
    protected onHostMousedown(event: MouseEvent): void {
        if (this.isDisabled()) {
            return;
        }
        const field: HTMLInputElement | undefined = this.fieldEl()?.nativeElement;
        const target: HTMLElement = event.target as HTMLElement;
        if (!field || target === field || target.closest('rt-icon-button')) {
            return;
        }
        event.preventDefault();
        field.focus();
    }

    /**
     * Крестик сбрасывает поле не в пустое/null, а в 0 — отформатированный по
     * текущему fractionDigits (например `0,00`). Числовые поля всегда имеют
     * осмысленный ноль, поэтому «очистка» = обнуление, а не пустое значение.
     */
    protected override clearValue(): void {
        this.value.set(0);
        this.displayValue.set(formatNumber(0, this.minFractionDigits(), this.maxFractionDigits(), this.#locale, this.grouped()));
    }

    protected onInput(event: Event): void {
        const target: HTMLInputElement = event.target as HTMLInputElement;
        const raw: string = target.value;
        const caret: number = target.selectionStart ?? raw.length;

        // Live-группировка разрядов прямо во время набора (1000000 → 1 000 000).
        const formatted: string = this.#groupDisplay(raw);
        const nextCaret: number = this.#restoreCaret(raw, caret, formatted);

        // Пишем value императивно ДО Angular CD: тогда повторная запись биндинга
        // `[value]` будет той же строкой и не сбросит каретку в конец. Затем
        // восстанавливаем позицию по числу значимых символов слева от курсора.
        target.value = formatted;
        target.setSelectionRange(nextCaret, nextCaret);
        this.displayValue.set(formatted);

        const parsed: number | null = parseNumber(formatted, this.#groupSep);
        if (parsed === null) {
            // Только реально пустой ввод → emit null (пользователь очистил поле).
            // Нечисловой ввод стрипается из отображения, но prev value держится до
            // blur — поэтому проверяем исходный `raw`, а не очищенный `formatted`.
            if (raw.trim() === '') {
                this.value.set(null);
                this.emitChange(null);
            }
            return;
        }
        this.value.set(parsed);
        this.emitChange(parsed);
    }

    protected onBlur(): void {
        const parsed: number | null = parseNumber(this.displayValue(), this.#groupSep);
        if (parsed === null) {
            this.value.set(null);
            this.displayValue.set('');
            this.emitChange(null);
            this.markTouched();
            return;
        }
        const clamped: number = clamp(parsed, this.min(), this.max());
        const formatted: string = formatNumber(clamped, this.minFractionDigits(), this.maxFractionDigits(), this.#locale, this.grouped());
        // `formatted` содержит разделители локали — обратный парс через
        // parseNumber (а не parseFloat) даёт округлённое числовое значение.
        const rounded: number = parseNumber(formatted, this.#groupSep) ?? clamped;
        this.value.set(rounded);
        this.displayValue.set(formatted);
        this.emitChange(rounded);
        this.markTouched();
    }

    /**
     * Шаг стрелкой: `1` — вверх, `-1` — вниз. Стрелка к достигнутой границе и
     * выключенное поле не шагают. Значение уходит в форму сразу, как при наборе.
     */
    protected stepBy(direction: 1 | -1): void {
        if (!(direction > 0 ? this.canStepUp() : this.canStepDown())) {
            return;
        }
        const next: number = stepValue(this.value(), direction * this.step(), this.min(), this.max());
        const formatted: string = formatNumber(next, this.minFractionDigits(), this.maxFractionDigits(), this.#locale, this.grouped());
        const rounded: number = parseNumber(formatted, this.#groupSep) ?? next;
        this.value.set(rounded);
        this.displayValue.set(formatted);
        this.emitChange(rounded);
    }

    /** Клавиши «вверх» и «вниз» шагают, как стрелки, и не двигают каретку в край текста. */
    protected onKeydown(event: KeyboardEvent): void {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
            return;
        }
        event.preventDefault();
        this.stepBy(event.key === 'ArrowUp' ? 1 : -1);
    }

    /**
     * Live-форматирование строки во время набора: целая часть группируется по
     * разрядам (`#groupSep`), дробная остаётся как набрана (хвостовая запятая и
     * нули сохраняются, чтобы их можно было дописать). Разделителем дробной
     * части считается только то, что им может быть в этой локали
     * (`#decimalSepPattern`), — иначе запятая-разряды в `en-US` читалась бы как
     * десятичная. Разделитель допускается всегда — округление по
     * `maxFractionDigits` происходит на blur
     * (поэтому в целочисленном поле «1000,5» парсится и округлится, а не склеится
     * в «10005»). Группировка — линейным проходом, а не `Number()`, чтобы не
     * терять точность на суммах длиннее 2^53.
     */
    #groupDisplay(raw: string): string {
        const negative: boolean = raw.trimStart().startsWith('-');

        let sep: string = '';
        let fracDigits: string = '';
        let intDigits: string;

        const sepIndex: number = raw.search(this.#decimalSepPattern);
        if (sepIndex >= 0) {
            sep = raw.charAt(sepIndex);
            intDigits = raw.slice(0, sepIndex).replace(/\D/g, '');
            fracDigits = raw.slice(sepIndex + 1).replace(/\D/g, '');
        } else {
            intDigits = raw.replace(/\D/g, '');
        }

        // Ведущие нули убираем, но сохраняем один «0» перед десятичным разделителем.
        intDigits = intDigits.replace(/^0+(?=\d)/, '');

        let intPart: string;
        if (intDigits === '') {
            intPart = sep === '' ? '' : '0';
        } else {
            // Набор идёт тем же видом, что и показ на blur: иначе разделители
            // появлялись бы при наборе и пропадали после ухода из поля.
            intPart = this.grouped() ? this.#groupInteger(intDigits) : intDigits;
        }

        let out: string = negative ? `-${intPart}` : intPart;
        if (sep !== '') {
            out += sep + fracDigits;
        }
        return out;
    }

    /**
     * Группирует строку цифр по три справа налево, вставляя `#groupSep`. Без
     * регэкспа намеренно — `(\d{3})+`-lookahead флагуется как ReDoS-уязвимый, а
     * линейный проход и быстрее, и безопасен.
     */
    #groupInteger(digits: string): string {
        const length: number = digits.length;
        let out: string = '';
        for (let i: number = 0; i < length; i++) {
            if (i > 0 && (length - i) % 3 === 0) {
                out += this.#groupSep;
            }
            out += digits.charAt(i);
        }
        return out;
    }

    /**
     * Пересчитывает позицию каретки после вставки разделителей разрядов: считает
     * значимые символы (цифры и десятичный разделитель — не group-separator)
     * слева от старой каретки и находит ту же точку в новой строке. Иначе курсор
     * прыгал бы в конец при каждом вставленном пробеле.
     */
    #restoreCaret(raw: string, caret: number, formatted: string): number {
        const isAnchor: (ch: string) => boolean = (ch: string): boolean => /[\d.,]/.test(ch);

        let need: number = 0;
        for (let i: number = 0; i < caret && i < raw.length; i++) {
            if (isAnchor(raw.charAt(i))) {
                need++;
            }
        }
        if (need === 0) {
            return formatted.startsWith('-') ? 1 : 0;
        }

        let seen: number = 0;
        let pos: number = 0;
        while (pos < formatted.length) {
            if (isAnchor(formatted.charAt(pos))) {
                seen++;
                if (seen === need) {
                    pos++;
                    break;
                }
            }
            pos++;
        }
        return pos;
    }
}
