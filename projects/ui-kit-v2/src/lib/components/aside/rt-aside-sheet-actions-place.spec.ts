import { ChangeDetectionStrategy, Component, computed, signal, viewChild, Signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { resetMediaQueries, setMediaQueryMatches } from '../../../testing/match-media-stub';
import { provideRtKitTesting } from '../../../testing/rt-kit-testing';
import { RtSheetMoreDirective } from '../bottom-sheet/rt-sheet-more.directive';
import { RtButtonDirective } from '../button/rt-button.directive';
import { RtConfirmDirective } from '../confirm-popover/rt-confirm.directive';
import { RtIconButtonComponent } from '../icon-button/rt-icon-button.component';
import { RtAsideFooterComponent } from './footer/rt-aside-footer.component';
import { rtSheetTitleBetween } from './header/rt-aside-header-title';
import { RtAsideHeaderComponent } from './header/rt-aside-header.component';
import { RtAsideContentDirective } from './rt-aside-content.directive';
import {
    all,
    foot,
    footerOrder,
    headerRow,
    kitMore,
    moreOpen,
    byQa,
    openMore,
    placeOf,
    settle,
    swipe,
} from '../../../testing/rt-aside-sheet-actions-place.fixture';
import { RtAsideRef } from './rt-aside-ref';
import { RtAsideComponent } from './rt-aside.component';
import { RtAsideService } from './rt-aside.service';

/** Порог телефона в запросе к окну: его спрашивает служба порогов кита. */
const PHONE_QUERY: string = '(max-width: 480px)';

/** Кнопка подвала панели: слот, подпись, значок, тема, запрет и место в шторке. */
interface IFootButton {
    readonly id: string;
    readonly label: string;
    readonly dismiss?: boolean;
    readonly icon?: string;
    readonly glyph?: string;
    readonly danger?: boolean;
    readonly disabled?: boolean;
    readonly place?: string;
}

const footButtons: WritableSignal<readonly IFootButton[]> = signal<readonly IFootButton[]>([]);
const ownMore: WritableSignal<boolean> = signal<boolean>(false);
const ownMenu: WritableSignal<boolean> = signal<boolean>(false);
/** В главном слоте стоит кнопка без значка, которая сперва задаёт вопрос. */
const withQuestion: WritableSignal<boolean> = signal<boolean>(false);
const presses: Map<string, number> = new Map<string, number>();

const SAVE: IFootButton = { id: 'save', label: 'Сохранить' };
const CLOSE: IFootButton = { id: 'close', label: 'Закрыть', dismiss: true };
const COPY: IFootButton = { id: 'copy', label: 'Дублировать', icon: 'ico-copy' };
const ARCHIVE: IFootButton = { id: 'archive', label: 'Архивировать' };
const DELETE: IFootButton = { id: 'delete', label: 'Удалить', dismiss: true, icon: 'ico-trash', danger: true };

@Component({
    selector: 'rt-aside-sheet-place-content',
    template: `
        <rt-aside [sheetMoreTemplate]="ownMore() ? (more() ?? null) : null">
            <rt-aside-header title="Анна Смирнова">
                @if (ownMenu()) {
                    <rt-icon-button asideActions qa-dataid="own-menu" icon="ellipsis-v" ariaLabel="Меню" rtConfirm="Сбросить?" />
                }
            </rt-aside-header>
            <ng-template rtAsideContent><input qa-dataid="record-name" /></ng-template>
            <rt-aside-footer>
                @for (b of dismissButtons(); track b.id) {
                    <button
                        rtButton
                        asideDismiss
                        type="button"
                        [attr.qa-dataid]="'foot-' + b.id"
                        [attr.asideSheetPlace]="b.place ?? null"
                        [label]="b.label"
                        [icon]="b.icon ?? null"
                        [glyph]="b.glyph ?? null"
                        [theme]="b.danger ? 'danger' : 'primary'"
                        [disabled]="b.disabled ?? false"
                        (click)="press(b.id)"></button>
                }
                @if (withQuestion()) {
                    <button
                        rtButton
                        asidePrimary
                        type="button"
                        qa-dataid="foot-remove"
                        label="Удалить запись"
                        rtConfirm="Удалить запись?"
                        (confirmed)="press('remove')"></button>
                }
                @for (b of primaryButtons(); track b.id) {
                    <button
                        rtButton
                        asidePrimary
                        type="button"
                        [attr.qa-dataid]="'foot-' + b.id"
                        [attr.asideSheetPlace]="b.place ?? null"
                        [label]="b.label"
                        [icon]="b.icon ?? null"
                        [glyph]="b.glyph ?? null"
                        [theme]="b.danger ? 'danger' : 'primary'"
                        [disabled]="b.disabled ?? false"
                        (click)="press(b.id)"></button>
                }
            </rt-aside-footer>
        </rt-aside>
        <ng-template rtSheetMore><p qa-dataid="own-more">Своё «Ещё»</p></ng-template>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RtAsideComponent,
        RtAsideHeaderComponent,
        RtAsideFooterComponent,
        RtAsideContentDirective,
        RtButtonDirective,
        RtIconButtonComponent,
        RtSheetMoreDirective,
        RtConfirmDirective,
    ],
})
class PlaceContentComponent {
    protected readonly withQuestion: Signal<boolean> = withQuestion;
    protected readonly ownMore: Signal<boolean> = ownMore;
    protected readonly ownMenu: Signal<boolean> = ownMenu;
    protected readonly more: Signal<RtSheetMoreDirective | undefined> = viewChild(RtSheetMoreDirective);
    protected readonly dismissButtons: Signal<readonly IFootButton[]> = computed((): readonly IFootButton[] =>
        footButtons().filter((b: IFootButton): boolean => b.dismiss === true)
    );
    protected readonly primaryButtons: Signal<readonly IFootButton[]> = computed((): readonly IFootButton[] =>
        footButtons().filter((b: IFootButton): boolean => b.dismiss !== true)
    );

    protected press(id: string): void {
        presses.set(id, (presses.get(id) ?? 0) + 1);
    }
}

/** Открывает панель службой с этими кнопками подвала. */
async function open(buttons: readonly IFootButton[]): Promise<RtAsideRef<unknown>> {
    footButtons.set(buttons);
    const ref: RtAsideRef<unknown> = TestBed.inject(RtAsideService).open(PlaceContentComponent);
    await settle();

    return ref;
}

describe('Кнопки подвала панели на местах шторки телефона', (): void => {
    beforeEach((): void => {
        setMediaQueryMatches(PHONE_QUERY, true);
        TestBed.configureTestingModule({ providers: provideRtKitTesting() });
        presses.clear();
        ownMore.set(false);
        ownMenu.set(false);
        withQuestion.set(false);
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((container: Element): void => container.remove());
        resetMediaQueries();
    });

    describe('главная кнопка и значки шапки', (): void => {
        it('SC-UKV-1995 — главная кнопка стоит в подвале на всю ширину, в шапке её нет', async (): Promise<void> => {
            await open([CLOSE, SAVE]);

            expect(placeOf('save')).toBe('footer');
            expect(foot('save').classList).not.toContain('rt-button--sm');
            expect(headerRow()).not.toContain('save');
        });

        it('SC-UKV-1998 — нажатие на значок делает то же, что кнопка подвала', async (): Promise<void> => {
            await open([COPY, SAVE]);

            foot('copy').click();

            expect(placeOf('copy')).toBe('header');
            expect(presses.get('copy')).toBe(1);
        });

        it('SC-UKV-1998 — кнопка подвала со значком на `glyph` встаёт значком в шапку', async (): Promise<void> => {
            await open([{ id: 'copy', label: 'Дублировать', glyph: 'ico-copy' }, SAVE]);

            expect(placeOf('copy')).toBe('header');
        });

        it('SC-UKV-1999 — выключенная кнопка подвала выключена и в шапке', async (): Promise<void> => {
            await open([{ ...COPY, disabled: true }, SAVE]);

            foot('copy').click();

            expect(placeOf('copy')).toBe('header');
            expect(foot('copy').disabled).toBe(true);
            expect(presses.get('copy')).toBeUndefined();
        });

        it('SC-UKV-2000 — «Удалить» крайняя справа, «Дублировать» левее неё', async (): Promise<void> => {
            await open([DELETE, COPY, SAVE]);

            expect(headerRow()).toEqual(['copy', 'delete']);
            expect(foot('delete').classList).not.toContain('rt-button--danger');
        });

        it('SC-UKV-2003 — порядок шапки: «⋮» кита, значок панели, значки из подвала, «Удалить»', async (): Promise<void> => {
            ownMenu.set(true);
            await open([DELETE, ARCHIVE, COPY, SAVE]);

            expect(headerRow()).toEqual(['aside-sheet-more-open', 'own-menu', 'copy', 'delete']);
        });

        it('SC-UKV-2004 — все действия со значком: «⋮» кита нет, значок панели свой', async (): Promise<void> => {
            ownMenu.set(true);
            await open([COPY, SAVE]);

            expect(headerRow()).toEqual(['own-menu', 'copy']);
            expect(kitMore()).toBeNull();
        });

        it('SC-UKV-2005 — кнопка только закрыть не видна нигде, «⋮» нет', async (): Promise<void> => {
            await open([CLOSE, SAVE]);

            expect(byQa('aside-footer')?.parentElement?.classList).toContain('rt-aside-footer--close-hidden');
            expect(headerRow()).toEqual([]);
            expect(byQa('bottom-sheet-more-screen')).toBeNull();
        });

        it('SC-UKV-2006 — панель без главной кнопки без подвала, «Удалить» значком справа', async (): Promise<void> => {
            await open([CLOSE, DELETE]);

            expect(headerRow()).toEqual(['delete']);
            expect(byQa('bottom-sheet-footer')?.querySelector('[qa-dataid="aside-footer"]') ?? null).toBeNull();
        });

        it('SC-UKV-2007 — кнопка, добавленная при открытой шторке, встаёт значком в шапку', async (): Promise<void> => {
            await open([SAVE]);

            footButtons.set([COPY, SAVE]);
            await settle();

            expect(placeOf('copy')).toBe('header');
            expect(placeOf('save')).toBe('footer');
        });

        it('SC-UKV-2008 — при четырёх кнопках справа длинный заголовок встаёт между «×» и «⋮»', async (): Promise<void> => {
            ownMenu.set(true);
            await open([DELETE, ARCHIVE, COPY, SAVE]);
            // Справа четыре круга 40 через 8: «⋮», значок панели, «Дублировать», «Удалить».
            const end: number = 4 * 40 + 3 * 8;

            expect(headerRow()).toHaveLength(4);
            expect(rtSheetTitleBetween({ row: 351, start: 40, end, gap: 8, title: 120 })).toBe(true);
        });

        it('SC-UKV-2011 — «Удалить» без значка — за «⋮», с красной подписью', async (): Promise<void> => {
            await open([{ ...DELETE, icon: undefined }, SAVE]);
            await openMore();

            expect(placeOf('delete')).toBe('more');
            expect(foot('delete').textContent?.trim()).toBe('Удалить');
            expect(foot('delete').classList).toContain('rt-button--danger');
            expect(headerRow()).toEqual(['aside-sheet-more-open']);
        });
    });

    describe('второй экран', (): void => {
        it('SC-UKV-2002 — нажатие на кнопке второго экрана делает действие и возвращает к первому', async (): Promise<void> => {
            await open([ARCHIVE, SAVE]);
            await openMore();
            expect(moreOpen()).toBe(true);

            foot('archive').click();
            await settle();

            expect(presses.get('archive')).toBe(1);
            expect(moreOpen()).toBe(false);
        });

        it('SC-UKV-2030 — у `rt-icon-button` с вопросом признак окна стоит на кнопке внутри', async (): Promise<void> => {
            ownMenu.set(true);
            await open([SAVE]);
            const host: HTMLElement | null = byQa('own-menu');

            expect(host?.hasAttribute('aria-haspopup')).toBe(false);
            expect(host?.querySelector('button')?.getAttribute('aria-haspopup')).toBe('dialog');
            expect(host?.querySelector('button')?.getAttribute('aria-expanded')).toBe('false');
        });

        it('SC-UKV-2030 — нажатие мимо кнопок и на кнопку с вопросом оставляет второй экран', async (): Promise<void> => {
            withQuestion.set(true);
            await open([ARCHIVE, SAVE]);
            await openMore();

            byQa('aside-sheet-more')?.click();
            await settle();
            expect(moreOpen()).toBe(true);

            expect(placeOf('remove')).toBe('more');
            foot('remove').click();
            await settle();

            expect(moreOpen()).toBe(true);
            expect(foot('remove').getAttribute('aria-expanded')).toBe('true');
            expect(presses.get('remove')).toBeUndefined();

            byQa('confirm-accept')?.click();
            await settle();

            expect(presses.get('remove')).toBe(1);
            expect(moreOpen()).toBe(false);
        });

        it('SC-UKV-2017 — последняя кнопка ушла со второго экрана: первый экран, «⋮» нет', async (): Promise<void> => {
            await open([ARCHIVE, SAVE]);
            await openMore();

            footButtons.set([SAVE]);
            await settle();

            expect(moreOpen()).toBe(false);
            expect(kitMore()).toBeNull();
        });

        it('SC-UKV-2018 — выключенная кнопка за «⋮» выключена и на втором экране', async (): Promise<void> => {
            await open([{ ...ARCHIVE, disabled: true }, SAVE]);
            await openMore();

            expect(kitMore()).not.toBeNull();
            expect(placeOf('archive')).toBe('more');
            expect(foot('archive').disabled).toBe(true);
        });

        it('SC-UKV-2019 — панель, открытая из шторки, — свой второй экран, шеврон возвращает к ней', async (): Promise<void> => {
            await open([SAVE]);
            footButtons.set([ARCHIVE, SAVE]);
            TestBed.inject(RtAsideService).open(PlaceContentComponent);
            await settle();
            await openMore();
            const screens: HTMLElement[] = all('bottom-sheet-more-screen');
            expect(placeOf('archive')).toBe('more');

            byQa('bottom-sheet-more-screen')?.querySelector<HTMLButtonElement>('[qa-dataid="bottom-sheet-back"] button')?.click();
            await settle();

            expect(screens.at(-1)?.classList).not.toContain('rt-bottom-sheet--open');
            expect(all('aside-sheet')).toHaveLength(2);
        });

        it('SC-UKV-2020 — своё «Ещё» панели одно открывает «⋮»', async (): Promise<void> => {
            ownMore.set(true);
            await open([SAVE]);
            await openMore();

            expect(moreOpen()).toBe(true);
            expect(byQa('own-more')?.closest('[qa-dataid="bottom-sheet-more-screen"]')).not.toBeNull();
        });

        it('SC-UKV-2021 — своё «Ещё» и кнопки без значка — один второй экран, шаблон первым', async (): Promise<void> => {
            ownMore.set(true);
            await open([ARCHIVE, SAVE]);
            await openMore();
            const screen: HTMLElement | null = byQa('bottom-sheet-more-screen');
            const own: HTMLElement | null = byQa('own-more');

            expect(all('aside-sheet-more-open')).toHaveLength(1);
            expect(own !== null && screen?.contains(own)).toBe(true);
            const order: HTMLElement[] = Array.from(
                screen?.querySelectorAll<HTMLElement>('[qa-dataid="own-more"], [qa-dataid="foot-archive"]') ?? []
            );
            expect(order.map((el: HTMLElement): string | null => el.getAttribute('qa-dataid'))).toEqual(['own-more', 'foot-archive']);
            expect(placeOf('archive')).toBe('more');
        });

        it('SC-UKV-2022 — Escape на втором экране возвращает первый, шторка открыта', async (): Promise<void> => {
            await open([ARCHIVE, SAVE]);
            await openMore();

            foot('archive').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
            await settle();

            expect(moreOpen()).toBe(false);
            expect(byQa('aside-sheet')?.classList).toContain('rt-bottom-sheet--open');
        });

        it('SC-UKV-2024 — смахивание второго экрана возвращает первый без вопроса о несохранённом', async (): Promise<void> => {
            const ref: RtAsideRef<unknown> = await open([ARCHIVE, SAVE]);
            ref.unsaved.set(true);
            await openMore();

            swipe(byQa('bottom-sheet-more-screen')?.querySelector<HTMLElement>('[qa-dataid="bottom-sheet-handle"]') ?? null);
            await settle();

            expect(moreOpen()).toBe(false);
            expect(byQa('bottom-sheet-confirm-title')).toBeNull();
            expect(byQa('aside-sheet')?.classList).toContain('rt-bottom-sheet--open');
        });

        it('SC-UKV-2010 — вопрос о несохранённом при смахивании первого экрана прежний', async (): Promise<void> => {
            const ref: RtAsideRef<unknown> = await open([DELETE, SAVE]);
            ref.unsaved.set(true);

            swipe(byQa('aside-sheet')?.querySelector<HTMLElement>(':scope > div > [qa-dataid="bottom-sheet-handle"]') ?? null);
            await settle();

            expect(placeOf('delete')).toBe('header');
            expect(byQa('bottom-sheet-confirm-title')?.textContent?.trim()).toBe('Unsaved changes');
        });
    });

    describe('место, назначенное приложением', (): void => {
        it('SC-UKV-2025 — `footer`: кнопка в рамке на всю ширину над главной', async (): Promise<void> => {
            await open([{ ...COPY, place: 'footer' }, SAVE]);
            const buttons: HTMLElement[] = Array.from(byQa('aside-footer')?.querySelectorAll<HTMLElement>('button') ?? []);

            expect(placeOf('copy')).toBe('footer');
            expect(buttons.map((b: HTMLElement): string | null => b.getAttribute('qa-dataid'))).toEqual(['foot-copy', 'foot-save']);
            expect(foot('copy').classList).toContain('rt-button--outlined');
            expect(foot('copy').textContent?.trim()).toBe('Дублировать');
            expect(headerRow()).toEqual([]);
        });

        it('SC-UKV-2026 — `more`: кнопка со значком за «⋮» с подписью', async (): Promise<void> => {
            await open([{ ...COPY, place: 'more' }, SAVE]);
            await openMore();

            expect(placeOf('copy')).toBe('more');
            expect(foot('copy').textContent?.trim()).toBe('Дублировать');
            expect(headerRow()).toEqual(['aside-sheet-more-open']);
        });

        it('SC-UKV-2027 — `header` без значка: кнопка за «⋮»', async (): Promise<void> => {
            await open([{ ...ARCHIVE, place: 'header' }, SAVE]);

            expect(placeOf('archive')).toBe('more');
            expect(headerRow()).toEqual(['aside-sheet-more-open']);
        });

        it('SC-UKV-2028 — место, сменённое при открытой шторке, переносит кнопку', async (): Promise<void> => {
            await open([COPY, SAVE]);
            expect(placeOf('copy')).toBe('header');

            footButtons.set([{ ...COPY, place: 'footer' }, SAVE]);
            await settle();
            await settle();

            expect(placeOf('copy')).toBe('footer');
            expect(headerRow()).toEqual([]);
        });

        it('SC-UKV-2029 — кнопка, вернувшаяся из шапки, встаёт в подвал в порядке подвала', async (): Promise<void> => {
            await open([DELETE, COPY, SAVE]);
            expect(headerRow()).toEqual(['copy', 'delete']);

            footButtons.set([{ ...DELETE, place: 'footer' }, COPY, SAVE]);
            await settle();
            await settle();

            expect(footerOrder()).toEqual(['delete', 'save']);
            expect(headerRow()).toEqual(['copy']);
        });

        it('SC-UKV-2029 — сосед ушёл, пока кнопка в шапке: вернувшись, она встаёт перед главной', async (): Promise<void> => {
            const archive: IFootButton = { ...ARCHIVE, icon: 'ico-archive' };
            await open([COPY, archive, SAVE]);
            expect(headerRow()).toEqual(['copy', 'archive']);

            footButtons.set([COPY, SAVE]);
            await settle();
            footButtons.set([{ ...COPY, place: 'footer' }, SAVE]);
            await settle();
            await settle();

            expect(footerOrder()).toEqual(['copy', 'save']);
        });

        it('SC-UKV-2031 — кнопка, оставленная в подвале, видна рядом со спрятанной «Закрыть»', async (): Promise<void> => {
            await open([CLOSE, { ...DELETE, icon: undefined, place: 'footer' }, SAVE]);

            expect(footerOrder()).toEqual(['delete', 'save']);
            expect(foot('close').classList).toContain('rt-aside-footer__hidden');
            expect(foot('delete').classList).not.toContain('rt-aside-footer__hidden');
        });
    });

    it('SC-UKV-2009 — от 481 точки подвал прежний: три кнопки с подписями, в шапке их нет', async (): Promise<void> => {
        setMediaQueryMatches(PHONE_QUERY, false);
        await open([DELETE, ARCHIVE, SAVE]);
        const footer: HTMLElement | null = byQa('aside-footer');

        expect(['delete', 'archive', 'save'].every((id: string): boolean => footer?.contains(foot(id)) === true)).toBe(true);
        expect(foot('delete').textContent?.trim()).toBe('Удалить');
        expect(byQa('aside-sheet-icons')).toBeNull();
        expect(kitMore()).toBeNull();
    });
});
