/**
 * Модель `<rt-ai-prompt-input>`: один корневой неймспейс с префиксом `I`.
 */
export namespace IRtAiPromptInput {
    /** Отправка: текст вопроса и приложенные файлы. */
    export interface SubmitPayload {
        text: string;
        files: File[];
    }

    /** Где стоит подсказка: под полем или над ним. */
    export type HintPosition = 'below' | 'above';

    /** Кнопка строки действий, которую нажали: что она открывает, решает приложение. */
    export type Control = 'model' | 'effort' | 'mode';

    /** Вопрос в очереди: идентификатор приложения и текст. */
    export interface QueueItem {
        readonly id: string;
        readonly text: string;
    }

    /** Правка вопроса очереди: идентификатор и новый текст, обрезанный по краям. */
    export interface QueueEdit {
        readonly id: string;
        readonly text: string;
    }
}
