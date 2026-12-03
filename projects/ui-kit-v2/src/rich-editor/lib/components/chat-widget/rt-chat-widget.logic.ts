import { IRtChatWidget } from './rt-chat-widget.model';

/** Почта в форме первого письма: одна «@», без пробелов, непустое имя и точка внутри домена. */
function looksLikeEmail(email: string): boolean {
    const parts: string[] = email.split('@');
    const domain: string = parts[1] ?? '';
    const dot: number = domain.lastIndexOf('.');

    const shaped: boolean = parts.length === 2 && parts[0].length > 0 && !/\s/.test(email);

    return shaped && dot > 0 && dot < domain.length - 1;
}

/** Что держит отправку формы первого письма, кроме самих полей. */
export interface IRtChatWidgetSendGate {
    /** Потребитель уже отправляет письмо. */
    readonly sending: boolean;
    /** Потребитель держит отправку закрытой: например, проверка «я не робот» ещё не пройдена. */
    readonly blocked: boolean;
}

/**
 * Можно ли отправить форму первого письма. Пробелы полем не считаются: письмо без имени или текста
 * потребитель всё равно отклонит, а человек увидит отказ уже после нажатия.
 */
export function canSendIntake(intake: IRtChatWidget.Intake, gate: IRtChatWidgetSendGate): boolean {
    if (gate.sending || gate.blocked) {
        return false;
    }

    return intake.name.trim().length > 0 && intake.message.trim().length > 0 && looksLikeEmail(intake.email.trim());
}

/**
 * Быстрый вопрос в поле сообщения формы: новой строкой после набранного. Вопрос, который уже стоит в
 * поле отдельной строкой, второй раз не дописывается — двойное нажатие не удваивает текст.
 */
export function withQuickQuestion(current: string, question: string): string {
    const asked: string = question.trim();
    const lines: string[] = current.split('\n').map((line: string): string => line.trim());

    if (lines.includes(asked)) {
        return current;
    }

    const kept: string = current.trimEnd();

    return kept ? `${kept}\n${asked}` : asked;
}
