import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Meta, StoryObj } from '@storybook/angular';

import { STORY_FIELD_WIDTH } from '../../../../showcase/story-metrics';
import { StoryPresetsComponent } from '../../../../showcase/story-presets.component';
import { RtAutocompleteComponent } from '../../autocomplete/rt-autocomplete.component';
import { RtInputNumberComponent } from '../../input-number/rt-input-number.component';
import { RtMultiselectComponent } from '../../multiselect/rt-multiselect.component';
import { RtSelectComponent } from '../rt-select.component';
import { IRtSelect } from '../rt-select.model';

/**
 * Иконка начала четырёх полей в обоих наборах оформления.
 *
 * Размер и цвет этой иконки задаёт поле, а не приложение: история держит их вид, пока
 * задача RT-3084 переводит их на токены. Подпись над полем стоит, чтобы был виден и её отступ.
 */
@Component({
    selector: 'app-select-start-icon',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [StoryPresetsComponent, RtSelectComponent, RtMultiselectComponent, RtAutocompleteComponent, RtInputNumberComponent],
    template: `
        <app-story-presets caption="Иконка начала поля в обоих наборах">
            <ng-template>
                <div [style.display]="'grid'" [style.gap]="'1rem'" [style.width]="width">
                    <rt-select ariaLabel="Выбор" placeholder="Выберите" floatingLabel="Выбор" iconLeft="search" [options]="options" />
                    <rt-multiselect ariaLabel="Несколько" placeholder="Выберите" iconLeft="search" [options]="options" />
                    <rt-autocomplete ariaLabel="Поиск" placeholder="Найдите" iconLeft="search" />
                    <rt-input-number ariaLabel="Число" placeholder="0" iconLeft="search" />
                </div>
            </ng-template>
        </app-story-presets>
    `,
})
class TestRtSelectStartIconComponent {
    protected readonly width: string = STORY_FIELD_WIDTH;
    protected readonly options: ReadonlyArray<IRtSelect.Option<string>> = [
        { value: 'one', label: 'Первый' },
        { value: 'two', label: 'Второй' },
    ];
}

export default {
    title: 'Molecules/Forms/Select',
    component: TestRtSelectStartIconComponent,
    parameters: {
        controls: { disable: true },
    },
} as Meta<TestRtSelectStartIconComponent>;

/** Иконка начала выбора из списка, мультивыбора, автодополнения и числового поля. */
export const StartIcon: StoryObj<TestRtSelectStartIconComponent> = {};
