import { BooleanInput } from '@angular/cdk/coercion';
import {
    afterRenderEffect,
    booleanAttribute,
    DestroyRef,
    Directive,
    ElementRef,
    inject,
    input,
    InputSignal,
    InputSignalWithTransform,
} from '@angular/core';

import { RtScrollRest } from '@rt-tools/ui-kit-v2/core';

/**
 * Ряд чипов в шторке — карусель: чипы стоят в одну строку, ряд прокручивается вбок по кругу, выбранный
 * чип встаёт по центру. Ряд в разметке повторён несколько раз; ряд, вставший в другом повторе, тихо
 * переносится на тот же чип среднего. Переносится только вставший ряд — палец снят, прокрутка кончилась:
 * перенос во время протяжки или инерции Safari на iOS продолжает с нового места, и ряд крутится и
 * пропадает. Вид — затенение краёв и строку без переноса — дают стили панели. Выключенная, директива
 * ряд не трогает: у поля на широком экране чипы стоят столбцом.
 */
@Directive({
    selector: '[rtChipCarousel]',
})
export class RtChipCarouselDirective {
    readonly #row: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    /** Ряд встал — он переносится в средний повтор. */
    readonly #rest: RtScrollRest = new RtScrollRest();

    /** Ряд уже вставал на место: первый раз он встаёт сразу, дальше подъезжает плавно. */
    #placed: boolean = false;

    public readonly enabled: InputSignalWithTransform<boolean, BooleanInput> = input<boolean, BooleanInput>(false, {
        alias: 'rtChipCarousel',
        transform: booleanAttribute,
    });

    /** Сколько чипов в одном повторе ряда. */
    public readonly loop: InputSignal<number> = input<number>(0, { alias: 'rtChipCarouselLoop' });

    /** Номер выбранного чипа в повторе; выбранного нет — `-1`, и средний повтор встаёт от начала. */
    public readonly index: InputSignal<number> = input<number>(-1, { alias: 'rtChipCarouselIndex' });

    constructor() {
        afterRenderEffect((): void => {
            if (this.enabled() && this.loop() > 0) {
                this.#rest.attach(this.#row, (): void => this.#home());
                this.#center(this.index(), this.#placed ? 'smooth' : 'auto');
                this.#placed = true;
            } else {
                this.#rest.detach();
            }
        });
        inject(DestroyRef).onDestroy((): void => this.#rest.detach());
    }

    /** Ряд встал в другом повторе — он переносится на ширину повторов в средний, вид не меняется. */
    #home(): void {
        const span: number = this.#span();
        if (!this.enabled() || span <= 0) {
            return;
        }
        const first: number = this.#chip(0)?.offsetLeft ?? 0;
        const home: number = (this.#chip(this.#middle() * this.loop())?.offsetLeft ?? 0) - first;
        const left: number = this.#row.scrollLeft;
        // Расстояние от среднего повтора в целых повторах: ушли дальше половины — ряд переносится назад.
        const turns: number = Math.round((left - home) / span);
        if (turns !== 0) {
            this.#row.scrollLeft = left - turns * span;
        }
    }

    #center(at: number, asked: ScrollBehavior): void {
        // Выбор сняли днём календаря — ряд остаётся там, где его оставил человек.
        if (at < 0 && this.#placed) {
            return;
        }
        const left: number | null = this.#target(at, asked === 'smooth');
        if (left === null || Math.abs(this.#row.scrollLeft - left) < 1) {
            return;
        }
        if (typeof this.#row.scrollTo !== 'function') {
            this.#row.scrollLeft = left;
            return;
        }
        this.#row.scrollTo({ left, behavior: this.#calm(asked) });
    }

    /**
     * Куда встать ряду. Первый раз — в средний повтор; дальше выбранный чип берётся из того повтора,
     * что ближе к нынешней прокрутке, и ряд едет кратчайшим путём по кругу.
     */
    #target(at: number, nearest: boolean): number | null {
        const first: number = this.#chip(0)?.offsetLeft ?? 0;
        const place: (copy: number) => number | null = (copy: number): number | null => {
            const chip: HTMLElement | null = this.#chip(copy * this.loop() + Math.max(at, 0));
            if (chip === null) {
                return null;
            }
            // Без выбранного повтор встаёт так, как первый стоит до прокрутки; выбранный — по центру.
            return at < 0 ? chip.offsetLeft - first : chip.offsetLeft + chip.offsetWidth / 2 - this.#row.clientWidth / 2;
        };
        if (!nearest || at < 0) {
            return place(this.#middle());
        }
        const now: number = this.#row.scrollLeft;

        return Array.from({ length: this.#copies() }, (_: unknown, copy: number): number | null => place(copy))
            .filter((left: number | null): left is number => left !== null)
            .reduce(
                (best: number | null, left: number): number | null =>
                    best === null || Math.abs(left - now) < Math.abs(best - now) ? left : best,
                null
            );
    }

    /** Сколько повторов ряда в разметке. */
    #copies(): number {
        return this.loop() > 0 ? Math.round(this.#row.children.length / this.loop()) : 0;
    }

    /** Номер среднего повтора — дома ряда. */
    #middle(): number {
        return Math.floor(this.#copies() / 2);
    }

    /** Ширина одного повтора: от первого чипа до первого чипа следующего повтора. */
    #span(): number {
        const first: HTMLElement | null = this.#chip(0);
        const next: HTMLElement | null = this.#chip(this.loop());

        return first === null || next === null ? 0 : next.offsetLeft - first.offsetLeft;
    }

    #chip(at: number): HTMLElement | null {
        const node: Element | null = this.#row.children.item(at);

        return node instanceof HTMLElement ? node : null;
    }

    /** Система просит убрать движение — ряд встаёт на место сразу. */
    #calm(behavior: ScrollBehavior): ScrollBehavior {
        const view: Window | null = this.#row.ownerDocument.defaultView;
        const reduced: boolean = typeof view?.matchMedia === 'function' && view.matchMedia('(prefers-reduced-motion: reduce)').matches;

        return reduced ? 'auto' : behavior;
    }
}
