import {
    ChangeDetectionStrategy,
    Component,
    InputSignal,
    InputSignalWithTransform,
    Signal,
    ViewEncapsulation,
    WritableSignal,
    booleanAttribute,
    computed,
    inject,
    input,
    linkedSignal,
    numberAttribute,
    signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { EMPTY, filter, map, merge, mergeMap, Observable } from 'rxjs';

import { rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { INotification, NotificationBus, NotificationRef } from '@rt-tools/ui-kit-v2/core';

import { RtToastComponent } from './rt-toast.component';
import { RT_TOASTER_GAP_PX, IRtToaster } from './rt-toaster.model';

const BEM_BLOCK: string = 'rt-toaster';

const DEFAULT_DURATION_MS: number = 4000;

const DEFAULT_VISIBLE_TOASTS: number = 3;

/** Канал события без своего `channel` и тостера без входа: один тостер по-прежнему получает всё. */
const DEFAULT_CHANNEL: string = 'default';

@Component({
    selector: 'rt-toaster',
    templateUrl: './rt-toaster.component.html',
    styleUrl: './rt-toaster.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [RtToastComponent],
    host: {
        class: BEM_BLOCK,
        role: 'region',
        '[attr.aria-label]': 'ariaLabel()',
        '[class]': 'hostModifierClasses',
        '[style]': 'hostStackStyles',
        '(mouseenter)': 'onStackEnter()',
        '(mousemove)': 'onStackEnter()',
        '(mouseleave)': 'onStackLeave()',
        '(pointerdown)': 'onStackPointerDown()',
        '(pointerup)': 'onStackPointerUp()',
    },
})
export class RtToasterComponent {
    readonly #notificationBus: NotificationBus = inject(NotificationBus);

    protected readonly ariaLabel: Signal<string> = rtKitLabel('uiNotifications');

    #toastCounter: number = 0;

    protected readonly toasts: WritableSignal<IRtToaster.Toast[]> = signal<IRtToaster.Toast[]>([]);

    protected readonly heights: WritableSignal<IRtToaster.Height[]> = signal<IRtToaster.Height[]>([]);

    protected readonly expanded: WritableSignal<boolean> = linkedSignal<IRtToaster.Toast[], boolean>({
        source: this.toasts,
        computation: (toasts: IRtToaster.Toast[]): boolean => toasts.length < 1,
    });

    protected readonly interacting: WritableSignal<boolean> = signal<boolean>(false);

    protected readonly positionY: Signal<IRtToaster.PositionY> = computed((): IRtToaster.PositionY =>
        this.position().startsWith('top') ? 'top' : 'bottom'
    );

    protected readonly positionX: Signal<IRtToaster.PositionX> = computed((): IRtToaster.PositionX => {
        if (this.position().endsWith('left')) {
            return 'left';
        }
        return this.position().endsWith('center') ? 'center' : 'right';
    });

    public readonly position: InputSignal<IRtToaster.Position> = input<IRtToaster.Position>('bottom-right');

    public readonly duration: InputSignalWithTransform<number, number | string> = input<number, number | string>(DEFAULT_DURATION_MS, {
        transform: numberAttribute,
    });

    public readonly visibleToasts: InputSignalWithTransform<number, number | string> = input<number, number | string>(
        DEFAULT_VISIBLE_TOASTS,
        { transform: numberAttribute }
    );

    /** `replace` — новый тост уводит прежние их же анимацией ухода, а не копится стопкой. */
    public readonly mode: InputSignal<IRtToaster.Mode> = input<IRtToaster.Mode>('stack');

    public readonly expand: InputSignalWithTransform<boolean, boolean | string> = input<boolean, boolean | string>(false, {
        transform: booleanAttribute,
    });

    /**
     * Канал тостера: он показывает только события с этим `channel`. Второй тостер со своим каналом
     * держит закреплённые тосты в своём углу и своей стопке.
     */
    public readonly channel: InputSignal<string> = input<string>(DEFAULT_CHANNEL);

    public get hostModifierClasses(): Record<string, boolean> {
        return {
            [`${BEM_BLOCK}--y--${this.positionY()}`]: true,
            [`${BEM_BLOCK}--x--${this.positionX()}`]: true,
        };
    }

    public get hostStackStyles(): Record<string, string> {
        return {
            '--front-toast-height': `${this.heights()[0]?.height ?? 0}px`,
            '--gap': `${RT_TOASTER_GAP_PX}px`,
        };
    }

    constructor() {
        // Ручка тоста слушается до его ухода: `markClosed` завершает её потоки, и подписка уходит сама.
        this.#notificationBus
            .onEmit()
            .pipe(
                filter((event: INotification.Event): boolean => (event.payload.channel ?? DEFAULT_CHANNEL) === this.channel()),
                map((event: INotification.Event): IRtToaster.Toast => this.#addToast(event)),
                mergeMap((toast: IRtToaster.Toast): Observable<IRtToaster.Change> => this.#changesOf(toast)),
                takeUntilDestroyed()
            )
            .subscribe((change: IRtToaster.Change): void => this.#applyChange(change));
    }

    protected onStackEnter(): void {
        if (this.toasts().length > 0) {
            this.expanded.set(true);
        }
    }

    protected onStackLeave(): void {
        if (!this.interacting()) {
            this.expanded.set(false);
        }
    }

    protected onStackPointerDown(): void {
        this.interacting.set(true);
    }

    protected onStackPointerUp(): void {
        this.interacting.set(false);
    }

    protected onHeightAdded(height: IRtToaster.Height): void {
        this.heights.update((items: IRtToaster.Height[]): IRtToaster.Height[] =>
            this.#sortHeights([height, ...items.filter((item: IRtToaster.Height): boolean => item.toastId !== height.toastId)])
        );
    }

    protected onHeightRemoved(toastId: number): void {
        this.heights.update((items: IRtToaster.Height[]): IRtToaster.Height[] =>
            items.filter((item: IRtToaster.Height): boolean => item.toastId !== toastId)
        );
    }

    protected onDismissed(toastId: number): void {
        this.onHeightRemoved(toastId);
        this.toasts.update((items: IRtToaster.Toast[]): IRtToaster.Toast[] =>
            items.filter((item: IRtToaster.Toast): boolean => item.id !== toastId)
        );
    }

    #addToast(event: INotification.Event): IRtToaster.Toast {
        this.#toastCounter += 1;
        const toast: IRtToaster.Toast = {
            id: this.#toastCounter,
            severity: event.payload.severity,
            message: event.payload.message,
            description: event.payload.description,
            meta: event.payload.meta,
            action: event.payload.action,
            secondaryAction: event.payload.secondaryAction,
            filled: event.payload.filled,
            duration: event.payload.duration,
            progress: event.payload.progress,
            // eslint-disable-next-line sonarjs/deprecation -- устаревшее поле рисует, пока его не сняли после выпуска с RT-3872
            icon: event.payload.icon,
            glyph: event.payload.glyph,
            onDismiss: event.payload.onDismiss,
            progressValue: event.payload.progressValue,
            details: event.payload.details,
            component: event.payload.component,
            data: event.payload.data,
            bare: event.payload.bare,
            ref: event.ref instanceof NotificationRef ? event.ref : undefined,
        };
        this.toasts.update((items: IRtToaster.Toast[]): IRtToaster.Toast[] => [
            toast,
            ...(this.mode() === 'replace' ? items.map((item: IRtToaster.Toast): IRtToaster.Toast => this.#replaced(item)) : items),
        ]);

        return toast;
    }

    /** Изменения тоста от его ручки: обновление полей и просьба закрыть. Без ручки — ничего. */
    #changesOf(toast: IRtToaster.Toast): Observable<IRtToaster.Change> {
        const ref: NotificationRef | undefined = toast.ref;

        if (ref === undefined) {
            return EMPTY;
        }

        return merge(
            ref.onUpdate().pipe(map((patch: INotification.Update): IRtToaster.Change => ({ toastId: toast.id, patch }))),
            ref.onDismissRequest().pipe(map((): IRtToaster.Change => ({ toastId: toast.id, patch: { dismissRequested: true } })))
        );
    }

    #applyChange(change: IRtToaster.Change): void {
        this.toasts.update((items: IRtToaster.Toast[]): IRtToaster.Toast[] =>
            items.map((item: IRtToaster.Toast): IRtToaster.Toast => (item.id === change.toastId ? { ...item, ...change.patch } : item))
        );
    }

    #replaced(toast: IRtToaster.Toast): IRtToaster.Toast {
        return toast.replaced ? toast : { ...toast, replaced: true };
    }

    #sortHeights(items: IRtToaster.Height[]): IRtToaster.Height[] {
        const order: number[] = this.toasts().map((toast: IRtToaster.Toast): number => toast.id);
        return [...items].sort(
            (left: IRtToaster.Height, right: IRtToaster.Height): number => order.indexOf(left.toastId) - order.indexOf(right.toastId)
        );
    }
}
