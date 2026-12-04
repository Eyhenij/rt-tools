import { ApplicationRef, Provider, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { createRtFixture } from '../../../testing/rt-kit-testing';
import { rtPreloadSheetConfirm } from '../bottom-sheet/rt-bottom-sheet-confirm.loader';
import { BreakpointsService } from '../../platform';
import { rtPreloadPopoverSheet } from '../popover/rt-popover-sheet.helper';
import { RtColorPaletteComponent } from './rt-color-palette.component';

/** Подмена наблюдателя ширины: сам он в тестовой среде ничего не измеряет. */
class BreakpointsStub {
    public readonly viewportNarrow: WritableSignal<boolean> = signal<boolean>(true);
    public readonly phone: WritableSignal<boolean> = signal<boolean>(true);
    public readonly narrow: WritableSignal<boolean> = signal<boolean>(true);
}

function settle<T>(fixture: ComponentFixture<T>): void {
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
}

function inSheet(anchor: string): HTMLElement | null {
    return document.querySelector<HTMLElement>(`.rt-popover-sheet [qa-dataid="${anchor}"]`);
}

function sheetShown(): boolean {
    return document.querySelector('.rt-popover-sheet .rt-bottom-sheet--open') !== null;
}

describe('Свой цвет палитры в шторке', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
        await rtPreloadSheetConfirm();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((overlay: Element): void => overlay.remove());
    });

    it('SC-UKV-1953 — без «Отмена», «Применить» в подвале, Escape спрашивает', (): void => {
        const providers: Provider[] = [{ provide: BreakpointsService, useValue: new BreakpointsStub() }];
        const fixture: ComponentFixture<RtColorPaletteComponent> = createRtFixture(RtColorPaletteComponent, {}, { providers });
        const changes: Array<string | null> = [];
        fixture.componentInstance.writeValue('#808080');
        fixture.componentInstance.registerOnChange((next: string | null): void => {
            changes.push(next);
        });
        settle(fixture);
        (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[qa-dataid="color-palette-custom"]')?.click();
        settle(fixture);
        const apply: HTMLButtonElement | null = inSheet('color-palette-sheet-apply') as HTMLButtonElement | null;

        expect(sheetShown()).toBe(true);
        expect(inSheet('color-picker-cancel')).toBeNull();
        expect(inSheet('color-picker-apply')).toBeNull();
        expect(apply?.closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
        expect(apply?.disabled).toBe(true);

        const hex: HTMLInputElement = inSheet('color-picker-hex')?.querySelector('input') as HTMLInputElement;
        hex.value = '#00ff00';
        hex.dispatchEvent(new Event('input'));
        settle(fixture);

        expect(apply?.disabled).toBe(false);

        hex.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        settle(fixture);

        expect(document.querySelector('[qa-dataid="bottom-sheet-confirm"]')).not.toBeNull();
        expect(sheetShown()).toBe(true);

        document.querySelector<HTMLElement>('[qa-dataid="bottom-sheet-confirm-discard"]')?.click();
        settle(fixture);

        expect(sheetShown()).toBe(false);
        expect(changes).toEqual([]);
        expect(fixture.componentInstance.displayText()).toBe('#808080');
    });

    it('SC-UKV-1953 — «Применить» подвала пишет выбранный цвет', (): void => {
        const providers: Provider[] = [{ provide: BreakpointsService, useValue: new BreakpointsStub() }];
        const fixture: ComponentFixture<RtColorPaletteComponent> = createRtFixture(RtColorPaletteComponent, {}, { providers });
        const changes: Array<string | null> = [];
        fixture.componentInstance.registerOnChange((next: string | null): void => {
            changes.push(next);
        });
        (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[qa-dataid="color-palette-custom"]')?.click();
        settle(fixture);
        const hex: HTMLInputElement = inSheet('color-picker-hex')?.querySelector('input') as HTMLInputElement;
        hex.value = '#00ff00';
        hex.dispatchEvent(new Event('input'));
        settle(fixture);
        const apply: HTMLButtonElement | null = inSheet('color-palette-sheet-apply') as HTMLButtonElement | null;

        apply?.click();
        settle(fixture);
        apply?.click();
        settle(fixture);

        expect(changes).toEqual(['#00ff00']);
        expect(sheetShown()).toBe(false);
    });

    it('SC-UKV-2140 — палитра, выключенная при открытой шторке, по «Применить» не пишет', (): void => {
        const providers: Provider[] = [{ provide: BreakpointsService, useValue: new BreakpointsStub() }];
        const fixture: ComponentFixture<RtColorPaletteComponent> = createRtFixture(RtColorPaletteComponent, {}, { providers });
        const changes: Array<string | null> = [];
        fixture.componentInstance.writeValue('#808080');
        fixture.componentInstance.registerOnChange((next: string | null): void => {
            changes.push(next);
        });
        settle(fixture);
        (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[qa-dataid="color-palette-custom"]')?.click();
        settle(fixture);
        const hex: HTMLInputElement = inSheet('color-picker-hex')?.querySelector('input') as HTMLInputElement;
        hex.value = '#00ff00';
        hex.dispatchEvent(new Event('input'));
        settle(fixture);

        fixture.componentInstance.setDisabledState(true);
        settle(fixture);
        (inSheet('color-palette-sheet-apply') as HTMLButtonElement).click();
        settle(fixture);

        expect(changes).toEqual([]);
        expect(sheetShown()).toBe(false);
        expect(fixture.componentInstance.displayText()).toBe('#808080');
    });
});
