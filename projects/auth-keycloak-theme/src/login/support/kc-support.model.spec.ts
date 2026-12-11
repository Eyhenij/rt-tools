import { conversationAnswer, messageAnswer } from '../../testing/kc-support-service';
import {
    conversationOf,
    EKcSupportDelivery,
    EKcSupportRefusal,
    IKcSupport,
    newsOf,
    supportRefusalOf,
    supportUnreadOf,
    withFresh,
} from './kc-support.model';

function messageOf(id: string, createdAt: string, more: Partial<IKcSupport.Message> = {}): IKcSupport.Message {
    return { id, fromSupport: false, text: id, createdAt, delivery: EKcSupportDelivery.Sent, ...more };
}

describe('the model of the support chat', () => {
    it('SC-AUTH-154 — a conversation is read from the answer of the service', () => {
        const answer: unknown = conversationAnswer(
            [messageAnswer('m-1', 'Вопрос', '2026-12-10T09:40:00Z'), messageAnswer('m-2', 'Ответ', '2026-12-10T09:41:00Z', true)],
            { visitorReadAt: '2026-12-10T09:40:30Z' }
        );

        expect(conversationOf(answer)).toEqual({
            email: 'anna@example.com',
            emailConfirmed: true,
            readAt: '2026-12-10T09:40:30Z',
            messages: [
                messageOf('m-1', '2026-12-10T09:40:00Z', { text: 'Вопрос' }),
                messageOf('m-2', '2026-12-10T09:41:00Z', { text: 'Ответ', fromSupport: true }),
            ],
        });
    });

    it.each([null, 'page', {}, { conversation: null }, { conversation: { messages: 'none' } }])(
        'SC-AUTH-160 — an answer without a value the service leaves out, or a broken one, gives empty fields: %j',
        (answer: unknown) => {
            expect(conversationOf(answer)).toEqual({ email: '', emailConfirmed: false, messages: [], readAt: '' });
            expect(newsOf(answer)).toEqual({ messages: [], readAt: '' });
        }
    );

    it.each([
        ['unauthenticated', EKcSupportRefusal.NoConversation],
        ['not_found', EKcSupportRefusal.NoConversation],
        ['permission_denied', EKcSupportRefusal.CaptchaFailed],
        ['already_exists', EKcSupportRefusal.AlreadyStarted],
        ['resource_exhausted', EKcSupportRefusal.Failed],
        ['', EKcSupportRefusal.Failed],
    ])('SC-AUTH-152 — the code «%s» of the service means «%s»', (code: string, refusal: EKcSupportRefusal) => {
        expect(supportRefusalOf({ code })).toBe(refusal);
    });

    it('SC-AUTH-149 — unread are the replies after the last reading, and none of the own messages', () => {
        const messages: IKcSupport.Message[] = [
            messageOf('m-1', '2026-12-10T09:40:00Z', { fromSupport: true }),
            messageOf('m-2', '2026-12-10T09:42:00Z', { fromSupport: true }),
            messageOf('m-3', '2026-12-10T09:43:00Z'),
        ];
        const conversation: IKcSupport.Conversation = { email: '', emailConfirmed: true, messages, readAt: '' };

        expect(supportUnreadOf(conversation)).toBe(2);
        expect(supportUnreadOf({ ...conversation, readAt: '2026-12-10T09:41:00Z' })).toBe(1);
        expect(supportUnreadOf({ ...conversation, readAt: '2026-12-10T09:42:00Z' })).toBe(0);
    });

    it('SC-AUTH-156 — the messages stand by their time, once each, and the ones not sent yet stand last', () => {
        const waiting: IKcSupport.Message = messageOf('own-0', '2026-12-10T09:00:00Z', { delivery: EKcSupportDelivery.Sending });
        const shown: IKcSupport.Message[] = withFresh(
            [messageOf('m-2', '2026-12-10T09:42:00Z'), waiting],
            [messageOf('m-1', '2026-12-10T09:41:00Z'), messageOf('m-2', '2026-12-10T09:42:00Z')]
        );

        expect(shown.map((message: IKcSupport.Message): string => message.id)).toEqual(['m-1', 'm-2', 'own-0']);
    });
});
