import { BooleanInput } from '@angular/cdk/coercion';
import { NgTemplateOutlet } from '@angular/common';
import {
    booleanAttribute,
    computed,
    contentChild,
    contentChildren,
    effect,
    inject,
    input,
    viewChild,
    AfterContentInit,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    InputSignal,
    InputSignalWithTransform,
    Signal,
    signal,
    TemplateRef,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { ValidationErrors } from '@angular/forms';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RT_KIT_LABELS, TRtKitLabelKey, TRtKitLabelMap, rtKitLabel, rtSlotTemplates } from '@rt-tools/ui-kit-v2/core';
import { IRtFieldChoice, IRtFieldChoiceMember, rtNotchWidth, RtFormControlBase, RT_FIELD_CHOICE } from '@rt-tools/ui-kit-v2/form-control';
import { RtIconComponent } from '@rt-tools/ui-kit-v2/icon';
import { RtSkeletonComponent } from '@rt-tools/ui-kit-v2/skeleton';
import { RtTooltipDirective } from '@rt-tools/ui-kit-v2/tooltip';
import { RtFieldHintDirective } from './rt-field-hint.directive';
import { RT_FIELD_DEFAULT_ERROR_KEYS, RT_FIELD_EMPTY_VALUE, IRtField } from './rt-field.model';

const BEM_BLOCK: string = 'rt-field';

/** Счётчик для авто-id (связка label[for] ↔ controlId спроецированного контрола). */
let uidSeed: number = 0;

function nextAutoId(): string {
    uidSeed += 1;
    return `rt-field-${uidSeed}`;
}

/** Порядок полей выбора на странице: регистрируются они в порядке создания. */
function byPage(a: IRtFieldChoiceMember, b: IRtFieldChoiceMember): number {
    return a.element.compareDocumentPosition(b.element) === a.element.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

/**
 * Обёртка единой анатомии поля: label (+ опц. help-иконка с подсказкой кита, + авто «*»
 * для required) сверху, спроецированный rt-контрол посередине, hint/error снизу.
 * `required` объявляет поле обязательным там, где валидатора на контроле нет (шаблонная форма).
 * `hideRequiredMark` глушит авто-«*» — для форм, где все поля обязательны и
 * маркер лишний (логин).
 * `reserveHintSpace` держит под контролом строку высотой в одно сообщение даже
 * когда ни ошибки, ни hint нет — чтобы появление ошибки не сдвигало форму вниз
 * (нужно для полей без постоянного hint, напр. логин).
 *
 * Читает контрол через contentChild(RtFormControlBase): авто-связывает label[for],
 * прокидывает read-only режим, показывает текст ошибки/required-маркер. На loading
 * ставит заглушку на место контрола и прячет его, не убирая из формы (label/hint видимы) —
 * нужно для route-aside, где поля рендерятся до прихода данных.
 */
@Component({
    selector: 'rt-field',
    templateUrl: './rt-field.component.html',
    styleUrls: ['./rt-field.component.scss', './rt-field-label-inside.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        NgTemplateOutlet,
        RtIconComponent,
        RtTooltipDirective,
        RtSkeletonComponent,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    providers: [{ provide: RT_FIELD_CHOICE, useExisting: RtFieldComponent }],
    host: {
        class: BEM_BLOCK,
        '[class.rt-field--filled]': 'filled()',
        '[class.rt-field--invalid]': 'showError()',
        '[class.rt-field--static]': 'isStatic()',
        '[class.rt-field--label-inside]': 'labelInside()',
        '[style.--rt-field-notch-width]': "notchWidth() + 'px'",
    },
})
export class RtFieldComponent implements AfterContentInit, IRtFieldChoice {
    // contentChild нельзя объявлять на ES-private (#) поле — Angular это запрещает,
    // поэтому проекция контрола живёт в protected-поле.
    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    protected readonly projectedControl: Signal<RtFormControlBase<unknown> | undefined> = contentChild(RtFormControlBase);

    // Шаблоны подсказки (с разметкой) — если есть, рисуются вместо строкового [hint], все по порядку.
    protected readonly hintSlots: Signal<readonly RtFieldHintDirective[]> = contentChildren(RtFieldHintDirective);
    protected readonly hintTemplates: Signal<TemplateRef<unknown>[]> = computed((): TemplateRef<unknown>[] =>
        rtSlotTemplates(this.hintSlots())
    );

    readonly #autoId: string = nextAutoId();

    /** Поля выбора, вставшие в это поле: список ведут они сами, в порядке создания. */
    readonly #choices: WritableSignal<readonly IRtFieldChoiceMember[]> = signal<readonly IRtFieldChoiceMember[]>([]);

    /** Первое негодное поле выбора в порядке страницы. */
    readonly #unfitChoice: Signal<IRtFieldChoiceMember | null> = computed(
        (): IRtFieldChoiceMember | null =>
            this.#choices()
                .filter((it: IRtFieldChoiceMember): boolean => it.invalid())
                .sort(byPage)[0] ?? null
    );

    /** id узла с текстом пояснения: им кнопка «?» описана для программы чтения экрана. */
    protected readonly helpId: string = `${this.#autoId}-help`;

    /** Строка подписи: по её ширине материальный набор вырезает разрыв в рамке. `#`-поле `viewChild` не принимает. */
    protected readonly labelRow: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('labelRow');

    /**
     * Ширина подписи на рамке, px. Разрыв рамки под подписью, как у поля Material, режется по этому
     * числу: ширину подписи стили сами не знают.
     */
    protected readonly notchWidth: Signal<number> = rtNotchWidth(this.labelRow);

    /** Итоговый id: явный controlId контрола важнее авто-id. */
    protected readonly controlId: Signal<string> = computed((): string => this.projectedControl()?.effectiveControlId() ?? this.#autoId);

    /** Обязательность поля выбора: по слову формы или по входу `required`, который ошибки ему не даёт. */
    readonly #choiceRequired: Signal<boolean> = computed(
        (): boolean => this.choiceState() && this.#choices().some((it: IRtFieldChoiceMember): boolean => this.required() || it.required())
    );

    protected readonly isRequired: Signal<boolean> = computed(
        (): boolean => !!this.projectedControl()?.required() || this.#choiceRequired()
    );

    protected readonly showError: Signal<boolean> = computed(
        (): boolean => !!this.projectedControl()?.invalid() || this.#unfitChoice() !== null
    );

    /**
     * У контрола есть значение. Под материальным набором по нему подпись поднимается на рамку:
     * текст значения есть у всех контролов, поэтому одно правило служит полю, области текста,
     * числу и выбору.
     */
    protected readonly filled: Signal<boolean> = computed((): boolean => (this.projectedControl()?.displayText() ?? '') !== '');

    /** Поле без рамки ввода — только для чтения или в загрузке: подпись остаётся над значением. */
    protected readonly isStatic: Signal<boolean> = computed(
        (): boolean => this.readonly() || this.loading() || !!this.projectedControl()?.isReadonly()
    );

    /** Подпись материального набора ложится внутрь контрола: только у полей с местом подсказки. */
    protected readonly labelInside: Signal<boolean> = computed(
        (): boolean => !this.isStatic() && !!this.projectedControl()?.fieldLabelInside
    );

    /** Имя первого сработавшего валидатора: сообщений показываем по одному */
    readonly #failedValidator: Signal<string> = computed((): string => {
        const control: RtFormControlBase<unknown> | undefined = this.projectedControl();
        const choice: IRtFieldChoiceMember | null = control?.invalid() ? null : this.#unfitChoice();
        const errs: ValidationErrors | null = (choice ?? control)?.errors() ?? null;
        return errs ? (Object.keys(errs)[0] ?? '') : '';
    });

    /**
     * Умолчание переводится по ключу.
     *
     * Ключ передаётся сигналом, а не строкой: так подпись пересчитывается и при
     * смене валидатора, и при смене языка — пользователь переключает его
     * на лету, и текст ошибки обязан переключиться вместе с формой.
     */
    readonly #defaultErrorText: Signal<string> = rtKitLabel(
        computed((): TRtKitLabelKey | '' => RT_FIELD_DEFAULT_ERROR_KEYS[this.#failedValidator()] ?? '')
    );

    /** Сообщение об ошибке: текст, переданный формой, важнее умолчания */
    protected readonly errorText: Signal<string> = computed((): string => {
        const validator: string = this.#failedValidator();
        if (!validator) {
            return '';
        }
        const own: string | undefined = this.errors()[validator];
        if (own) {
            return own;
        }
        return RT_FIELD_DEFAULT_ERROR_KEYS[validator] ? this.#defaultErrorText() : '';
    });

    protected readonly emptyValue: string = RT_FIELD_EMPTY_VALUE;

    public readonly label: InputSignal<string> = input<string>('');
    public readonly hint: InputSignal<string> = input<string>('');
    public readonly help: InputSignal<string> = input<string>('');
    public readonly readonly: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    public readonly loading: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    /**
     * Поле обязательно, хотя валидатора на контроле нет: шаблонная форма его не кладёт. Даёт «*» и
     * ошибку под тронутым пустым полем. Форму недействительной не делает — решение о записи
     * остаётся у формы.
     */
    public readonly required: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    /**
     * Показать состояние полей выбора — флажка, переключателя, счётчика и радиокнопки: текст ошибки,
     * звёздочку и красный вид. Без входа поле о них молчит, как раньше: приложение могло нарисовать
     * ошибку само. Ошибка поля ввода, стоящего рядом, идёт первой.
     */
    public readonly choiceState: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    public readonly hideRequiredMark: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    public readonly reserveHintSpace: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });
    public readonly errors: InputSignal<IRtField.ErrorMessages> = input<IRtField.ErrorMessages>({});

    /** Слово поля полям выбора: показывать ли им состояние формы. */
    public readonly choiceShown: Signal<boolean> = this.choiceState;

    constructor() {
        // Реактивно прокидываем read-only режим в спроецированный контрол.
        effect((): void => {
            this.projectedControl()?.setReadonly(this.readonly());
        });
        effect((): void => {
            this.projectedControl()?.setRequired(this.required());
        });
        effect((): void => {
            this.projectedControl()?.setFieldLabel(this.label());
        });
    }

    public registerChoice(member: IRtFieldChoiceMember): void {
        this.#choices.update((members: readonly IRtFieldChoiceMember[]): readonly IRtFieldChoiceMember[] => [...members, member]);
    }

    public unregisterChoice(member: IRtFieldChoiceMember): void {
        this.#choices.update((members: readonly IRtFieldChoiceMember[]): readonly IRtFieldChoiceMember[] =>
            members.filter((it: IRtFieldChoiceMember): boolean => it !== member)
        );
    }

    public ngAfterContentInit(): void {
        const ctrl: RtFormControlBase<unknown> | undefined = this.projectedControl();
        // Авто-id только если у контрола нет явного controlId — для label[for].
        if (ctrl && ctrl.effectiveControlId() === null) {
            ctrl.assignControlId(this.#autoId);
        }
    }
}
