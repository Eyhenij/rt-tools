/** Что показывает тело окна виджета. Выбирает потребитель: только он знает, есть ли переписка. */
export enum ERtChatWidgetView {
    /** Форма первого письма: переписки ещё нет. */
    Intake = 'intake',
    /** Переписка на `rt-chat`. */
    Conversation = 'conversation',
    /** Переписка не загрузилась: заглушка ошибки и «Попробовать снова». */
    Unavailable = 'unavailable',
}

export namespace IRtChatWidget {
    /** Форма первого письма в том виде, в каком она уходит потребителю. */
    export interface Intake {
        readonly name: string;
        readonly email: string;
        readonly message: string;
    }

    /** Готовый вопрос: в форме ложится в поле сообщения, в переписке уходит выходом `ask`. */
    export interface QuickQuestion {
        readonly id: string | number;
        readonly text: string;
    }

    /**
     * Подписи, которые потребитель может заменить. Не переданная подпись берётся из подписей кита;
     * заголовок и строка о времени ответа — отдельные входы, у строки умолчания нет.
     */
    export interface Labels {
        readonly open: string;
        readonly close: string;
        readonly lead: string;
        readonly quickLead: string;
        readonly name: string;
        readonly nameHint: string;
        readonly email: string;
        readonly emailHint: string;
        readonly message: string;
        readonly messagePlaceholder: string;
        readonly submit: string;
        /** Первое письмо не ушло: сообщение под полями. */
        readonly intakeFailed: string;
        /** Заголовок заглушки «переписка не загрузилась». */
        readonly unavailable: string;
        /** Описание той же заглушки. */
        readonly unavailableHint: string;
        readonly retry: string;
        /** Текст плашки над формой, которая зовёт войти того, кто уже писал. */
        readonly signInLead: string;
        /** Кнопка той же плашки. */
        readonly signIn: string;
    }
}
