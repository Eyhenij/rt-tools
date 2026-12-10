import { BooleanInput } from '@angular/cdk/coercion';
import { NgTemplateOutlet } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    computed,
    Component,
    contentChild,
    DestroyRef,
    effect,
    ElementRef,
    ErrorHandler,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    isDevMode,
    output,
    OutputEmitterRef,
    Signal,
    Type,
    ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { catchError, from, mergeMap, Observable, of, Subject } from 'rxjs';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { RtDialogService } from '@rt-tools/ui-kit-v2/dialog';
import { IRtIconSetScope, RT_ICON_SET_SCOPE, RtIconComponent } from '@rt-tools/ui-kit-v2/icon';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';
import { RtTooltipDirective } from '@rt-tools/ui-kit-v2/tooltip';
import type { RtMenuConfirmDialogComponent } from './rt-menu-confirm-dialog.component';
import { confirmDialogCodeState } from './rt-menu-confirm.code';
import { RtMenuItemIconDirective } from './rt-menu-item-icon.directive';
import { menuItemIconName, unpairedGlyph } from './rt-menu-item.logic';
import { RT_MENU_CONFIRM_EVENT, RT_MENU_SELECT_EVENT, IRtMenu } from './rt-menu.model';

const BEM_BLOCK: string = 'rt-menu-item';

/**
 * Код диалога подтверждения приходит отдельным куском при первом подтверждении, а не на старте
 * приложения: подтверждение нужно немногим пунктам и открывается редко. Обещание загрузки
 * кэшируется, при сбое сбрасывается, и следующее нажатие пробует снова.
 */
function loadConfirmDialog(): Promise<Type<RtMenuConfirmDialogComponent>> {
    confirmDialogCodeState.loading ??= import('./rt-menu-confirm-dialog.component').then(
        (module: typeof import('./rt-menu-confirm-dialog.component')): Type<RtMenuConfirmDialogComponent> => {
            confirmDialogCodeState.loaded = module.RtMenuConfirmDialogComponent;

            return module.RtMenuConfirmDialogComponent;
        },
        (error: unknown): never => {
            confirmDialogCodeState.loading = null;
            throw error;
        }
    );

    return confirmDialogCodeState.loading;
}

/**
 * Подгружает код диалога подтверждения заранее. Приложение, которому не нужно ожидание при первом
 * подтверждении, зовёт её в свободный момент; повторный вызов ничего не грузит.
 */
export function rtPreloadMenuConfirmDialog(): Promise<void> {
    return loadConfirmDialog().then((): void => undefined);
}

/**
 * Пункт меню `rt-menu`: иконка (опц.) + лейбл. Кликабелен и активируется с
 * клавиатуры (Enter/Space). Выбор пункта эмитит `(selected)` для потребителя
 * и всплывающе диспатчит DOM-событие `rtMenuSelect`, по которому `rt-menu`
 * закрывается. `disabled` блокирует и `(selected)`, и закрытие.
 *
 * Tooltip — через host-директиву `RtTooltipDirective` (`tooltip` маппится в
 * `rtTooltip`): полезно показать причину недоступности на `disabled`-пункте.
 *
 * Деструктивный пункт может требовать подтверждения: задайте `confirmMessage`
 * (опц. `confirmTitle` / `confirmLabel` / `confirmTone`) — тогда по выбору
 * сперва открывается центрированная confirm-модалка, и `(selected)` эмитится
 * только после подтверждения. Модалка (а не popover) нужна потому, что панель
 * `rt-menu` сама в CDK Overlay; меню остаётся открытым под backdrop'ом, пока
 * пользователь решает, а закрытое за это время меню держит пункт скрытым до ответа.
 *
 * `ViewEncapsulation.None`; стили префиксованы `.rt-menu-item`. Host несёт
 * BEM-класс блока (template-`<ng-container rtBlock>` даёт контекст для `rtElem`,
 * но класс на comment-node не вешает — см. host-class паттерн rt-icon-button).
 */
@Component({
    selector: 'rt-menu-item',
    templateUrl: './rt-menu-item.component.html',
    styleUrl: './rt-menu-item.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // standalone components / directives
        RtIconComponent,
        BlockDirective,
        ElemDirective,
        ModDirective,
        NgTemplateOutlet,
        RouterLink,
    ],
    hostDirectives: [
        {
            directive: RtTooltipDirective,
            inputs: ['rtTooltip: tooltip'],
        },
        { directive: RtRadiusDirective, inputs: ['radius'] },
    ],
    host: {
        class: BEM_BLOCK,
        '[attr.role]': "isLink() ? 'none' : 'menuitem'",
        '[class.rt-menu-item--danger]': 'danger()',
        '[class.rt-menu-item--success]': 'success()',
        '[class.rt-menu-item--disabled]': 'disabled()',
        '[class.rt-menu-item--current]': 'current()',
        '[class.rt-menu-item--link]': 'isLink()',
        '[attr.aria-current]': "current() && !isLink() ? 'true' : null",
        '[attr.aria-disabled]': "disabled() && !isLink() ? 'true' : null",
        '[attr.tabindex]': 'disabled() || isLink() ? null : 0',
        '(click)': 'onActivate($event)',
        '(auxclick)': 'onAuxClick($event)',
        '(keydown.enter)': 'onKey($event)',
        '(keydown.space)': 'onKey($event)',
    },
})
export class RtMenuItemComponent {
    readonly #elementRef: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
    readonly #dialogService: RtDialogService = inject(RtDialogService);
    readonly #destroyRef: DestroyRef = inject(DestroyRef);
    readonly #errors: ErrorHandler = inject(ErrorHandler);
    /* Набор значков той части, где объявлен пункт: подтверждение берёт его, а не смотрит на фокус. */
    readonly #iconSetScope: IRtIconSetScope | null = inject(RT_ICON_SET_SCOPE, { optional: true });

    readonly #confirmRequestSource: Subject<IRtMenu.ConfirmData> = new Subject<IRtMenu.ConfirmData>();

    /**
     * Подтверждение идёт: диалог открыт или его код ещё грузится. Пока подложки диалога нет, второй
     * щелчок по пункту не должен открыть второй диалог.
     */
    #confirming: boolean = false;

    /** Меню знает, что пункт ждёт ответа окна: сказано при открытии окна, снимается ответом. */
    #announced: boolean = false;

    readonly #t_uiConfirm: Signal<string> = rtKitLabel('uiConfirm');
    readonly #t_uiCancel: Signal<string> = rtKitLabel('uiCancel');

    /** Свой значок приложения — `<ng-template rtMenuItemIcon>` внутри пункта. */
    protected readonly ownIcon: Signal<RtMenuItemIconDirective | undefined> = contentChild(RtMenuItemIconDirective);

    /** Значок пункта: свой `icon`, а без него — `glyph`, если это имя кита. */
    protected readonly iconName: Signal<IRtIcon.Name | null> = computed((): IRtIcon.Name | null =>
        // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
        menuItemIconName(this.icon(), this.glyph())
    );

    /** Пункт — ссылка: задан `link`. Роль пункта меню и фокус тогда несёт ссылка внутри. */
    protected readonly isLink: Signal<boolean> = computed((): boolean => this.link() !== null);

    /** Адрес для ссылки: у недоступного пункта его нет, и ссылка не переходит. */
    protected readonly linkTarget: Signal<RouterLink['routerLink']> = computed((): RouterLink['routerLink'] =>
        this.disabled() ? null : this.link()
    );

    /**
     * Иконка слева от лейбла. `null` — без иконки.
     *
     * @deprecated Задайте `glyph`: до RT-3836 он принимает только имя кита; вход `icon` снимается задачей RT-3836.
     */
    public readonly icon: InputSignal<IRtIcon.Name | null> = input<IRtIcon.Name | null>(null);

    /** Текст пункта. */
    public readonly label: InputSignal<string> = input<string>('');

    /** Деструктивный пункт (например «Удалить») — красный текст/иконка. */
    public readonly danger: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Пункт-согласие (например «Принять») — зелёный текст и иконка, как тон `success` пунктов первого кита. */
    public readonly success: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Значок пункта строкой — для имён, приходящих данными. Рисуется, когда это имя кита; `icon`
     * сильнее, а имя вне набора рисует пункт без значка.
     */
    public readonly glyph: InputSignal<string | null> = input<string | null>(null);

    /**
     * Залитый значок вместо контурного — как значки пунктов меню первого кита. Уходит в `fill`
     * значка: действует в материальном наборе, свой набор рисует значок одним рисунком. Свой
     * значок `rtMenuItemIcon` приложение рисует само, и заливка его не касается.
     */
    public readonly fill: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Пункт — нынешнее значение выбора, который открыл меню: подсвечен фоном и объявлен скринридеру. */
    public readonly current: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Недоступный пункт — приглушён, не эмитит `(selected)` и не закрывает меню. */
    public readonly disabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Текст confirm-модалки. Непустое значение включает подтверждение: по выбору
     * пункта открывается модалка, и `(selected)` эмитится только после согласия.
     */
    public readonly confirmMessage: InputSignal<string> = input<string>('');

    /** Заголовок confirm-модалки (опц.). */
    public readonly confirmTitle: InputSignal<string | null> = input<string | null>(null);

    /** Лейбл подтверждающей кнопки в модалке. */
    /** Пусто — берётся переведённая подпись по умолчанию */
    public readonly confirmLabel: InputSignal<string> = input<string>('');

    /** Лейбл кнопки отмены в модалке. */
    public readonly confirmCancelLabel: InputSignal<string> = input<string>('');

    /** Тон подтверждающей кнопки в модалке. */
    public readonly confirmTone: InputSignal<IRtMenu.ConfirmTone> = input<IRtMenu.ConfirmTone>('danger');

    /**
     * Команды маршрута приложения, как у `routerLink`. Задан — пункт рисует ссылку с `href`: Enter и
     * клик переходят по ней, а Ctrl/Cmd-click, Shift-click и средняя кнопка открывают новую вкладку
     * или окно силами браузера. Меню закрывается во всех этих случаях; подтверждение не спрашивается.
     */
    public readonly link: InputSignal<RouterLink['routerLink']> = input<RouterLink['routerLink']>(null);

    /** Пункт выбран (клик/Enter/Space и не `disabled`; после подтверждения, если задано). */
    public readonly selected: OutputEmitterRef<void> = output<void>();

    constructor() {
        // Пункт с вопросом просит код окна, когда нарисован, — меню открыто: нажатие откроет окно сразу.
        // Сбой этой загрузки молчит: о нём скажет нажатие, загрузка которого пойдёт заново.
        effect((): void => {
            if (this.confirmMessage().trim() !== '' && !this.disabled() && !this.isLink()) {
                loadConfirmDialog().catch((): void => undefined);
            }
        });
        // `glyph` вне набора кита рисует пункт без значка, и пропуск без предупреждения не заметен.
        if (isDevMode()) {
            effect((): void => {
                // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
                const glyph: string | null = unpairedGlyph(this.icon(), this.glyph(), this.ownIcon() !== undefined);
                if (glyph !== null) {
                    // eslint-disable-next-line no-console -- предупреждение разработчику приложения: другого канала у кита нет
                    console.warn(
                        `rt-menu-item «${this.label()}»: значка «${glyph}» нет в наборе кита. ` +
                            'До RT-3836 пункт меню рисует в glyph только имя кита: задайте его или свой значок через <ng-template rtMenuItemIcon>.'
                    );
                }
            });
        }

        // Подписка на результат confirm-модалки объявлена один раз: #openConfirm
        // эмитит данные модалки, mergeMap открывает её и ждёт afterClosed()
        // (одноразовый стрим — комплитится при закрытии модалки).
        // Пункт снесён, пока подтверждение шло: поток оборван, и меню не должно ждать ответа, которого нет.
        this.#destroyRef.onDestroy((): void => this.#announceConfirm(false));
        this.#confirmRequestSource
            .pipe(
                mergeMap((data: IRtMenu.ConfirmData): Observable<boolean | undefined> => {
                    // Код уже пришёл — диалог встаёт сразу; иначе ждём кусок один раз.
                    const code: Observable<Type<RtMenuConfirmDialogComponent>> =
                        confirmDialogCodeState.loaded !== null ? of(confirmDialogCodeState.loaded) : from(loadConfirmDialog());

                    return code.pipe(
                        mergeMap((dialog: Type<RtMenuConfirmDialogComponent>): Observable<boolean | undefined> => {
                            // Меню узнаёт об ожидании, когда окно встаёт, а не на нажатие: шторка меню
                            // уезжает вместе с окном, и между ними не остаётся пустой страницы.
                            this.#announceConfirm(true);

                            return this.#dialogService
                                .open<RtMenuConfirmDialogComponent, IRtMenu.ConfirmData, boolean>(dialog, {
                                    data,
                                    iconSet: this.#iconSetScope?.set() ?? null,
                                })
                                .afterClosed();
                        }),
                        // Сбой загрузки куска не убивает поток подтверждений: ошибка идёт приложению,
                        // а пункт отвечает «не подтверждено» и меню не остаётся в ожидании.
                        catchError((error: unknown): Observable<boolean | undefined> => {
                            try {
                                this.#errors.handleError(error);
                            } catch {
                                // Свой обработчик приложения бросил сам: поток подтверждений важнее его отказа.
                            }

                            return of(false);
                        })
                    );
                }),
                takeUntilDestroyed(this.#destroyRef)
            )
            .subscribe((confirmed: boolean | undefined = false): void => {
                this.#confirming = false;
                if (confirmed === true) {
                    this.#commitSelection();
                }
                this.#announceConfirm(false);
            });
    }

    protected onActivate(event: Event): void {
        if (this.disabled()) {
            // Гасим, чтобы клик по disabled-пункту не «протёк» наружу.
            event.stopPropagation();
            event.preventDefault();
            return;
        }
        const message: string = this.confirmMessage().trim();
        if (message !== '' && !this.isLink()) {
            // Не закрываем меню сразу: оно остаётся открытым под backdrop'ом
            // модалки, чтобы пункт пережил решение пользователя (отмена → меню
            // снова видно). Подтверждение коммитит выбор.
            this.#openConfirm(message);
            return;
        }
        this.#commitSelection();
    }

    protected onKey(event: Event): void {
        if (this.isLink()) {
            this.#onLinkKey(event);
            return;
        }
        // Space иначе проскроллит страницу — гасим дефолт перед активацией.
        event.preventDefault();
        this.onActivate(event);
    }

    /** Средняя кнопка не даёт `click`: вкладку открывает браузер, а меню закрываем сами. */
    protected onAuxClick(event: MouseEvent): void {
        if (this.isLink() && event.button === 1 && !this.disabled()) {
            this.#commitSelection();
        }
    }

    /**
     * Enter на ссылке браузер сам превращает в `click`, и переход делает `routerLink`. Пробел ссылка
     * не нажимает — его переводим в тот же `click`, погасив прокрутку страницы.
     */
    #onLinkKey(event: Event): void {
        if (event instanceof KeyboardEvent && event.key === ' ') {
            event.preventDefault();
            this.#elementRef.nativeElement.querySelector<HTMLElement>('a')?.click();
        }
    }

    #openConfirm(message: string): void {
        if (this.#confirming) {
            return;
        }
        this.#confirming = true;
        const data: IRtMenu.ConfirmData = {
            message,
            title: this.confirmTitle(),
            confirmLabel: this.confirmLabel() || this.#t_uiConfirm(),
            cancelLabel: this.confirmCancelLabel() || this.#t_uiCancel(),
            tone: this.confirmTone(),
        };
        // Открытие модалки и подписка на результат — в конструкторном стриме
        // (см. #confirmRequestSource); здесь только эмит данных модалки.
        this.#confirmRequestSource.next(data);
    }

    /**
     * Панель меню узнаёт, что пункт ждёт ответа окна: закрытое меню держит пункт живым до ответа, и
     * подтверждённый выбор доходит до потребителя. Событие всплывает по странице — меню таблицы
     * получает его так же, хотя пункт пришёл шаблоном приложения. Конец ожидания говорится только после
     * его начала: пункт, снесённый до прихода кода окна, меню ничего не сообщает.
     */
    #announceConfirm(pending: boolean): void {
        if (pending === this.#announced) {
            return;
        }
        this.#announced = pending;
        this.#elementRef.nativeElement.dispatchEvent(new CustomEvent<boolean>(RT_MENU_CONFIRM_EVENT, { bubbles: true, detail: pending }));
    }

    #commitSelection(): void {
        this.selected.emit();
        // Закрыть родительское меню: событие всплывает к панели rt-menu в overlay.
        this.#elementRef.nativeElement.dispatchEvent(new CustomEvent(RT_MENU_SELECT_EVENT, { bubbles: true }));
    }
}
