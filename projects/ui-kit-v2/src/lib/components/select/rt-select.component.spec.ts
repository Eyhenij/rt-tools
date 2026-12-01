import { getDebugNode, signal, ChangeDetectionStrategy, Component, WritableSignal } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { join } from 'node:path';

import * as sass from 'sass';

import { createRtFixture, el, hostClasses, qa, setInputs, textOf } from '../../../testing/rt-kit-testing';
import { RtSelectTriggerDirective } from './rt-select-trigger.directive';
import { RtSelectComponent } from './rt-select.component';
import { IRtSelect } from './rt-select.model';

const OPTIONS: ReadonlyArray<IRtSelect.Option<string>> = [
    { label: 'Москва', value: 'msk' },
    { label: 'Минск', value: 'msq' },
    { label: 'Казань', value: 'kzn', disabled: true },
];

/** Панель списка живёт в оверлее CDK — ищем её в документе. */
function options(): HTMLElement[] {
    return Array.from(document.querySelectorAll('[qa-dataid="select-option"]'));
}

/**
 * Правило панели из собранных стилей семьи. Стили компонента в спеку не приезжают, а предел высоты
 * по умолчанию живёт только в них: без него длинный список уходил за нижний край экрана, и ни один
 * тест этого не видел.
 */
function panelRule(): string {
    const css: string = sass.compile(join(__dirname, 'rt-select.component.scss')).css;
    const at: number = css.search(/\.rt-select__panel \{/);

    return at < 0 ? '' : css.slice(at, css.indexOf('}', at));
}

function panel(): HTMLElement | null {
    return document.querySelector('[qa-dataid="select-panel"]');
}

@Component({
    selector: 'rt-select-host',
    template: '<rt-select [formControl]="control" [options]="opts" placeholder="Город" />',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtSelectComponent, ReactiveFormsModule],
})
class SelectHostComponent {
    public readonly control: FormControl<string | null> = new FormControl<string | null>(null);
    public readonly opts: ReadonlyArray<IRtSelect.Option<string>> = OPTIONS;
}

/**
 * Хозяин со своей разметкой указателя: проекция содержимого без хозяина не работает, а
 * `createRtFixture` поднимает компонент напрямую.
 */
@Component({
    selector: 'rt-select-trigger-host',
    template: `
        <rt-select [options]="opts" [disabled]="off()">
            <ng-template rtSelectTrigger let-state>
                <span qa-dataid="own-trigger" [attr.data-open]="state.isOpen" [attr.data-off]="state.isDisabled">
                    {{ state.label || 'ничего' }}
                </span>
            </ng-template>
        </rt-select>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtSelectComponent, RtSelectTriggerDirective],
})
class SelectTriggerHostComponent {
    public readonly opts: ReadonlyArray<IRtSelect.Option<string>> = OPTIONS;
    public readonly off: WritableSignal<boolean> = signal<boolean>(false);
}

function ownTrigger(fixture: ComponentFixture<SelectTriggerHostComponent>): HTMLElement | null {
    return fixture.nativeElement.querySelector('[qa-dataid="own-trigger"]');
}

function hostButton(fixture: ComponentFixture<SelectTriggerHostComponent>): HTMLButtonElement {
    return fixture.nativeElement.querySelector('[qa-dataid="select-trigger"]') as HTMLButtonElement;
}

function setup(inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtSelectComponent<string>> {
    return createRtFixture(RtSelectComponent<string>, { options: OPTIONS, ...inputs });
}

function trigger<T>(fixture: ComponentFixture<T>): HTMLButtonElement {
    return qa(fixture, 'select-trigger')?.nativeElement as HTMLButtonElement;
}

function open<T>(fixture: ComponentFixture<T>): void {
    trigger(fixture).click();
    fixture.detectChanges();
}

function key<T>(fixture: ComponentFixture<T>, name: string): void {
    trigger(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
    fixture.detectChanges();
}

describe('RtSelectComponent', (): void => {
    it('несёт свой BEM-блок', (): void => {
        expect(hostClasses(setup())).toContain('rt-select');
    });

    it('без значения показывает подсказку вместо подписи', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ placeholder: 'Город' });

        expect(textOf(qa(fixture, 'select-label'))).toBe('Город');
    });

    describe('открытие', (): void => {
        it('клик по триггеру раскрывает список', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();

            open(fixture);

            expect(options().length).toBe(3);
            expect(hostClasses(fixture)).toContain('rt-select--open');
        });

        it('состояние раскрытия объявлено скринридеру', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();

            expect(trigger(fixture).getAttribute('aria-expanded')).toBe('false');

            open(fixture);

            expect(trigger(fixture).getAttribute('aria-expanded')).toBe('true');
            expect(panel()?.getAttribute('role')).toBe('listbox');
        });

        it('SC-UKV-179: без назначенного предела панель берёт предел кита из стилей, а не строкой', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();

            open(fixture);

            expect(panel()?.style.getPropertyValue('--rt-select-panel-max-height')).toBe('');
            expect(panelRule()).toContain('--rt-select-panel-max-height: var(--rt-input-panel-max-height);');
            expect(panelRule()).toContain('max-height: var(--rt-select-panel-max-height);');
            expect(panelRule()).toContain('overflow-y: auto;');
        });

        it('SC-UKV-179: `none` снимает предел кита для короткого списка', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ panelMaxHeight: 'none' });

            open(fixture);

            expect(panel()?.style.getPropertyValue('--rt-select-panel-max-height')).toBe('none');
        });

        it('SC-UKV-179: назначенный предел ложится на саму панель', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ panelMaxHeight: '20rem' });

            open(fixture);

            expect(panel()?.style.getPropertyValue('--rt-select-panel-max-height')).toBe('20rem');
        });

        it('отключённый список не раскрывается', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ disabled: true });

            open(fixture);

            expect(options().length).toBe(0);
        });

        it('пустой набор опций даёт строку «вариантов нет»', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ options: [] });

            open(fixture);

            expect(document.querySelector('[qa-dataid="select-empty"]')?.textContent?.trim()).toBe('No options');
        });
    });

    describe('выбор', (): void => {
        it('клик по опции ставит значение и закрывает список', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            open(fixture);

            options()[0].click();
            fixture.detectChanges();

            expect(textOf(qa(fixture, 'select-label'))).toBe('Москва');
            expect(panel()).toBeNull();
        });

        it('поднимает отдельное событие выбора помимо записи в форму', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            const picks: string[] = [];
            fixture.componentInstance.selectionChange.subscribe((value: string | null): void => {
                picks.push(value ?? 'null');
            });
            open(fixture);

            options()[1].click();
            fixture.detectChanges();

            expect(picks).toEqual(['msq']);
        });

        it('отключённая опция не выбирается', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            open(fixture);

            options()[2].click();
            fixture.detectChanges();

            expect(textOf(qa(fixture, 'select-label'))).toBe('');
            expect(panel()).not.toBeNull();
        });

        it('выбранная опция помечена и для стилей, и для скринридера', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            open(fixture);
            options()[0].click();
            fixture.detectChanges();
            open(fixture);

            expect(options()[0].getAttribute('aria-selected')).toBe('true');
            expect(options()[0].classList.contains('rt-select__option--selected')).toBe(true);
        });

        it('SC-UKV-370 — у выбранной опции есть галочка, у остальных нет', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            open(fixture);
            options()[1].click();
            fixture.detectChanges();
            open(fixture);

            expect(options()[1].querySelector('rt-icon[name="check"]')).not.toBeNull();
            expect(options()[0].querySelector('rt-icon[name="check"]')).toBeNull();
        });
    });

    describe('клавиатура', (): void => {
        it('стрелка вниз раскрывает список и подсвечивает первую опцию', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();

            key(fixture, 'ArrowDown');

            expect(options()[0].classList.contains('rt-select__option--active')).toBe(true);
        });

        it('стрелки перешагивают через отключённую опцию', (): void => {
            // Третья опция отключена, поэтому со второй вниз попадаем обратно
            // на первую, а не застреваем.
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            key(fixture, 'ArrowDown');
            key(fixture, 'ArrowDown');

            key(fixture, 'ArrowDown');

            expect(options()[0].classList.contains('rt-select__option--active')).toBe(true);
        });

        it('Enter выбирает подсвеченную опцию', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            key(fixture, 'ArrowDown');

            key(fixture, 'Enter');

            expect(textOf(qa(fixture, 'select-label'))).toBe('Москва');
        });

        it('Escape закрывает список без выбора', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            key(fixture, 'ArrowDown');

            key(fixture, 'Escape');

            expect(panel()).toBeNull();
            expect(textOf(qa(fixture, 'select-label'))).toBe('');
        });

        it('подсвеченная опция называется скринридеру ссылкой на её идентификатор', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();

            key(fixture, 'ArrowDown');

            expect(trigger(fixture).getAttribute('aria-activedescendant')).toBe(options()[0].id);
        });
    });

    describe('фильтр', (): void => {
        it('без входа поля поиска нет', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();

            open(fixture);

            expect(document.querySelector('[qa-dataid="select-filter"]')).toBeNull();
        });

        it('появляется по входу и подписан переведённой подсказкой', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ filter: true });

            open(fixture);

            const search: HTMLInputElement | null = document.querySelector('[qa-dataid="select-filter"] input');
            expect(search?.placeholder).toBe('Search');
        });

        it('SC-UKV-406 — поле поиска несёт лупу слева', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ filter: true });

            open(fixture);

            const icon: Element | null = document.querySelector('[qa-dataid="select-filter"] rt-icon');
            expect(icon?.classList).toContain('rt-input__icon-left');
            expect((getDebugNode(icon)?.componentInstance as { name: () => string }).name()).toBe('ico-search');
        });

        it('оставляет только совпадающие опции', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ filter: true });
            open(fixture);
            const search: HTMLInputElement = document.querySelector('[qa-dataid="select-filter"] input') as HTMLInputElement;

            search.value = 'мин';
            search.dispatchEvent(new Event('input'));
            fixture.detectChanges();

            expect(options().length).toBe(1);
            expect(options()[0].textContent?.trim()).toBe('Минск');
        });
    });

    describe('очистка', (): void => {
        it('крестика нет, пока ничего не выбрано', (): void => {
            expect(el(setup(), '[qa-dataid^="select-clear"]')).toBeNull();
        });

        it('крестик сбрасывает значение и сообщает об этом отдельным событием', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ placeholder: 'Город' });
            const picks: (string | null)[] = [];
            open(fixture);
            options()[0].click();
            fixture.detectChanges();
            fixture.componentInstance.selectionChange.subscribe((value: string | null): void => {
                picks.push(value);
            });

            el(fixture, '[qa-dataid="select-clear-inline"] button')?.nativeElement.click();
            fixture.detectChanges();

            expect(textOf(qa(fixture, 'select-label'))).toBe('Город');
            expect(picks).toEqual([null]);
        });
    });

    describe('реактивная форма', (): void => {
        it('значение формы показывается подписью выбранной опции', (): void => {
            const fixture: ComponentFixture<SelectHostComponent> = createRtFixture(SelectHostComponent);

            fixture.componentInstance.control.setValue('msq');
            fixture.detectChanges();

            expect(textOf(qa(fixture, 'select-label'))).toBe('Минск');
        });

        it('выбор пишет значение в форму', (): void => {
            const fixture: ComponentFixture<SelectHostComponent> = createRtFixture(SelectHostComponent);
            open(fixture);

            options()[0].click();
            fixture.detectChanges();

            expect(fixture.componentInstance.control.value).toBe('msk');
        });

        it('закрытие списка помечает контрол тронутым', (): void => {
            const fixture: ComponentFixture<SelectHostComponent> = createRtFixture(SelectHostComponent);
            open(fixture);

            trigger(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            fixture.detectChanges();

            expect(fixture.componentInstance.control.touched).toBe(true);
        });

        it('отключение формой закрывает уже раскрытый список', (): void => {
            // Иначе панель осталась бы висеть над контролом, которым уже нельзя
            // пользоваться.
            const fixture: ComponentFixture<SelectHostComponent> = createRtFixture(SelectHostComponent);
            open(fixture);

            fixture.componentInstance.control.disable();
            fixture.detectChanges();

            expect(panel()).toBeNull();
        });
    });

    describe('режим только для чтения', (): void => {
        it('подменяет контрол плоским текстом выбранной подписи', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
            open(fixture);
            options()[0].click();
            fixture.detectChanges();

            fixture.componentInstance.setReadonly(true);
            fixture.detectChanges();

            expect(textOf(qa(fixture, 'select-readonly'))).toBe('Москва');
        });

        it('без значения рисуется прочерк', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup();

            fixture.componentInstance.setReadonly(true);
            fixture.detectChanges();

            expect(textOf(qa(fixture, 'select-readonly'))).toBe('—');
        });
    });

    describe('свой указатель', (): void => {
        it('SC-UKV-157 — без объявленного указателя рисует свой', (): void => {
            const fixture: ComponentFixture<RtSelectComponent<string>> = setup({ placeholder: 'Город' });

            expect(qa(fixture, 'select-label')).not.toBeNull();
            expect(el(fixture, '[qa-dataid="select-trigger"] rt-icon[name="chevron-down"]')).not.toBeNull();
        });

        it('SC-UKV-158 — объявленный указатель рисуется вместо зашитого', (): void => {
            const fixture: ComponentFixture<SelectTriggerHostComponent> = createRtFixture(SelectTriggerHostComponent);

            expect(ownTrigger(fixture)).not.toBeNull();
            expect(qa(fixture, 'select-label')).toBeNull();
            expect(el(fixture, '[qa-dataid="select-trigger"] rt-icon[name="chevron-down"]')).toBeNull();
        });

        it('SC-UKV-159 — поведение осталось на кнопке кита', (): void => {
            const fixture: ComponentFixture<SelectTriggerHostComponent> = createRtFixture(SelectTriggerHostComponent);
            const button: HTMLButtonElement = hostButton(fixture);

            expect(button.contains(ownTrigger(fixture))).toBe(true);
            expect(button.getAttribute('aria-haspopup')).toBe('listbox');

            button.click();
            fixture.detectChanges();

            expect(options().length).toBe(3);
        });

        it('SC-UKV-160 — обстановка говорит разметке, что список раскрыт', (): void => {
            const fixture: ComponentFixture<SelectTriggerHostComponent> = createRtFixture(SelectTriggerHostComponent);

            expect(ownTrigger(fixture)?.getAttribute('data-open')).toBe('false');

            hostButton(fixture).click();
            fixture.detectChanges();

            expect(ownTrigger(fixture)?.getAttribute('data-open')).toBe('true');
        });

        it('SC-UKV-161 — обстановка говорит разметке, что выбрано', (): void => {
            const fixture: ComponentFixture<SelectTriggerHostComponent> = createRtFixture(SelectTriggerHostComponent);

            expect(textOf(ownTrigger(fixture))).toBe('ничего');

            hostButton(fixture).click();
            fixture.detectChanges();
            options()[0].click();
            fixture.detectChanges();

            expect(textOf(ownTrigger(fixture))).toBe('Москва');
        });

        it('SC-UKV-164 — с объявленным указателем полевой вид кнопки снят', (): void => {
            const own: ComponentFixture<SelectTriggerHostComponent> = createRtFixture(SelectTriggerHostComponent);
            const plain: ComponentFixture<RtSelectComponent<string>> = setup();

            expect(hostButton(own).classList).toContain('rt-select__trigger--own');
            expect(qa(plain, 'select-trigger')?.nativeElement.classList).not.toContain('rt-select__trigger--own');
        });

        it('SC-UKV-162 — обстановка говорит разметке, что выбор отключён', (): void => {
            const fixture: ComponentFixture<SelectTriggerHostComponent> = createRtFixture(SelectTriggerHostComponent);

            fixture.componentInstance.off.set(true);
            fixture.detectChanges();

            expect(ownTrigger(fixture)?.getAttribute('data-off')).toBe('true');
            expect(hostButton(fixture).disabled).toBe(true);
        });
    });

    it('смена набора опций перерисовывает подпись выбранного значения', (): void => {
        const fixture: ComponentFixture<RtSelectComponent<string>> = setup();
        open(fixture);
        options()[0].click();
        fixture.detectChanges();

        setInputs(fixture, { options: [{ label: 'Москва (обн.)', value: 'msk' }] });
        fixture.detectChanges();

        expect(textOf(qa(fixture, 'select-label'))).toBe('Москва (обн.)');
    });
});
