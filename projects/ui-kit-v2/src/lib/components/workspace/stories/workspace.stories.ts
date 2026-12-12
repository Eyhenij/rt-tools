import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';

import { storySnapshotSkip, storyWidthAtMost } from '../../../../showcase';
import { TestRtWorkspaceMatrixComponent } from './component/test-workspace-matrix.component';
import { TestRtWorkspaceComponent } from './component/test-workspace.component';

export default {
    title: 'Organisms/Workspace/Workspace',
    component: TestRtWorkspaceComponent,
    argTypes: {
        storageKey: { control: { type: 'text' } },
        hasActive: { control: { type: 'boolean' } },
        listMinWidth: { control: { type: 'number' } },
        listMaxWidth: { control: { type: 'number' } },
        listDefaultWidth: { control: { type: 'number' } },
        asideMinWidth: { control: { type: 'number' } },
        asideMaxWidth: { control: { type: 'number' } },
        asideDefaultWidth: { control: { type: 'number' } },
        centerMinWidth: { control: { type: 'number' } },
    },
} as Meta<TestRtWorkspaceComponent>;

type TStory = StoryObj<TestRtWorkspaceComponent>;

export const Playground: TStory = {
    parameters: storySnapshotSkip(
        'обёртка не заполняет ни одной зоны, и в кадре только разделители колонок; пустой показ покрытием не считается, наполнение — волна покрытия составных компонентов'
    ),
    args: {
        storageKey: null,
        hasActive: false,
        listMinWidth: 240,
        listMaxWidth: 480,
        listDefaultWidth: 320,
        asideMinWidth: 280,
        asideMaxWidth: 560,
        asideDefaultWidth: 360,
        centerMinWidth: 360,
    },
};

/**
 * Фон рабочего стола у карточек: подложка страницы и белый `surface` рядом. Кадры 1080 и 768 —
 * пороги стола; уже 768 карточки плоские, это снимает кадр телефона у истории порога.
 */
export const Surface: TStory = {
    parameters: { controls: { disable: true }, snapshot: { widths: [storyWidthAtMost(1080), storyWidthAtMost(768)] } },
    decorators: [moduleMetadata({ imports: [TestRtWorkspaceMatrixComponent] })],
    render: (): { template: string } => ({ template: `<app-workspace-matrix part="surface" />` }),
};
