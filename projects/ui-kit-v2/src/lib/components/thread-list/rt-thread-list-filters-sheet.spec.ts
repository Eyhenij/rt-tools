import { signal, WritableSignal } from '@angular/core';

import { rtRegisterControlValue } from '../../util/control-change';
import { RtThreadListFiltersSheet } from './rt-thread-list-filters-sheet';

/**
 * Отметки шторки отборов без шторки: узел полей собирается руками — поле браузера и поле кита,
 * чьё значение читается по тегу. Сценарии договорённости проверяются через настоящую шторку в
 * `rt-thread-list-sheet-actions.spec.ts`.
 */

interface IFields {
    readonly root: HTMLElement;
    readonly input: HTMLInputElement;
    readonly kit: WritableSignal<string>;
}

function fields(): IFields {
    const root: HTMLElement = document.createElement('div');
    const input: HTMLInputElement = document.createElement('input');
    const host: HTMLElement = document.createElement('rt-select');
    const kit: WritableSignal<string> = signal<string>('');
    rtRegisterControlValue(host, (): string => kit());
    root.append(input, host);

    return { root, input, kit };
}

describe('RtThreadListFiltersSheet', (): void => {
    it('правка поля кита отмечает, возврат к точке отсчёта снимает отметку', (): void => {
        const f: IFields = fields();
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => false);
        sheet.open(f.root);

        f.kit.set('closed');
        sheet.edit(f.root);
        expect(sheet.marked()).toBe(true);

        f.kit.set('');
        sheet.edit(f.root);
        expect(sheet.marked()).toBe(false);
    });

    it('правка поля браузера отмечает так же, как правка поля кита', (): void => {
        const f: IFields = fields();
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => false);
        sheet.open(f.root);

        f.input.value = 'a';
        sheet.edit(f.root);

        expect(sheet.marked()).toBe(true);
    });

    it('слово потребителя отмечает, хотя в полях правки не видно, и только в открытой шторке', (): void => {
        const changed: WritableSignal<boolean> = signal<boolean>(true);
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => changed());

        expect(sheet.marked()).toBe(false);
        sheet.open(fields().root);
        expect(sheet.marked()).toBe(true);
        changed.set(false);
        expect(sheet.marked()).toBe(false);
    });

    it('сброс задаёт новую точку отсчёта: очищенные значения — не отметка, возврат к прежним — отметка', (): void => {
        const f: IFields = fields();
        f.kit.set('live');
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => false);
        sheet.open(f.root);

        f.kit.set('');
        sheet.rebase(f.root);
        expect(sheet.marked()).toBe(false);

        f.kit.set('live');
        sheet.edit(f.root);
        expect(sheet.marked()).toBe(true);
    });

    it('смена применённых снаружи снимает отметку и становится точкой отсчёта', (): void => {
        const f: IFields = fields();
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => false);
        sheet.open(f.root);
        f.kit.set('live');
        sheet.edit(f.root);

        f.kit.set('closed');
        sheet.rebase(f.root);
        expect(sheet.marked()).toBe(false);

        sheet.edit(f.root);
        expect(sheet.marked()).toBe(false);
    });

    it('запись проходит один раз за открытие, и закрытие после неё — не отказ', (): void => {
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => false);
        sheet.open(fields().root);

        expect(sheet.take()).toBe(true);
        expect(sheet.take()).toBe(false);
        expect(sheet.close()).toBe(false);
    });

    it('закрытие без записи — отказ, и повторное закрытие ничего не сообщает', (): void => {
        const f: IFields = fields();
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => false);
        sheet.open(f.root);
        f.kit.set('live');
        sheet.edit(f.root);

        expect(sheet.close()).toBe(true);
        expect(sheet.marked()).toBe(false);
        expect(sheet.close()).toBe(false);
    });

    it('новое открытие снова даёт одну запись', (): void => {
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => false);
        sheet.open(fields().root);
        sheet.take();
        sheet.close();

        sheet.open(fields().root);
        expect(sheet.take()).toBe(true);
    });

    it('без открытия правка не отмечает и запись не проходит', (): void => {
        const f: IFields = fields();
        const sheet: RtThreadListFiltersSheet = new RtThreadListFiltersSheet((): boolean => false);
        f.kit.set('live');
        sheet.edit(f.root);

        expect(sheet.marked()).toBe(false);
        expect(sheet.take()).toBe(false);
    });
});
