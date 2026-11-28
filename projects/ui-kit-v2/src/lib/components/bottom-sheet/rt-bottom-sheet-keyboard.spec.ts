import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../testing/rt-kit-testing';
import { IRtSheetKeyboardBox, rtSheetKeyboardBox, rtWatchSheetKeyboard } from './rt-bottom-sheet-keyboard';
import { RtBottomSheetComponent } from './rt-bottom-sheet.component';

/** Шторка с полем поиска и главным действием в подвале — как шторка Select с поиском. */
@Component({
    selector: 'rt-bottom-sheet-keyboard-host',
    template: `
        <rt-bottom-sheet [open]="true">
            <h2 sheetHeader>Исполнитель</h2>
            <input qa-dataid="search" />
            <button sheetPrimary type="button" qa-dataid="apply">Применить</button>
        </rt-bottom-sheet>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtBottomSheetComponent],
})
class KeyboardHostComponent {}

/** Видимая область окна, какой её отдаёт браузер: высота, сдвиг и события смены. */
class FakeViewport extends EventTarget {
    public height: number = 812;
    public offsetTop: number = 0;
}

function fakeWindow(viewport: FakeViewport | null): Window {
    return { innerHeight: 812, visualViewport: viewport } as unknown as Window;
}

describe('Шторка — место над экранной клавиатурой', (): void => {
    it('SC-UKV-1764 — клавиатура открыта: место над ней — видимая область окна, с её сдвигом', (): void => {
        expect(rtSheetKeyboardBox(812, { height: 476, offsetTop: 40 })).toEqual({ top: 40, height: 476 });
    });

    it('SC-UKV-1764 — без клавиатуры места не считают: видимая область равна окну или ниже его на полосу браузера', (): void => {
        expect(rtSheetKeyboardBox(812, { height: 812, offsetTop: 0 })).toBeNull();
        expect(rtSheetKeyboardBox(812, { height: 760, offsetTop: 0 })).toBeNull();
        expect(rtSheetKeyboardBox(812, null)).toBeNull();
    });

    it('SC-UKV-1764 — страница, увеличенная щипком, видна не вся, но это не клавиатура', (): void => {
        expect(rtSheetKeyboardBox(812, { height: 406, offsetTop: 100, scale: 2 })).toBeNull();
        expect(rtSheetKeyboardBox(812, { height: 476, offsetTop: 0, scale: 1 })).toEqual({ top: 0, height: 476 });
    });

    it('SC-UKV-1764 — слежение сообщает место при каждой смене видимой области и молчит после отписки', (): void => {
        const viewport: FakeViewport = new FakeViewport();
        const seen: (IRtSheetKeyboardBox | null)[] = [];
        const stop: () => void = rtWatchSheetKeyboard(fakeWindow(viewport), (box: IRtSheetKeyboardBox | null): void => {
            seen.push(box);
        });

        viewport.height = 476;
        viewport.dispatchEvent(new Event('resize'));
        viewport.offsetTop = 40;
        viewport.dispatchEvent(new Event('scroll'));
        stop();
        viewport.height = 812;
        viewport.dispatchEvent(new Event('resize'));

        expect(seen).toEqual([null, { top: 0, height: 476 }, { top: 40, height: 476 }]);
    });

    it('SC-UKV-1764 — окна нет или браузер видимую область не сообщает: следить не за чем', (): void => {
        const seen: unknown[] = [];

        rtWatchSheetKeyboard(null, (box: IRtSheetKeyboardBox | null): number => seen.push(box))();
        rtWatchSheetKeyboard(fakeWindow(null), (box: IRtSheetKeyboardBox | null): number => seen.push(box))();

        expect(seen).toEqual([]);
    });

    it('SC-UKV-1989 — с клавиатурой шторка встаёт в место над ней, и подвал с «Применить» стоит в той же панели', (): void => {
        const viewport: FakeViewport = new FakeViewport();
        viewport.height = window.innerHeight - 300;
        Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
        const fixture: ComponentFixture<KeyboardHostComponent> = createRtFixture(KeyboardHostComponent);
        const host: HTMLElement = (fixture.nativeElement as HTMLElement).querySelector('rt-bottom-sheet') as HTMLElement;

        (qa(fixture, 'search')?.nativeElement as HTMLElement).dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        fixture.detectChanges();
        Reflect.deleteProperty(window, 'visualViewport');

        expect(host.classList).toContain('rt-bottom-sheet--keyboard');
        expect(host.style.getPropertyValue('--rt-bottom-sheet-keyboard-height')).toBe(`${window.innerHeight - 300}px`);
        expect((qa(fixture, 'apply')?.nativeElement as HTMLElement).closest('.rt-bottom-sheet__panel')).toBe(
            qa(fixture, 'bottom-sheet-panel')?.nativeElement
        );
    });
});
