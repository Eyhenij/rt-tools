import { ChangeDetectionStrategy, Component, Signal, WritableSignal, signal, viewChild } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture } from '../../../../testing/rt-kit-testing';
import { RtChipCarouselDirective } from './rt-chip-carousel.directive';

const CHIP_PX: number = 100;
const ROW_PX: number = 250;

/** Ряд из пяти повторов по три чипа шириной 100 в окне шириной 250: средний повтор стоит с 600. */
@Component({
    selector: 'rt-chip-carousel-host',
    template: `
        <div [rtChipCarousel]="on()" [rtChipCarouselLoop]="3" [rtChipCarouselIndex]="chosen()">
            @for (chip of chips; track $index) {
                <button type="button">{{ chip }}</button>
            }
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtChipCarouselDirective],
})
class ChipCarouselHostComponent {
    public readonly chips: readonly string[] = Array.from({ length: 15 }, (_: unknown, at: number): string => 'abc'[at % 3]);
    public readonly on: WritableSignal<boolean> = signal<boolean>(true);
    public readonly chosen: WritableSignal<number> = signal<number>(-1);
    public readonly carousel: Signal<RtChipCarouselDirective> = viewChild.required(RtChipCarouselDirective);
}

/** Раскладки в окружении тестов нет: чипы стоят через 100, окно ряда — 250. */
function layOut(row: HTMLElement): void {
    Object.defineProperty(row, 'clientWidth', { configurable: true, value: ROW_PX });
    [...row.children].forEach((chip: Element, at: number): void => {
        Object.defineProperty(chip, 'offsetLeft', { configurable: true, value: at * CHIP_PX });
        Object.defineProperty(chip, 'offsetWidth', { configurable: true, value: CHIP_PX });
    });
}

function setup(chosen: number, on: boolean = true): { fixture: ComponentFixture<ChipCarouselHostComponent>; row: HTMLElement } {
    const fixture: ComponentFixture<ChipCarouselHostComponent> = createRtFixture(
        ChipCarouselHostComponent,
        {},
        { skipInitialDetect: true }
    );
    // Ряд рисуется выключенным: раскладка подставляется после первой отрисовки, и первая расстановка
    // ряда идёт уже по ней — как в шторке, где ряд встаёт после раскладки.
    fixture.componentInstance.on.set(false);
    fixture.detectChanges();
    const row: HTMLElement = (fixture.nativeElement as HTMLElement).querySelector('div') as HTMLElement;
    layOut(row);
    row.scrollLeft = 0;
    fixture.componentInstance.on.set(on);
    fixture.componentInstance.chosen.set(chosen);
    fixture.detectChanges();

    return { fixture, row };
}

/** Прокрутка ряда до места, как её сообщает браузер. */
function scrollTo(row: HTMLElement, left: number): void {
    row.scrollLeft = left;
    row.dispatchEvent(new Event('scroll'));
}

describe('RtChipCarouselDirective', (): void => {
    it('SC-UKV-1798 — ставит выбранный чип среднего повтора по центру ряда', (): void => {
        const { row }: { row: HTMLElement } = setup(1);

        // Чип «b» среднего повтора стоит с 700 по 800: его центр 750 в середине окна 250.
        expect(row.scrollLeft).toBe(750 - ROW_PX / 2);
    });

    it('SC-UKV-2241 — прокрутка в крайний повтор ничего не пишет, пока ряд не встал, и встаёт в средний по концу', (): void => {
        const { row }: { row: HTMLElement } = setup(1);

        scrollTo(row, 30);
        scrollTo(row, 1300);
        expect(row.scrollLeft).toBe(1300);

        row.dispatchEvent(new Event('scrollend'));
        // От 1300 до дома 600 — больше двух повторов: ряд переносится на 600 назад, на тот же чип.
        expect(row.scrollLeft).toBe(700);
    });

    it('SC-UKV-2241 — плавный подъезд берёт ближний из пяти повторов и встаёт в средний только в конце', (): void => {
        const { fixture, row }: { fixture: ComponentFixture<ChipCarouselHostComponent>; row: HTMLElement } = setup(0);
        const asked: number[] = [];
        row.scrollTo = ((options: ScrollToOptions): void => {
            asked.push(options.left ?? 0);
        }) as typeof row.scrollTo;

        fixture.componentInstance.chosen.set(2);
        fixture.detectChanges();

        // От «a» среднего повтора (прокрутка 525) ближний «c» — во втором повторе: центр 550.
        expect(asked).toEqual([550 - ROW_PX / 2]);

        scrollTo(row, 425);
        expect(row.scrollLeft).toBe(425);
        row.dispatchEvent(new Event('scrollend'));
        expect(row.scrollLeft).toBe(725);
    });

    it('SC-UKV-2241 — без события конца прокрутки ряд встаёт по тишине, а палец на ряду её ждёт', (): void => {
        jest.useFakeTimers();
        try {
            const { row }: { row: HTMLElement } = setup(0);

            row.dispatchEvent(new Event('touchstart'));
            scrollTo(row, 30);
            jest.advanceTimersByTime(400);
            // Палец ещё держит ряд: перенос под ним сбил бы протяжку.
            expect(row.scrollLeft).toBe(30);

            row.dispatchEvent(new Event('touchend'));
            expect(row.scrollLeft).toBe(630);

            scrollTo(row, 1300);
            jest.advanceTimersByTime(199);
            expect(row.scrollLeft).toBe(1300);
            jest.advanceTimersByTime(1);
            expect(row.scrollLeft).toBe(700);
        } finally {
            jest.useRealTimers();
        }
    });

    it('SC-UKV-1798 — выбор, снятый днём календаря, ряд не сдвигает', (): void => {
        const { fixture, row }: { fixture: ComponentFixture<ChipCarouselHostComponent>; row: HTMLElement } = setup(2);
        const before: number = row.scrollLeft;

        fixture.componentInstance.chosen.set(-1);
        fixture.detectChanges();

        expect(row.scrollLeft).toBe(before);
    });

    it('выключенная, ряд не трогает', (): void => {
        const { row }: { row: HTMLElement } = setup(1, false);

        expect(row.scrollLeft).toBe(0);
        scrollTo(row, 30);
        row.dispatchEvent(new Event('scrollend'));
        expect(row.scrollLeft).toBe(30);
    });
});
