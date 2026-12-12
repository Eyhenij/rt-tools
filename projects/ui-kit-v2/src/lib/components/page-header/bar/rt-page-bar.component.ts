import { BooleanInput } from '@angular/cdk/coercion';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    computed,
    contentChild,
    contentChildren,
    inject,
    input,
    linkedSignal,
    output,
    signal,
    untracked,
    viewChild,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    Injector,
    InputSignal,
    InputSignalWithTransform,
    OutputEmitterRef,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';

import { BlockDirective, ElemDirective, ModDirective, WINDOW } from '@rt-tools/core';

import { BreakpointsService, RT_KIT_LABELS, rtFieldValues, rtSameFieldValues, TRtKitLabelMap } from '@rt-tools/ui-kit-v2/core';

import { RtBottomSheetComponent, RtSheetMoreDirective } from '@rt-tools/ui-kit-v2/bottom-sheet';
import { RtButtonDirective } from '@rt-tools/ui-kit-v2/button';
import { RtIconPlacePipe } from '@rt-tools/ui-kit-v2/icon';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RtMenuComponent, RtMenuContentDirective, RtMenuItemComponent } from '@rt-tools/ui-kit-v2/menu';
import { RT_POPOVER_SHEET, RtPopoverDirective } from '@rt-tools/ui-kit-v2/popover';
import { RtPageBarFilterDirective, RtPageBarSearchDirective } from './rt-page-bar-slots.directive';
import { actionsWidthOf, pageBarFit, IRtPageBarFit } from './rt-page-bar.logic';
import { IRtPageBar } from './rt-page-bar.model';

const BEM_BLOCK: string = 'rt-page-bar';

/**
 * Компактная шапка страницы: одна строка 56 или две строки 104. Вид считается по ширине самой
 * шапки, а не окна: страница, суженная ассистентом, уводит отборы так же, как телефон. Шапка
 * отдельная часть: страница без неё остаётся со своим заголовком.
 */
@Component({
    selector: 'rt-page-bar',
    templateUrl: './rt-page-bar.component.html',
    styleUrl: './rt-page-bar.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        NgTemplateOutlet,
        RtBottomSheetComponent,
        RtSheetMoreDirective,
        RtButtonDirective,
        RtIconButtonComponent,
        RtIconPlacePipe,
        RtMenuComponent,
        RtMenuContentDirective,
        RtMenuItemComponent,
        RtPopoverDirective,
        BlockDirective,
        ElemDirective,
        ModDirective,
    ],
    host: { class: BEM_BLOCK, '[class.rt-page-bar--narrow]': 'isNarrow()' },
})
export class RtPageBarComponent {
    readonly #host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    readonly #window: Window & typeof globalThis = inject(WINDOW) as Window & typeof globalThis;

    readonly #phone: Signal<boolean> = inject(BreakpointsService).phone;
    /** Приложение выключает шторку токеном `RT_POPOVER_SHEET` для всего под ним, отборы тоже. */
    readonly #sheetAllowed: boolean = inject(RT_POPOVER_SHEET);
    readonly #injector: Injector = inject(Injector);

    readonly #width: WritableSignal<number> = signal<number>(0);

    readonly #titleWidth: WritableSignal<number> = signal<number>(0);

    /** Сколько раз догружались шрифты: заголовок, замеренный запасным шрифтом, меряется снова. */
    readonly #fontLoads: WritableSignal<number> = signal<number>(0);
    /** Значения полей шторки при её открытии или после сброса; без шторки — `null`. */
    #sheetOpening: readonly unknown[] | null = null;

    readonly #fit: Signal<IRtPageBarFit.Result> = computed((): IRtPageBarFit.Result =>
        pageBarFit({
            width: this.#width(),
            titleWidth: this.#titleWidth(),
            actionsWidth: actionsWidthOf(this.actions().length),
            filterCount: this.filters().length,
            hasSearch: this.search() !== undefined,
        })
    );

    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    protected readonly titleRef: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('title');

    protected readonly filters: Signal<ReadonlyArray<RtPageBarFilterDirective>> = contentChildren(RtPageBarFilterDirective);

    protected readonly search: Signal<RtPageBarSearchDirective | undefined> = contentChild(RtPageBarSearchDirective);

    protected readonly mode: Signal<IRtPageBarFit.Mode> = computed((): IRtPageBarFit.Mode => this.#fit().mode);

    protected readonly isNarrow: Signal<boolean> = computed((): boolean => this.mode() === 'narrow');

    protected readonly rowFilters: Signal<ReadonlyArray<RtPageBarFilterDirective>> = computed((): ReadonlyArray<RtPageBarFilterDirective> =>
        this.filters().slice(0, this.#fit().rowFilters)
    );

    protected readonly moreFilters: Signal<ReadonlyArray<RtPageBarFilterDirective>> = computed(
        (): ReadonlyArray<RtPageBarFilterDirective> => this.filters().slice(this.#fit().rowFilters)
    );

    /** Отборы узкого вида открываются шторкой только на телефоне; шире — панелью у кнопки. */
    protected readonly filtersInSheet: Signal<boolean> = computed(
        (): boolean => this.isNarrow() && this.sheet() && this.#sheetAllowed && this.#phone()
    );

    /** Шторка отборов узкого вида: смена вида её закрывает, и при возврате в узкий она не открывается сама. */
    protected readonly sheetOpen: WritableSignal<boolean> = linkedSignal<boolean, boolean>({
        source: this.filtersInSheet,
        computation: (): boolean => false,
    });

    /**
     * Значения полей шторки отличаются от значений при её открытии или после сброса: введённое и
     * возвращённое назад правкой не считается. Поле кита читается по своему значению (`rtFieldValues`).
     */
    protected readonly sheetTouched: WritableSignal<boolean> = linkedSignal<boolean, boolean>({
        source: this.sheetOpen,
        computation: (): boolean => false,
    });

    /** Правка на втором экране «⋮»: его поля нарисованы не с открытия, и сверки значений у них нет. */
    protected readonly moreTouched: WritableSignal<boolean> = linkedSignal<boolean, boolean>({
        source: this.sheetOpen,
        computation: (): boolean => false,
    });

    /** Отборы изменены и не применены: по вводу в шторке или по слову приложения во входе `filtersChanged`. */
    protected readonly sheetUnsaved: Signal<boolean> = computed(
        (): boolean => this.sheetTouched() || this.moreTouched() || this.filtersChanged()
    );

    /** Отборы первого экрана шторки и второго, за «⋮»; шире телефона все отборы стоят вместе. */
    protected readonly sheetFirst: Signal<ReadonlyArray<RtPageBarFilterDirective>> = computed((): ReadonlyArray<RtPageBarFilterDirective> =>
        this.filters().filter((filter: RtPageBarFilterDirective): boolean => !filter.rtPageBarFilterSecond())
    );
    protected readonly sheetSecond: Signal<ReadonlyArray<RtPageBarFilterDirective>> = computed(
        (): ReadonlyArray<RtPageBarFilterDirective> =>
            this.filters().filter((filter: RtPageBarFilterDirective): boolean => filter.rtPageBarFilterSecond())
    );

    /** Сбрасывать есть что: отборы стоят или в шторке что-то введено и не применено. */
    protected readonly canReset: Signal<boolean> = computed((): boolean => this.filtersActive() || this.sheetUnsaved());

    protected readonly filtersPopover: Signal<RtPopoverDirective | undefined> = viewChild('filtersPopover', { read: RtPopoverDirective });

    protected readonly filtersPanelBox: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('filtersPanelBox');

    /** Поля шторки отборов; без открытой шторки их нет. */
    protected readonly sheetFields: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('sheetFields');

    public readonly pageTitle: InputSignal<string> = input.required<string>();

    public readonly actions: InputSignal<ReadonlyArray<IRtPageBar.Action>> = input<ReadonlyArray<IRtPageBar.Action>>([]);

    /** Отборы применены: на кнопке отборов узкого вида горит точка. */
    public readonly filtersActive: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Нижняя шторка отборов на телефоне. Включена по умолчанию; `false` открывает отборы панелью у
     * кнопки на любой ширине.
     */
    public readonly sheet: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /**
     * Отборы в шторке изменены и не применены — слово приложения. Шторка сама сверяет значения своих
     * полей — браузера и кита — со значениями при открытии; слово нужно для правки, которой в полях
     * шторки не видно. С неприменённым вводом шторка перед закрытием спрашивает, применить ли его.
     */
    public readonly filtersChanged: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /**
     * Справка шторки отборов по центру над «Применить» — слово приложения, например «Найдено: 12».
     * Без неё строки справки нет (кадры 8762:2095 и 8736:1906).
     */
    public readonly sheetInfo: InputSignal<string | null> = input<string | null>(null);

    public readonly actionClick: OutputEmitterRef<string> = output<string>();

    /** Нажата «Применить» в шторке отборов узкого вида. */
    public readonly filtersApply: OutputEmitterRef<void> = output<void>();

    /** Нажата «Сбросить» в шторке отборов узкого вида: приложение очищает отборы. */
    public readonly filtersReset: OutputEmitterRef<void> = output<void>();

    /**
     * На вопрос перед закрытием шторки отборов ответили «Не применять»: приложение возвращает полям
     * применённые значения. Поля отборов принадлежат приложению, и сама шапка вернуть их не может.
     */
    public readonly filtersDiscard: OutputEmitterRef<void> = output<void>();

    constructor() {
        const destroyRef: DestroyRef = inject(DestroyRef);
        let watch: ResizeObserver | null = null;

        // Заголовок меряется в широком виде и заново после смены текста, шрифтов и возврата из узкого.
        // В узком виде он растянут и мельче, и замер дал бы ширину строки, а не текста.
        afterRenderEffect((): void => {
            if (watch === null && 'ResizeObserver' in this.#window) {
                watch = new this.#window.ResizeObserver((): void => this.#width.set(this.#host.getBoundingClientRect().width));
                watch.observe(this.#host);
            }
            this.pageTitle();
            this.#fontLoads();
            const title: HTMLElement | undefined = this.titleRef()?.nativeElement;
            if (title !== undefined && !this.isNarrow()) {
                this.#titleWidth.set(title.scrollWidth);
            }
        });

        const doc: Document = inject(DOCUMENT);
        const fonts: FontFaceSet | null = 'fonts' in doc ? doc.fonts : null;
        const onFontsLoaded: () => void = (): void => this.#fontLoads.update((count: number): number => count + 1);
        fonts?.addEventListener('loadingdone', onFontsLoaded);

        // Значения полей запоминаются, как только шторка нарисована, и забываются с её закрытием.
        afterRenderEffect((): void => {
            const fields: HTMLElement | null = this.sheetFields()?.nativeElement ?? null;
            // Значения полей кита — сигналы: без `untracked` каждая правка перезаписывала бы точку отсчёта.
            untracked((): void => {
                this.#sheetOpening = fields === null ? null : rtFieldValues(fields);
            });
        });

        destroyRef.onDestroy((): void => {
            watch?.disconnect();
            fonts?.removeEventListener('loadingdone', onFontsLoaded);
        });
    }

    /** Кнопка отборов: на телефоне открывает шторку, шире панель открывает сама подсказка-панель. */
    protected onFiltersClick(): void {
        if (this.filtersInSheet()) {
            // Панель, открытая на широком окне, при переходе на телефон сама не закрылась бы.
            this.filtersPopover()?.close();
            this.sheetOpen.set(true);
        }
    }

    /** Панель стоит в перекрытии в конце страницы: фокус переходит в неё, иначе Tab уходит мимо отборов. */
    protected onPanelOpened(): void {
        afterNextRender((): void => this.filtersPanelBox()?.nativeElement.focus(), { injector: this.#injector });
    }

    /** Сброс отборов: очищает их приложение, шторка остаётся открытой и больше не считает ввод неприменённым. */
    protected onReset(): void {
        this.filtersReset.emit();
        this.sheetTouched.set(false);
        this.moreTouched.set(false);
        // Очищенные приложением значения — новая точка отсчёта: возврат к ним правкой не считается.
        afterNextRender(
            (): void => {
                const fields: HTMLElement | null = this.sheetFields()?.nativeElement ?? null;
                this.#sheetOpening = fields === null ? null : rtFieldValues(fields);
            },
            { injector: this.#injector }
        );
    }

    /** Правка в шторке: признак неприменённого — отличаются ли значения полей от точки отсчёта. */
    protected onSheetEdit(): void {
        const fields: HTMLElement | null = this.sheetFields()?.nativeElement ?? null;
        const opening: readonly unknown[] | null = this.#sheetOpening;
        this.sheetTouched.set(fields !== null && opening !== null && !rtSameFieldValues(opening, rtFieldValues(fields)));
    }

    protected onMoreEdit(): void {
        this.moreTouched.set(true);
    }

    protected onApply(): void {
        this.filtersApply.emit();
        this.sheetOpen.set(false);
        this.filtersPopover()?.close();
    }
}
