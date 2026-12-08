import { Meta, StoryObj } from '@storybook/angular';

import { TestRtAiChatQuestionFailureComponent } from './component/test-ai-chat-question-failure.component';

/**
 * Сбой под вопросом: вопрос не дошёл до ответа, под пузырём — причина и, если можно, «Спросить ещё
 * раз». Кадры «Сбой вопроса из очереди под вопросом»; контролов нет — каждый кадр своей историей.
 */
export default {
    title: 'Organisms/Chat/AiChatQuestionFailure',
    component: TestRtAiChatQuestionFailureComponent,
    parameters: { controls: { disable: true } },
} as Meta<TestRtAiChatQuestionFailureComponent>;

type TStory = StoryObj<TestRtAiChatQuestionFailureComponent>;

/** Сбой с повтором: причина и «Спросить ещё раз» одной строкой справа. */
export const Retry: TStory = { args: { part: 'retry' }, parameters: { snapshot: { fullPage: true } } };

/** Сбой без повтора: только причина. */
export const Final: TStory = { args: { part: 'final' }, parameters: { snapshot: { fullPage: true } } };

/** Сбой с повтором в светлой и тёмной теме. */
export const Themes: TStory = { args: { part: 'themes' } };

/** Телефон, 375: кнопка уходит на вторую строку вправо, подзаголовок шапки режется многоточием. */
export const Phone: TStory = { args: { part: 'phone' }, parameters: { snapshot: { fullPage: true } } };
