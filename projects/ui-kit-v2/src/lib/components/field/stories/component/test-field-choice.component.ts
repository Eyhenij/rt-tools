import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { RtCheckboxComponent } from '../../../checkbox/rt-checkbox.component';
import { RtCounterComponent } from '../../../counter/rt-counter.component';
import { RtRadioButtonComponent } from '../../../radio-button/rt-radio-button.component';
import { RtRadioGroupComponent } from '../../../radio-button/rt-radio-group.component';
import { RtToggleSwitchComponent } from '../../../toggle-switch/rt-toggle-switch.component';
import { RtFieldComponent } from '../../rt-field.component';

/** Контрол, уже тронутый и отвергнутый формой. */
function failing(value: unknown, validator: ValidatorFn): FormControl<unknown> {
    const control: FormControl<unknown> = new FormControl<unknown>(value, validator);
    control.markAsTouched();
    return control;
}

function refused(): ValidationErrors {
    return { refused: true };
}

/**
 * Поля выбора в `rt-field` с входом `choiceState`: флажок, переключатель, счётчик и радиокнопка,
 * отвергнутые формой. Последнее поле — без входа, его вид прежний.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-field-choice',
    templateUrl: './test-field-choice.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // angular
        ReactiveFormsModule,

        // components
        StoryThemesComponent,
        RtFieldComponent,
        RtCheckboxComponent,
        RtToggleSwitchComponent,
        RtCounterComponent,
        RtRadioButtonComponent,
        RtRadioGroupComponent,
    ],
})
export class TestRtFieldChoiceComponent {
    protected readonly texts: Record<string, string> = { refused: 'Этот выбор не подходит', min: 'Не меньше трёх' };
    protected readonly unticked: FormControl<unknown> = failing(false, Validators.requiredTrue);
    protected readonly ticked: FormControl<unknown> = failing(true, refused);
    protected readonly count: FormControl<unknown> = failing(2, Validators.min(3));
    protected readonly unpicked: FormControl<unknown> = failing(null, Validators.required);
    protected readonly picked: FormControl<unknown> = failing('single', refused);
}
