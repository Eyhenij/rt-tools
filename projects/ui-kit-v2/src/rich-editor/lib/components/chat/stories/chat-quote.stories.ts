import { Meta, StoryObj } from '@storybook/angular';

import { TestRtChatQuoteComponent } from './component/test-rt-chat-quote.component';

/** Цитата в реплике: на какое сообщение она отвечает. */
export default {
    title: 'Organisms/Chat/Quote',
    component: TestRtChatQuoteComponent,
    parameters: { controls: { disable: true }, snapshot: { fullPage: true } },
} as Meta<TestRtChatQuoteComponent>;

/** Цитата и отозванная цитата у входящей и своей реплики, в обоих видах и обеих темах. */
export const BothLooks: StoryObj<TestRtChatQuoteComponent> = {};
