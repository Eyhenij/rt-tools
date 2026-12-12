import { Meta, StoryObj } from '@storybook/angular';

import { storySnapshotSkip } from '../../../../showcase';
import { TestRtAiPromptQueueMatrixComponent } from './component/test-ai-prompt-queue-matrix.component';

/**
 * Очередь вопросов над полем ассистента: примеры кадра «Очередь — как устроена». Поле во время
 * ответа: вместо отправки — «Стоп». Контролов нет: каждое состояние стоит своей историей.
 */
export default {
    title: 'Molecules/Chat/AiPromptInput/Queue',
    component: TestRtAiPromptQueueMatrixComponent,
    parameters: {
        controls: { disable: true },
    },
} as Meta<TestRtAiPromptQueueMatrixComponent>;

type TStory = StoryObj<TestRtAiPromptQueueMatrixComponent>;

/** Поле правки строки: аддон состояний ставит на него фокус. */
const EDIT_FIELD: string = '.rt-ai-prompt-queue__field textarea';

/** Строка очереди по порядку: аддон состояний вешает на неё наведение или фокус. */
function row(index: number): string {
    return `.rt-ai-prompt-queue__row:nth-child(${index})`;
}

/** Пример 1: один вопрос, курсор над строкой — подсветка, карандаш и корзина. */
export const One: TStory = {
    args: { part: 'one' },
    parameters: { pseudo: { hover: row(1) }, snapshot: { hover: row(1), fullPage: true } },
};

/** Пример 2: три вопроса, курсор над второй строкой. */
export const Three: TStory = {
    args: { part: 'three' },
    parameters: { pseudo: { hover: row(2) }, snapshot: { hover: row(2), fullPage: true } },
};

/**
 * Пример 3: телефон, 343. Наведения на касании нет, кнопки видны всегда; длинный вопрос режется
 * многоточием. Медиазапрос касания витрина не подменяет, поэтому кнопки здесь открыты фокусом
 * внутри строки: он показывает их так же и подсветки не даёт.
 */
export const Phone: TStory = {
    args: { part: 'phone' },
    parameters: {
        pseudo: { focusWithin: row(1) },
        ...storySnapshotSkip(
            'касание образ снимков не воспроизводит: медиазапрос наведения в нём не подменить, а аддон состояний в прогоне не грузится'
        ),
    },
};

/** Пример 4: правка вопроса на месте — поле, под ним справа «Отмена» со знаком Esc и «Сохранить» со знаком ввода. */
export const Edit: TStory = {
    args: { part: 'edit' },
    parameters: { pseudo: { focus: EDIT_FIELD }, snapshot: { fullPage: true } },
};

/** Пример 5: правка в узкой панели ассистента, 388 — кнопки со знаками клавиш справа под полем. */
export const EditPanel: TStory = {
    args: { part: 'edit-panel' },
    parameters: { pseudo: { focus: EDIT_FIELD }, snapshot: { fullPage: true } },
};

/**
 * Пример 6: правка на телефоне, 343 — клавиатуры нет, и кнопки без знаков клавиш. Знаки прячет
 * медиазапрос грубого указателя, который витрина не подменяет: здесь знаки видны, а путь без них
 * проверен эмуляцией касания.
 */
export const EditPhone: TStory = {
    args: { part: 'edit-phone' },
    parameters: {
        pseudo: { focus: EDIT_FIELD },
        ...storySnapshotSkip('грубый указатель образ снимков не воспроизводит: медиазапрос `pointer: coarse` в нём не подменить'),
    },
};

/** Три вопроса в светлой и тёмной теме, курсор над первой строкой. */
export const Themes: TStory = {
    args: { part: 'themes' },
    parameters: { pseudo: { hover: row(1) }, snapshot: { hover: `[data-theme='dark'] ${row(1)}` } },
};

/** Правка вопроса в светлой и тёмной теме. */
export const ThemesEdit: TStory = {
    args: { part: 'themes-edit' },
    parameters: { pseudo: { focus: EDIT_FIELD } },
};
