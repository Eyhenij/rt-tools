import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryThemesComponent } from '../../../../../../showcase/story-themes.component';
import { RtAiChatComponent } from '../../rt-ai-chat.component';
import { IRtAiChat } from '../../rt-ai-chat.model';

/** Какой кадр сбоя рисовать: у каждого своя история. */
export type TAiChatQuestionFailurePart = 'retry' | 'final' | 'themes' | 'phone';

const ANSWER: string =
    'На неделе с 19 по 25 октября подтверждены 6 броней. Две из них — на виллу у моря, четыре — на апартаменты. ' +
    'Ещё 3 заявки ждут ответа.';

/** Беседа кадра: вопрос с ответом, затем вопрос, который до ответа не дошёл. */
function talk(failure: IRtAiChat.QuestionFailure): readonly IRtAiChat.Message[] {
    return [
        { id: 'q1', role: 'user', text: 'Сколько броней на следующей неделе?', time: '14:02' },
        {
            id: 'a1',
            role: 'assistant',
            blocks: [{ type: 'markdown', text: ANSWER }],
            run: { state: 'done', label: 'Подобрал три варианта', meta: '4 шага · 18 с' },
        },
        { id: 'q2', role: 'user', text: 'Сколько заездов в декабре?', time: '14:06', failure },
    ];
}

/**
 * Сбой под вопросом `rt-ai-chat` для витрины: панель кадра «Сбой вопроса из очереди под вопросом»
 * — 420 на 640, а на телефоне 375 на 812. В пакет не уезжает: `tsconfig.lib.json` исключает
 * папки историй.
 */
@Component({
    selector: 'app-ai-chat-question-failure',
    templateUrl: './test-ai-chat-question-failure.component.html',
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
export class TestRtAiChatQuestionFailureComponent {
    public part: TAiChatQuestionFailurePart = 'retry';

    public readonly retryable: readonly IRtAiChat.Message[] = talk({ message: 'Нет доступа к ассистенту.', retryable: true });
    public readonly final: readonly IRtAiChat.Message[] = talk({ message: 'Ассистент сейчас недоступен.' });
    public readonly threads: readonly IRtAiChat.Thread[] = [];
}
