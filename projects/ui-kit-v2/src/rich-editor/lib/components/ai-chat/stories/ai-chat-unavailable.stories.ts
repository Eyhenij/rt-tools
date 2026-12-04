import { Meta, StoryObj } from '@storybook/angular';

import { TestRtAiChatUnavailableComponent } from './component/test-ai-chat-unavailable.component';

/**
 * Нет доступа: приложение назвало причину входом `unavailableNotice`. Поля сообщения, «New
 * conversation», метки «Только чтение», подписи под полем и строки сбоя под вопросом нет, на месте
 * поля — плашка `warning` с причиной. Кадры «Нет доступа» рамки «Сбой вопроса из очереди под
 * вопросом»; контролов нет — каждый кадр своей историей, вход есть на `Playground` чата.
 */
export default {
    title: 'Organisms/Chat/AiChatUnavailable',
    component: TestRtAiChatUnavailableComponent,
    parameters: { controls: { disable: true } },
} as Meta<TestRtAiChatUnavailableComponent>;

type TStory = StoryObj<TestRtAiChatUnavailableComponent>;

/** Светлая тема, панель 420 на 640. */
export const Light: TStory = { args: { part: 'light' }, parameters: { snapshot: { fullPage: true } } };

/** Светлая и тёмная тема рядом. */
export const Themes: TStory = { args: { part: 'themes' } };

/** Телефон, 375: текст плашки переносится, подзаголовок шапки режется многоточием. */
export const Phone: TStory = { args: { part: 'phone' }, parameters: { snapshot: { fullPage: true } } };
