import { Signal } from '@angular/core';

/**
 * Что получает свой шаблон шапки или подвала шторки: просьбу закрыть, просьбу применить и признак
 * второго экрана. Первую зовёт своя кнопка закрытия; шторка с неприменённым выбором на неё сначала
 * спрашивает, как и на свою кнопку «×». Вторую зовёт своя кнопка действия: наружу уходит то же
 * событие, что по ответу «Применить», и шторка остаётся открытой, пока хозяин её не закроет.
 * `nested` — шторка открыта из другой шторки: своя шапка рисует слева шеврон «назад» вместо «×», и
 * он зовёт ту же просьбу закрыть. `hasMore` — у шторки есть шаблон `rtSheetMore`: своя шапка рисует
 * «⋮», и он зовёт `openMore`, открывающую второй экран «Ещё»; без шаблона просьба ничего не делает.
 * `reset` — просьба сбросить отметки шторки поля со сбросом; у остальных шторок её нет.
 */
export interface IRtSheetTemplateContext {
    readonly $implicit: () => void;
    readonly close: () => void;
    readonly apply: () => void;
    readonly nested: Signal<boolean>;
    readonly hasMore: Signal<boolean>;
    readonly openMore: () => void;
    readonly reset?: () => void;
}

/**
 * Чем шторку просят закрыть: нажатием по подложке, свайпом вниз, Escape или кнопкой закрытия — «×»
 * шапки или своей кнопкой шаблона.
 */
export type TRtSheetCloseReason = 'backdrop' | 'swipe' | 'escape' | 'close';

/**
 * Слова вопроса перед закрытием, когда у шторки свой вопрос, а не про неприменённый выбор: заголовок,
 * пояснение и три ответа в порядке шторки — согласие первым, затем отказ, затем «остаться».
 */
export interface IRtSheetConfirmLabels {
    readonly title: string;
    readonly message: string;
    readonly apply: string;
    readonly discard: string;
    readonly stay: string;
}
