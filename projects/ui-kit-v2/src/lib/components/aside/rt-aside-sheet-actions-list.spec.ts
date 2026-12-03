import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    inject,
    input,
    InputSignal,
    signal,
    Signal,
    WritableSignal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { resetMediaQueries, setMediaQueryMatches } from '../../../testing/match-media-stub';
import { foot, footerOrder, headerRow, placeOf, settle } from '../../../testing/rt-aside-sheet-actions-place.fixture';
import { provideRtKitTesting } from '../../../testing/rt-kit-testing';
import { RtButtonDirective } from '../button/rt-button.directive';
import { RtAsideFooterComponent } from './footer/rt-aside-footer.component';
import { RtAsideHeaderComponent } from './header/rt-aside-header.component';
import { RtAsideContentDirective } from './rt-aside-content.directive';
import { RtAsideComponent } from './rt-aside.component';
import { RtAsideService } from './rt-aside.service';

const PHONE_QUERY: string = '(max-width: 480px)';

interface IFootButton {
    readonly id: string;
    readonly icon?: string;
    readonly place?: string;
}

const SAVE: IFootButton = { id: 'save' };
const COPY: IFootButton = { id: 'copy', icon: 'ico-copy' };
const ARCHIVE: IFootButton = { id: 'archive' };

const footButtons: WritableSignal<readonly IFootButton[]> = signal<readonly IFootButton[]>([]);
/** Содержимое колонки заголовка — тоже список. */
const headingNotes: WritableSignal<readonly string[]> = signal<readonly string[]>([]);
/** Список кнопок стоит под своим условием: его проверка идёт без проверки всей панели. */
const listShown: WritableSignal<boolean> = signal<boolean>(true);

/** Узел списка, который берёт фокус сам, едва появился. */
@Directive({ selector: '[rtFocusOnInit]' })
class FocusOnInitDirective implements AfterViewInit {
    readonly #host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    public readonly rtFocusOnInit: InputSignal<boolean> = input.required<boolean>();

    public ngAfterViewInit(): void {
        if (this.rtFocusOnInit()) {
            this.#host.focus();
        }
    }
}

@Component({
    selector: 'rt-aside-sheet-list-content',
    template: `
        <rt-aside>
            <rt-aside-header title="Анна Смирнова">
                <ng-container ngProjectAs="[asideHeadingContent]">
                    @for (note of notes(); track note) {
                        <button asideHeadingContent type="button" [rtFocusOnInit]="note === 'новое'" [attr.qa-dataid]="'note-' + note">
                            {{ note }}
                        </button>
                    }
                </ng-container>
            </rt-aside-header>
            <ng-template rtAsideContent><input qa-dataid="record-name" /></ng-template>
            <rt-aside-footer>
                <ng-container ngProjectAs="[asidePrimary]">
                    @if (shown()) {
                        @for (b of buttons(); track b.id) {
                            <button
                                rtButton
                                asidePrimary
                                type="button"
                                [attr.asideSheetPlace]="b.place ?? null"
                                [attr.qa-dataid]="'foot-' + b.id"
                                [label]="b.id"
                                [icon]="b.icon ?? null"></button>
                        }
                    }
                </ng-container>
            </rt-aside-footer>
        </rt-aside>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RtAsideComponent,
        RtAsideHeaderComponent,
        RtAsideFooterComponent,
        RtAsideContentDirective,
        RtButtonDirective,
        FocusOnInitDirective,
    ],
})
class ListContentComponent {
    protected readonly shown: Signal<boolean> = listShown;
    protected readonly buttons: Signal<readonly IFootButton[]> = footButtons;
    protected readonly notes: Signal<readonly string[]> = headingNotes;
}

async function open(buttons: readonly IFootButton[]): Promise<void> {
    footButtons.set(buttons);
    TestBed.inject(RtAsideService).open(ListContentComponent);
    await settle();
}

describe('Список кнопок подвала панели меняется при открытой шторке', (): void => {
    beforeEach((): void => {
        setMediaQueryMatches(PHONE_QUERY, true);
        TestBed.configureTestingModule({ providers: provideRtKitTesting() });
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((container: Element): void => container.remove());
        resetMediaQueries();
        listShown.set(true);
        headingNotes.set([]);
    });

    it('SC-UKV-2118 — содержимое колонки заголовка, вставленное при открытой шторке, встаёт под шапку по порядку', async (): Promise<void> => {
        headingNotes.set(['обновлено', 'проверено']);
        await open([SAVE]);
        const underHeader: () => string[] = (): string[] =>
            Array.from(
                document.querySelectorAll('[qa-dataid="aside-sheet-meta"] > button'),
                (note: Element): string => note.textContent?.trim() ?? ''
            );
        const checked: HTMLElement = document.querySelector('[qa-dataid="note-проверено"]') as HTMLElement;
        checked.focus();

        headingNotes.set(['создано', 'обновлено', 'проверено']);
        await settle();

        expect(underHeader()).toEqual(['создано', 'обновлено', 'проверено']);
        expect(document.activeElement).toBe(checked);

        headingNotes.set(['проверено', 'создано']);
        await settle();

        expect(underHeader()).toEqual(['проверено', 'создано']);

        headingNotes.set(['проверено', 'создано', 'новое']);
        await settle();

        expect(document.activeElement).toBe(document.querySelector('[qa-dataid="note-новое"]'));
    });

    it('SC-UKV-2110 — кнопка, вставленная перед перенесённой, встаёт на своё место', async (): Promise<void> => {
        await open([COPY, SAVE]);

        footButtons.set([ARCHIVE, COPY, SAVE]);
        await settle();

        expect(placeOf('archive')).toBe('more');
        expect(headerRow()).toContain('copy');
        expect(placeOf('save')).toBe('footer');
    });

    it('SC-UKV-2110 — кнопки шапки и «⋮» меняются местами, вне переноса порядок тот, что дал список', async (): Promise<void> => {
        await open([COPY, ARCHIVE, SAVE]);

        footButtons.set([ARCHIVE, COPY, SAVE]);
        await settle();

        expect(placeOf('archive')).toBe('more');
        expect(placeOf('copy')).toBe('header');

        footButtons.set([{ ...ARCHIVE, place: 'footer' }, { ...COPY, place: 'footer' }, SAVE]);
        await settle();

        expect(footerOrder()).toEqual(['archive', 'copy', 'save']);
    });

    it('SC-UKV-2110 — снятая кнопка уходит, соседи остаются на местах', async (): Promise<void> => {
        await open([COPY, ARCHIVE, SAVE]);

        footButtons.set([ARCHIVE, SAVE]);
        await settle();

        expect(foot('copy')).toBeNull();
        expect(placeOf('archive')).toBe('more');

        listShown.set(false);
        await settle();

        expect(foot('archive')).toBeNull();
        expect(foot('save')).toBeNull();
    });

    it('SC-UKV-2110 — кнопка шапки в фокусе держит его, когда список сменился', async (): Promise<void> => {
        await open([COPY, SAVE]);
        foot('copy').focus();

        footButtons.set([ARCHIVE, COPY, SAVE]);
        await settle();

        expect(placeOf('copy')).toBe('header');
        expect(document.activeElement).toBe(foot('copy'));
    });
});
