import { Meta, StoryObj } from '@storybook/angular';

import { ETestChatWidgetState, ETestChatWidgetWidth, TestRtChatWidgetComponent } from './component/test-chat-widget.component';

/**
 * Виджет чата поддержки по набору «Chat Widget» макета: двенадцать состояний и три ширины. Кадр —
 * страница своей ширины, виджет в её правом нижнем углу; уже 1080 открытое окно во весь экран, тело
 * колонкой не шире 560 по центру.
 */
export default {
    title: 'Organisms/Chat/Chat Widget',
    component: TestRtChatWidgetComponent,
    argTypes: {
        state: { control: 'select', options: Object.values(ETestChatWidgetState) },
        width: {
            control: 'select',
            options: [ETestChatWidgetWidth.Desktop, ETestChatWidgetWidth.Tablet, ETestChatWidgetWidth.Phone],
        },
    },
    parameters: { snapshot: { fullPage: true } },
} as Meta<TestRtChatWidgetComponent>;

type TStory = StoryObj<TestRtChatWidgetComponent>;

/** Состояние и ширина — контролами. */
export const Playground: TStory = { args: { state: ETestChatWidgetState.Conversation, width: ETestChatWidgetWidth.Desktop } };

export const Collapsed: TStory = { args: { state: ETestChatWidgetState.Collapsed } };

export const CollapsedUnread: TStory = { args: { state: ETestChatWidgetState.CollapsedUnread } };

export const Intake: TStory = { args: { state: ETestChatWidgetState.Intake } };

export const IntakeSending: TStory = { args: { state: ETestChatWidgetState.IntakeSending } };

/** Первое письмо не ушло: сообщение danger под полями, поля и вопрос остаются. */
export const IntakeFailed: TStory = { args: { state: ETestChatWidgetState.IntakeFailed } };

export const Captcha: TStory = { args: { state: ETestChatWidgetState.Captcha } };

export const CaptchaFailed: TStory = { args: { state: ETestChatWidgetState.CaptchaFailed } };

export const Loading: TStory = { args: { state: ETestChatWidgetState.Loading } };

export const Empty: TStory = { args: { state: ETestChatWidgetState.Empty } };

export const Conversation: TStory = { args: { state: ETestChatWidgetState.Conversation } };

export const SendFailed: TStory = { args: { state: ETestChatWidgetState.SendFailed } };

export const Unavailable: TStory = { args: { state: ETestChatWidgetState.Unavailable } };

/** Форма на планшете: окно во весь экран, поля колонкой 560 по центру. */
export const TabletIntake: TStory = { args: { state: ETestChatWidgetState.Intake, width: ETestChatWidgetWidth.Tablet } };

/** Переписка на планшете: шапка во всю ширину, лента и поле ответа колонкой 560. */
export const TabletConversation: TStory = { args: { state: ETestChatWidgetState.Conversation, width: ETestChatWidgetWidth.Tablet } };

/** Переписка не загрузилась на планшете: заглушка ошибки по центру. */
export const TabletUnavailable: TStory = { args: { state: ETestChatWidgetState.Unavailable, width: ETestChatWidgetWidth.Tablet } };

/** Телефон, окно закрыто: кнопка видна. */
export const PhoneCollapsed: TStory = { args: { state: ETestChatWidgetState.CollapsedUnread, width: ETestChatWidgetWidth.Phone } };

/** Телефон, переписка: окно во весь экран, кнопка спрятана. */
export const PhoneConversation: TStory = { args: { state: ETestChatWidgetState.Conversation, width: ETestChatWidgetWidth.Phone } };

/** Телефон, форма во весь экран. */
export const PhoneIntake: TStory = { args: { state: ETestChatWidgetState.Intake, width: ETestChatWidgetWidth.Phone } };

/** Телефон, переписка не загрузилась: заглушка ошибки во весь экран. */
export const PhoneUnavailable: TStory = { args: { state: ETestChatWidgetState.Unavailable, width: ETestChatWidgetWidth.Phone } };

/** Открытая переписка в своём и материальном наборах оформления: окрас окна, шапки и пузырей. */
export const Presets: TStory = { args: { part: 'presets', state: ETestChatWidgetState.Conversation } };
