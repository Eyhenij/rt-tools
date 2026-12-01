import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryPresetsComponent } from '../../../../../../showcase/story-presets.component';
import { StoryThemesComponent } from '../../../../../../showcase/story-themes.component';
import { RtAiChatComponent } from '../../rt-ai-chat.component';
import { IRtAiChat } from '../../rt-ai-chat.model';

/** Какой показ рисовать: состояния макета, открытое меню беседы, высоты шапок, наборы и темы. */
export type TAiChatReadonlyMatrixPart = 'states' | 'menu' | 'heads' | 'presets' | 'themes';

const STEPS: IRtAiChat.Run['steps'] = [
    { label: 'Прочитал вопрос', status: 'complete' },
    { label: 'Нашёл брони на неделю', meta: '9 с', status: 'complete' },
    { label: 'Сверил заявки', meta: '5 с', status: 'complete' },
    { label: 'Собрал ответ', meta: '4 с', status: 'complete' },
];

const BOOKINGS_QUESTION: IRtAiChat.Message = { id: 'q1', role: 'user', text: 'Сколько броней на следующей неделе?', time: '14:02' };

const REVENUE_QUESTION: IRtAiChat.Message = { id: 'q1', role: 'user', text: 'Сравни выручку за сентябрь и октябрь', time: '14:05' };

const ANSWER_TEXT: string =
    'На неделе с 19 по 25 октября подтверждены 6 броней. Две из них — на виллу у моря, четыре — на апартаменты. Ещё 3 заявки ждут ответа.';

/** Дописанный ответ с поставленной оценкой: в режиме чтения от оценки не остаётся ничего. */
function answered(label: string): readonly IRtAiChat.Message[] {
    return [
        BOOKINGS_QUESTION,
        {
            id: 'a1',
            role: 'assistant',
            blocks: [{ type: 'markdown', text: ANSWER_TEXT }],
            run: { label, state: 'done', meta: '4 шага · 18 с', steps: STEPS },
            feedback: 'liked',
        },
    ];
}

/**
 * Показы режима только для чтения `rt-ai-chat`: панель в каждом состоянии макета, в ящике его
 * размеров. Ящик помечен именем кадра, и по имени его берут шаги `play` и сверка с макетом.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-ai-chat-readonly-matrix',
    templateUrl: './test-ai-chat-readonly-matrix.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // angular
        NgTemplateOutlet,

        // components
        RtAiChatComponent,

        // showcase
        StoryPresetsComponent,
        StoryThemesComponent,
    ],
})
export class TestRtAiChatReadonlyMatrixComponent {
    public part: TAiChatReadonlyMatrixPart = 'states';

    public readonly subtitle: string = 'Отвечает по данным организации';

    /** Ряд кадров, как на макете: ящики стоят в строку и переносятся. */
    public readonly row: string = 'display: flex; flex-wrap: wrap; align-items: flex-start; gap: 2rem';

    /** Ящик панели: размер кадра макета вместе с рамкой в 1 px. */
    public readonly panel: string =
        'box-sizing: border-box; inline-size: 420px; block-size: 640px; border: 1px solid var(--rt-color-border-subtle); ' +
        'border-radius: var(--rt-radius-lg); overflow: hidden';

    public readonly suggestions: readonly string[] = ['Сколько броней на следующей неделе?'];

    public readonly conversation: readonly IRtAiChat.Message[] = answered('Подобрал три варианта');

    public readonly narrowConversation: readonly IRtAiChat.Message[] = answered('Подобрал варианты');

    public readonly interrupted: readonly IRtAiChat.Message[] = [
        BOOKINGS_QUESTION,
        {
            id: 'a1',
            role: 'assistant',
            blocks: [{ type: 'markdown', text: ANSWER_TEXT }],
            run: { state: 'done', label: 'Подобрал три варианта', meta: '4 шага · 18 с', steps: STEPS },
            interrupted: true,
        },
        { id: 'q2', role: 'user', text: 'А на ноябрь?', time: '14:02' },
        { id: 'a2', role: 'assistant', blocks: [], interrupted: true },
    ];

    public readonly running: readonly IRtAiChat.Message[] = [
        REVENUE_QUESTION,
        { id: 'a1', role: 'assistant', blocks: [], streaming: true, run: { state: 'running', label: 'Ищу свободные даты', meta: '12 с' } },
    ];

    public readonly failed: readonly IRtAiChat.Message[] = [REVENUE_QUESTION];

    public readonly error: IRtAiChat.RunError = {
        message: 'Ассистент не ответил: сервис модели недоступен.',
        referenceId: 'run_8f2a41c7',
        retryable: true,
    };

    public readonly threads: readonly IRtAiChat.Thread[] = [
        { id: 't1', title: 'Загрузка на прошлой неделе', time: '14:02' },
        { id: 't2', title: 'Бронирования на лето', time: 'Вчера' },
        { id: 't3', title: 'Какие даты требуют внимания?', time: 'Пн' },
        { id: 't4', title: 'Средняя цена по сегментам', time: '2 окт' },
    ];
}
