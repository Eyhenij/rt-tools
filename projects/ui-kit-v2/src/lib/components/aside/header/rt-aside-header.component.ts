import { BooleanInput } from '@angular/cdk/coercion';
import { NgTemplateOutlet } from '@angular/common';
import {
    afterEveryRender,
    afterRenderEffect,
    booleanAttribute,
    computed,
    contentChildren,
    effect,
    inject,
    input,
    output,
    signal,
    untracked,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    InputSignal,
    InputSignalWithTransform,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    viewChild,
    WritableSignal,
} from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RtButtonDirective } from '@rt-tools/ui-kit-v2/button';
import { IButton, RT_KIT_LABELS, TRtKitLabelMap } from '@rt-tools/ui-kit-v2/core';
import { rtGlyphPlace } from '@rt-tools/ui-kit-v2/icon';
import { IRtIconButton, IRtIconButtonPlace, RT_ICON_BUTTON_PLACE, RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RtSkeletonWrapperComponent, RtSkeletonWrapperContentDirective } from '@rt-tools/ui-kit-v2/skeleton-wrapper';
import { RtTagComponent } from '@rt-tools/ui-kit-v2/tag';
import { RtAsideRef } from '../rt-aside-ref';
import { RtAsideNodePlace } from '../rt-aside-node-place';
import { RT_ASIDE_SHEET, RtAsideSheet } from '../rt-aside-sheet';
import { RtAsideDangerActions } from './rt-aside-danger-actions';
import { RtAsideHeaderTitle } from './rt-aside-header-title';
import { IRtAsideHeader } from './rt-aside-header.model';

const BEM_BLOCK: string = 'rt-aside-header';

/** Селектор слота содержимого колонки заголовка. */
const HEADING_CONTENT_SLOT: string = '[asideHeadingContent]';

/** Атрибут слота значков панели справа в шапке. */
const ACTIONS_SLOT_ATTR: string = 'asideActions';

/** Вид «×» шапки шторки: его получают значки, которые панель кладёт в `[asideActions]`. */
const SHEET_ICON_LOOK: IRtIconButton.PlaceLook = { variant: 'secondary', size: 'md', radius: 'full' };

/** Кнопка со значком в `[asideActions]` в шторке — значок, как перенесённый из подвала. */
const SHEET_BUTTON_LOOK: IButton.PlaceLook = { iconOnly: true };

/**
 * Заголовок side-sheet'а; работает в двух modes:
 *
 * 1. **Programmatic** (через `RtAsideService.open()`) — `RtAsideRef` провайдится
 *    оверлей-инжектором; стрелка «назад» дёргает `asideRef.close()` напрямую,
 *    consumer подписан на `afterClosed()`.
 * 2. **Route-driven** (через `[rtContainerRightSidenavPanel]` driver в
 *    rt-container'е) — `RtAsideRef` НЕ провайдится (overlay принадлежит
 *    rt-container'у, не RtAsideService). Consumer слушает `(dismiss)` output и
 *    сам зовёт `panel.close()`.
 *
 * Оба пути живут одновременно: `onDismiss()` сперва эмитит output, затем (если
 * есть) дёргает optional `asideRef.close()`.
 *
 * Доменные действия (отклонить / удалить / снять с публикации и т.п.)
 * проецируются в слот `[asideActions]` как ряд `rt-icon-button` справа от title.
 *
 * Слот `[asideHeaderContent]` — строка под заголовком на всю ширину шапки: поиск, вкладки,
 * сводка. Пустой слот места не занимает.
 *
 * Слот `[asideHeadingContent]` — содержимое в колонке заголовка, под подписью и бэйджами, по её
 * левому краю. Пустой слот ничего не рисует.
 *
 * В шторке телефона шапка рисуется шапкой шторки: «×» слева вместо стрелки, заголовок в одну строку,
 * справа «⋮» кита (пока за ним что-то есть), значки `[asideActions]` и за ними значки из подвала,
 * которые сюда переносит панель; опасный значок — «Удалить» — стоит крайним справа.
 * Заголовок стоит по центру шапки, если влазит; иначе — на всём месте между «×» и кнопками справа,
 * по центру этого места, с многоточием. «×» идёт дорогой стрелки: `dismiss`, затем `asideRef.close()`.
 *
 * `ViewEncapsulation.None` — для единообразия с rt-dialog-header (стили
 * префиксованы `.rt-aside-header`).
 *
 * @example
 * ```html
 * <rt-aside-header title="Профиль пользователя" />
 * <rt-aside-header title="Создание записи" [closable]="false" />
 * <rt-aside-header title="Детали" (dismiss)="onClose()">
 *     <rt-icon-button asideActions icon="ico-error" variant="danger"
 *                     ariaLabel="Отклонить" (clicked)="reject()" />
 * </rt-aside-header>
 * ```
 */
@Component({
    selector: 'rt-aside-header',
    templateUrl: './rt-aside-header.component.html',
    styleUrl: './rt-aside-header.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // angular
        NgTemplateOutlet,
        // standalone components / directives
        RtIconButtonComponent,
        RtSkeletonWrapperComponent,
        RtSkeletonWrapperContentDirective,
        RtTagComponent,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    host: {
        class: BEM_BLOCK,
        '[class.rt-aside-header--sheet]': 'sheetMode()',
    },
})
export class RtAsideHeaderComponent {
    readonly #asideRef: RtAsideRef | null = inject(RtAsideRef, { optional: true });
    readonly #sheet: RtAsideSheet | null = inject(RT_ASIDE_SHEET, { optional: true });
    readonly #titleFit: RtAsideHeaderTitle = new RtAsideHeaderTitle((between: boolean): void => this.titleBetween.set(between));
    /** Содержимое колонки заголовка: в шторке оно стоит под шапкой, вне шторки — в колонке. */
    readonly #headingContent: RtAsideNodePlace = new RtAsideNodePlace();
    /** Опасные значки слота `[asideActions]`: в шторке они стоят правее всех, вне шторки — в слоте. */
    readonly #dangerActions: RtAsideDangerActions = new RtAsideDangerActions();

    /** Ряд шапки: по его частям решается место заголовка шторки. */
    protected readonly row: Signal<ElementRef<HTMLElement>> = viewChild.required<ElementRef<HTMLElement>>('row');
    protected readonly heading: Signal<ElementRef<HTMLElement>> = viewChild.required<ElementRef<HTMLElement>>('heading');
    /** Блок под шапкой шторки; вне шторки его нет. */
    protected readonly sheetMeta: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('sheetMeta');

    /**
     * Значки и кнопки, лежащие прямо в содержимом шапки; из них в слоте `[asideActions]` — те, чей
     * хост несёт атрибут слота. Значок в своём компоненте приложения сюда не попадает.
     */
    protected readonly iconButtons: Signal<readonly RtIconButtonComponent[]> = contentChildren(RtIconButtonComponent);
    protected readonly iconHosts: Signal<readonly ElementRef<HTMLElement>[]> = contentChildren(RtIconButtonComponent, { read: ElementRef });
    protected readonly buttons: Signal<readonly RtButtonDirective[]> = contentChildren(RtButtonDirective);
    protected readonly buttonHosts: Signal<readonly ElementRef<HTMLElement>[]> = contentChildren(RtButtonDirective, { read: ElementRef });
    /** Компоненты со своей кнопкой-значком внутри — меню кита. */
    protected readonly placed: Signal<readonly IRtIconButtonPlace[]> = contentChildren(RT_ICON_BUTTON_PLACE);
    protected readonly placedHosts: Signal<readonly ElementRef<HTMLElement>[]> = contentChildren(RT_ICON_BUTTON_PLACE, {
        read: ElementRef,
    });

    /** Ряд действий справа: в нём стоят значки панели, а в шторке и значки подвала. */
    protected readonly actions: Signal<ElementRef<HTMLElement>> = viewChild.required<ElementRef<HTMLElement>>('actions');

    /**
     * Заголовок шторки не влазит по центру шапки: он стоит на всём месте между «×» и кнопками справа,
     * по центру этого места, и режется многоточием.
     */
    protected readonly titleBetween: WritableSignal<boolean> = signal<boolean>(false);

    /** Текст заголовка — рендерится в `<h2>`. Null/пустая строка вместе с
     *  `[loading]=true` показывают skeleton вместо title. */
    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    /** Шапка стоит в шторке телефона. */
    protected readonly sheetMode: Signal<boolean> = computed((): boolean => this.#sheet?.active() ?? false);

    /** Шторка панели — второй экран другой шторки: слева шеврон «назад» вместо «×». */
    protected readonly sheetBack: Signal<boolean> = computed((): boolean => this.#sheet?.nested() ?? false);

    /** За «⋮» шапки шторки что-то стоит: шаблон «Ещё» панели или кнопки подвала без значка. */
    protected readonly sheetHasMore: Signal<boolean> = computed((): boolean => this.#sheet?.hasMore() ?? false);

    public readonly title: InputSignal<string | null> = input<string | null>(null);

    /**
     * Мелкий приглушённый надзаголовок НАД основным title (контекст действия:
     * «Создание записи», «Запись № 6»). Null (дефолт) — обычный
     * однострочный хедер. Overline не участвует в skeleton-режиме — это
     * статичный текст, известный до загрузки данных.
     */
    public readonly overline: InputSignal<string | null> = input<string | null>(null);

    /**
     * Приглушённая подпись ПОД заголовком: что делается в панели. Null (дефолт) —
     * строки нет. Как надзаголовок, в skeleton-режиме не участвует.
     */
    public readonly subtitle: InputSignal<string | null> = input<string | null>(null);

    /**
     * Ряд бэйджей (`rt-tag`) под заголовком — контекст сущности (статус, метка
     * записи и т.п.). Пустой массив (дефолт) — ряд не рендерится. Async-данные:
     * потребитель отдаёт `[]` пока сущность не зарезолвилась.
     */
    public readonly badges: InputSignal<readonly IRtAsideHeader.Badge[]> = input<readonly IRtAsideHeader.Badge[]>([]);

    /**
     * Показывать стрелку закрытия в углу заголовка. Дефолт `true`. В шторке телефона «×» стоит всегда,
     * и этот вход его не прячет.
     */
    public readonly closable: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /** Показывать skeleton вместо title (loading-state aside'а пока данные
     *  резолвятся через async fasade). Дефолт `false`. */
    public readonly loading: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Эмитится при клике по стрелке «назад» — намерение пользователя закрыть
     * aside (intent, не «закрыто»). Route-driven consumer слушает этот output и
     * дёргает `panel.close()` сам. Имя `dismiss` вместо `close` — ESLint
     * `@angular-eslint/no-output-native` блокирует output с именем стандартного
     * DOM-события (`close`).
     */
    public readonly dismiss: OutputEmitterRef<void> = output<void>();

    /** Место значков из подвала справа в шапке шторки; вне шторки его нет. */
    public readonly sheetIconsSlot: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('sheetIcons');

    constructor() {
        // Место заголовка шторки — по центру шапки, если влазит, иначе между кнопками. Решается
        // мерой после отрисовки и заново, когда меняется заголовок или ширина частей шапки.
        afterRenderEffect((): void => {
            const row: HTMLElement | null = this.sheetMode() ? this.row().nativeElement : null;
            this.title();
            this.loading();
            untracked((): void => this.#titleFit.attach(row));
        });
        // Содержимое колонки заголовка проецируется в колонку без условия; в шторке шапка ставит его
        // узлы в конец блока под собой, вне шторки они возвращаются в колонку. Список приложения ставит
        // новый узел в колонку и при открытой шторке, поэтому место сверяется после каждой отрисовки.
        afterEveryRender((): void => this.#placeHeadingContent(this.heading().nativeElement, this.sheetMeta()?.nativeElement ?? null));
        // Значки панели в `[asideActions]` в шторке получают вид «×» шапки, вне шторки — свой вид.
        effect((): void => {
            const sheet: boolean = this.sheetMode();
            // Шапка ставит и снимает вид только узлам своего слота: вид места других хозяев она не трогает.
            this.iconButtons().forEach((button: RtIconButtonComponent, index: number): void => {
                if (this.#inActionsSlot(this.iconHosts()[index])) {
                    untracked((): void => button.setPlaceLook(sheet ? SHEET_ICON_LOOK : null));
                }
            });
            this.buttons().forEach((button: RtButtonDirective, index: number): void => {
                if (this.#inActionsSlot(this.buttonHosts()[index])) {
                    // eslint-disable-next-line sonarjs/deprecation -- значок старого входа считается, пока его не сняла RT-3836
                    const placed: boolean = sheet && rtGlyphPlace(button.icon(), button.glyph()) !== null;
                    untracked((): void => button.placeLook.set(placed ? SHEET_BUTTON_LOOK : null));
                }
            });
            this.placed().forEach((component: IRtIconButtonPlace, index: number): void => {
                if (this.#inActionsSlot(this.placedHosts()[index])) {
                    untracked((): void => component.setPlaceLook(sheet ? SHEET_ICON_LOOK : null));
                }
            });
        });
        // «Удалить» панели стоит правее значков из подвала, вне шторки — там, где её поставила панель.
        afterRenderEffect((): void => {
            const nodes: readonly HTMLElement[] = this.sheetMode() ? this.#dangerHosts() : [];
            const row: HTMLElement = this.actions().nativeElement;
            untracked((): void => this.#dangerActions.place(row, nodes));
        });
        const leave: (() => void) | undefined = this.#sheet?.addHeader();
        inject(DestroyRef).onDestroy((): void => {
            this.#titleFit.detach();
            leave?.();
        });
    }

    /** Хост лежит в слоте `[asideActions]`. */
    #inActionsSlot(host: ElementRef<HTMLElement> | undefined): boolean {
        return host?.nativeElement.hasAttribute(ACTIONS_SLOT_ATTR) ?? false;
    }

    /** Хосты опасных значков слота `[asideActions]`; опасная кнопка без значка остаётся на своём месте. */
    #dangerHosts(): readonly HTMLElement[] {
        const icons: readonly (ElementRef<HTMLElement> | undefined)[] = this.iconButtons().map(
            (button: RtIconButtonComponent, index: number): ElementRef<HTMLElement> | undefined =>
                button.variant() === 'danger' ? this.iconHosts()[index] : undefined
        );
        const buttons: readonly (ElementRef<HTMLElement> | undefined)[] = this.buttons().map(
            (button: RtButtonDirective, index: number): ElementRef<HTMLElement> | undefined =>
                // eslint-disable-next-line sonarjs/deprecation -- значок старого входа считается, пока его не сняла RT-3836
                button.theme() === 'danger' && rtGlyphPlace(button.icon(), button.glyph()) !== null ? this.buttonHosts()[index] : undefined
        );

        return [...icons, ...buttons].flatMap((host: ElementRef<HTMLElement> | undefined): HTMLElement[] =>
            host !== undefined && this.#inActionsSlot(host) ? [host.nativeElement] : []
        );
    }

    /** Узлы слота `[asideHeadingContent]` под шапкой шторки; шторки нет — в колонке заголовка. */
    #placeHeadingContent(heading: HTMLElement, meta: HTMLElement | null): void {
        if (meta === null) {
            this.#headingContent.restore();
            return;
        }
        const slot: string = `:scope > ${HEADING_CONTENT_SLOT}`;
        if (heading.querySelector(slot) === null) {
            return;
        }
        // Узел в колонке — новый: все возвращаются на свои места и переносятся в порядке приложения.
        const focused: Element | null = meta.ownerDocument.activeElement;
        const moves: boolean = meta.contains(focused) || heading.contains(focused);
        const held: HTMLElement | null = moves && focused instanceof HTMLElement ? focused : null;
        this.#headingContent.restore();
        this.#headingContent.move(Array.from(heading.querySelectorAll<HTMLElement>(slot)), meta);
        held?.focus({ preventScroll: true });
    }

    /**
     * «×» шторки идёт дорогой стрелки. У панели службы кита с признаком несохранённого служба
     * сначала спрашивает внизу экрана, и дорога идёт после ответа «Закрыть без сохранения».
     * Панель маршрута спрашивает сама, получив `dismiss`.
     */
    protected onSheetClose(): void {
        if (this.#sheet === null) {
            this.onDismiss();
            return;
        }
        if (this.#asideRef === null) {
            // Панель маршрута: шапка без стрелки могла не слушать `dismiss`, и «×» закрывает её как
            // свайп — просьбой к рамке.
            if (this.closable()) {
                this.onDismiss();
            } else {
                this.#sheet.requestClose('dismiss');
            }
            return;
        }
        this.#sheet.requestClose('dismiss', (): void => this.onDismiss());
    }

    /** «⋮» открывает второй экран той же шторки. */
    protected openMore(): void {
        this.#sheet?.openMore();
    }

    protected onDismiss(): void {
        // Сначала output — route-driven consumer обработает intent.
        this.dismiss.emit();
        // Затем (если есть) AsideRef — programmatic mode через RtAsideService.
        this.#asideRef?.close();
    }
}
