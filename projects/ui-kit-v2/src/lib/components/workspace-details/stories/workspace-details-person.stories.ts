import { Meta, StoryObj } from '@storybook/angular';

import { IRtWorkspaceDetails } from '../rt-workspace-details.model';
import { TestWorkspaceDetailsPersonComponent } from './component/test-workspace-details-person.component';

/**
 * Карточка человека в сведениях рабочего стола по макету: знак, имя и контакт, под ними строки.
 * Состояние почты показано меткой в строке, похожий человек — плашкой над строками.
 */
export default {
    title: 'Organisms/Workspace/Person',
    component: TestWorkspaceDetailsPersonComponent,
    parameters: { controls: { disable: true }, snapshot: { fullPage: true } },
} as Meta<TestWorkspaceDetailsPersonComponent>;

type TStory = StoryObj<TestWorkspaceDetailsPersonComponent>;

const CONFIRMED: IRtWorkspaceDetails.Row = { label: 'Почта', value: 'Подтверждена', tag: 'success' };
const NOT_CONFIRMED: IRtWorkspaceDetails.Row = { label: 'Почта', value: 'Не подтверждена', tag: 'warning' };
const START: readonly IRtWorkspaceDetails.Row[] = [
    { label: 'Страница начала', value: 'example.com/ru/pricing' },
    { label: 'Язык', value: 'Русский' },
];

/** Почта подтверждена: учётная запись с организацией и тарифом. */
export const EmailConfirmed: TStory = {
    args: {
        name: 'Анна Смирнова',
        contact: 'anna@example.com',
        rows: [{ label: 'Организация', value: 'Вилла у моря' }, { label: 'Тариф', value: 'Бизнес' }, CONFIRMED],
    },
};

/** Почта не подтверждена. */
export const EmailNotConfirmed: TStory = {
    args: { name: 'Олег Петров', contact: 'oleg@example.com', rows: [...START, NOT_CONFIRMED] },
};

/** Посетитель без учётной записи, почта подтверждена. */
export const Visitor: TStory = {
    args: { name: 'Марина Котова', contact: 'marina@example.com', rows: [...START, CONFIRMED] },
};

/** Похоже, тот же человек: плашка под контактом и кнопка внизу. */
export const SamePerson: TStory = {
    args: {
        name: 'Анна С.',
        contact: 'anna.s@example.com',
        rows: [...START, NOT_CONFIRMED],
        notice: {
            severity: 'warning',
            text: 'Возможно, это тот же человек: Анна Смирнова, anna@example.com. Почта подтверждена, организация «Вилла у моря».',
        },
        actions: [{ id: 'merge', label: 'Склеить разговоры', glyph: '' }],
    },
};
