import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core';

import { StoryThemesComponent } from '../../../../../showcase/story-themes.component';
import { IRtAiPromptInput } from '../../rt-ai-prompt-input.model';
import { RtAiPromptInputComponent } from '../../rt-ai-prompt-input.component';

/** Какой пример очереди рисовать: у каждого своя история. */
export type TAiPromptQueueStoryPart = 'one' | 'three' | 'phone' | 'edit' | 'edit-panel' | 'edit-phone' | 'themes' | 'themes-edit';

const ONE: readonly IRtAiPromptInput.QueueItem[] = [{ id: 'q1', text: 'Сколько заездов в декабре?' }];

const THREE: readonly IRtAiPromptInput.QueueItem[] = [
    { id: 'q1', text: 'Сколько заездов в декабре?' },
    { id: 'q2', text: 'А выезды на этой неделе?' },
    { id: 'q3', text: 'Покажи свободные даты виллы в январе' },
];

const LONG: readonly IRtAiPromptInput.QueueItem[] = [{ id: 'q1', text: 'Покажи все брони виллы на январь и февраль с суммами' }];

/** Части, в которых первая строка очереди открыта для правки. */
const EDIT_PARTS: readonly TAiPromptQueueStoryPart[] = ['edit', 'edit-panel', 'edit-phone', 'themes-edit'];

/**
 * Примеры очереди вопросов поля ассистента для витрины: поле во время ответа, над ним полоса
 * очереди. Наведение на строку ставит аддон состояний по селектору истории; правку обёртка
 * открывает нажатием карандаша первой строки после отрисовки. В пакет обёртка не уезжает.
 */
@Component({
    selector: 'app-ai-prompt-queue-matrix',
    templateUrl: './test-ai-prompt-queue-matrix.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // angular
        NgTemplateOutlet,

        // components
        RtAiPromptInputComponent,

        // showcase
        StoryThemesComponent,
    ],
})
export class TestRtAiPromptQueueMatrixComponent {
    readonly #host: ElementRef<HTMLElement> = inject(ElementRef);

    public part: TAiPromptQueueStoryPart = 'one';

    public readonly one: readonly IRtAiPromptInput.QueueItem[] = ONE;
    public readonly three: readonly IRtAiPromptInput.QueueItem[] = THREE;
    public readonly long: readonly IRtAiPromptInput.QueueItem[] = LONG;
    public readonly text: string = 'Сколько броней на ноябрь?';
    public readonly usage: number = 32;
    public readonly usageHint: string = '32% of the monthly limit · Resets on 1 November';

    constructor() {
        afterNextRender((): void => {
            if (!EDIT_PARTS.includes(this.part)) {
                return;
            }
            this.#host.nativeElement.querySelectorAll<HTMLElement>('rt-ai-prompt-queue').forEach((queue: HTMLElement): void => {
                queue.querySelector<HTMLButtonElement>('[qa-dataid="ai-prompt-queue-edit-button"] button')?.click();
            });
        });
    }
}
