import { DOCUMENT } from '@angular/common';
import { ApplicationRef, ChangeDetectionStrategy, Component, Provider, signal, Signal, viewChild, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { RtSelectComponent } from '../lib/components/select/rt-select.component';
import { RtThreadListComponent } from '../lib/components/thread-list/rt-thread-list.component';
import { RtThreadListFiltersDirective } from '../lib/components/thread-list/rt-thread-list.directives';
import { IRtThreadList } from '../lib/components/thread-list/rt-thread-list.model';
import { BreakpointsService } from '../lib/platform';
import { createRtFixture } from './rt-kit-testing';

/**
 * Хозяин списка переписок с отборами в шторке для `rt-thread-list-sheet-actions.spec.ts` и чтение
 * шторки: что открыто, где стоят кнопки, горит ли точка.
 */

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
export class RtThreadListBreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = this.viewportNarrow;
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);

    /** Шире телефона. */
    public widen(): void {
        this.viewportNarrow.set(false);
        this.narrow.set(false);
    }
}

const BEM_BLOCK: string = 'rt-thread-list-sheet-host';

const STATES: ReadonlyArray<{ label: string; value: string }> = [
    { label: 'Все', value: '' },
    { label: 'Живой', value: 'live' },
    { label: 'Закрытый', value: 'closed' },
];

/**
 * Хозяин — потребитель, как приложение: применённое состояние и состояние в полях живут отдельно;
 * «Применить» пишет поле в применённое, сброс очищает поле, отказ возвращает полю применённое.
 * `writeAtOnce` — потребитель, чьё поле пишет в список сразу, без выходов шторки.
 */
@Component({
    selector: 'rt-thread-list-sheet-host',
    template: `
        <rt-thread-list
            qa-dataid="host-list"
            [rows]="rows"
            [sheet]="sheetOn()"
            [filtersActive]="applied() !== ''"
            [filtersChanged]="changed()"
            [filtersIndicator]="indicator()"
            (filtersApply)="onApply()"
            (filtersReset)="onReset()"
            (filtersDiscard)="onDiscard()">
            <ng-template rtThreadListFilters>
                @if (kitSelect()) {
                    <rt-select
                        qa-dataid="host-kit-state"
                        sheetTapApplies
                        [options]="states"
                        [ngModel]="draft()"
                        (selectionChange)="onPick($event ?? '')" />
                } @else {
                    <select #nativeState qa-dataid="host-state" (change)="onPick(nativeState.value)">
                        @for (state of states; track state.value) {
                            <option [value]="state.value" [selected]="state.value === draft()">{{ state.label }}</option>
                        }
                    </select>
                }
            </ng-template>
        </rt-thread-list>
        @if (second()) {
            <rt-thread-list qa-dataid="host-second" [rows]="rows" (filtersApply)="secondApplies.set(secondApplies() + 1)">
                <ng-template rtThreadListFilters>
                    <select qa-dataid="host-second-state">
                        <option value="">Все</option>
                        <option value="live">Живой</option>
                    </select>
                </ng-template>
            </rt-thread-list>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, RtSelectComponent, RtThreadListComponent, RtThreadListFiltersDirective],
    host: { class: BEM_BLOCK },
})
class RtThreadListSheetHostComponent {
    public readonly rows: readonly IRtThreadList.Row[] = [];
    public readonly states: ReadonlyArray<{ label: string; value: string }> = STATES;
    public readonly applied: WritableSignal<string> = signal<string>('');
    public readonly draft: WritableSignal<string> = signal<string>('');
    public readonly changed: WritableSignal<boolean> = signal<boolean>(false);
    public readonly indicator: WritableSignal<boolean> = signal<boolean>(true);
    public readonly sheetOn: WritableSignal<boolean> = signal<boolean>(true);
    public readonly kitSelect: WritableSignal<boolean> = signal<boolean>(false);
    public readonly writeAtOnce: WritableSignal<boolean> = signal<boolean>(false);
    public readonly second: WritableSignal<boolean> = signal<boolean>(false);
    public readonly applies: WritableSignal<number> = signal<number>(0);
    public readonly resets: WritableSignal<number> = signal<number>(0);
    public readonly discards: WritableSignal<number> = signal<number>(0);
    public readonly secondApplies: WritableSignal<number> = signal<number>(0);
    public readonly list: Signal<RtThreadListComponent<IRtThreadList.Row> | undefined> = viewChild(RtThreadListComponent);

    /** Отборы применены: состояние в полях и применённое — одно. */
    public applyState(state: string): void {
        this.applied.set(state);
        this.draft.set(state);
    }

    public onPick(state: string): void {
        this.draft.set(state);
        if (this.writeAtOnce()) {
            this.applied.set(state);
        }
    }

    public onApply(): void {
        this.applies.set(this.applies() + 1);
        this.applied.set(this.draft());
    }

    public onReset(): void {
        this.resets.set(this.resets() + 1);
        this.draft.set('');
    }

    public onDiscard(): void {
        this.discards.set(this.discards() + 1);
        if (!this.writeAtOnce()) {
            this.draft.set(this.applied());
        }
    }
}

export type TRtThreadListSheetFixture = ComponentFixture<RtThreadListSheetHostComponent>;

export function rtThreadListSheetSetup(breakpoints: RtThreadListBreakpointsStub, extra: Provider[] = []): TRtThreadListSheetFixture {
    const providers: Provider[] = [{ provide: BreakpointsService, useValue: breakpoints }, ...extra];

    return createRtFixture(RtThreadListSheetHostComponent, {}, { providers });
}

export function settle(fixture: TRtThreadListSheetFixture): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

export function byQa(anchor: string, root: ParentNode = document): HTMLElement | null {
    return root.querySelector<HTMLElement>(`[qa-dataid="${anchor}"]`);
}

/** Кнопка под якорем: у `rt-icon-button` — его внутренняя кнопка. */
export function buttonOf(anchor: string, root: ParentNode = document): HTMLButtonElement | null {
    const node: HTMLElement | null = byQa(anchor, root);

    return node instanceof HTMLButtonElement ? node : (node?.querySelector<HTMLButtonElement>('button') ?? null);
}

/** Открытая шторка отборов списка. */
export function filtersSheet(): HTMLElement | null {
    return TestBed.inject(DOCUMENT).querySelector<HTMLElement>('.rt-popover-sheet > .rt-bottom-sheet--open');
}

export function press(fixture: TRtThreadListSheetFixture, anchor: string, root: ParentNode = document): void {
    const button: HTMLButtonElement | null = buttonOf(anchor, root);
    if (button === null) {
        throw new Error(`no button «${anchor}»`);
    }
    button.click();
    settle(fixture);
}

export function openFilters(fixture: TRtThreadListSheetFixture, list: string = 'host-list'): void {
    press(fixture, 'thread-list-filter', byQa(list) ?? document);
}

/** Выбор в поле браузера шторки или панели у кнопки: значение и события `input` и `change`, как у браузера. */
export function pickNative(fixture: TRtThreadListSheetFixture, value: string, anchor: string = 'host-state'): void {
    const select: HTMLSelectElement = byQa(anchor, filtersSheet() ?? document) as HTMLSelectElement;
    select.value = value;
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    settle(fixture);
}

/** Значение поля браузера в открытых отборах. */
export function nativeValue(anchor: string = 'host-state'): string {
    return (byQa(anchor, filtersSheet() ?? document) as HTMLSelectElement).value;
}

export function closeByCross(fixture: TRtThreadListSheetFixture): void {
    press(fixture, 'bottom-sheet-close', filtersSheet() ?? document);
}

export function question(): HTMLElement | null {
    return byQa('bottom-sheet-confirm');
}

export function indicatorShown(): boolean {
    return (
        TestBed.inject(DOCUMENT).querySelector('[qa-dataid="host-list"] [qa-dataid="thread-list-filter"] .rt-icon-button__indicator') !==
        null
    );
}
