import { NgTemplateOutlet } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChildren,
    ErrorHandler,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
    output,
    OutputEmitterRef,
    Signal,
    TemplateRef,
    ViewEncapsulation,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { BlockDirective, ElemDirective, ModDirective } from '@rt-tools/core';

import { RtExpansionPanelComponent, RtExpansionPanelContentDirective } from '@rt-tools/ui-kit-v2/expansion-panel';
import { IRtIconPlace, RtGlyphPlacePipe, RtIconComponent, rtIconPlace } from '@rt-tools/ui-kit-v2/icon';
import { RtIconButtonComponent, RtIconButtonContentDirective } from '@rt-tools/ui-kit-v2/icon-button';
import { rtKitLabel, rtSlotTemplates } from '@rt-tools/ui-kit-v2/core';
import { BreakpointsService } from '@rt-tools/ui-kit-v2/core';
import { RtTooltipDirective } from '@rt-tools/ui-kit-v2/tooltip';
import { sideMenuFavoritesSection } from '../rt-side-menu-favorites.logic';
import { RtSideMenuSettingsService } from '../rt-side-menu-settings.service';
import { RtSideMenuHrefPipe, sideMenuLinkTree } from '../rt-side-menu-href.pipe';
import { RtSideMenuIconPipe } from '../rt-side-menu-icon.pipe';
import { RtSideMenuTitlePartsPipe } from '../rt-side-menu-title-parts.pipe';
import { sideMenuPressOpensInBrowser } from '../rt-side-menu.logic';
import { IRtSideMenu } from '../rt-side-menu.model';
import { IRtSideMenuHost, RT_SIDE_MENU } from '../rt-side-menu.tokens';
import { RtSideMenuSubItemActionDirective } from './rt-side-menu-sub-item-action.directive';

const BEM_BLOCK: string = 'rt-side-menu-sub-item';
/** Строка блока избранного и кнопка избранного в ней: фокус уходит на соседнюю до удаления строки. */
const FAVORITE_ROW: string = '.rt-side-menu-favorites__row';
const FAVORITE_BUTTON: string = '.rt-side-menu-sub-item__favorite button';

/**
 * Строка подменю: пункт со ссылкой или папка со своими пунктами. Раскрытость, подсветку и запрос
 * строка берёт у меню — своего состояния у неё нет.
 *
 * В разделе, где приложение включило избранное, у пункта со ссылкой стоит звезда; в строке блока
 * избранного — кнопка «убрать» и шаблон `rtSideMenuSubItemAction`, куда блок кладёт ручку.
 */
@Component({
    selector: 'rt-side-menu-sub-item',
    host: { class: BEM_BLOCK },
    templateUrl: './rt-side-menu-sub-item.component.html',
    styleUrls: ['./rt-side-menu-sub-item.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    imports: [
        NgTemplateOutlet,
        BlockDirective,
        ElemDirective,
        ModDirective,
        RtExpansionPanelComponent,
        RtExpansionPanelContentDirective,
        RtIconComponent,
        RtIconButtonComponent,
        RtIconButtonContentDirective,
        RtTooltipDirective,
        RtSideMenuTitlePartsPipe,
        RtGlyphPlacePipe,
        RtSideMenuIconPipe,
        RtSideMenuHrefPipe,
    ],
})
export class RtSideMenuSubItemComponent {
    readonly #settings: RtSideMenuSettingsService | null = inject(RtSideMenuSettingsService, { optional: true });
    readonly #router: Router = inject(Router);
    readonly #route: ActivatedRoute | null = inject(ActivatedRoute, { optional: true });
    readonly #errors: ErrorHandler = inject(ErrorHandler);

    protected readonly menuRef: IRtSideMenuHost = inject(RT_SIDE_MENU);
    protected readonly narrow: Signal<boolean> = inject(BreakpointsService).narrow;
    /** Действия строки, переданные владельцем шаблонами: только у строки-ссылки глубины ноль. */
    protected readonly actionSlots: Signal<readonly RtSideMenuSubItemActionDirective[]> = contentChildren(RtSideMenuSubItemActionDirective);
    protected readonly actions: Signal<TemplateRef<unknown>[]> = computed((): TemplateRef<unknown>[] =>
        rtSlotTemplates(this.actionSlots())
    );
    /** Значок кнопки «убрать из избранного»: строка настроек, иначе имя настроек или набора кита. */
    protected readonly removePlace: IRtIconPlace | null = this.#settings
        ? rtIconPlace(this.#settings.favoritesIcons.remove, this.#settings.favoritesGlyphs.remove, false)
        : null;
    protected readonly addLabel: Signal<string> = rtKitLabel('sideMenuFavoriteAdd');
    protected readonly removeLabel: Signal<string> = rtKitLabel('sideMenuFavoriteRemove');
    /** Избранное включено у раздела, чьё подменю показано, и приложение поставило настройки меню. */
    protected readonly favoritesOn: Signal<boolean> = computed(
        (): boolean => !!this.#settings && sideMenuFavoritesSection(this.menuRef.menuItems(), this.menuRef.shownSubMenu()) !== null
    );
    protected readonly favoriteIds: Signal<ReadonlyArray<IRtSideMenu.FavoriteId>> = computed(
        (): ReadonlyArray<IRtSideMenu.FavoriteId> => this.#settings?.favoriteIds(this.menuRef.menuId())() ?? []
    );

    public readonly item: InputSignal<IRtSideMenu.Item> = input.required<IRtSideMenu.Item>();
    /** Строка стоит в блоке избранного: вместо звезды — «убрать», без номера и подсветки клавиатуры. */
    public readonly inFavorites: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });
    public readonly clickSubMenuAction: OutputEmitterRef<{ item: IRtSideMenu.Item; event: MouseEvent }> = output<{
        item: IRtSideMenu.Item;
        event: MouseEvent;
    }>();
    public readonly clickSubMenuAdditionalAction: OutputEmitterRef<{ data: IRtSideMenu.ItemData | undefined; event: MouseEvent }> = output<{
        data: IRtSideMenu.ItemData | undefined;
        event: MouseEvent;
    }>();

    /**
     * Нажатие строки уходит потребителю раньше перехода. Потребитель, взявший переход на себя,
     * отменяет умолчание события — тогда строка не переходит. Нажатие с клавишей или не левой
     * кнопкой остаётся браузеру: он открывает адрес строки сам.
     */
    public onClickSubMenu(item: IRtSideMenu.Item, event: MouseEvent): void {
        this.clickSubMenuAction.emit({ item, event });

        if (event.defaultPrevented || !item.link || sideMenuPressOpensInBrowser(event)) {
            return;
        }
        event.preventDefault();
        // Отказ перехода уходит обработчику ошибок приложения, как у ссылки роутера.
        this.#router
            .navigateByUrl(sideMenuLinkTree(this.#router, this.#route, item.link))
            .catch((error: unknown): void => this.#errors.handleError(error));
    }

    /** Кнопка потребителя в строке: ни перехода по ссылке строки, ни закрытия подменю. */
    public onClickSubMenuAdditional(item: IRtSideMenu.Item, event: MouseEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.clickSubMenuAdditionalAction.emit({ data: item.iconButton?.data, event });
    }

    /** Звезда переключает избранное и больше ничего: ни перехода, ни закрытия подменю. */
    public onToggleFavorite(item: IRtSideMenu.Item, event: MouseEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.#settings?.toggleFavorite(this.menuRef.menuId(), item.id);
    }

    /**
     * «Убрать» в строке блока. Фокус уходит на такую же кнопку соседней строки до того, как строка
     * исчезнет: иначе он падал бы на страницу, и человек с клавиатуры терял бы место.
     */
    public onRemoveFavorite(item: IRtSideMenu.Item, event: MouseEvent): void {
        event.preventDefault();
        event.stopPropagation();

        const row: Element | null = event.target instanceof Element ? event.target.closest(FAVORITE_ROW) : null;
        const neighbour: Element | null | undefined = row?.nextElementSibling ?? row?.previousElementSibling;

        neighbour?.querySelector<HTMLElement>(FAVORITE_BUTTON)?.focus();
        this.#settings?.removeFavorite(this.menuRef.menuId(), item.id);
    }

    public onToggleFolder(item: IRtSideMenu.Item): void {
        this.menuRef.toggleFolder(item);
    }
}
