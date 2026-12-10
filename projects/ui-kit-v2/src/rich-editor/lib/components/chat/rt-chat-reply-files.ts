import { signal, WritableSignal } from '@angular/core';
import { FormControl } from '@angular/forms';

import { pickedFiles, withAppendedFiles, withoutFileAt } from './rt-chat-files.logic';

/**
 * Вложения поля ответа чата: перетаскивание, выбор и снятие файла.
 *
 * Классическое поле держит файлы в своём контроле формы, поле вида мессенджера и rich-поле —
 * получают выброшенные файлы массивом `dropped`: каждый drop — новый массив, чтобы поле видело
 * каждое перетаскивание. Класс не знает компонента: какое поле стоит, ему говорит вызов.
 */
export class RtChatReplyFiles {
    readonly #files: FormControl<File[]>;

    /** Файлы последнего drop для поля, которое берёт их само. */
    public readonly dropped: WritableSignal<File[] | null> = signal<File[] | null>(null);

    constructor(files: FormControl<File[]>) {
        this.#files = files;
    }

    /** Файлы выброшены в обёртку чата: полю, которое берёт их само, — массивом, иначе — к выбранным. */
    public drop(files: File[], ownField: boolean): void {
        if (files.length === 0) {
            return;
        }
        if (ownField) {
            this.dropped.set([...files]);
            return;
        }
        this.#files.setValue(withAppendedFiles(this.#files.value, files));
    }

    /** Файлы выбраны в окне выбора; значение поля сбрасывается, иначе тот же файл второй раз не даёт `change`. */
    public pick(event: Event, ownField: boolean): void {
        const inputEl: HTMLInputElement = event.target as HTMLInputElement;
        this.drop(pickedFiles(inputEl.files), ownField);
        inputEl.value = '';
    }

    /** Снимает выбранный файл по месту в списке. */
    public remove(index: number): void {
        this.#files.setValue(withoutFileAt(this.#files.value, index));
    }
}
