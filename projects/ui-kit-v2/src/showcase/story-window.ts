import { signal } from '@angular/core';

import { BreakpointsService } from '../lib/platform';

/**
 * Служба брейкпоинтов с ответами узкого окна: до 480 — телефон, от 481 до 1079 — планшет. Вид шторки
 * выбирается в миг открытия панели, а окно историей не задать: узел, который служба перерисовала бы
 * после смены окна, не получил бы состояния витрины. Поэтому подменяется источник ответа — с первой отрисовки.
 */
export function storyWindowOf(width: number): BreakpointsService {
    const phone: boolean = width <= 480;
    const answers: Pick<
        BreakpointsService,
        'mobile' | 'tablet' | 'desktop' | 'narrow' | 'viewportNarrow' | 'belowNarrow' | 'phone' | 'placeWidth' | 'registerPlace'
    > = {
        mobile: signal(phone),
        tablet: signal(!phone),
        desktop: signal(false),
        narrow: signal(true),
        viewportNarrow: signal(true),
        belowNarrow: signal(true),
        phone: signal(phone),
        placeWidth: signal(width),
        registerPlace: (): (() => void) => (): void => undefined,
    };

    return answers as BreakpointsService;
}
