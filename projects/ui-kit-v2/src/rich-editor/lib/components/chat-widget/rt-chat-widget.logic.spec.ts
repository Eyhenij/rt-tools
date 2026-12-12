import { FormControl } from '@angular/forms';

import {
    canSendIntake,
    rtChatWidgetEmail,
    rtChatWidgetNotBlank,
    trimmedIntake,
    withQuickQuestion,
    IRtChatWidgetSendGate,
} from './rt-chat-widget.logic';
import { IRtChatWidget } from './rt-chat-widget.model';

const OPEN: IRtChatWidgetSendGate = { sending: false, blocked: false };

function intake(overrides: Partial<IRtChatWidget.Intake> = {}): IRtChatWidget.Intake {
    return { name: 'Анна', email: 'anna@example.com', message: 'Сколько стоит?', ...overrides };
}

describe('canSendIntake', (): void => {
    it('SC-UKV-2133 — заполненная форма уходит', (): void => {
        expect(canSendIntake(intake(), OPEN)).toBe(true);
    });

    it('SC-UKV-2133 — неверная почта держит отправку', (): void => {
        expect(canSendIntake(intake({ email: 'anna@example' }), OPEN)).toBe(false);
        expect(canSendIntake(intake({ email: 'anna example.com' }), OPEN)).toBe(false);
    });

    it('SC-UKV-2133 — пустое имя или текст из одних пробелов держат отправку', (): void => {
        expect(canSendIntake(intake({ name: '  ' }), OPEN)).toBe(false);
        expect(canSendIntake(intake({ message: '\n ' }), OPEN)).toBe(false);
    });

    it('SC-UKV-2133 — во время отправки и при закрытой отправке форма не уходит', (): void => {
        expect(canSendIntake(intake(), { sending: true, blocked: false })).toBe(false);
        expect(canSendIntake(intake(), { sending: false, blocked: true })).toBe(false);
    });
});

describe('проверки полей формы', (): void => {
    it('SC-UKV-2133 — поле ошибочно ровно тогда, когда из-за него закрыта кнопка', (): void => {
        for (const email of ['anna@example', 'a,b@c.d', 'a;b@c.d', 'anna example.com', 'anna@example.com', ' anna@example.com ']) {
            const fieldValid: boolean = rtChatWidgetEmail(new FormControl<string>(email, { nonNullable: true })) === null;
            expect(fieldValid).toBe(canSendIntake(intake({ email }), OPEN));
        }
        expect(rtChatWidgetNotBlank(new FormControl<string>('  ', { nonNullable: true }))).toEqual({ required: true });
        expect(rtChatWidgetNotBlank(new FormControl<string>('Анна', { nonNullable: true }))).toBeNull();
    });

    it('SC-UKV-2133 — письмо уходит без пробелов по краям полей', (): void => {
        expect(trimmedIntake(intake({ name: ' Анна ', email: 'anna@example.com ', message: ' Привет\n' }))).toEqual(
            intake({ message: 'Привет' })
        );
    });
});

describe('withQuickQuestion', (): void => {
    it('SC-UKV-2134 — в пустое поле вопрос встаёт целиком', (): void => {
        expect(withQuickQuestion('', 'Сколько стоит?')).toBe('Сколько стоит?');
    });

    it('SC-UKV-2134 — к набранному тексту вопрос встаёт новой строкой', (): void => {
        expect(withQuickQuestion('Здравствуйте!  ', 'Сколько стоит?')).toBe('Здравствуйте!\nСколько стоит?');
    });

    it('SC-UKV-2134 — повторное нажатие не удваивает вопрос', (): void => {
        expect(withQuickQuestion('Здравствуйте!\nСколько стоит?', 'Сколько стоит?')).toBe('Здравствуйте!\nСколько стоит?');
    });
});
