import { FocusKeyManager } from '@angular/cdk/a11y';
import { BooleanInput } from '@angular/cdk/coercion';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition, Overlay, OverlayModule } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChildren,
    DestroyRef,
    effect,
    ElementRef,
    inject,
    Injector,
    isDevMode,
    input,
    InputSignal,
    InputSignalWithTransform,
    output,
    OutputEmitterRef,
    Signal,
    signal,
    TemplateRef,
    viewChild,
    ViewContainerRef,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Observable, Subject, switchMap } from 'rxjs';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { rtKitLabel, RtSlotOutletDirective } from '@rt-tools/ui-kit-v2/core';
import { BreakpointsService, carryThemeScope, materialPresetClassesOf } from '@rt-tools/ui-kit-v2/core';
import { IRtIconPlace, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';
import { IRtIconButton, RT_ICON_BUTTON_PLACE, RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import {
    IRtPopoverSheetOpened,
    RT_POPOVER_SHEET,
    rtClosePopoverSheet,
    rtOpenPopoverSheet,
    rtPopoverSheetDismissals,
} from '@rt-tools/ui-kit-v2/popover';
import { RtMenuContentDirective } from './rt-menu-content.directive';
import { RtMenuItemComponent } from './rt-menu-item.component';
import { IRtMenu } from './rt-menu.model';

const BEM_BLOCK: string = 'rt-menu';

/** Коробка шторки, спрятанная до ответа окна подтверждения: вид — в `rt-menu.component.scss`. */
const SHEET_HELD_CLASS: string = `${BEM_BLOCK}__sheet--held`;

const POSITION_BELOW_END: ConnectedPosition = {
    originX: 'end',
    originY: 'bottom',
    overlayX: 'end',
    overlayY: 'top',
    offsetY: 4,
};
const POSITION_ABOVE_END: ConnectedPosition = {
    originX: 'end',
    originY: 'top',
    overlayX: 'end',
    overlayY: 'bottom',
    offsetY: -4,
};
const POSITION_BELOW_START: ConnectedPosition = {
    originX: 'start',
    originY: 'bottom',
    overlayX: 'start',
    overlayY: 'top',
    offsetY: 4,
};
const POSITION_ABOVE_START: ConnectedPosition = {
    originX: 'start',
    originY: 'top',
    overlayX: 'start',
    overlayY: 'bottom',
    offsetY: -4,
};

/**
 * Dropdown-меню действий: icon-only триггер «…» + плавающая панель с пунктами
 * `rt-menu-item` из шаблона `<ng-template rtMenuContent>`: пункты создаются при открытии. Типовое применение —
 * per-row действия в конце строки `rt-table` (см. `[showRowActions]`).
 *
 * Движок — CDK `cdkConnectedOverlay` с прозрачным backdrop: авто-flip у края
 * viewport (4 fallback-позиции), backdrop-click и `(detach)` закрывают, Escape
 * закрывает через `(overlayKeydown)`. Панель не режется `overflow: hidden`
 * предками (таблицы, карточки), т.к. рендерится в overlay-контейнере.
 *
 * Выбор пункта закрывает меню: `rt-menu-item` всплывающе диспатчит DOM-событие
 * `rtMenuSelect`, которое панель ловит, — это переживает границу overlay-контейнера.
 *
 * @example
 * ```html
 * <rt-menu ariaLabel="Действия">
 *     <ng-template rtMenuContent>
 *         <rt-menu-item icon="ico-edit" label="Редактировать" (selected)="edit()" />
 *         <rt-menu-item icon="ico-trash" label="Удалить" danger (selected)="remove()" />
 *     </ng-template>
 * </rt-menu>
 * ```
 */
@Component({
    selector: 'rt-menu',
    templateUrl: './rt-menu.component.html',
    styleUrl: './rt-menu.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // @angular/cdk
        OverlayModule,
        NgTemplateOutlet,

        // standalone components / directives
        RtIconButtonComponent,
        RtSlotOutletDirective,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    providers: [{ provide: RT_ICON_BUTTON_PLACE, useExisting: RtMenuComponent }],
    host: {
        class: BEM_BLOCK,
        '[class.rt-menu--open]': 'isOpen()',
    },
})
export class RtMenuComponent {
    readonly #host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
    readonly #t_uiActions: Signal<string> = rtKitLabel('uiActions');
    readonly #overlayService: Overlay = inject(Overlay);
    readonly #viewContainerRef: ViewContainerRef = inject(ViewContainerRef);
    readonly #injector: Injector = inject(Injector);
    readonly #narrow: Signal<boolean> = inject(BreakpointsService).phone;
    readonly #sheetAllowed: boolean = inject(RT_POPOVER_SHEET);
    readonly #sheetOpenedSource: Subject<IRtPopoverSheetOpened> = new Subject<IRtPopoverSheetOpened>();

    /** Нижняя шторка, пока меню открыто в ней. */
    #sheet: IRtPopoverSheetOpened | null = null;

    /** Ход стрелками по пунктам открытой панели; у закрытой его нет. */
    #keyManager: FocusKeyManager<IRtMenu.Focusable> | null = null;

    protected readonly overlay: Signal<CdkConnectedOverlay> = viewChild.required(CdkConnectedOverlay);
    protected readonly trigger: Signal<CdkOverlayOrigin> = viewChild.required(CdkOverlayOrigin);

    protected readonly panelTpl: Signal<TemplateRef<unknown>> = viewChild.required<TemplateRef<unknown>>('panelTpl');

    protected readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

    /** Вид места, куда меню попало; он сильнее `triggerSize`. `null` — кнопка в своём виде. */
    protected readonly placeLook: WritableSignal<IRtIconButton.PlaceLook | null> = signal<IRtIconButton.PlaceLook | null>(null);

    /** Шаблоны пунктов: создаются, пока панель открыта. */
    protected readonly contents: Signal<readonly RtMenuContentDirective[]> = contentChildren(RtMenuContentDirective);

    /**
     * Узлы пунктов из содержимого меню. Запрос видит и пункты шаблона, пока панель открыта, — их
     * отличает место: пункт шаблона лежит в панели, а пункт вне `rtMenuContent` не рисуется нигде.
     */
    protected readonly itemNodes: Signal<readonly ElementRef<HTMLElement>[]> = contentChildren(RtMenuItemComponent, {
        descendants: true,
        read: ElementRef,
    });

    /** Пункты, ждущие ответа окна подтверждения: пока они есть, закрытая панель остаётся скрытой. */
    protected readonly confirming: WritableSignal<number> = signal<number>(0);

    /** Узлы ждущих пунктов: пункт, разрушенный до ответа окна, узнаётся по уходу узла со страницы. */
    readonly #pending: Set<HTMLElement> = new Set<HTMLElement>();

    /** Меню откроется (или открыто) в нижней шторке: режим включён входом и токеном, экран узкий. */
    protected readonly inSheet: Signal<boolean> = computed((): boolean => this.sheet() && this.#sheetAllowed && this.#narrow());

    /**
     * Меню открыто в шторке. Берётся в минуту открытия: порог ширины, пересечённый при открытом меню,
     * не должен рисовать вторую панель рядом с триггером поверх шторки.
     */
    protected readonly openedInSheet: WritableSignal<boolean> = signal<boolean>(false);

    /** Класс набора, найденный над меню при открытии: панель лежит вне контейнера с признаком. */
    protected readonly presetClasses: WritableSignal<string[]> = signal<string[]>([]);

    /** Классы панели: заданные входом и класс набора. */
    protected readonly panelClasses: Signal<string[]> = computed((): string[] => {
        const own: string | string[] = this.panelClass();
        return [...(Array.isArray(own) ? own : own.split(/\s+/).filter(Boolean)), ...this.presetClasses()];
    });

    protected readonly ariaText: Signal<string> = computed((): string => this.ariaLabel() || this.#t_uiActions());

    /** Fallback-цепочка позиций панели: первой идёт сторона по `align`. */
    protected readonly overlayPositions: Signal<ConnectedPosition[]> = computed((): ConnectedPosition[] =>
        this.align() === 'end'
            ? [POSITION_BELOW_END, POSITION_ABOVE_END, POSITION_BELOW_START, POSITION_ABOVE_START]
            : [POSITION_BELOW_START, POSITION_ABOVE_START, POSITION_BELOW_END, POSITION_ABOVE_END]
    );

    /** Значок триггера: новый вход `glyph`, а без него — `icon`. Пустой `glyph` значок не снимает. */
    protected readonly triggerIcon: Signal<IRtIconPlace | null> = computed(
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        (): IRtIconPlace | null => rtIconPlace(this.icon(), this.glyph(), false)
    );

    /**
     * Иконка триггера. Default `ellipsis-h` («…» — три точки в конце строки).
     *
     * @deprecated Задайте `glyph`; вход `icon` снимается задачей RT-3836.
     */
    public readonly icon: InputSignal<IRtIcon.Name> = input<IRtIcon.Name>('ellipsis-h');

    /** Значок триггера строкой: рисуется по стратегии глифов приложения и побеждает `icon`. */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    /** ARIA-метка триггера (icon-only кнопка) + текст tooltip'а. */
    /** Пусто — берётся переведённая подпись по умолчанию */
    public readonly ariaLabel: InputSignal<string> = input<string>('');

    /** Сторона раскрытия панели относительно триггера. */
    public readonly align: InputSignal<IRtMenu.Align> = input<IRtMenu.Align>('end');

    /**
     * Классы панели. Панель живёт поверх страницы, вне хоста меню, и признаки вида над хостом до неё
     * не доходят: семья, нарисованная своим набором, отдаёт его панели этим входом.
     */
    public readonly panelClass: InputSignal<string | string[]> = input<string | string[]>([]);

    /** Размер кнопки-триггера: мельче `md` — в плотной строке рядом с другими действиями строки. */
    public readonly triggerSize: InputSignal<IRtIconButton.Size> = input<IRtIconButton.Size>('md');

    /** Размер панели: компактная — у меню действий строки таблицы. */
    public readonly size: InputSignal<IRtMenu.Size> = input<IRtMenu.Size>('md');

    /** На телефоне меню открывается в нижней шторке кита; `false` оставляет его у кнопки. */
    public readonly sheet: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /** Триггер отключён — меню не открыть. */
    public readonly disabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Панель открылась (`true`) или закрылась (`false`); повтор того же состояния не приходит. */
    public readonly openedChange: OutputEmitterRef<boolean> = output<boolean>();

    constructor() {
        if (isDevMode()) {
            effect((): void => {
                const stray: boolean = this.itemNodes().some(
                    (node: ElementRef<HTMLElement>): boolean => node.nativeElement.closest(`.${BEM_BLOCK}__panel`) === null
                );
                if (stray) {
                    // eslint-disable-next-line no-console -- предупреждение разработчику приложения: другого канала у кита нет
                    console.warn(
                        'rt-menu: пункты передаются шаблоном — <ng-template rtMenuContent>…</ng-template>; пункт вне него не рисуется.'
                    );
                }
            });
        }

        // Шторка создаётся на каждое открытие: её подложка, ручка и Escape закрывают меню.
        this.#sheetOpenedSource
            .pipe(
                switchMap((sheet: IRtPopoverSheetOpened): Observable<unknown> => rtPopoverSheetDismissals(sheet)),
                takeUntilDestroyed(inject(DestroyRef))
            )
            .subscribe((): void => this.close());
        inject(DestroyRef).onDestroy((): void => this.#closeSheet());
    }

    /** Ставит кнопке меню вид места, куда меню попало, или снимает его (`null`). */
    public setPlaceLook(look: IRtIconButton.PlaceLook | null): void {
        this.placeLook.set(look);
    }

    protected toggle(event: MouseEvent): void {
        // Клик по триггеру не должен активировать строку таблицы под ним.
        event.stopPropagation();
        this.#setOpen(!this.isOpen());
    }

    protected close(): void {
        this.#setOpen(false);
    }

    /**
     * Панель легла на страницу — фокус уходит на первый пункт, как у меню Material. Пункты берутся
     * из разметки панели, а не запросом компонентов: таблица кладёт их шаблоном приложения, и
     * запрос содержимого меню их не видит.
     */
    protected onAttach(): void {
        const pane: HTMLElement = this.overlay().overlayRef.overlayElement;

        // Тема куска `rtTheme` вокруг меню едет на коробку панели, как у поповера и подсказки:
        // панель лежит в конце страницы, и без этого меню из тёмной карточки рисовалось темой
        // страницы. Зовётся на каждом открытии — кусок вокруг кнопки мог смениться.
        carryThemeScope(pane, this.trigger().elementRef.nativeElement);

        this.#activateKeys(pane);
    }

    /**
     * Выбранный пункт закрывает панель и возвращает фокус кнопке, откуда меню открыли. Пункт, чей
     * выбор подтвердило окно, ждать перестаёт до закрытия: открытая шторка уезжает вниз с пунктами,
     * а не прячется до ответа, который уже пришёл.
     */
    protected onSelect(event: Event): void {
        this.#pending.delete(event.target as HTMLElement);
        this.confirming.set(this.#pending.size);
        this.close();
        this.#focusTrigger();
    }

    /**
     * Нажатие мимо панели закрывает меню и снимает ожидание ответа окна. Пока окно открыто, его
     * затемнение лежит над подложкой меню, и нажатие до неё не доходит; дошедшее значит, что окна
     * уже нет. Пункт, разрушенный до ответа окна, ожидание сам не снимает, и без сброса закрытая
     * панель держала бы прозрачную подложку над страницей.
     */
    protected onBackdropClick(): void {
        this.#pending.clear();
        this.confirming.set(0);
        this.close();
    }

    /** Пункт открыл или закрыл окно подтверждения: закрытая панель ждёт его ответа. */
    protected onConfirm(event: Event): void {
        const item: HTMLElement = event.target as HTMLElement;

        if ((event as CustomEvent<boolean>).detail) {
            this.#pending.add(item);
        } else {
            this.#pending.delete(item);
        }
        this.confirming.set(this.#pending.size);
        // Спрятанная шторка не видна, и снимается она без выезда; фокус, оставшийся в ней после окна,
        // возвращается кнопке меню.
        if (!this.isOpen() && this.#pending.size === 0 && this.#sheet !== null) {
            const pane: HTMLElement = this.#sheet.overlayRef.overlayElement;
            const focusInSheet: boolean = pane.contains(pane.ownerDocument.activeElement);
            this.#closeSheet();
            this.openedInSheet.set(false);
            if (focusInSheet || pane.ownerDocument.activeElement === pane.ownerDocument.body) {
                this.#focusTrigger();
            }
        }
    }

    /**
     * Клавиши в шторке: у панели рядом с триггером их шлёт оверлей, а у шторки — сама панель. Пока
     * пункт ждёт ответа окна подтверждения, окно лежит над шторкой, и клавиши к пунктам под ним не
     * идут: Escape не закрывает меню под окном, стрелки и Enter не трогают пункты за ним.
     */
    protected onSheetKeydown(event: KeyboardEvent): void {
        if (this.openedInSheet() && this.confirming() === 0) {
            this.onKeydown(event);
        }
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (event.key === 'Escape') {
            // Escape закрывает один слой: меню, а не боковую панель или окно под ним.
            event.stopPropagation();
            this.close();
            this.#focusTrigger();
            return;
        }

        if (event.key === 'Tab') {
            // Tab уводит фокус дальше по порядку — панель за ним не остаётся. Панель лежит в конце
            // страницы, и без возврата Tab ушёл бы с неё в никуда: фокус ставится на кнопку, а
            // умолчание клавиши не отменяется — браузер ведёт его от кнопки к следующему, как у
            // меню Material.
            this.close();
            this.#focusTrigger();
            return;
        }

        this.#keyManager?.onKeydown(event);
    }

    #openSheet(): void {
        const sheet: IRtPopoverSheetOpened = rtOpenPopoverSheet({
            overlay: this.#overlayService,
            host: this.#host.nativeElement,
            viewContainerRef: this.#viewContainerRef,
            injector: this.#injector,
            template: this.panelTpl(),
            context: null,
            title: this.ariaText(),
            // Пункты на месте и `inert` снят, когда шторка открылась: ход стрелками и фокус — тогда же.
            onOpened: (): void => this.#activateKeys(this.#sheet?.overlayRef.overlayElement ?? null),
        });
        this.#sheet = sheet;
        this.#sheetOpenedSource.next(sheet);
    }

    /** Ход стрелками по пунктам панели и фокус на первом из них — для панели у кнопки и для шторки. */
    #activateKeys(pane: HTMLElement | null): void {
        if (pane === null || !this.isOpen()) {
            return;
        }
        const nodes: HTMLElement[] = Array.from(pane.querySelectorAll<HTMLElement>('[role="menuitem"]'));
        const focusables: IRtMenu.Focusable[] = nodes.map((node: HTMLElement): IRtMenu.Focusable => ({
            disabled: node.getAttribute('aria-disabled') === 'true',
            focus: (): void => node.focus(),
        }));

        this.#keyManager?.destroy();
        this.#keyManager = new FocusKeyManager<IRtMenu.Focusable>(focusables).withWrap().withHomeAndEnd();
        this.#keyManager.setFirstItemActive();
    }

    /** Закрытие по жесту уводит шторку вниз и возвращает фокус кнопке; снос компонента снимает её сразу. */
    #closeSheet(byGesture: boolean = false): void {
        const sheet: IRtPopoverSheetOpened | null = this.#sheet;
        this.#sheet = null;
        if (sheet === null) {
            return;
        }
        if (byGesture) {
            rtClosePopoverSheet(sheet, this.trigger().elementRef.nativeElement.querySelector('button'));
        } else {
            sheet.overlayRef.dispose();
        }
    }

    /**
     * Закрытое меню снимает шторку, а пока пункт шторки ждёт ответа окна подтверждения, прячет её
     * целиком: пункт живёт в шторке, и снятая шторка унесла бы его вместе с подтверждённым выбором.
     * Шторку снимает ответ окна. Меню остаётся «в шторке», и панель у кнопки не встаёт.
     */
    #closeOrHoldSheet(): void {
        if (this.confirming() > 0 && this.#sheet !== null) {
            this.#sheet.overlayRef.addPanelClass(SHEET_HELD_CLASS);
            return;
        }
        this.#closeSheet(true);
        this.openedInSheet.set(false);
    }

    /** Меню, открытое снова до ответа окна, показывает спрятанную шторку, а не строит вторую. */
    #showHeldSheet(): void {
        this.#sheet?.overlayRef.removePanelClass(SHEET_HELD_CLASS);
        if (this.#sheet !== null) {
            afterNextRender((): void => this.#activateKeys(this.#sheet?.overlayRef.overlayElement ?? null), {
                injector: this.#injector,
            });
        }
    }

    #focusTrigger(): void {
        this.trigger().elementRef.nativeElement.querySelector('button')?.focus();
    }

    /**
     * Пункт, разрушенный при открытом окне, ответ окна уже не получит и ожидание не снимет: его узел
     * ушёл со страницы. Закрытие меню снимает такие ожидания, иначе скрытая панель держала бы
     * прозрачную подложку над страницей.
     */
    #dropGonePending(): void {
        this.#pending.forEach((item: HTMLElement): void => {
            if (!item.isConnected) {
                this.#pending.delete(item);
            }
        });
        this.confirming.set(this.#pending.size);
    }

    #setOpen(open: boolean): void {
        if (open !== this.isOpen()) {
            if (!open) {
                this.#keyManager?.destroy();
                this.#keyManager = null;
                this.#dropGonePending();
                this.#closeOrHoldSheet();
            }
            if (open) {
                this.presetClasses.set(materialPresetClassesOf(this.#host.nativeElement));
                this.#showHeldSheet();
                this.openedInSheet.set(this.#sheet !== null || this.inSheet());
            }
            this.isOpen.set(open);
            if (open && this.openedInSheet() && this.#sheet === null) {
                this.#openSheet();
            }
            this.openedChange.emit(open);
        }
    }
}
