import { Meta, StoryObj } from '@storybook/angular';

import { ETestChatWidgetState, ETestChatWidgetWidth, TestRtChatWidgetComponent } from './component/test-chat-widget.component';

/** Окно снимка настольной ширины макета. */
const DESKTOP: Readonly<{ width: number; height: number }> = { width: 1440, height: 900 };

/**
 * Виджет чата поддержки по набору «Chat Widget» макета: шестнадцать состояний и три ширины.
 * Кадр — страница своей ширины, виджет в её правом нижнем углу; уже 1080 открытое окно во весь экран, тело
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
        launcher: { control: 'boolean' },
        glyph: { control: 'text' },
    },
    parameters: { layout: 'fullscreen', snapshot: { fullPage: true, viewport: DESKTOP } },
} as Meta<TestRtChatWidgetComponent>;

type TStory = StoryObj<TestRtChatWidgetComponent>;

/** Окно снимка по ширине макета: кадр занимает холст, и его размер задаёт окно, а не кадр. */
const TABLET: TStory['parameters'] = { snapshot: { fullPage: true, viewport: { width: 768, height: 1024 } } };
const PHONE: TStory['parameters'] = { snapshot: { fullPage: true, viewport: { width: 375, height: 812 } } };

/** Состояние и ширина — контролами. */
export const Playground: TStory = { args: { state: ETestChatWidgetState.Conversation, width: ETestChatWidgetWidth.Desktop } };

export const Collapsed: TStory = { args: { state: ETestChatWidgetState.Collapsed } };

export const CollapsedUnread: TStory = { args: { state: ETestChatWidgetState.CollapsedUnread } };

export const Intake: TStory = { args: { state: ETestChatWidgetState.Intake } };

type TPlay = (context: { canvasElement: HTMLElement }) => Promise<void>;

/** Что человек уже набрал в форме, когда письмо не ушло. */
const TYPED: Readonly<Record<string, string>> = {
    'chat-widget-name': 'Анна',
    'chat-widget-email': 'anna@example.com',
    'chat-widget-message': 'Здравствуйте! Сколько стоит подключение второго канала?',
};

/** Поля формы заполняются, как их заполнил бы человек: сбой письма оставляет набранное на месте. */
const fillIntake: TPlay = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
    for (const [qaId, value] of Object.entries(TYPED)) {
        const field: HTMLInputElement | HTMLTextAreaElement | null = canvasElement.querySelector<HTMLInputElement | HTMLTextAreaElement>(
            `[qa-dataid="${qaId}"] input, [qa-dataid="${qaId}"] textarea`
        );
        if (field === null) {
            throw new Error(`Поле ${qaId} не найдено: форма не нарисована`);
        }
        field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
    }
};

/** Письмо уходит: набранное остаётся в полях, кнопка ждёт ответа. */
export const IntakeSending: TStory = { args: { state: ETestChatWidgetState.IntakeSending }, play: fillIntake };

/** Первое письмо не ушло: сообщение danger под полями, набранный текст остаётся. */
export const IntakeFailed: TStory = { args: { state: ETestChatWidgetState.IntakeFailed }, play: fillIntake };

/** Первое письмо не ушло на планшете: окно во весь экран, поля колонкой 560. */
export const TabletIntakeFailed: TStory = {
    parameters: TABLET,
    args: { state: ETestChatWidgetState.IntakeFailed, width: ETestChatWidgetWidth.Tablet },
    play: fillIntake,
};

/** Первое письмо не ушло на телефоне: окно во весь экран. */
export const PhoneIntakeFailed: TStory = {
    parameters: PHONE,
    args: { state: ETestChatWidgetState.IntakeFailed, width: ETestChatWidgetWidth.Phone },
    play: fillIntake,
};

/** Проверка «я не робот» под заполненной формой. */
export const Captcha: TStory = { args: { state: ETestChatWidgetState.Captcha }, play: fillIntake };

/** Проверка не загрузилась: сообщение danger под заполненной формой. */
export const CaptchaFailed: TStory = { args: { state: ETestChatWidgetState.CaptchaFailed }, play: fillIntake };

export const Loading: TStory = { args: { state: ETestChatWidgetState.Loading } };

export const Empty: TStory = { args: { state: ETestChatWidgetState.Empty } };

export const Conversation: TStory = { args: { state: ETestChatWidgetState.Conversation } };

export const SendFailed: TStory = { args: { state: ETestChatWidgetState.SendFailed } };

export const Unavailable: TStory = { args: { state: ETestChatWidgetState.Unavailable } };

/** Форма на планшете: окно во весь экран, поля колонкой 560 по центру. */
export const TabletIntake: TStory = {
    parameters: TABLET,
    args: { state: ETestChatWidgetState.Intake, width: ETestChatWidgetWidth.Tablet },
};

/** Переписка на планшете: шапка во всю ширину, лента и поле ответа колонкой 560. */
export const TabletConversation: TStory = {
    parameters: TABLET,
    args: { state: ETestChatWidgetState.Conversation, width: ETestChatWidgetWidth.Tablet },
};

/** Переписка не загрузилась на планшете: заглушка ошибки по центру. */
export const TabletUnavailable: TStory = {
    parameters: TABLET,
    args: { state: ETestChatWidgetState.Unavailable, width: ETestChatWidgetWidth.Tablet },
};

/** Телефон, окно закрыто: кнопка видна. */
export const PhoneCollapsed: TStory = {
    parameters: PHONE,
    args: { state: ETestChatWidgetState.CollapsedUnread, width: ETestChatWidgetWidth.Phone },
};

/** Телефон, переписка: окно во весь экран, кнопка спрятана. */
export const PhoneConversation: TStory = {
    parameters: PHONE,
    args: { state: ETestChatWidgetState.Conversation, width: ETestChatWidgetWidth.Phone },
};

/** Телефон, форма во весь экран. */
export const PhoneIntake: TStory = { parameters: PHONE, args: { state: ETestChatWidgetState.Intake, width: ETestChatWidgetWidth.Phone } };

/** Телефон, переписка не загрузилась: заглушка ошибки во весь экран. */
export const PhoneUnavailable: TStory = {
    parameters: PHONE,
    args: { state: ETestChatWidgetState.Unavailable, width: ETestChatWidgetWidth.Phone },
};

/** Плашка «Войти» над формой: человек уже писал и может войти. */
export const SignIn: TStory = { args: { state: ETestChatWidgetState.SignIn } };

export const TabletSignIn: TStory = {
    parameters: TABLET,
    args: { state: ETestChatWidgetState.SignIn, width: ETestChatWidgetWidth.Tablet },
};

export const PhoneSignIn: TStory = {
    parameters: PHONE,
    args: { state: ETestChatWidgetState.SignIn, width: ETestChatWidgetWidth.Phone },
};

/** Человек вошёл: формы нет, на её месте разговор. */
export const SignedIn: TStory = { args: { state: ETestChatWidgetState.SignedIn } };

/** Вошедший ещё не писал: лента пустая, поле сообщения стоит сразу. */
export const SignedInEmpty: TStory = { args: { state: ETestChatWidgetState.SignedInEmpty } };

export const TabletSignedIn: TStory = {
    parameters: TABLET,
    args: { state: ETestChatWidgetState.SignedIn, width: ETestChatWidgetWidth.Tablet },
};

export const PhoneSignedIn: TStory = {
    parameters: PHONE,
    args: { state: ETestChatWidgetState.SignedIn, width: ETestChatWidgetWidth.Phone },
};

/** Почта не подтверждена: плашка над перепиской, писать можно. */
export const ConfirmEmail: TStory = { args: { state: ETestChatWidgetState.ConfirmEmail } };

export const TabletConfirmEmail: TStory = {
    parameters: TABLET,
    args: { state: ETestChatWidgetState.ConfirmEmail, width: ETestChatWidgetWidth.Tablet },
};

export const PhoneConfirmEmail: TStory = {
    parameters: PHONE,
    args: { state: ETestChatWidgetState.ConfirmEmail, width: ETestChatWidgetWidth.Phone },
};

/** Кнопка в углу выключена: окно стоит у нижнего края, открывает его страница. */
export const WithoutLauncher: TStory = { args: { state: ETestChatWidgetState.Conversation, launcher: false } };

/** Свой значок в шапке открытого окна. */
export const OwnGlyph: TStory = { args: { state: ETestChatWidgetState.Conversation, glyph: 'ico-support' } };

/** Свой значок на закрытой кнопке. */
export const OwnGlyphCollapsed: TStory = { args: { state: ETestChatWidgetState.Collapsed, glyph: 'ico-support' } };

/** Открытая переписка в своём и материальном наборах оформления: окрас окна, шапки и пузырей. */
export const Presets: TStory = { args: { part: 'presets', state: ETestChatWidgetState.Conversation } };
