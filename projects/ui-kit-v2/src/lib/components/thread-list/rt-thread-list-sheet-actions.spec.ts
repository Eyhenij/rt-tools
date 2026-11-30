import {
    buttonOf,
    byQa,
    closeByCross,
    filtersSheet,
    indicatorShown,
    nativeValue,
    openFilters,
    pickNative,
    press,
    question,
    RtThreadListBreakpointsStub,
    rtThreadListSheetSetup,
    settle,
    TRtThreadListSheetFixture,
} from '../../../testing/rt-thread-list-sheet-host.fixture';
import { rtPreloadSheetConfirm } from '../bottom-sheet/rt-bottom-sheet-confirm.loader';
import { rtPreloadPopoverSheet } from '../popover/rt-popover-sheet.helper';
import { RT_POPOVER_SHEET } from '../popover/rt-popover-sheet.token';

/**
 * Шторка отборов списка переписок через настоящую шторку: хозяин — потребитель с применённым
 * состоянием и состоянием в полях (`rt-thread-list-sheet-host.fixture.ts`).
 */

let breakpoints: RtThreadListBreakpointsStub;

function setup(sheetSetting?: boolean): TRtThreadListSheetFixture {
    breakpoints = new RtThreadListBreakpointsStub();

    return rtThreadListSheetSetup(breakpoints, sheetSetting === undefined ? [] : [{ provide: RT_POPOVER_SHEET, useValue: sheetSetting }]);
}

function applied(fixture: TRtThreadListSheetFixture, state: string): void {
    fixture.componentInstance.applyState(state);
    settle(fixture);
}

function kitSelect(fixture: TRtThreadListSheetFixture): void {
    fixture.componentInstance.kitSelect.set(true);
    settle(fixture);
}

describe('Шторка отборов списка переписок — «Применить» в подвале, «Сбросить» в шапке', (): void => {
    beforeAll(async (): Promise<void> => {
        await rtPreloadPopoverSheet();
        await rtPreloadSheetConfirm();
    });

    afterEach((): void => {
        document.querySelectorAll('.cdk-overlay-container').forEach((node: Element): void => node.remove());
    });

    it('SC-UKV-2032 — «Применить» в подвале на всю ширину, «Сбросить» значком в шапке, без «⋮» и справки', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);

        const sheet: HTMLElement = filtersSheet() as HTMLElement;
        expect(byQa('thread-list-filters-apply', sheet)?.closest('.rt-bottom-sheet__primary')).not.toBeNull();
        expect(byQa('thread-list-filters-reset', sheet)?.closest('[qa-dataid="bottom-sheet-header"]')).not.toBeNull();
        expect(buttonOf('thread-list-filters-reset', sheet)?.getAttribute('aria-label')).toBe('Reset');
        expect(byQa('bottom-sheet-more', sheet)).toBeNull();
        expect(byQa('popover-sheet-info', sheet)).toBeNull();
    });

    it('SC-UKV-2033 — касание в выборе состояния отмечает шторку отборов, список и точка прежние', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        kitSelect(fixture);
        openFilters(fixture);

        press(fixture, 'select-trigger', filtersSheet() ?? document);
        Array.from(document.querySelectorAll<HTMLElement>('[qa-dataid="select-option"]'))
            .find((node: HTMLElement): boolean => node.textContent?.includes('Живой') ?? false)
            ?.click();
        settle(fixture);

        expect(fixture.componentInstance.draft()).toBe('live');
        expect(fixture.componentInstance.applies()).toBe(0);
        expect(indicatorShown()).toBe(false);
        closeByCross(fixture);
        expect(question()).not.toBeNull();
    });

    it('SC-UKV-2034 — «Применить» пишет отметку и закрывает шторку', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'live');

        press(fixture, 'thread-list-filters-apply');

        expect(fixture.componentInstance.applies()).toBe(1);
        expect(fixture.componentInstance.applied()).toBe('live');
        expect(indicatorShown()).toBe(true);
        expect(filtersSheet()).toBeNull();
    });

    it('SC-UKV-2035 — сброс снимает отметки без записи, «Применить» пишет очищенное', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        applied(fixture, 'live');
        openFilters(fixture);

        press(fixture, 'thread-list-filters-reset');
        expect(fixture.componentInstance.resets()).toBe(1);
        expect(fixture.componentInstance.applied()).toBe('live');
        expect(filtersSheet()).not.toBeNull();

        press(fixture, 'thread-list-filters-apply');
        expect(fixture.componentInstance.applied()).toBe('');
    });

    it('SC-UKV-2036 — сброс выключен, когда сбрасывать нечего', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);

        expect(buttonOf('thread-list-filters-reset')?.disabled).toBe(true);

        pickNative(fixture, 'live');
        expect(buttonOf('thread-list-filters-reset')?.disabled).toBe(false);
    });

    it('SC-UKV-2037 — закрытие с отметкой спрашивает, «Отмена» оставляет шторку открытой', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'live');

        closeByCross(fixture);
        expect(question()).not.toBeNull();

        press(fixture, 'bottom-sheet-confirm-cancel');
        expect(question()).toBeNull();
        expect(filtersSheet()).not.toBeNull();
    });

    it('SC-UKV-2037 — «Применить» в вопросе пишет отметку', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'closed');
        closeByCross(fixture);

        press(fixture, 'bottom-sheet-confirm-apply');

        expect(fixture.componentInstance.applies()).toBe(1);
        expect(fixture.componentInstance.applied()).toBe('closed');
    });

    it('SC-UKV-2038 — «Не применять» снимает отметки, следующее открытие показывает применённое', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'live');
        closeByCross(fixture);

        press(fixture, 'bottom-sheet-confirm-discard');

        expect(fixture.componentInstance.discards()).toBe(1);
        expect(fixture.componentInstance.applies()).toBe(0);
        expect(fixture.componentInstance.applied()).toBe('');
        openFilters(fixture);
        expect(nativeValue()).toBe('');
    });

    it('SC-UKV-2039 — правка, возвращённая к открытию, — не отметка', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'live');
        pickNative(fixture, '');

        closeByCross(fixture);

        expect(question()).toBeNull();
        expect(filtersSheet()).toBeNull();
    });

    it('SC-UKV-2040 — сброс, затем закрытие — без вопроса, отборы прежние и при новом открытии', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        applied(fixture, 'live');
        openFilters(fixture);
        press(fixture, 'thread-list-filters-reset');

        closeByCross(fixture);

        expect(question()).toBeNull();
        expect(fixture.componentInstance.applied()).toBe('live');
        expect(indicatorShown()).toBe(true);
        openFilters(fixture);
        expect(nativeValue()).toBe('live');
    });

    it('SC-UKV-2041 — шире телефона панель у кнопки пишет правку сразу, без «Применить» и сброса', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        breakpoints.widen();
        settle(fixture);
        openFilters(fixture);

        expect(filtersSheet()).toBeNull();
        expect(byQa('thread-list-filters-apply')).toBeNull();
        expect(byQa('thread-list-filters-reset')).toBeNull();
        pickNative(fixture, 'live');
        expect(fixture.componentInstance.applies()).toBe(1);
        expect(fixture.componentInstance.applied()).toBe('live');
    });

    it('SC-UKV-2041 — запись у кнопки идёт после выхода поля кита: потребитель пишет новое значение', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        breakpoints.widen();
        kitSelect(fixture);
        openFilters(fixture);

        press(fixture, 'select-trigger', byQa('thread-list-filters-panel') ?? document);
        Array.from(document.querySelectorAll<HTMLElement>('[qa-dataid="select-option"]'))
            .find((node: HTMLElement): boolean => node.textContent?.includes('Закрытый') ?? false)
            ?.click();
        settle(fixture);

        expect(fixture.componentInstance.applied()).toBe('closed');
    });

    it('SC-UKV-2042 — выключенная входом шторка оставляет панель у кнопки', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        fixture.componentInstance.sheetOn.set(false);
        settle(fixture);
        openFilters(fixture);

        expect(filtersSheet()).toBeNull();
        pickNative(fixture, 'live');
        expect(fixture.componentInstance.applied()).toBe('live');
    });

    it('SC-UKV-2044 — отметка, о которой сказал потребитель, — отметка', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        fixture.componentInstance.changed.set(true);
        settle(fixture);

        closeByCross(fixture);

        expect(question()).not.toBeNull();
    });

    it('SC-UKV-2045 — «Применить» без отметки сообщает о записи и закрывает', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);

        press(fixture, 'thread-list-filters-apply');

        expect(fixture.componentInstance.applies()).toBe(1);
        expect(fixture.componentInstance.discards()).toBe(0);
        expect(filtersSheet()).toBeNull();
    });

    it('SC-UKV-2046 — второе «Применить», пока шторка уезжает, ничего не пишет', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'live');
        const apply: HTMLButtonElement | null = buttonOf('thread-list-filters-apply');

        apply?.click();
        apply?.click();
        settle(fixture);

        expect(fixture.componentInstance.applies()).toBe(1);
    });

    it('SC-UKV-2047 — после «Применить» фокус возвращается к кнопке отборов', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        // Касание ставит фокус на кнопку; `click()` тестовой среды его не ставит.
        buttonOf('thread-list-filters-apply')?.focus();

        press(fixture, 'thread-list-filters-apply');

        expect(document.activeElement?.closest('[qa-dataid="thread-list-filter"]')).not.toBeNull();
    });

    it('SC-UKV-2048 — выключившийся своим нажатием сброс отдаёт фокус «Применить»', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'live');

        press(fixture, 'thread-list-filters-reset');

        expect(buttonOf('thread-list-filters-reset')?.disabled).toBe(true);
        expect(document.activeElement).toBe(buttonOf('thread-list-filters-apply'));
    });

    it('SC-UKV-2049 — применённое снаружи при открытой шторке заменяет отметки', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        kitSelect(fixture);
        openFilters(fixture);
        fixture.componentInstance.draft.set('live');
        settle(fixture);

        applied(fixture, 'closed');
        closeByCross(fixture);

        expect(question()).toBeNull();
        expect(filtersSheet()).toBeNull();
    });

    it('SC-UKV-2050 — Escape над шторкой выбора закрывает только её', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        kitSelect(fixture);
        openFilters(fixture);
        press(fixture, 'select-trigger', filtersSheet() ?? document);
        const sheets: number = document.querySelectorAll('.rt-bottom-sheet--open').length;

        document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        settle(fixture);

        expect(document.querySelectorAll('.rt-bottom-sheet--open').length).toBe(sheets - 1);
        expect(filtersSheet()).not.toBeNull();
        expect(question()).toBeNull();
    });

    it('SC-UKV-2051 — выключенная входом точка не рисуется, сброс включён', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        fixture.componentInstance.indicator.set(false);
        applied(fixture, 'live');

        expect(indicatorShown()).toBe(false);
        openFilters(fixture);
        expect(buttonOf('thread-list-filters-reset')?.disabled).toBe(false);
    });

    it('SC-UKV-2052 — настройка приложения оставляет панель у кнопки', (): void => {
        const fixture: TRtThreadListSheetFixture = setup(false);
        openFilters(fixture);

        expect(filtersSheet()).toBeNull();
        pickNative(fixture, 'live');
        expect(fixture.componentInstance.applied()).toBe('live');
    });

    it('SC-UKV-2053 — потребитель, пишущий сразу, видит вопрос, и «Не применять» оставляет запись', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        fixture.componentInstance.writeAtOnce.set(true);
        openFilters(fixture);
        pickNative(fixture, 'live');
        expect(fixture.componentInstance.applied()).toBe('live');

        closeByCross(fixture);
        expect(question()).not.toBeNull();
        press(fixture, 'bottom-sheet-confirm-discard');

        expect(fixture.componentInstance.applied()).toBe('live');
    });

    it('SC-UKV-2056 — закрытие по слову приложения сообщает об отказе', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'live');

        fixture.componentInstance.list()?.closeFilters();
        settle(fixture);

        expect(question()).toBeNull();
        expect(fixture.componentInstance.discards()).toBe(1);
        expect(fixture.componentInstance.applied()).toBe('');
    });

    it('SC-UKV-2057 — уехавшая шторка не оставляет отметок панели у кнопки', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        kitSelect(fixture);
        openFilters(fixture);
        press(fixture, 'select-trigger', filtersSheet() ?? document);
        Array.from(document.querySelectorAll<HTMLElement>('[qa-dataid="select-option"]'))
            .find((node: HTMLElement): boolean => node.textContent?.includes('Живой') ?? false)
            ?.click();
        settle(fixture);
        closeByCross(fixture);
        press(fixture, 'bottom-sheet-confirm-discard');
        expect(fixture.componentInstance.discards()).toBe(1);

        breakpoints.widen();
        settle(fixture);
        openFilters(fixture);
        expect(filtersSheet()).toBeNull();
        expect(byQa('thread-list-filters-panel')).not.toBeNull();
        openFilters(fixture);
        expect(byQa('thread-list-filters-panel')).toBeNull();

        expect(fixture.componentInstance.discards()).toBe(1);
    });

    it('SC-UKV-2057 — место шторки берётся при открытии', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        openFilters(fixture);
        pickNative(fixture, 'live');

        breakpoints.widen();
        settle(fixture);
        expect(filtersSheet()).not.toBeNull();
        expect(fixture.componentInstance.applies()).toBe(0);

        press(fixture, 'thread-list-filters-apply');
        expect(fixture.componentInstance.applied()).toBe('live');
    });

    it('SC-UKV-2058 — у двух списков свои отметки', (): void => {
        const fixture: TRtThreadListSheetFixture = setup();
        fixture.componentInstance.second.set(true);
        settle(fixture);
        openFilters(fixture);
        pickNative(fixture, 'live');
        press(fixture, 'thread-list-filters-apply');

        openFilters(fixture, 'host-second');
        closeByCross(fixture);

        expect(fixture.componentInstance.applies()).toBe(1);
        expect(fixture.componentInstance.secondApplies()).toBe(0);
        expect(question()).toBeNull();
        expect(filtersSheet()).toBeNull();
    });
});
