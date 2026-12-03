import { canSendIntake, withQuickQuestion, IRtChatWidgetSendGate } from './rt-chat-widget.logic';
import { IRtChatWidget } from './rt-chat-widget.model';

const OPEN: IRtChatWidgetSendGate = { sending: false, blocked: false };

function intake(overrides: Partial<IRtChatWidget.Intake> = {}): IRtChatWidget.Intake {
    return { name: 'Анна', email: 'anna@example.com', message: 'Сколько стоит?', ...overrides };
}

describe('canSendIntake', (): void => {
    it('SC-UKV-2112 — заполненная форма уходит', (): void => {
        expect(canSendIntake(intake(), OPEN)).toBe(true);
    });

    it('SC-UKV-2112 — неверная почта держит отправку', (): void => {
        expect(canSendIntake(intake({ email: 'anna@example' }), OPEN)).toBe(false);
        expect(canSendIntake(intake({ email: 'anna example.com' }), OPEN)).toBe(false);
    });

    it('SC-UKV-2112 — пустое имя или текст из одних пробелов держат отправку', (): void => {
        expect(canSendIntake(intake({ name: '  ' }), OPEN)).toBe(false);
        expect(canSendIntake(intake({ message: '\n ' }), OPEN)).toBe(false);
    });

    it('SC-UKV-2112 — во время отправки и при закрытой отправке форма не уходит', (): void => {
        expect(canSendIntake(intake(), { sending: true, blocked: false })).toBe(false);
        expect(canSendIntake(intake(), { sending: false, blocked: true })).toBe(false);
    });
});

describe('withQuickQuestion', (): void => {
    it('SC-UKV-2113 — в пустое поле вопрос встаёт целиком', (): void => {
        expect(withQuickQuestion('', 'Сколько стоит?')).toBe('Сколько стоит?');
    });

    it('SC-UKV-2113 — к набранному тексту вопрос встаёт новой строкой', (): void => {
        expect(withQuickQuestion('Здравствуйте!  ', 'Сколько стоит?')).toBe('Здравствуйте!\nСколько стоит?');
    });

    it('SC-UKV-2113 — повторное нажатие не удваивает вопрос', (): void => {
        expect(withQuickQuestion('Здравствуйте!\nСколько стоит?', 'Сколько стоит?')).toBe('Здравствуйте!\nСколько стоит?');
    });
});
