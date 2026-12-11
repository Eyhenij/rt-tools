import { RT_KIT_LABELS_EN } from '../../../lib/i18n/rt-kit-labels.en';

import { ERtChatMessageStatus } from '../components/chat/rt-chat.model';
import { RtChatStatusLabelPipe } from './rt-chat-status-label.pipe';

const pipe: RtChatStatusLabelPipe = new RtChatStatusLabelPipe();

describe('RtChatStatusLabelPipe', (): void => {
    it('каждому статусу отдаёт свой ключ подписи', (): void => {
        expect(pipe.transform(ERtChatMessageStatus.Sending)).toBe('rtKit.chatStatusSending');
        expect(pipe.transform(ERtChatMessageStatus.Sent)).toBe('rtKit.chatStatusSent');
        expect(pipe.transform(ERtChatMessageStatus.Read)).toBe('rtKit.chatStatusRead');
        expect(pipe.transform(ERtChatMessageStatus.Failed)).toBe('rtKit.chatStatusFailed');
    });

    it('SC-UKV-915 — недоставленный статус читается своей подписью', (): void => {
        expect(pipe.transform(ERtChatMessageStatus.Undelivered)).toBe('rtKit.chatStatusUndelivered');
    });

    it('SC-UKV-2256 — с подписями кита каждому статусу отдаётся слово, а не ключ', (): void => {
        expect(pipe.transform(ERtChatMessageStatus.Sending, RT_KIT_LABELS_EN)).toBe(RT_KIT_LABELS_EN.chatStatusSending);
        expect(pipe.transform(ERtChatMessageStatus.Sent, RT_KIT_LABELS_EN)).toBe(RT_KIT_LABELS_EN.chatStatusSent);
        expect(pipe.transform(ERtChatMessageStatus.Read, RT_KIT_LABELS_EN)).toBe(RT_KIT_LABELS_EN.chatStatusRead);
        expect(pipe.transform(ERtChatMessageStatus.Failed, RT_KIT_LABELS_EN)).toBe(RT_KIT_LABELS_EN.chatStatusFailed);
        expect(pipe.transform(ERtChatMessageStatus.Undelivered, RT_KIT_LABELS_EN)).toBe(RT_KIT_LABELS_EN.chatStatusUndelivered);
    });

    it('ключи у статусов разные — иначе доставленное и прочитанное звучали бы одинаково', (): void => {
        const keys: string[] = Object.values(ERtChatMessageStatus).map((status: ERtChatMessageStatus): string => pipe.transform(status));

        expect(new Set(keys).size).toBe(keys.length);
    });
});
