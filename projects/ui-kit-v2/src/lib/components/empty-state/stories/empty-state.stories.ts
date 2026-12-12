import { Meta, StoryObj } from '@storybook/angular';

import { storySnapshotSkip } from '../../../../showcase';
import { TestRtEmptyStateComponent } from './component/test-empty-state.component';

export default {
    title: 'Molecules/EmptyState',
    component: TestRtEmptyStateComponent,
    argTypes: {
        icon: { control: false },
        title: { control: { type: 'text' } },
        description: { control: { type: 'text' } },
        danger: { control: { type: 'boolean' } },
        framed: { control: { type: 'boolean' } },
        dragHint: { control: { type: 'boolean' } },
        action: { control: { type: 'text' } },
    },
} as Meta<TestRtEmptyStateComponent>;

type TStory = StoryObj<TestRtEmptyStateComponent>;

export const Playground: TStory = {
    parameters: storySnapshotSkip('значения по умолчанию уже стоят ячейкой в матрице этого компонента'),
    args: {
        icon: null,
        title: 'Заголовок',
        description: 'Пояснение к полю',
    },
};

/** Вид ошибки: знак цвета danger на подложке danger — так рисуются сбои чата, списка и виджета. */
export const Danger: TStory = {
    parameters: { snapshot: { fullPage: true } },
    args: {
        icon: 'exclamation-circle',
        title: 'Список не загрузился',
        description: 'Проверьте подключение к интернету и попробуйте ещё раз.',
        danger: true,
    },
};

/**
 * Зона загрузки с подсказкой перетаскивания. С мышью заголовок виден; на касании (`pointer: coarse`)
 * он скрыт и остаются значок и кнопка — это проверяется в Safari на симуляторе: снимок грубый
 * указатель не воспроизводит.
 */
export const DragHint: TStory = {
    parameters: { snapshot: { fullPage: true } },
    args: {
        icon: 'cloud-upload',
        title: 'Перетащите изображение сюда или',
        description: null,
        framed: true,
        dragHint: true,
        action: 'Выбрать файл',
    },
};
