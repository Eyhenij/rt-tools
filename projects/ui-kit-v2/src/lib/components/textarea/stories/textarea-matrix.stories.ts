import { Meta, StoryObj } from '@storybook/angular';

import { storyPseudoParameters } from '../../../../showcase/story-states';
import { TestRtTextareaMatrixComponent } from './component/test-textarea-matrix.component';

/**
 * Матрицы состояний — то, чего не показывает `Playground`: все значения оси сразу.
 * Контролов здесь нет намеренно: состояние, до которого надо доехать переключателем,
 * при беглом просмотре неотличимо от отсутствующего.
 */
export default {
    title: 'Atoms/Forms/Textarea',
    component: TestRtTextareaMatrixComponent,
    parameters: {
        controls: { disable: true },
    },
} as Meta<TestRtTextareaMatrixComponent>;

type TStory = StoryObj<TestRtTextareaMatrixComponent>;

export const Size: TStory = { args: { part: 'size' } };

export const Rows: TStory = { args: { part: 'rows' } };

export const Resize: TStory = { args: { part: 'resize' } };

/**
 * Рост по тексту: `content` — от одной строки до шести без уголка, `fixed` — как прежде. Снимок
 * берёт страницу целиком: строка «девять строк» — предел в шесть строк — ниже первого экрана.
 * Ширину поля задаёт ячейка, узкое окно её не меняет, поэтому отдельного показа на 375 нет.
 */
export const Grow: TStory = { args: { part: 'grow' }, parameters: { snapshot: { fullPage: true } } };

export const Filling: TStory = { args: { part: 'filling' } };

export const Bordered: TStory = { args: { part: 'bordered' } };

/** Залитый вид: состояния показаны отдельной строкой — фокус у него черта снизу, а не кольцо. */
export const Appearance: TStory = {
    args: { part: 'appearance' },
    parameters: { pseudo: storyPseudoParameters('.rt-textarea__control') },
};

/**
 * Рамку рисует сам `<textarea>`, а признак стоит на хосте — поэтому аддону передан спуск
 * до контрола: без него класс лёг бы на элемент, у которого этих правил нет.
 */
export const States: TStory = {
    args: { part: 'states' },
    parameters: { pseudo: storyPseudoParameters('.rt-textarea__control') },
};

export const Presets: TStory = { args: { part: 'presets' } };

export const Themes: TStory = { args: { part: 'themes' } };
