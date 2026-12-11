import { Pipe, PipeTransform } from '@angular/core';

import { TRtKitLabelMap } from '@rt-tools/ui-kit-v2';

import { ERtChatMessageStatus } from '../components/chat/rt-chat.model';

type TStatusLabel = Extract<keyof TRtKitLabelMap, `chatStatus${string}`>;

/**
 * Подписи статусов для скринридера: сам индикатор — иконка, и без текста
 * различие «доставлено/прочитано» слышно не будет.
 *
 * Готовый текст здесь застыл бы на языке, активном в момент загрузки модуля.
 */
const STATUS_LABELS: Readonly<Record<ERtChatMessageStatus, TStatusLabel>> = {
    [ERtChatMessageStatus.Sending]: 'chatStatusSending',
    [ERtChatMessageStatus.Sent]: 'chatStatusSent',
    [ERtChatMessageStatus.Read]: 'chatStatusRead',
    [ERtChatMessageStatus.Failed]: 'chatStatusFailed',
    [ERtChatMessageStatus.Undelivered]: 'chatStatusUndelivered',
};

/**
 * Текстовая расшифровка иконки статуса сообщения: с подписями кита — слово на языке приложения, без
 * них — ключ словаря, который переводит `transloco` следующим звеном цепочки.
 */
@Pipe({ name: 'rtChatStatusLabel' })
export class RtChatStatusLabelPipe implements PipeTransform {
    public transform(status: ERtChatMessageStatus, labels?: TRtKitLabelMap): string {
        return labels === undefined ? `rtKit.${STATUS_LABELS[status]}` : labels[STATUS_LABELS[status]];
    }
}
