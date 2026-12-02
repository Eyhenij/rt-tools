import { BooleanInput } from '@angular/cdk/coercion';
import {
    booleanAttribute,
    computed,
    inject,
    input,
    output,
    ChangeDetectionStrategy,
    Component,
    InputSignal,
    InputSignalWithTransform,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
} from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RT_KIT_LABELS, TRtKitLabelMap } from '@rt-tools/ui-kit-v2/core';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { IRtIconPlace, RtIconComponent, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';
import { IRtTag } from '@rt-tools/ui-kit-v2/tag';

const BEM_BLOCK: string = 'rt-message';

/**
 * Alert / banner для уведомлений с 6 severities и default icon mapping.
 *
 * По умолчанию `role="alert"` на корневом `<aside>` — screen reader озвучивает
 * содержимое сразу после маунта (полезно для inline-фидбэка форм типа
 * «Сохранено успешно» / «{{ assignError() }}»). Вход `live="status"` ставит
 * `role="status"`: так плашка в ленте не перебивает диктор.
 *
 * Severity-палитра идентична `rt-tag` (`info` / `success` / `warning` / `danger` /
 * `secondary` / `neutral`); тип `IRtTag.Severity` переиспользуется напрямую, чтобы
 * не дублировать union. Цвета — через семантические `--rt-color-state-*` токены,
 * layout — через primitive `--rt-space-*` / `--rt-radius-*`. BEM-разметка через
 * директивы `rtBlock` / `rtElem` / `rtMod` из `@rt-tools/core`.
 *
 * Default icon по severity:
 * - `info` → `info-circle`
 * - `success` → `check`
 * - `warning` → `ico-warning`
 * - `danger` → `ico-error`
 * - `secondary` / `neutral` → `null` (icon не рендерится)
 *
 * Любой default можно переопределить через `[icon]="..."`, либо явно отключить
 * передачей `[icon]="null"` (override срабатывает только для truthy значений).
 */
@Component({
    selector: 'rt-message',
    templateUrl: './rt-message.component.html',
    styleUrl: './rt-message.component.scss',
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
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
    },
})
export class RtMessageComponent {
    /** Default icon mapping для каждой severity. `null` — иконка не рендерится. */
    readonly #severityIconDefaults: Readonly<Record<IRtTag.Severity, IRtIcon.Name | null>> = {
        info: 'info-circle',
        success: 'check',
        warning: 'ico-warning',
        danger: 'ico-error',
        secondary: null,
        neutral: null,
    };

    /**
     * Финальное имя иконки: явный override через `[icon]` имеет приоритет; иначе —
     * default по severity. Чтобы скрыть иконку у severity, у которой есть default,
     * передайте пустую строку как `[icon]` — она будет falsy и не «победит» default.
     * Полное отключение делается через severity `secondary` / `neutral`.
     */
    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    protected readonly effectiveIcon: Signal<IRtIconPlace | null> = computed((): IRtIconPlace | null => {
        if (this.hideIcon()) {
            return null;
        }
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        const override: IRtIcon.Name | null = this.icon() || this.#severityIconDefaults[this.severity()];
        return rtIconPlace(override, this.glyph());
    });

    /** Семантическая палитра. По умолчанию `info` (синий info-banner). */
    public readonly severity: InputSignal<IRtTag.Severity> = input<IRtTag.Severity>('info');

    /**
     * Override default-icon. `null` — использовать default по severity.
     *
     * @deprecated Задайте `glyph`; вход `icon` снимается задачей RT-3836.
     */
    public readonly icon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Значок строкой: рисуется по стратегии глифов и побеждает `icon` и default; пустая строка снимает значок. */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    /** Полностью скрыть иконку (даже если у severity есть default) — только текст. */
    public readonly hideIcon: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Рендерит close-button справа (rt-icon-button ghost sm). */
    public readonly closable: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Как диктор объявляет сообщение. `alert` — сразу и с перебиванием: ошибка формы, итог
     * сохранения. `status` — спокойно, в свою очередь: плашка в ленте, которая рисуется вместе с
     * историей и ни о чём срочном не говорит. Любое другое значение, в том числе пустой атрибут,
     * даёт `alert`.
     */
    public readonly live: InputSignalWithTransform<'alert' | 'status', string> = input<'alert' | 'status', string>('alert', {
        transform: (value: string): 'alert' | 'status' => (value === 'status' ? 'status' : 'alert'),
    });

    /** Эмиттится при клике на close-button (только если `closable=true`). */
    public readonly closed: OutputEmitterRef<void> = output<void>();

    protected onClose(): void {
        this.closed.emit();
    }
}
