import { BooleanInput } from '@angular/cdk/coercion';
import { NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    computed,
    contentChild,
    inject,
    input,
    output,
    untracked,
    viewChild,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    Injector,
    InputSignal,
    InputSignalWithTransform,
    OnInit,
    OutputEmitterRef,
    signal,
    Signal,
    ViewEncapsulation,
    WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { distinctUntilChanged, map } from 'rxjs';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RT_KIT_LABELS, TRtKitLabelMap, rtFieldValues, rtKitLabel, rtSameFieldValues } from '@rt-tools/ui-kit-v2/core';
import { searchDebounce } from '@rt-tools/ui-kit-v2/core';

import { RtInfiniteScrollDirective } from '@rt-tools/ui-kit-v2/core';
import { RtButtonDirective } from '@rt-tools/ui-kit-v2/button';
import { RtEmptyStateComponent } from '@rt-tools/ui-kit-v2/empty-state';
import { RtIconButtonComponent } from '@rt-tools/ui-kit-v2/icon-button';
import { RtIconComponent } from '@rt-tools/ui-kit-v2/icon';
import { IRtIcon } from '@rt-tools/ui-kit-v2/core';
import { RtInputComponent } from '@rt-tools/ui-kit-v2/input';
import { RtPopoverDirective } from '@rt-tools/ui-kit-v2/popover';
import { RtRadiusDirective } from '@rt-tools/ui-kit-v2/radius';
import { RtServiceLogoComponent } from '@rt-tools/ui-kit-v2/service-logo';
import { RtSkeletonComponent } from '@rt-tools/ui-kit-v2/skeleton';
import {
    RtThreadListEmptyDirective,
    RtThreadListErrorDirective,
    RtThreadListFiltersDirective,
    RtThreadListRowActionsDirective,
    RtThreadListRowDirective,
    RtThreadListSearchDirective,
    RtThreadListTabsDirective,
} from './rt-thread-list.directives';
import { RtThreadListFiltersSheet } from './rt-thread-list-filters-sheet';
import { IRtThreadList } from './rt-thread-list.model';

const BEM_BLOCK: string = 'rt-thread-list';

/** Кол-во скелетон-строк на первичной загрузке (пока `rows` пусты). */
const SKELETON_ROWS_COUNT: number = 6;

/** Значки строк-превью пустого списка по умолчанию: люди переписки. */
const PREVIEW_ICONS: readonly IRtIcon.Name[] = ['user', 'users', 'user'];

/**
 * Презентационный список тредов для воркспейсов:
 * поиск с дебаунсом, фильтр-поповер и бесконечная прокрутка. Данные и оркестрация
 * — на вызывающем; список стора/api не видит.
 *
 * Строку рисует потребитель через `<ng-template rtThreadListRow let-row>` (body +
 * meta); оболочка владеет кнопкой строки (active/unread/overdue), поиском, кнопкой
 * фильтров (точка-индикатор при `filtersActive`) и скроллом. Фильтры потребитель
 * кладёт в `<ng-template rtThreadListFilters>` — они рендерятся в поповере.
 *
 * На телефоне отборы открываются шторкой: касание только отмечает, «Применить» на всю ширину
 * подвала сообщает `filtersApply`, значок «Сбросить» в шапке — `filtersReset`, закрытие без
 * записи — `filtersDiscard`; закрытие с отметкой спрашивает. Панель у кнопки (шире 480 или со
 * шторкой, выключенной входом или настройкой) сообщает `filtersApply` на каждую правку.
 */
@Component({
    selector: 'rt-thread-list',
    templateUrl: './rt-thread-list.component.html',
    styleUrls: ['./rt-thread-list.component.scss', './rt-thread-list-messenger.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        // Angular
        NgTemplateOutlet,
        ReactiveFormsModule,

        // standalone components / directives
        RtButtonDirective,
        RtEmptyStateComponent,
        RtIconComponent,
        RtIconButtonComponent,
        RtInputComponent,
        RtPopoverDirective,
        RtServiceLogoComponent,
        RtSkeletonComponent,
        BlockDirective,
        ElemDirective,
        RtInfiniteScrollDirective,
        ModDirective,
    ],
    hostDirectives: [{ directive: RtRadiusDirective, inputs: ['radius'] }],
    host: {
        class: BEM_BLOCK,
        '[class.rt-thread-list--messenger]': 'messenger()',
    },
})
export class RtThreadListComponent<TRow extends IRtThreadList.Row> implements OnInit {
    readonly #destroyRef: DestroyRef = inject(DestroyRef);
    readonly #injector: Injector = inject(Injector);

    /** Значения полей последней записи у кнопки за это открытие: те же значения второй раз не пишутся. */
    #written: readonly unknown[] | null = null;

    readonly #t_uiSearch: Signal<string> = rtKitLabel('uiSearch');
    readonly #t_uiNothingFound: Signal<string> = rtKitLabel('uiNothingFound');
    readonly #t_uiThreadListEmpty: Signal<string> = rtKitLabel('uiThreadListEmpty');
    readonly #t_uiThreadListEmptyHint: Signal<string> = rtKitLabel('uiThreadListEmptyHint');
    readonly #t_uiThreadListNothingFoundHint: Signal<string> = rtKitLabel('uiThreadListNothingFoundHint');
    readonly #t_uiThreadListLoadError: Signal<string> = rtKitLabel('uiThreadListLoadError');
    readonly #t_uiLoadErrorHint: Signal<string> = rtKitLabel('uiLoadErrorHint');

    /** Строка поиска после дебаунса: по ней пустой список отличается от «ничего не найдено». */
    readonly #query: WritableSignal<string> = signal<string>('');

    protected readonly t: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS);

    protected readonly searchPlaceholderText: Signal<string> = computed((): string => this.searchPlaceholder() || this.#t_uiSearch());

    /** Включён поиск или фильтры: пустой список значит «ничего не найдено», а не «пока пусто». */
    protected readonly filtered: Signal<boolean> = computed((): boolean => this.filtersActive() || this.#query() !== '');

    protected readonly placeholderTitle: Signal<string> = computed((): string =>
        this.filtered() ? this.nothingFoundTitle() || this.#t_uiNothingFound() : this.emptyText() || this.#t_uiThreadListEmpty()
    );

    protected readonly placeholderDescription: Signal<string> = computed((): string =>
        this.filtered()
            ? this.nothingFoundDescription() || this.#t_uiThreadListNothingFoundHint()
            : this.emptyDescription() || this.#t_uiThreadListEmptyHint()
    );

    protected readonly emptyContext: Signal<IRtThreadList.EmptyContext> = computed((): IRtThreadList.EmptyContext => ({
        $implicit: this.filtered(),
        filtered: this.filtered(),
    }));

    /** Ошибка есть: `error` не null. Пустая строка — ошибка без своего текста. */
    protected readonly hasError: Signal<boolean> = computed((): boolean => this.error() !== null);

    protected readonly errorTitle: Signal<string> = computed((): string => this.error() || this.#t_uiThreadListLoadError());

    protected readonly errorHint: Signal<string> = computed((): string => this.errorDescription() || this.#t_uiLoadErrorHint());

    protected readonly errorContext: Signal<IRtThreadList.ErrorContext> = computed((): IRtThreadList.ErrorContext => ({
        $implicit: this.error() ?? '',
        retry: (): void => this.retry.emit(),
    }));

    protected readonly skeletonRows: number[] = Array.from({ length: SKELETON_ROWS_COUNT }, (_: unknown, i: number): number => i);

    /**
     * Декоративные строки-превью пустого состояния, каждая вторая сдвинута. Список `emptyPreviewGlyphs`
     * побеждает `emptyPreviewIcons`: пустой список — строк нет, пустой глиф — строка без значка.
     */
    protected readonly emptyPreviewRows: Signal<readonly IRtThreadList.PreviewRow[]> = computed((): readonly IRtThreadList.PreviewRow[] => {
        const glyphs: readonly string[] | null = this.emptyPreviewGlyphs();
        const places: ReadonlyArray<{ icon: IRtIcon.Name | null; glyph: string | null }> =
            glyphs !== null
                ? glyphs.map((glyph: string) => ({ icon: null, glyph: glyph || null }))
                : // eslint-disable-next-line sonarjs/deprecation -- устаревший вход рисует, пока его не сняла RT-3836
                  this.emptyPreviewIcons().map((icon: IRtIcon.Name) => ({ icon, glyph: null }));
        return places.map((place: { icon: IRtIcon.Name | null; glyph: string | null }, index: number): IRtThreadList.PreviewRow => ({
            ...place,
            id: index,
            offset: index % 2 === 1,
        }));
    });

    protected readonly searchControl: FormControl<string> = new FormControl<string>('', {
        nonNullable: true,
    });

    protected readonly rowTemplate: Signal<RtThreadListRowDirective<TRow> | undefined> = contentChild(RtThreadListRowDirective<TRow>);

    protected readonly rowActionsTemplate: Signal<RtThreadListRowActionsDirective<TRow> | undefined> = contentChild(
        RtThreadListRowActionsDirective<TRow>
    );

    protected readonly filtersTemplate: Signal<RtThreadListFiltersDirective | undefined> = contentChild(RtThreadListFiltersDirective);

    protected readonly searchTemplate: Signal<RtThreadListSearchDirective | undefined> = contentChild(RtThreadListSearchDirective);

    protected readonly tabsTemplate: Signal<RtThreadListTabsDirective | undefined> = contentChild(RtThreadListTabsDirective);

    protected readonly emptyTemplate: Signal<RtThreadListEmptyDirective | undefined> = contentChild(RtThreadListEmptyDirective);

    protected readonly errorTemplate: Signal<RtThreadListErrorDirective | undefined> = contentChild(RtThreadListErrorDirective);

    /** Отметки шторки отборов: правка, которой в полях не видно, — слово потребителя `filtersChanged`. */
    protected readonly filtersSheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => this.filtersChanged());

    /** Сбрасывать есть что: отборы применены или в шторке стоит отметка. */
    protected readonly canReset: Signal<boolean> = computed((): boolean => this.filtersActive() || this.filtersSheet.marked());

    protected readonly filtersPopover: Signal<RtPopoverDirective | undefined> = viewChild('filterTrigger', { read: RtPopoverDirective });

    /** Узел полей отборов: в шторке или в панели у кнопки, пока она открыта. */
    protected readonly filtersPanelBox: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('filtersPanelBox');

    protected readonly applyButton: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('applyButton');

    /** На телефоне панель открывается в нижней шторке кита; `false` оставляет её у кнопки. */
    public readonly sheet: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    public readonly rows: InputSignal<readonly TRow[]> = input<readonly TRow[]>([]);

    public readonly activeId: InputSignal<IRtThreadList.TRowId | null> = input<IRtThreadList.TRowId | null>(null);

    /** Пусто — берётся переведённая подпись по умолчанию */
    public readonly searchPlaceholder: InputSignal<string> = input<string>('');

    /** Заголовок пустого списка без поиска и фильтров; пусто — подпись кита */
    public readonly emptyText: InputSignal<string> = input<string>('');

    /** Пояснение пустого списка; пусто — подпись кита */
    public readonly emptyDescription: InputSignal<string> = input<string>('');

    /** Заголовок «ничего не найдено» при поиске или фильтрах; пусто — подпись кита */
    public readonly nothingFoundTitle: InputSignal<string> = input<string>('');

    /** Пояснение «ничего не найдено»; пусто — подпись кита */
    public readonly nothingFoundDescription: InputSignal<string> = input<string>('');

    /** Ошибка загрузки: не null — список рисует ошибку; текст становится заголовком, пустой — подпись кита */
    public readonly error: InputSignal<string | null> = input<string | null>(null);

    /** Пояснение под заголовком ошибки; пусто — подпись кита */
    public readonly errorDescription: InputSignal<string> = input<string>('');

    /**
     * Значки декоративных строк-превью пустого состояния, по строке на значок
     *
     * @deprecated Задайте `emptyPreviewGlyphs`; вход `emptyPreviewIcons` снимается задачей RT-3836.
     */
    public readonly emptyPreviewIcons: InputSignal<readonly IRtIcon.Name[]> = input<readonly IRtIcon.Name[]>(PREVIEW_ICONS);

    /** Глифы строк-превью пустого состояния, по строке на глиф; побеждают `emptyPreviewIcons`. */
    public readonly emptyPreviewGlyphs: InputSignal<readonly string[] | null> = input<readonly string[] | null>(null);

    public readonly loading: InputSignalWithTransform<boolean, boolean | string> = input<boolean, boolean | string>(false, {
        transform: booleanAttribute,
    });

    public readonly fetching: InputSignalWithTransform<boolean, boolean | string> = input<boolean, boolean | string>(false, {
        transform: booleanAttribute,
    });

    public readonly hasMore: InputSignalWithTransform<boolean, boolean | string> = input<boolean, boolean | string>(false, {
        transform: booleanAttribute,
    });

    /** Применённые отборы сужают список: по ним горит точка и включён сброс. */
    public readonly filtersActive: InputSignalWithTransform<boolean, boolean | string> = input<boolean, boolean | string>(false, {
        transform: booleanAttribute,
    });

    /**
     * Отметка в шторке отборов, которой в её полях не видно, — слово потребителя. Поля кита и
     * браузера шторка сверяет с точкой отсчёта сама.
     */
    public readonly filtersChanged: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        transform: booleanAttribute,
    });

    /** Точка на кнопке отборов по `filtersActive`; `false` её не рисует, сброс по-прежнему читает `filtersActive`. */
    public readonly filtersIndicator: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(true, {
        transform: booleanAttribute,
    });

    /** Вид мессенджера: колонка с полями, строки карточками со скруглением, без левой полосы */
    public readonly messenger: InputSignalWithTransform<boolean, boolean | string> = input<boolean, boolean | string>(false, {
        transform: booleanAttribute,
    });

    // Имя `select` зарезервировано под нативное DOM-событие
    // (@angular-eslint/no-output-native), поэтому output переименован.
    public readonly selectRow: OutputEmitterRef<IRtThreadList.TRowId> = output<IRtThreadList.TRowId>();

    // Ctrl/⌘+клик по строке: потребитель открывает строку в новой вкладке.
    // Обычный клик остаётся на `selectRow`.
    public readonly openInNewTab: OutputEmitterRef<IRtThreadList.TRowId> = output<IRtThreadList.TRowId>();

    public readonly searchChange: OutputEmitterRef<string> = output<string>();

    public readonly loadMore: OutputEmitterRef<void> = output<void>();

    /** Кнопка «Повторить» у ошибки: список сам не перезагружает, данные у потребителя */
    public readonly retry: OutputEmitterRef<void> = output<void>();

    /** Отборы записаны: «Применить» шторки или правка в панели у кнопки. Потребитель пишет поля в список. */
    public readonly filtersApply: OutputEmitterRef<void> = output<void>();

    /** «Сбросить» в шторке: потребитель ставит полям значения, которые ничего не сужают, и не пишет их. */
    public readonly filtersReset: OutputEmitterRef<void> = output<void>();

    /** Шторка закрыта без «Применить»: потребитель возвращает полям применённые отборы. */
    public readonly filtersDiscard: OutputEmitterRef<void> = output<void>();

    constructor() {
        // Точка отсчёта берётся, как только поля шторки нарисованы; значение поля кита, записанное
        // снаружи без правки человека, становится новой точкой отсчёта.
        afterRenderEffect((): void => {
            const box: HTMLElement | null = this.filtersPanelBox()?.nativeElement ?? null;
            // Открыта ли шторка, а не видна ли: уезжающая шторка отметок не заводит.
            const inSheet: boolean = this.filtersPopover()?.openedInSheet() ?? false;
            // Значения полей кита — сигналы: эффект перечитывается и на запись снаружи.
            const values: readonly unknown[] = box === null || !inSheet ? [] : rtFieldValues(box);
            untracked((): void => {
                if (box === null || !inSheet) {
                    return;
                }
                if (this.filtersSheet.isOpen()) {
                    this.filtersSheet.sync(box, values);
                } else {
                    this.filtersSheet.open(box);
                }
            });
        });
    }

    /** Закрыть отборы по слову приложения: шторка без записи сообщает `filtersDiscard`. */
    public closeFilters(): void {
        this.filtersPopover()?.close();
    }

    public ngOnInit(): void {
        // Дебаунс непустого ввода; очистка крестиком применяется сразу (searchDebounce).
        this.searchControl.valueChanges
            .pipe(
                map((value: string): string => value.trim()),
                searchDebounce(),
                distinctUntilChanged(),
                takeUntilDestroyed(this.#destroyRef)
            )
            .subscribe((value: string): void => {
                this.#query.set(value);
                this.searchChange.emit(value);
            });
    }

    protected onRetry(): void {
        this.retry.emit();
    }

    protected onSelect(id: IRtThreadList.TRowId, event: MouseEvent): void {
        // Ctrl (Win/Linux) или ⌘ (macOS) — «открыть в новой вкладке», как у
        // нативных ссылок. Иначе — обычный выбор строки в текущей вкладке.
        if (event.ctrlKey || event.metaKey) {
            this.openInNewTab.emit(id);
            return;
        }
        this.selectRow.emit(id);
    }

    protected onLoadMore(): void {
        this.loadMore.emit();
    }

    /**
     * Правка в отборах: в шторке — отметка, в панели у кнопки — запись сразу, как было. Запись идёт
     * после отрисовки: поле кита шлёт `change` раньше своего выхода, и потребитель, который берёт
     * значение из выхода, иначе записал бы прежнее. Пишутся только новые значения полей: `input` и
     * `change` одной правки и `change` поля ввода при потере фокуса второй записи не дают.
     */
    protected onPanelEdit(): void {
        if (this.filtersPopover()?.shownInSheet()) {
            this.filtersSheet.edit(this.filtersPanelBox()?.nativeElement ?? null);
            return;
        }
        afterNextRender((): void => this.#applyChanged(), { injector: this.#injector });
    }

    /** «Применить» в подвале или в вопросе перед закрытием: пишет один раз и закрывает шторку. */
    protected onApply(): void {
        if (this.filtersSheet.take()) {
            this.filtersApply.emit();
        }
        this.filtersPopover()?.close();
    }

    /**
     * «Сбросить»: поля очищает потребитель, шторка остаётся открытой. Очищенные значения — новая
     * точка отсчёта; выключившийся сброс отдаёт фокус «Применить».
     */
    protected onReset(): void {
        this.filtersReset.emit();
        afterNextRender(
            (): void => {
                this.filtersSheet.rebase(this.filtersPanelBox()?.nativeElement ?? null);
                if (!this.canReset()) {
                    this.applyButton()?.nativeElement.focus();
                }
            },
            { injector: this.#injector }
        );
    }

    /** Отборы закрылись: шторка без записи сообщает об отказе от отметок. */
    protected onFiltersClosed(): void {
        this.#written = null;
        if (this.filtersSheet.close()) {
            this.filtersDiscard.emit();
        }
    }

    /** Запись у кнопки: значения полей, которых эта панель ещё не писала. */
    #applyChanged(): void {
        const box: HTMLElement | undefined = this.filtersPanelBox()?.nativeElement;
        const values: readonly unknown[] = box ? rtFieldValues(box) : [];
        if (this.#written !== null && rtSameFieldValues(this.#written, values)) {
            return;
        }
        this.#written = values;
        this.filtersApply.emit();
    }
}
