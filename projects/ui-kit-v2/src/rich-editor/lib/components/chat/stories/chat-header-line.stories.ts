import { Meta, StoryObj } from '@storybook/angular';

import { TestRtChatHeaderLineComponent } from './component/test-rt-chat-header-line.component';

/**
 * Список и разговор рядом: линия под шапками одна, есть подпись под именем или нет. Порог одной
 * колонки ниже 768, поэтому колонки стоят рядом и на планшете.
 */
export default {
    title: 'Organisms/Chat/Header Line',
    component: TestRtChatHeaderLineComponent,
    parameters: { controls: { disable: true }, layout: 'fullscreen' },
} as Meta<TestRtChatHeaderLineComponent>;

type TStory = StoryObj<TestRtChatHeaderLineComponent>;

export const Tablet: TStory = { parameters: { snapshot: { viewport: { width: 768, height: 640 }, fullPage: true } } };

export const Laptop: TStory = { parameters: { snapshot: { viewport: { width: 1080, height: 640 }, fullPage: true } } };

export const Desktop: TStory = { parameters: { snapshot: { viewport: { width: 1440, height: 640 }, fullPage: true } } };
