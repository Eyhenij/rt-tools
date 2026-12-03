import { ApplicationRef, ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { createRtFixture, hostClasses, qa, textOf } from '../../../testing/rt-kit-testing';
import { TRtTextareaResize, RtTextareaComponent } from './rt-textarea.component';

@Component({
    selector: 'rt-textarea-host',
    template: '<rt-textarea [formControl]="control" />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtTextareaComponent, ReactiveFormsModule],
})
class TextareaHostComponent {
    public readonly control: FormControl<string | null> = new FormControl<string | null>('');
}

/** Контрол создан уже отключённым — форма скажет об этом до первого рендера. */
@Component({
    selector: 'rt-textarea-disabled-host',
    template: '<rt-textarea [formControl]="control" />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtTextareaComponent, ReactiveFormsModule],
})
class TextareaDisabledHostComponent {
    public readonly control: FormControl<string | null> = new FormControl<string | null>({ value: '', disabled: true });
}

function setup(inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtTextareaComponent> {
    return createRtFixture(RtTextareaComponent, inputs);
}

function field<T>(fixture: ComponentFixture<T>): HTMLTextAreaElement {
    return qa(fixture, 'textarea-control')?.nativeElement as HTMLTextAreaElement;
}

function type<T>(fixture: ComponentFixture<T>, text: string): void {
    const node: HTMLTextAreaElement = field(fixture);
    node.value = text;
    node.dispatchEvent(new Event('input'));
    fixture.detectChanges();
}

describe('RtTextareaComponent', (): void => {
    it('несёт свой BEM-блок', (): void => {
        expect(hostClasses(setup())).toContain('rt-textarea');
    });

    it('без входов — три строки высотой', (): void => {
        expect(field(setup()).rows).toBe(3);
    });

    it('число строк задаётся входом и принимает строку из атрибута разметки', (): void => {
        expect(field(setup({ rows: 8 })).rows).toBe(8);
        expect(field(setup({ rows: '5' })).rows).toBe(5);
    });

    it('SC-UKV-961 — вид рамки: по умолчанию обведённое, `fill` выводит класс залитого вида', (): void => {
        expect(hostClasses(setup())).not.toContain('rt-textarea--appearance--fill');
        expect(hostClasses(setup({ appearance: 'fill' }))).toContain('rt-textarea--appearance--fill');
    });

    it('подсказка уезжает на нативное поле', (): void => {
        expect(field(setup({ placeholder: 'Комментарий' })).placeholder).toBe('Комментарий');
    });

    it('SC-UKV-1016 — предел длины уезжает на нативное поле, без него атрибута нет', (): void => {
        expect(field(setup({ maxlength: 200 })).maxLength).toBe(200);
        expect(field(setup({ maxlength: '20' })).getAttribute('maxlength')).toBe('20');
        expect(field(setup()).hasAttribute('maxlength')).toBe(false);
    });

    describe('изменение размера', (): void => {
        it('по умолчанию тянется только по вертикали', (): void => {
            expect(field(setup()).style.resize).toBe('vertical');
        });

        it.each<TRtTextareaResize>(['none', 'vertical'])('режим %s уезжает в стиль поля', (resize: TRtTextareaResize): void => {
            expect(field(setup({ resize })).style.resize).toBe(resize);
        });
    });

    describe('размер', (): void => {
        it('средний размер класса не выводит', (): void => {
            expect(hostClasses(setup()).filter((cls: string): boolean => cls.startsWith('rt-textarea--size'))).toEqual([]);
        });

        it('крайние размеры выводят свой класс', (): void => {
            expect(hostClasses(setup({ size: 'sm' }))).toContain('rt-textarea--size--sm');
            expect(hostClasses(setup({ size: 'lg' }))).toContain('rt-textarea--size--lg');
        });
    });

    describe('крестик очистки', (): void => {
        it('не рисуется даже при значении — в многострочном поле он нетипичен', (): void => {
            // Вход `clearable` наследуется от общей основы полей, но разметка
            // многострочного поля его не использует. Смотрим на любые кнопки, а
            // не на конкретный `qa-dataid`: несуществующий идентификатор давал
            // бы `null` всегда, в том числе после появления крестика.
            const fixture: ComponentFixture<RtTextareaComponent> = setup({ clearable: true });

            type(fixture, 'Длинный текст');

            expect((fixture.nativeElement as HTMLElement).querySelectorAll('button').length).toBe(0);
        });
    });

    describe('только для чтения', (): void => {
        it('собственный вход оставляет поле на месте, но запрещает правку', (): void => {
            const fixture: ComponentFixture<RtTextareaComponent> = setup({ readonly: true });

            expect(field(fixture).readOnly).toBe(true);
            expect(hostClasses(fixture)).toContain('rt-textarea--readonly');
        });

        it('режим от вмещающего поля подменяет контрол плоским текстом', (): void => {
            const fixture: ComponentFixture<RtTextareaComponent> = setup();
            type(fixture, 'Заметка');

            fixture.componentInstance.setReadonly(true);
            fixture.detectChanges();

            expect(qa(fixture, 'textarea-control')).toBeNull();
            expect(textOf(qa(fixture, 'textarea-readonly'))).toBe('Заметка');
        });

        it('пустое значение в плоском виде рисуется прочерком', (): void => {
            const fixture: ComponentFixture<RtTextareaComponent> = setup();

            fixture.componentInstance.setReadonly(true);
            fixture.detectChanges();

            expect(textOf(qa(fixture, 'textarea-readonly'))).toBe('—');
        });
    });

    describe('реактивная форма', (): void => {
        it('значение формы отражается в поле', (): void => {
            const fixture: ComponentFixture<TextareaHostComponent> = createRtFixture(TextareaHostComponent);

            fixture.componentInstance.control.setValue('Текст');
            fixture.detectChanges();

            expect(field(fixture).value).toBe('Текст');
        });

        it('ввод пишет значение в форму', (): void => {
            const fixture: ComponentFixture<TextareaHostComponent> = createRtFixture(TextareaHostComponent);

            type(fixture, 'Ответ');

            expect(fixture.componentInstance.control.value).toBe('Ответ');
        });

        it('уход фокуса помечает контрол тронутым', (): void => {
            const fixture: ComponentFixture<TextareaHostComponent> = createRtFixture(TextareaHostComponent);

            field(fixture).dispatchEvent(new Event('blur'));
            fixture.detectChanges();

            expect(fixture.componentInstance.control.touched).toBe(true);
        });

        it('отключение формой отключает нативное поле', (): void => {
            const fixture: ComponentFixture<TextareaHostComponent> = createRtFixture(TextareaHostComponent);

            fixture.componentInstance.control.disable();
            fixture.detectChanges();

            expect(field(fixture).disabled).toBe(true);
        });

        it('контрол, созданный отключённым, отключён уже на первом рендере', (): void => {
            // Форма зовёт setDisabledState при связывании — раньше, чем поле
            // обновит своё вью. Если вход дозатирает её слово, отключённая
            // форма приезжает к пользователю редактируемой.
            const fixture: ComponentFixture<TextareaDisabledHostComponent> = createRtFixture(TextareaDisabledHostComponent);

            expect(field(fixture).disabled).toBe(true);
        });

        it('включение формы возвращает поле в работу', (): void => {
            const fixture: ComponentFixture<TextareaDisabledHostComponent> = createRtFixture(TextareaDisabledHostComponent);

            fixture.componentInstance.control.enable();
            fixture.detectChanges();

            expect(field(fixture).disabled).toBe(false);
        });
    });

    it('отключение входом тоже доходит до нативного поля', (): void => {
        expect(field(setup({ disabled: true })).disabled).toBe(true);
    });

    describe('рост по тексту', (): void => {
        it('SC-UKV-2122 — `grow="content"` начинает с одной строки, без уголка, с классом роста', (): void => {
            const fixture: ComponentFixture<RtTextareaComponent> = setup({ grow: 'content', rows: 5, resize: 'vertical' });

            expect(field(fixture).rows).toBe(1);
            expect(field(fixture).style.resize).toBe('none');
            expect(hostClasses(fixture)).toContain('rt-textarea--grow--content');
        });

        it('SC-UKV-2122 — в росте по тексту поле пишет себе высоту текста с чертами рамки', (): void => {
            const fixture: ComponentFixture<RtTextareaComponent> = setup({ grow: 'content' });
            const node: HTMLTextAreaElement = field(fixture);
            Object.defineProperty(node, 'scrollHeight', { configurable: true, value: 57 });
            node.style.borderTopWidth = '1px';
            node.style.borderBottomWidth = '1px';

            type(fixture, 'первая\nвторая\nтретья');
            fixture.detectChanges();

            expect(node.style.height).toBe('59px');
        });

        it('SC-UKV-2122 — смена ширины поля пересчитывает высоту: узкое поле переносит больше строк', (): void => {
            const watched: ResizeObserverCallback[] = [];
            const original: unknown = (window as { ResizeObserver?: unknown }).ResizeObserver;
            (window as { ResizeObserver?: unknown }).ResizeObserver = class {
                constructor(callback: ResizeObserverCallback) {
                    watched.push(callback);
                }

                public observe(): void {
                    // запись не нужна: колбэк зовёт тест
                }

                public disconnect(): void {
                    // запись не нужна
                }
            };
            try {
                const fixture: ComponentFixture<RtTextareaComponent> = setup({ grow: 'content' });
                TestBed.inject(ApplicationRef).tick();
                const node: HTMLTextAreaElement = field(fixture);
                node.style.borderTopWidth = '0px';
                node.style.borderBottomWidth = '0px';
                Object.defineProperty(node, 'scrollHeight', { configurable: true, value: 40 });
                expect(node.style.height).not.toBe('40px');

                watched[0]([{ contentRect: { width: 120 } } as ResizeObserverEntry], {} as ResizeObserver);
                TestBed.inject(ApplicationRef).tick();

                expect(node.style.height).toBe('40px');
            } finally {
                (window as { ResizeObserver?: unknown }).ResizeObserver = original;
            }
        });

        it('SC-UKV-2122 — наблюдатель ширины следит за полем в росте и не заводится у `fixed`', (): void => {
            const observed: Element[] = [];
            const original: unknown = (window as { ResizeObserver?: unknown }).ResizeObserver;
            (window as { ResizeObserver?: unknown }).ResizeObserver = class {
                public observe(node: Element): void {
                    observed.push(node);
                }

                public disconnect(): void {
                    // запись не нужна
                }
            };
            try {
                const plain: ComponentFixture<RtTextareaComponent> = setup({ rows: 3 });
                TestBed.inject(ApplicationRef).tick();
                expect(observed).not.toContain(field(plain));

                const grown: ComponentFixture<RtTextareaComponent> = setup({ grow: 'content' });
                TestBed.inject(ApplicationRef).tick();
                expect(observed).toContain(field(grown));
            } finally {
                (window as { ResizeObserver?: unknown }).ResizeObserver = original;
            }
        });

        it('SC-UKV-2123 — поле, вернувшееся к `fixed`, снимает высоту роста', (): void => {
            const fixture: ComponentFixture<RtTextareaComponent> = setup({ grow: 'content', rows: 3 });
            type(fixture, 'текст');
            fixture.componentRef.setInput('grow', 'fixed');
            fixture.detectChanges();

            expect(field(fixture).style.height).toBe('');
            expect(field(fixture).rows).toBe(3);
        });

        it('SC-UKV-2123 — в `fixed` высоту, вытянутую уголком, ввод не сбрасывает', (): void => {
            const fixture: ComponentFixture<RtTextareaComponent> = setup({ rows: 3 });
            field(fixture).style.height = '140px';

            type(fixture, 'новый текст');
            fixture.detectChanges();

            expect(field(fixture).style.height).toBe('140px');
        });

        it('SC-UKV-2123 — по умолчанию поле прежнее: строки и уголок по входам, высоту не пишет', (): void => {
            const fixture: ComponentFixture<RtTextareaComponent> = setup({ rows: 4 });

            type(fixture, 'текст');

            expect(field(fixture).rows).toBe(4);
            expect(field(fixture).style.resize).toBe('vertical');
            expect(field(fixture).style.height).toBe('');
            expect(hostClasses(fixture)).not.toContain('rt-textarea--grow--content');
        });
    });
});
