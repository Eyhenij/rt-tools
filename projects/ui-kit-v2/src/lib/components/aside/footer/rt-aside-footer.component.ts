import {
    booleanAttribute,
    computed,
    contentChildren,
    effect,
    inject,
    input,
    signal,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    InputSignalWithTransform,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';

import { BlockDirective, ElemDirective } from '@rt-tools/core';

import { BreakpointsService, IButton, rtKitLabel } from '@rt-tools/ui-kit-v2/core';
import { RtButtonDirective } from '@rt-tools/ui-kit-v2/button';
import { rtGlyphPlace } from '@rt-tools/ui-kit-v2/icon';
import { RT_ASIDE_SHEET, RtAsideSheet } from '../rt-aside-sheet';
import {
    ERtAsideSheetSpot,
    IRtAsideSheetActions,
    IRtAsideSheetButton,
    rtAsideSheetActions,
    rtAsideSheetPlaceOf,
} from '../rt-aside-sheet-actions';

const BEM_BLOCK: string = 'rt-aside-footer';

/** Селекторы слотов подвала. */
const PRIMARY_SLOT: string = '[asidePrimary]';
const DISMISS_SLOT: string = '[asideDismiss]';
const ANY_SLOT: string = `${DISMISS_SLOT}, ${PRIMARY_SLOT}`;

/** Атрибут места кнопки в шторке; в разметке HTML имя атрибута — строчными буквами. */
const PLACE_ATTR: string = 'asideSheetPlace';

/** Класс узла кнопки, спрятанной в шторке: её роль у «×» шапки. */
const HIDDEN_CLASS: string = 'rt-aside-footer__hidden';

/** Вид кнопки слота `[asidePrimary]`: залитая, основного цвета, без значка. */
const PRIMARY_LOOK: IButton.PlaceLook = { appearance: 'filled', theme: 'primary', icon: null };

/** Вид кнопки со своим смыслом: в рамке, темы secondary. */
const OWN_LOOK: IButton.PlaceLook = { appearance: 'outlined', theme: 'secondary' };

/**
 * Вид кнопки по месту в шторке: главная — залитая на всю ширину подвала, значок шапки — круг вида «×»,
 * кнопки подвала и второго экрана — в рамке на всю ширину, с подписью и без значка. Высота везде 40.
 */
const SHEET_LOOKS: Readonly<Record<ERtAsideSheetSpot, IButton.PlaceLook | null>> = {
    [ERtAsideSheetSpot.Main]: { ...PRIMARY_LOOK, size: 'md' },
    [ERtAsideSheetSpot.Header]: { iconOnly: true },
    [ERtAsideSheetSpot.More]: { ...OWN_LOOK, icon: null, size: 'md' },
    [ERtAsideSheetSpot.Footer]: { ...OWN_LOOK, icon: null, size: 'md' },
    [ERtAsideSheetSpot.Hidden]: null,
};

/** Вид кнопки по слоту, в котором она стоит сама или внутри его обёртки; вне слотов вида нет. */
function slotLook(host: HTMLElement | undefined, dismissLook: IButton.PlaceLook): IButton.PlaceLook | null {
    if (host?.closest(DISMISS_SLOT)) {
        return dismissLook;
    }
    if (host?.closest(PRIMARY_SLOT)) {
        return PRIMARY_LOOK;
    }

    return null;
}

/** Узел кнопки в слоте: обёртка с атрибутом слота, а без неё — сама кнопка. */
function slotNode(host: HTMLElement): HTMLElement {
    return host.closest<HTMLElement>(ANY_SLOT) ?? host;
}

/** Узлы кнопок, которые шторка ставит в шапку и на второй экран, по порядку своих мест. */
export interface IRtAsideFooterSheetNodes {
    readonly header: readonly HTMLElement[];
    readonly more: readonly HTMLElement[];
}

/**
 * Footer-слот для композиции внутри `<rt-aside>`. Две зоны через именованные
 * слоты: `[asideDismiss]` (слева — «Закрыть») и `[asidePrimary]` (справа —
 * единственный позитивный глагол: Сохранить / Отправить / Опубликовать, если
 * есть). Раскладка `justify-content: space-between`, кнопки стоят в одну строку
 * на любой ширине.
 *
 * Вид кнопок задаёт подвал, а не разметка потребителя: «Закрыть» в рамке темы
 * secondary, позитивный глагол залитый и без значка. Кнопка с темой `danger` остаётся красной
 * в любом слоте и на любой ширине: место меняет её вид, но не цвет. На телефоне первая кнопка
 * подписана коротко — «Закрыть» из подписей кита. Кнопка может стоять в слоте
 * не сама, а внутри обёртки с атрибутом слота: так ставят подсказку на кнопку.
 *
 * Только две именованные зоны — безатрибутный контент НЕ проецируется (контент
 * без `asideDismiss`/`asidePrimary` не отрендерится).
 *
 * В шторке телефона подвал раскладывает кнопки по местам (`rtAsideSheetActions`): последняя кнопка
 * слота `[asidePrimary]` стоит на всю ширину подвала шторки; кнопки со значком панель ставит в шапку
 * кругами вида «×», не больше трёх, опасную крайней справа; кнопки без значка и лишние — за «⋮» на
 * второй экран. Кнопка, которая только закрывает, не рисуется и место себе не назначает: её роль у «×». Атрибут
 * `asideSheetPlace` (`header`, `more`, `footer`) на кнопке или её обёртке назначает место сам;
 * `footer` оставляет кнопку в подвале в рамке на всю ширину над главной. У панели без шапки кита все
 * кнопки остаются в подвале на всю ширину, атрибут не читается.
 *
 * `ViewEncapsulation.None` — для единообразия с rt-aside.
 *
 * @example
 * \`\`\`html
 * <rt-aside-footer>
 *   <button rtButton asideDismiss label="Закрыть и не сохранять" (click)="onClose()"></button>
 *   <button rtButton asidePrimary icon="ico-copy" label="Дублировать" (click)="copy()"></button>
 *   <button rtButton asidePrimary asideSheetPlace="footer" label="Отправить письмо" (click)="send()"></button>
 *   <button rtButton asidePrimary label="Сохранить" (click)="save()"></button>
 * </rt-aside-footer>
 * \`\`\`
 */
@Component({
    selector: 'rt-aside-footer',
    templateUrl: './rt-aside-footer.component.html',
    styleUrl: './rt-aside-footer.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [BlockDirective, ElemDirective],
    host: {
        class: BEM_BLOCK,
        '[class.rt-aside-footer--sheet]': 'sheetMode()',
        '[class.rt-aside-footer--close-hidden]': 'closeOnlyHidden()',
    },
})
export class RtAsideFooterComponent {
    readonly #phone: Signal<boolean> = inject(BreakpointsService).phone;
    readonly #closeLabel: Signal<string> = rtKitLabel('uiClose');
    readonly #sheet: RtAsideSheet | null = inject(RT_ASIDE_SHEET, { optional: true });
    /** Смена атрибута `asideSheetPlace`: атрибут не сигнал, и раскладка узнаёт о нём по наблюдателю. */
    readonly #placeChanges: WritableSignal<number> = signal<number>(0);

    /* Кнопки ищутся и внутри обёрток слота; оба списка идут в одном порядке документа. */
    protected readonly buttons: Signal<readonly RtButtonDirective[]> = contentChildren(RtButtonDirective, { descendants: true });
    protected readonly hosts: Signal<readonly ElementRef<HTMLElement>[]> = contentChildren(RtButtonDirective, {
        descendants: true,
        read: ElementRef,
    });

    /** Подвал стоит в шторке телефона. */
    protected readonly sheetMode: Signal<boolean> = computed((): boolean => this.#sheet?.active() ?? false);

    /** Места кнопок в шторке; вне шторки раскладки нет. */
    protected readonly sheetLayout: Signal<IRtAsideSheetActions | null> = computed((): IRtAsideSheetActions | null => {
        if (!this.sheetMode()) {
            return null;
        }
        this.#placeChanges();
        const hosts: readonly ElementRef<HTMLElement>[] = this.hosts();
        const items: IRtAsideSheetButton[] = this.buttons().map((button: RtButtonDirective, index: number): IRtAsideSheetButton => {
            const host: HTMLElement = hosts[index].nativeElement;
            const danger: boolean = button.theme() === 'danger';

            return {
                danger,
                primary: host.closest(PRIMARY_SLOT) !== null,
                // eslint-disable-next-line sonarjs/deprecation -- значок старого входа считается, пока его не сняла RT-3836
                icon: rtGlyphPlace(button.icon(), button.glyph()) !== null,
                closeOnly: host.closest(DISMISS_SLOT) !== null && this.phoneCloseLabel() && !danger,
                place: rtAsideSheetPlaceOf(host.getAttribute(PLACE_ATTR) ?? slotNode(host).getAttribute(PLACE_ATTR)),
            };
        });

        return rtAsideSheetActions(items, this.#sheet?.hasHeader() ?? false);
    });

    /** Кнопка слота `[asideDismiss]` только закрывает панель: в шторке её место у «×» шапки. */
    protected readonly closeOnlyHidden: Signal<boolean> = computed(
        (): boolean => this.sheetLayout()?.spots.includes(ERtAsideSheetSpot.Hidden) ?? false
    );

    /**
     * На телефоне кнопка слота `[asideDismiss]` читается «Закрыть»: так она названа у всех панелей.
     * `false` оставляет подпись потребителя — у панели фильтров эта кнопка «Сбросить», а не выход.
     */
    public readonly phoneCloseLabel: InputSignalWithTransform<boolean, boolean | string> = input<boolean, boolean | string>(true, {
        transform: booleanAttribute,
    });

    /** Узлы кнопок, которые панель переносит в шапку шторки и на её второй экран. */
    public readonly sheetNodes: Signal<IRtAsideFooterSheetNodes> = computed((): IRtAsideFooterSheetNodes => {
        const layout: IRtAsideSheetActions | null = this.sheetLayout();
        const nodes: HTMLElement[] = this.hosts().map((host: ElementRef<HTMLElement>): HTMLElement => slotNode(host.nativeElement));
        const more: HTMLElement[] = nodes.filter(
            (_: HTMLElement, index: number): boolean => layout?.spots[index] === ERtAsideSheetSpot.More
        );

        return { header: (layout?.header ?? []).map((index: number): HTMLElement => nodes[index]), more };
    });

    /** В шторке подвалу есть что показать: главная кнопка или кнопка, оставленная в подвале. */
    public readonly sheetFilled: Signal<boolean> = computed(
        (): boolean =>
            this.sheetLayout()?.spots.some(
                (spot: ERtAsideSheetSpot): boolean => spot === ERtAsideSheetSpot.Main || spot === ERtAsideSheetSpot.Footer
            ) ?? false
    );

    constructor() {
        effect((): void => {
            const hosts: readonly ElementRef<HTMLElement>[] = this.hosts();
            const layout: IRtAsideSheetActions | null = this.sheetLayout();
            const closeLook: IButton.PlaceLook = this.#phone() && this.phoneCloseLabel() ? { label: this.#closeLabel() } : {};

            this.buttons().forEach((button: RtButtonDirective, index: number): void => {
                const host: HTMLElement | undefined = hosts[index]?.nativeElement;
                // Опасная кнопка слота `[asideDismiss]` — не выход: короткая подпись «Закрыть» ей не даётся.
                const danger: boolean = button.theme() === 'danger';
                const closing: IButton.PlaceLook = danger ? {} : closeLook;
                const look: IButton.PlaceLook | null = layout
                    ? this.#sheetLook(layout.spots[index], host, closing)
                    : slotLook(host, { ...OWN_LOOK, ...closing });

                // Опасную кнопку приложение помечает темой `danger`: место меняет её вид, но не цвет.
                button.placeLook.set(look && danger && look.iconOnly !== true ? { ...look, theme: 'danger' } : look);
                // Прячется узел самой кнопки, которая только закрывает, а не весь слот: соседка по слоту,
                // оставленная в подвале, остаётся видна.
                const node: HTMLElement | null = host ? slotNode(host) : null;
                node?.classList.toggle(HIDDEN_CLASS, layout?.spots[index] === ERtAsideSheetSpot.Hidden);
            });
        });
        this.#watchPlaces();
    }

    /** Вид кнопки шторки; кнопка выхода, оставленная в подвале, подписана «Закрыть». */
    #sheetLook(spot: ERtAsideSheetSpot, host: HTMLElement | undefined, closing: IButton.PlaceLook): IButton.PlaceLook | null {
        const look: IButton.PlaceLook | null = SHEET_LOOKS[spot];

        return spot === ERtAsideSheetSpot.Footer && host?.closest(DISMISS_SLOT) ? { ...look, ...closing } : look;
    }

    /** Атрибут места меняется в разметке приложения при открытой шторке: раскладка пересчитывается. */
    #watchPlaces(): void {
        if (typeof MutationObserver === 'undefined') {
            return;
        }
        const observer: MutationObserver = new MutationObserver((): void =>
            this.#placeChanges.update((count: number): number => count + 1)
        );
        effect((): void => {
            observer.disconnect();
            for (const host of this.hosts()) {
                for (const node of new Set<HTMLElement>([host.nativeElement, slotNode(host.nativeElement)])) {
                    observer.observe(node, { attributes: true, attributeFilter: [PLACE_ATTR.toLowerCase()] });
                }
            }
        });
        inject(DestroyRef).onDestroy((): void => observer.disconnect());
    }
}
