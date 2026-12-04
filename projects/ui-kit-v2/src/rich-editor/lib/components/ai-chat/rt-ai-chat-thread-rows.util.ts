import { IRtSideMenu, IRtThreadList, rtMatchParts } from '@rt-tools/ui-kit-v2';

import { IRtAiChat } from './rt-ai-chat.model';

/** Строка беседы для списка бесед: `rt-thread-list` ждёт `id` и `hasUnread`. */
export interface IRtAiChatThreadRow extends IRtThreadList.Row {
    readonly id: string;
    readonly hasUnread: boolean;
    readonly title: string;
    readonly titleParts: readonly IRtSideMenu.TitlePart[];
    readonly time: string;
    readonly unreadCount: number;
}

/** Беседы в строки списка; совпадения со строкой поиска выделены в названии. */
export function rtAiChatThreadRows(threads: readonly IRtAiChat.Thread[], query: string): readonly IRtAiChatThreadRow[] {
    return threads.map((thread: IRtAiChat.Thread): IRtAiChatThreadRow => ({
        id: thread.id,
        hasUnread: (thread.unreadCount ?? 0) > 0,
        title: thread.title,
        titleParts: rtMatchParts(thread.title, query),
        time: thread.time ?? '',
        unreadCount: thread.unreadCount ?? 0,
    }));
}
