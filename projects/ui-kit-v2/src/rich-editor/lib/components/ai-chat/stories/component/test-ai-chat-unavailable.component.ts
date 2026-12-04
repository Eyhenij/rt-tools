import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryThemesComponent } from '../../../../../../showcase/story-themes.component';
import { RtAiChatComponent } from '../../rt-ai-chat.component';
import { IRtAiChat } from '../../rt-ai-chat.model';

/** Какой кадр «нет доступа» рисовать: у каждого своя история. */
export type TAiChatUnavailablePart = 'light' | 'themes' | 'phone';

const ANSWER: string =
    'На неделе с 19 по 25 октября подтверждены 6 броней. Две из них — на виллу у моря, четыре — на апартаменты. ' +
    'Ещё 3 заявки ждут ответа.';

/**
 * Беседа кадра: вопрос с ответом, затем вопрос из очереди, который получил отказ. Сбой у него есть,
 * но без доступа строка сбоя не рисуется: причину называет плашка.
 */
const TALK: readonly IRtAiChat.Message[] = [
    { id: 'q1', role: 'user', text: 'Сколько броней на следующей неделе?', time: '14:02' },
    {
        id: 'a1',
        role: 'assistant',
        blocks: [{ type: 'markdown', text: ANSWER }],
        run: {
            state: 'done',
            label: 'Подобрал три варианта',
            meta: '4 шага · 18 с',
            steps: [
                { label: 'Прочитал брони недели', status: 'complete' },
                { label: 'Сверил заявки', status: 'complete' },
                { label: 'Разделил по объектам', status: 'complete' },
                { label: 'Собрал ответ', status: 'complete' },
            ],
        },
    },
    {
        id: 'q2',
        role: 'user',
        text: 'Сколько заездов в декабре?',
        time: '14:06',
        failure: { message: 'Нет доступа к ассистенту.', retryable: true },
    },
];

/**
 * Состояние «нет доступа» `rt-ai-chat` для витрины: панель кадров «Нет доступа» — 420 на 640, а на
 * телефоне 375 на 812. В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-ai-chat-unavailable',
    templateUrl: './test-ai-chat-unavailable.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // angular
        NgTemplateOutlet,

        // components
        RtAiChatComponent,

        // showcase
        StoryThemesComponent,
    ],
})
export class TestRtAiChatUnavailableComponent {
    public part: TAiChatUnavailablePart = 'light';

    public readonly messages: readonly IRtAiChat.Message[] = TALK;
    public readonly threads: readonly IRtAiChat.Thread[] = [];
    public readonly reason: string = 'Нет доступа к ассистенту. Право на него выдаёт владелец организации.';
}
