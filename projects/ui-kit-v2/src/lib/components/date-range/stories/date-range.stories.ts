import { Args, Meta, moduleMetadata, StoryObj } from '@storybook/angular';

import { storySnapshotSkip } from '../../../../showcase';
import { RtInputComponent } from '../../input/rt-input.component';
import { RtDateRangeComponent } from '../rt-date-range.component';
import { TestRtDateRangeComponent } from './component/test-date-range.component';

export default {
    title: 'Molecules/Forms/DateRange',
    component: TestRtDateRangeComponent,
    argTypes: {
        min: { control: { type: 'text' } },
        max: { control: { type: 'text' } },
    },
} as Meta<TestRtDateRangeComponent>;

type TStory = StoryObj<TestRtDateRangeComponent>;

export const Playground: TStory = {
    parameters: storySnapshotSkip('значения по умолчанию уже стоят ячейкой в матрице этого компонента'),
    args: {
        min: null,
        max: null,
    },
};

/**
 * Поле периода и два поля правее — как в строке отборов: кнопка панели стоит не у правого края окна.
 * На этой истории меряют, что панель не выходит за окно на любой ширине: до 600 px — шторка, уже
 * 860 px — один месяц, шире — два.
 */
export const FieldsToTheRight: TStory = {
    parameters: storySnapshotSkip('закрытое поле уже стоит в матрицах; история нужна для замера открытой панели на разных окнах'),
    decorators: [moduleMetadata({ imports: [RtDateRangeComponent, RtInputComponent] })],
    render: (args: Args): { props: Args; template: string } => ({
        props: args,
        template: `
            <div style="display: flex; gap: 12px; align-items: center">
                <rt-date-range ariaLabel="Период" style="flex: 0 1 22rem" />
                <rt-input ariaLabel="Статус" placeholder="Статус" style="flex: 0 0 150px" />
                <rt-input ariaLabel="Ответственный" placeholder="Ответственный" style="flex: 0 0 150px" />
            </div>
        `,
    }),
};
