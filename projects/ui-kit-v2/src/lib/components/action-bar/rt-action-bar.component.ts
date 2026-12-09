import { BooleanInput } from '@angular/cdk/coercion';
import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    InputSignal,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    computed,
    input,
    output,
    booleanAttribute,
    InputSignalWithTransform,
} from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { IRtIcon, TRtKitLabelParams } from '@rt-tools/ui-kit-v2/core';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { IRtIconPlace, RtIconComponent, rtIconPlace, RtIconPlacePipe } from '@rt-tools/ui-kit-v2/icon';
import { RtMenuItemComponent } from '@rt-tools/ui-kit-v2/menu';
import { RtPopoverDirective } from '@rt-tools/ui-kit-v2/popover';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';
import { IRtActionBar } from './rt-action-bar.model';

const BEM_BLOCK: string = 'rt-action-bar';

/** Действие вместе с готовой записью модификаторов: шаблон методов не зовёт. */
interface IActionView {
    readonly action: IRtActionBar.Action;
    readonly modifiers: Readonly<Record<string, boolean>>;
    /**
     * Имя кнопки для вспомогательных средств — у действия со значком. На грубом указателе подпись
     * снята правилом стиля, а значок немой: без имени кнопка осталась бы безымянной.
     */
    readonly ariaLabel: string | null;
}

/**
 * Полоса массовых действий: счёт слева, действия рядом, крестик справа.
 *
 * Своего состояния не держит вовсе — ни выбранного, ни открытости. Ей дают
 * настройку входом, а наружу она сообщает две вещи: что нажали действие и что
 * нажали крестик. Держатель `rt-action-bar-holder` решает, стоит ли она в
 * разметке и где над страницей приколота.
 *
 * Действие с вложенным списком само не срабатывает: оно заголовок группы, и
 * список раскрывается всплывающим слоем кита. Нажатие пункта списка закрывает
 * полосу так же, как нажатие обычного действия: где человек нажал — в полосе
 * или на шаг глубже — о трате выбранного не говорит ничего.
 */
@Component({
    selector: 'rt-action-bar',
    templateUrl: './rt-action-bar.component.html',
    styleUrl: './rt-action-bar.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        NgTemplateOutlet,
        RtIconComponent,
        RtIconButtonComponent,
        RtIconPlacePipe,
        RtMenuItemComponent,
        RtPopoverDirective,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
        role: 'toolbar',
    },
})
export class RtActionBarComponent {
    /** Подстановки счётчика: подпись собирает словарь, а не склейка слов в шаблоне. */
    readonly #countParams: Signal<TRtKitLabelParams> = computed((): TRtKitLabelParams => ({
        count: this.config().selected,
        total: this.config().total,
    }));

    protected readonly countText: Signal<string> = rtKitLabel('uiSelectedOf', this.#countParams);

    protected readonly closeLabel: Signal<string> = rtKitLabel('uiClose');

    /**
     * Действия с готовыми модификаторами. Признак значка стоит модификатором, а не
     * условием в шаблоне: подпись у действия со значком снимает правило стиля по
     * грубому указателю, и решать это условием значило бы увезти оформление в код.
     */
    protected readonly actions: Signal<readonly IActionView[]> = computed((): readonly IActionView[] =>
        this.config().actions.map((action: IRtActionBar.Action): IActionView => {
            // eslint-disable-next-line sonarjs/deprecation -- устаревшее поле рисует, пока его не сняли после выпуска с RT-3872
            const withIcon: boolean = rtIconPlace(action.icon, action.glyph) !== null;
            return { action, modifiers: { danger: action.look === 'danger', withIcon }, ariaLabel: withIcon ? action.label : null };
        })
    );

    /** Значок места `closeIcon`: новый вход `closeGlyph` побеждает старый. */
    protected readonly closePlace: Signal<IRtIconPlace | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIconPlace | null => rtIconPlace(this.closeIcon(), this.closeGlyph(), false)
    );

    /** На телефоне панель открывается в нижней шторке кита; `false` оставляет её у кнопки. */
    public readonly sheet: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    public readonly config: InputSignal<IRtActionBar.Config> = input.required<IRtActionBar.Config>();
    /**
     * Значок кнопки, закрывающей полосу.
     *
     * @deprecated Задайте `closeGlyph`; вход `closeIcon` снимается задачей RT-3836.
     */
    public readonly closeIcon: InputSignal<IRtIcon.Name> = input<IRtIcon.Name>('close');

    public readonly actionRun: OutputEmitterRef<IRtActionBar.Action> = output<IRtActionBar.Action>();

    /** Значок кнопки закрытия строкой: рисуется по стратегии глифов и побеждает `closeIcon`. */
    public readonly closeGlyph: InputSignal<string | null> = input<string | null>(null);

    public readonly closed: OutputEmitterRef<void> = output<void>();

    protected onAction(action: IRtActionBar.Action): void {
        action.run?.();
        this.actionRun.emit(action);
        this.closed.emit();
    }

    protected onClose(): void {
        this.closed.emit();
    }
}
