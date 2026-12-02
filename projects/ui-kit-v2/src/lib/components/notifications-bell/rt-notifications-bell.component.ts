import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    InputSignal,
    InputSignalWithTransform,
    output,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
} from '@angular/core';

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { IRtIconPlace, RtIconComponent, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';

const BEM_BLOCK: string = 'rt-notifications-bell';

const DEFAULT_ICON: IRtIcon.Name = 'bell';

/** Что принимает вход значка: имя из набора кита или пустая строка атрибута без значения. */
type TRtBellIconInput = IRtIcon.Name | '';

/**
 * Колокольчик в шапке: открывает ленту событий и показывает точкой, что
 * непрочитанное есть.
 *
 * Маркер — точка, а не число: точное число получатель видит в самой ленте, а
 * двузначное в шапке спорило бы с подписями разделов.
 */
@Component({
    selector: 'rt-notifications-bell',
    templateUrl: './rt-notifications-bell.component.html',
    styleUrl: './rt-notifications-bell.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // rt-tools
        BlockDirective,
        ElemDirective,

        // components
        RtIconComponent,
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtNotificationsBellComponent {
    /** Значок кнопки: новый вход `glyph`, а без него — `icon`. */
    protected readonly place: Signal<IRtIconPlace | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIconPlace | null => rtIconPlace(this.icon(), this.glyph(), false)
    );

    public readonly unread: InputSignalWithTransform<boolean, boolean | string> = input<boolean, boolean | string>(false, {
        transform: booleanAttribute,
    });

    /**
     * Имя значка кита. Та же кнопка шапки с другим значком ставится в слот `rtHeaderBell` рядом
     * с колокольчиком (элементом в `rt-header`, шаблоном в `rt-page-header`) — например кнопка помощника со значком `sparkle`. Пустое имя (атрибут без
     * значения) возвращает колокольчик: пустой значок рисовал бы пустую рамку.
     *
     * @deprecated Задайте `glyph`; вход `icon` снимается задачей RT-3836.
     */
    public readonly icon: InputSignalWithTransform<IRtIcon.Name, TRtBellIconInput> = input<IRtIcon.Name, TRtBellIconInput>(DEFAULT_ICON, {
        transform: (name: TRtBellIconInput): IRtIcon.Name => name || DEFAULT_ICON,
    });

    /** Значок строкой: рисуется по стратегии глифов и побеждает `icon`; пустой — колокольчик, как у `icon`. */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    public readonly ariaLabel: InputSignal<string> = input<string>('');

    /** Подпись маркера для скринридера: точка сама по себе ничего не говорит */
    public readonly unreadLabel: InputSignal<string> = input<string>('');

    public readonly clicked: OutputEmitterRef<void> = output<void>();

    protected onClick(): void {
        this.clicked.emit();
    }
}
