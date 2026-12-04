import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryThemesComponent } from '../../../../../../showcase/story-themes.component';
import { RtChatComponent } from '../../rt-chat.component';
import { ERtChatMessageStatus, IRtChat } from '../../rt-chat.model';

/** Время сегодняшнего дня: подпись «Сегодня» в кадре не зависит от дня съёмки. */
function today(hours: number, minutes: number): string {
    const date: Date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
}

const GUEST: string = 'Анна Смирнова';
const HOST: string = 'Вилла у моря';
const RECALLED: string = 'Сообщение отозвано';

const INCOMING: IRtChat.Message = {
    id: 1,
    author: GUEST,
    own: false,
    text: 'Добрый день! Можно заехать на час раньше?',
    createdAt: today(12, 58),
    quote: {
        author: HOST,
        text: 'Здравствуйте! Да, дом будет готов к 13:00. Ключи оставим у охраны на въезде, пароль от ворот пришлём вечером.',
    },
};

const OWN: IRtChat.Message = {
    id: 3,
    author: 'Вы',
    own: true,
    text: 'Ключи оставлю у охраны на въезде.',
    createdAt: today(13, 2),
    status: ERtChatMessageStatus.Read,
    quote: {
        author: GUEST,
        text: 'Добрый день! Можно заехать на час раньше? Рейс прилетает утром, хотим сразу оставить вещи и поехать к морю.',
    },
};

/** Реплика с цитатой и та же реплика с отозванной цитатой, у гостя и своя. */
const THREAD: readonly IRtChat.Message[] = [
    INCOMING,
    { ...INCOMING, id: 2, quote: { author: HOST, text: RECALLED, muted: true } },
    OWN,
    { ...OWN, id: 4, quote: { author: GUEST, text: RECALLED, muted: true } },
];

/**
 * Цитата в обоих видах чата и в обеих темах. Ширина ящиков подобрана так, чтобы пузырь вышел шириной
 * 280, как в кадре макета.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-chat-quote',
    templateUrl: './test-rt-chat-quote.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtChatComponent,

        // showcase
        StoryThemesComponent,
    ],
})
export class TestRtChatQuoteComponent {
    public readonly messenger: readonly IRtChat.Message[] = THREAD;

    /** Обычный вид пишет дату целиком, поэтому время в кадре задано готовой подписью. */
    public readonly plain: readonly IRtChat.Message[] = THREAD.map((message: IRtChat.Message): IRtChat.Message => ({
        ...message,
        dateLabel: message.own ? '13:02' : '12:58',
    }));
}
