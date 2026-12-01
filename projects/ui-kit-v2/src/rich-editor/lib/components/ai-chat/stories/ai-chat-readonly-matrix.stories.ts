import { Meta, StoryObj } from '@storybook/angular';

import { TestRtAiChatReadonlyMatrixComponent } from './component/test-ai-chat-readonly-matrix.component';

/**
 * Режим только для чтения у чата ИИ-ассистента: все состояния макета разом, открытое меню беседы,
 * высоты шапок, наборы и темы. Контролов нет намеренно; переключатель режима стоит на `Playground`
 * чата. Шаги `play` проверяют, что пишущих кнопок нет, и меряют шапки по `getBoundingClientRect`.
 */
export default {
    title: 'Organisms/Chat/AiChatReadonly',
    component: TestRtAiChatReadonlyMatrixComponent,
    parameters: { controls: { disable: true } },
} as Meta<TestRtAiChatReadonlyMatrixComponent>;

type TStory = StoryObj<TestRtAiChatReadonlyMatrixComponent>;

const anchor: (id: string) => string = (id: string): string => `[qa-dataid="${id}"]`;

/** Кнопки и поле, которые отправляют или меняют беседу: в режиме чтения их нет нигде. */
const WRITING: readonly string[] = [
    'ai-chat-composer',
    'ai-chat-new-thread',
    'ai-chat-like',
    'ai-chat-dislike',
    'ai-chat-ask-again',
    'ai-chat-suggestion',
    'ai-chat-delete-thread',
    'ai-chat-thread-delete',
];

/** Сколько ждать отрисовки, мс. */
const WAIT_MS: number = 5000;

const HEADER: string = '.rt-ai-chat__header';

const COLUMN_HEAD: string = '.rt-ai-chat__column-head';

interface IPlayContext {
    readonly canvasElement: HTMLElement;
}

function expectThat(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(message);
    }
}

/** Ждёт, пока условие не станет истинным, и отказывает словами, когда время вышло. */
async function until(condition: () => boolean, what: string, timeout: number = WAIT_MS): Promise<void> {
    await document.fonts.ready;
    const deadline: number = performance.now() + timeout;

    return new Promise<void>((resolve: () => void, reject: (reason: Error) => void): void => {
        const look: () => void = (): void => {
            if (condition()) {
                resolve();
            } else if (performance.now() > deadline) {
                reject(new Error(`не дождались: ${what}`));
            } else {
                requestAnimationFrame(look);
            }
        };
        look();
    });
}

function nodeOf(scope: Element, selector: string): HTMLElement {
    const node: HTMLElement | null = scope.querySelector<HTMLElement>(selector);

    if (node === null) {
        throw new Error(`нет узла ${selector}`);
    }

    return node;
}

function rectOf(scope: Element, selector: string): DOMRect {
    return nodeOf(scope, selector).getBoundingClientRect();
}

/** Ящики кадров, когда в каждом из `count` нарисована шапка чата. */
async function framesOf(root: HTMLElement, count: number): Promise<HTMLElement[]> {
    await until((): boolean => root.querySelectorAll(`[data-frame] ${HEADER}`).length >= count, `панелей ${count}`);

    return Array.from(root.querySelectorAll<HTMLElement>('[data-frame]'));
}

function frameOf(frames: readonly HTMLElement[], name: string): HTMLElement {
    const frame: HTMLElement | undefined = frames.find((node: HTMLElement): boolean => node.dataset['frame'] === name);

    if (frame === undefined) {
        throw new Error(`нет кадра ${name}`);
    }

    return frame;
}

/**
 * Ни в одном состоянии нет пишущих кнопок; метка стоит в каждой шапке, сообщение о режиме — везде,
 * кроме списка бесед; повтор после ошибки на месте. В узкой панели метка под названием, а кнопки
 * шапки не выходят за панель — SC-UKV-2061.
 */
export const States: TStory = {
    args: { part: 'states' },
    parameters: { snapshot: { fullPage: true } },
    play: async ({ canvasElement }: IPlayContext): Promise<void> => {
        const frames: HTMLElement[] = await framesOf(canvasElement, 11);

        for (const frame of frames) {
            const name: string = frame.dataset['frame'] ?? '';
            const found: string[] = WRITING.filter((id: string): boolean => frame.querySelector(anchor(id)) !== null);
            const isList: boolean = name.startsWith('threads');

            expectThat(found.length === 0, `${name}: пишущие кнопки ${found.join(', ')}`);
            expectThat(frame.querySelector(anchor('ai-chat-readonly-tag')) !== null, `${name}: нет метки режима`);
            expectThat((frame.querySelector(anchor('ai-chat-readonly-notice')) === null) === isList, `${name}: сообщение о режиме не там`);
        }
        expectThat(frameOf(frames, 'error').querySelector(anchor('ai-chat-retry')) !== null, 'нет повтора после ошибки');
        expectThat(frameOf(frames, 'threads-menu').querySelector(anchor('ai-chat-thread-menu')) !== null, 'нет меню беседы');
        expectThat(frameOf(frames, 'column').querySelector(COLUMN_HEAD) !== null, 'нет колонки бесед');

        const narrow: HTMLElement = frameOf(frames, 'narrow');
        const edge: DOMRect = narrow.getBoundingClientRect();

        expectThat(
            rectOf(narrow, anchor('ai-chat-readonly-tag')).top >= rectOf(narrow, '.rt-ai-chat__title-name').bottom,
            'узкая панель: метка не под названием'
        );
        expectThat(rectOf(narrow, '.rt-ai-chat__actions').right <= edge.right, 'узкая панель: кнопки шапки за краем');
    },
};

/** Меню беседы в режиме чтения держит один «Copy ID». */
export const Menu: TStory = {
    args: { part: 'menu' },
    parameters: { snapshot: { overlay: '.rt-menu__panel' } },
    play: async ({ canvasElement }: IPlayContext): Promise<void> => {
        const frames: HTMLElement[] = await framesOf(canvasElement, 1);
        const trigger: string = `${anchor('ai-chat-thread-menu')} button`;
        const items: () => string[] = (): string[] =>
            Array.from(document.querySelectorAll('.rt-menu__panel rt-menu-item')).map((item: Element): string =>
                (item.textContent ?? '').trim()
            );

        await until((): boolean => frames[0].querySelector(trigger) !== null, 'кнопки меню беседы');
        nodeOf(frames[0], trigger).click();
        await until((): boolean => items().length > 0, 'пунктов меню');
        expectThat(items().join() === 'Скопировать ID', `в меню ${items().join(', ')}`);
    },
};

/**
 * Без кнопок шапка не ниже шапки с кнопкой, а шапка колонки бесед стоит вровень с шапкой чата без
 * подзаголовка — SC-UKV-2060.
 */
export const Heads: TStory = {
    args: { part: 'heads' },
    parameters: { snapshot: { fullPage: true } },
    play: async ({ canvasElement }: IPlayContext): Promise<void> => {
        const frames: HTMLElement[] = await framesOf(canvasElement, 3);
        const height: (frame: string, selector: string) => number = (frame: string, selector: string): number =>
            rectOf(frameOf(frames, frame), selector).height;
        const reference: number = height('reference', HEADER);
        const bare: number = height('bare', HEADER);
        const head: number = height('column', COLUMN_HEAD);
        const header: number = height('column', HEADER);

        expectThat(bare === reference, `шапка без кнопок ${bare}, с кнопкой ${reference}`);
        expectThat(head === header, `шапка колонки ${head}, чата ${header}`);
        expectThat(head === reference, `шапка колонки ${head}, шапка с кнопкой ${reference}`);
    },
};

/** Разговор и список бесед в обоих наборах оформления. */
export const Presets: TStory = { args: { part: 'presets' }, parameters: { snapshot: { fullPage: true } } };

/** Разговор и список бесед в светлой и тёмной теме. */
export const Themes: TStory = { args: { part: 'themes' }, parameters: { snapshot: { fullPage: true } } };
