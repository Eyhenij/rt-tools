import { signal, ChangeDetectionStrategy, Component, Provider } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ConnectedPosition } from '@angular/cdk/overlay';
import { BehaviorSubject } from 'rxjs';

import { RT_KIT_LOCALE } from '../../i18n';
import { By } from '@angular/platform-browser';

import { rtPreloadSheetConfirm } from '../bottom-sheet/rt-bottom-sheet-confirm.loader';
import { RT_POPOVER_SHEET, RtPopoverDirective } from '../popover';
import { createRtFixture, el, hostClasses, qa, rtViewportOf, textOf } from '../../../testing/rt-kit-testing';
import { RtDateRangeComponent } from './rt-date-range.component';
import { IRtDateRange } from './rt-date-range.model';

/** Порядок даты и плоский вид зависят от локали — прибиваем её, иначе проверялась бы среда. */
const RU_LOCALE: Provider = { provide: RT_KIT_LOCALE, useValue: signal('ru') };

@Component({
    selector: 'rt-date-range-host',
    template: '<rt-date-range min="2026-01-01" max="2026-12-31" [formControl]="control" />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtDateRangeComponent, ReactiveFormsModule],
})
class DateRangeHostComponent {
    public readonly control: FormControl<IRtDateRange.Value | null> = new FormControl<IRtDateRange.Value | null>(null);
}

function setup(inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtDateRangeComponent> {
    return createRtFixture(RtDateRangeComponent, inputs, { providers: [RU_LOCALE] });
}

function setupHost(): ComponentFixture<DateRangeHostComponent> {
    return createRtFixture(DateRangeHostComponent, {}, { providers: [RU_LOCALE] });
}

function openButton<T>(fixture: ComponentFixture<T>): HTMLButtonElement {
    return el(fixture, '[qa-dataid="date-range-open"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement;
}

function popup(): HTMLElement | null {
    return document.querySelector('[qa-dataid="date-range-popup"]');
}

function field<T>(fixture: ComponentFixture<T>): HTMLInputElement {
    return qa(fixture, 'date-range-control')?.nativeElement as HTMLInputElement;
}

function type<T>(fixture: ComponentFixture<T>, text: string): void {
    const node: HTMLInputElement = field(fixture);
    node.value = text;
    node.dispatchEvent(new Event('input'));
    fixture.detectChanges();
}

function popupDay(iso: string): HTMLButtonElement {
    return popup()?.querySelector(`[data-iso="${iso}"]`) as HTMLButtonElement;
}

describe('RtDateRangeComponent', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadSheetConfirm();
    });

    it('несёт свой BEM-блок', (): void => {
        expect(hostClasses(setup())).toContain('rt-date-range');
    });

    it('SC-UKV-1665 — панель периода встаёт по корню поля, а не по кнопке календаря', (): void => {
        const fixture: ComponentFixture<RtDateRangeComponent> = setup();
        const popover: RtPopoverDirective = fixture.debugElement.query(By.directive(RtPopoverDirective)).injector.get(RtPopoverDirective);

        expect(popover.origin()).toBe(fixture.nativeElement);
    });

    it('SC-UKV-469 — пустое поле подсказывает форму двух дат, заполненное показывает их в порядке языка', (): void => {
        const fixture: ComponentFixture<DateRangeHostComponent> = setupHost();
        expect(field(fixture).getAttribute('placeholder')).toBe('--.--.---- — --.--.----');
        expect(field(fixture).getAttribute('title')).toBe('--.--.---- — --.--.----');
        expect(field(fixture).getAttribute('size')).toBe('23');

        fixture.componentInstance.control.setValue({ start: '2026-10-12', end: '2026-10-15' });
        fixture.detectChanges();

        expect(field(fixture).value).toBe('12.10.2026 — 15.10.2026');
        expect(field(fixture).hasAttribute('title')).toBe(false);
    });

    it('SC-UKV-469 — набранные две даты становятся значением, нечитаемый текст и выход за границу — нет', (): void => {
        const fixture: ComponentFixture<DateRangeHostComponent> = setupHost();

        type(fixture, '01.08.2026 — 15.08.2026');
        expect(fixture.componentInstance.control.value).toEqual({ start: '2026-08-01', end: '2026-08-15' });
        expect(field(fixture).getAttribute('aria-invalid')).toBeNull();

        type(fixture, 'не диапазон');
        expect(fixture.componentInstance.control.value).toEqual({ start: '2026-08-01', end: '2026-08-15' });
        expect(field(fixture).getAttribute('aria-invalid')).toBe('true');

        type(fixture, '01.12.2026 — 05.01.2027');
        expect(fixture.componentInstance.control.value).toEqual({ start: '2026-08-01', end: '2026-08-15' });
        expect(field(fixture).getAttribute('aria-invalid')).toBe('true');
    });

    it('SC-UKV-468 — очистка даёт null, а не пустую пару', (): void => {
        const fixture: ComponentFixture<DateRangeHostComponent> = setupHost();
        fixture.componentInstance.control.setValue({ start: '2026-10-12', end: '2026-10-15' });
        fixture.detectChanges();

        (el(fixture, '[qa-dataid="date-range-clear"] [qa-dataid="icon-button-control"]')?.nativeElement as HTMLButtonElement).click();
        fixture.detectChanges();

        expect(fixture.componentInstance.control.value).toBeNull();
        expect(field(fixture).value).toBe('');
    });

    it('значение не по контракту поле показывает пустым', (): void => {
        const fixture: ComponentFixture<DateRangeHostComponent> = setupHost();
        fixture.componentInstance.control.setValue({ start: '2026-10-15', end: '2026-10-12' });
        fixture.detectChanges();

        expect(field(fixture).value).toBe('');
    });

    it('в режиме чтения диапазон пишется по локали, пустой — прочерком', (): void => {
        const fixture: ComponentFixture<RtDateRangeComponent> = setup();
        fixture.componentInstance.setReadonly(true);
        fixture.detectChanges();
        expect(textOf(qa(fixture, 'date-range-readonly'))).toBe('—');

        fixture.componentInstance.writeValue({ start: '2026-10-12', end: '2026-10-15' });
        fixture.detectChanges();
        expect(textOf(qa(fixture, 'date-range-readonly'))).toContain('2026');
    });

    describe('панель', (): void => {
        beforeEach((): void => {
            jest.useFakeTimers({ now: new Date(2026, 8, 30, 10, 37), doNotFake: ['queueMicrotask', 'requestAnimationFrame'] });
        });

        afterEach((): void => {
            popup()?.closest('.cdk-overlay-container')?.replaceChildren();
            jest.useRealTimers();
        });

        it('SC-UKV-470 — клик в текст панель не открывает, кнопка в конце поля — открывает, Escape закрывает', (): void => {
            const fixture: ComponentFixture<RtDateRangeComponent> = setup();

            field(fixture).click();
            fixture.detectChanges();
            expect(popup()).toBeNull();

            openButton(fixture).click();
            fixture.detectChanges();
            expect(popup()?.querySelector('rt-date-range-panel')).not.toBeNull();

            popup()
                ?.querySelector('rt-date-range-panel')
                ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            fixture.detectChanges();
            expect(popup()).toBeNull();
        });

        it('SC-UKV-468 — диапазон из панели записывается в форму парой по порядку и закрывает её', (): void => {
            const fixture: ComponentFixture<DateRangeHostComponent> = setupHost();
            openButton(fixture).click();
            fixture.detectChanges();

            popupDay('2026-10-15').click();
            fixture.detectChanges();
            popupDay('2026-10-12').click();
            fixture.detectChanges();
            (popup()?.querySelector('[qa-dataid="date-range-apply"]') as HTMLButtonElement).click();
            fixture.detectChanges();

            expect(fixture.componentInstance.control.value).toEqual({ start: '2026-10-12', end: '2026-10-15' });
            expect(field(fixture).value).toBe('12.10.2026 — 15.10.2026');
            expect(popup()).toBeNull();
        });

        it('отключённое поле панель не открывает', (): void => {
            expect(openButton(setup({ disabled: true })).disabled).toBe(true);
        });

        it('SC-UKV-477 — на узком экране панель открывается в нижней шторке с одним месяцем', (): void => {
            const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                {},
                { providers: [RU_LOCALE, rtViewportOf(375)] }
            );
            const sheet: HTMLElement = qa(fixture, 'date-range-sheet')?.nativeElement as HTMLElement;
            expect(sheet.querySelector('rt-date-range-panel')).toBeNull();

            openButton(fixture).click();
            fixture.detectChanges();

            expect(sheet.classList).toContain('rt-bottom-sheet--open');
            expect(sheet.querySelector('rt-date-range-panel')?.classList).toContain('rt-date-range-panel--sheet');
            expect(sheet.querySelectorAll('[qa-dataid="calendar-month"]').length).toBe(1);
            expect(popup()).toBeNull();
        });

        it('SC-UKV-1763 — в шторке периода «Применить» стоит в подвале; выбранный и не применённый период спрашивает перед закрытием', (): void => {
            const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                {},
                { providers: [RU_LOCALE, rtViewportOf(375)] }
            );
            const sheet: HTMLElement = qa(fixture, 'date-range-sheet')?.nativeElement as HTMLElement;
            openButton(fixture).click();
            fixture.detectChanges();
            const apply: HTMLButtonElement = sheet.querySelector('[qa-dataid="date-range-sheet-apply"]') as HTMLButtonElement;

            expect(apply.closest('[qa-dataid="bottom-sheet-primary"]')).not.toBeNull();
            expect(sheet.querySelector('[qa-dataid="date-range-apply"]')).toBeNull();
            expect(sheet.querySelector('[qa-dataid="date-range-title"]')).toBeNull();
            expect(apply.disabled).toBe(true);

            const days: HTMLElement[] = Array.from(sheet.querySelectorAll<HTMLElement>('[qa-dataid="calendar-day"]:not([disabled])'));
            days[2].click();
            fixture.detectChanges();
            days[5].click();
            fixture.detectChanges();
            fixture.detectChanges();
            expect(apply.disabled).toBe(false);

            (sheet.querySelector('[qa-dataid="bottom-sheet-close"] button') as HTMLElement).click();
            fixture.detectChanges();
            expect(sheet.querySelector('[qa-dataid="bottom-sheet-confirm"]')).not.toBeNull();

            (sheet.querySelector('[qa-dataid="bottom-sheet-confirm-apply"]') as HTMLElement).click();
            fixture.detectChanges();

            expect((qa(fixture, 'date-range-control')?.nativeElement as HTMLInputElement).value).not.toBe('');
            expect(sheet.classList).not.toContain('rt-bottom-sheet--open');
        });

        it('SC-UKV-1596 — на узком экране с sheet=false панель открывается поповером у поля, шторки нет', (): void => {
            const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                { sheet: false },
                { providers: [RU_LOCALE, rtViewportOf(375)] }
            );

            openButton(fixture).click();
            fixture.detectChanges();

            expect(qa(fixture, 'date-range-sheet')).toBeNull();
            expect(popup()).not.toBeNull();
        });

        it('SC-UKV-1612 — токен RT_POPOVER_SHEET со значением false на телефоне оставляет поповер у поля, шторки нет', (): void => {
            const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                {},
                {
                    providers: [RU_LOCALE, rtViewportOf(375), { provide: RT_POPOVER_SHEET, useValue: false }],
                }
            );

            openButton(fixture).click();
            fixture.detectChanges();

            expect(qa(fixture, 'date-range-sheet')).toBeNull();
            expect(popup()).not.toBeNull();
        });

        it('SC-UKV-2106 — всплывающая панель встаёт в окно; окно уже 860 показывает один месяц, шире — два', (): void => {
            for (const [width, months] of [
                [818, 1],
                [859, 1],
                [860, 2],
                [1024, 2],
            ]) {
                const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                    RtDateRangeComponent,
                    {},
                    { providers: [RU_LOCALE, rtViewportOf(width)] }
                );
                const popover: RtPopoverDirective = fixture.debugElement
                    .query(By.directive(RtPopoverDirective))
                    .injector.get(RtPopoverDirective);

                openButton(fixture).click();
                fixture.detectChanges();

                expect(popover.fitViewport()).toBe(true);
                // Запасное место по левому краю поля: без него низкое окно не ужимает панель по высоте.
                expect(popover.positions()?.map((place: ConnectedPosition): string => `${place.originY}-${place.overlayX}`)).toEqual([
                    'bottom-end',
                    'bottom-start',
                    'top-end',
                    'top-start',
                ]);
                expect(qa(fixture, 'date-range-sheet')).toBeNull();
                expect(popup()?.querySelectorAll('[qa-dataid="calendar-month"]').length).toBe(months);
                fixture.destroy();
            }
        });

        it('SC-UKV-2106 — всплывающая панель берёт фокус на день календаря и при закрытии отдаёт его кнопке', async (): Promise<void> => {
            const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                {},
                { providers: [RU_LOCALE, rtViewportOf(1024)] }
            );
            const popover: RtPopoverDirective = fixture.debugElement
                .query(By.directive(RtPopoverDirective))
                .injector.get(RtPopoverDirective);

            openButton(fixture).click();
            fixture.detectChanges();
            await fixture.whenStable();

            expect(document.activeElement?.getAttribute('qa-dataid')).toBe('calendar-day');
            expect(document.activeElement?.getAttribute('tabindex')).toBe('0');

            popover.close();
            fixture.detectChanges();

            expect(document.activeElement).toBe(openButton(fixture));
            fixture.destroy();
        });

        it('SC-UKV-2106 — фокус встаёт на начало выбранного периода, а не на сегодня', async (): Promise<void> => {
            const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                {},
                { providers: [RU_LOCALE, rtViewportOf(1024)] }
            );
            fixture.componentInstance.writeValue({ start: '2026-03-10', end: '2026-03-12' });
            fixture.detectChanges();

            openButton(fixture).click();
            fixture.detectChanges();
            await fixture.whenStable();

            expect(document.activeElement?.getAttribute('data-iso')).toBe('2026-03-10');
            fixture.destroy();
        });

        it('SC-UKV-2106 — сегодня за нижней границей: фокус встаёт на первый доступный день', async (): Promise<void> => {
            const now: Date = new Date();
            const tomorrow: Date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            const min: string = [
                tomorrow.getFullYear(),
                String(tomorrow.getMonth() + 1).padStart(2, '0'),
                String(tomorrow.getDate()).padStart(2, '0'),
            ].join('-');
            const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                { min },
                { providers: [RU_LOCALE, rtViewportOf(1024)] }
            );

            openButton(fixture).click();
            fixture.detectChanges();
            await fixture.whenStable();

            expect(document.activeElement?.getAttribute('data-iso')).toBe(min);
            fixture.destroy();
        });

        it('SC-UKV-2107 — окно сузилось до шторки при открытой панели: кнопка закрывает панель и открывает шторку', async (): Promise<void> => {
            const width$: BehaviorSubject<number> = new BehaviorSubject<number>(1024);
            const fixture: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                {},
                { providers: [RU_LOCALE, rtViewportOf(width$)] }
            );
            const popover: RtPopoverDirective = fixture.debugElement
                .query(By.directive(RtPopoverDirective))
                .injector.get(RtPopoverDirective);
            openButton(fixture).click();
            fixture.detectChanges();
            expect(popover.isOpen()).toBe(true);

            width$.next(375);
            fixture.detectChanges();
            await fixture.whenStable();
            openButton(fixture).click();
            fixture.detectChanges();

            expect(popover.isOpen()).toBe(false);
            expect(popup()).toBeNull();
            expect(qa(fixture, 'date-range-sheet')?.nativeElement.classList).toContain('rt-bottom-sheet--open');
            fixture.destroy();
        });

        it('SC-UKV-2107 — поле периода открывает шторку на окне до 600, с 601 — всплывающую панель', (): void => {
            const narrow: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                {},
                { providers: [RU_LOCALE, rtViewportOf(600)] }
            );
            openButton(narrow).click();
            narrow.detectChanges();
            expect(qa(narrow, 'date-range-sheet')?.nativeElement.classList).toContain('rt-bottom-sheet--open');
            expect(popup()).toBeNull();
            narrow.destroy();

            const wide: ComponentFixture<RtDateRangeComponent> = createRtFixture(
                RtDateRangeComponent,
                {},
                { providers: [RU_LOCALE, rtViewportOf(601)] }
            );
            openButton(wide).click();
            wide.detectChanges();
            expect(qa(wide, 'date-range-sheet')).toBeNull();
            expect(popup()?.querySelectorAll('[qa-dataid="calendar-month"]').length).toBe(1);
        });
    });
});
