import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StoryRowComponent } from '../../../../../../showcase/story-row.component';
import { StoryPresetsComponent } from '../../../../../../showcase/story-presets.component';
import { StoryThemesComponent } from '../../../../../../showcase/story-themes.component';
import { RtIconButtonComponent } from '../../../../../../lib/components/icon-button/rt-icon-button.component';
import { RtMenuItemComponent } from '../../../../../../lib/components/menu/rt-menu-item.component';
import { IRtServiceLogo } from '../../../../../../lib/components/service-logo/rt-service-logo.model';
import { PLACEHOLDER_MARK_BLOCK } from '../../../../../../lib/components/service-logo/stories/component/story-placeholder-marks';
import {
    RtWorkspaceAsideDirective,
    RtWorkspaceCenterDirective,
    RtWorkspaceListDirective,
} from '../../../../../../lib/components/workspace/rt-workspace.directives';
import { RtWorkspaceComponent } from '../../../../../../lib/components/workspace/rt-workspace.component';
import { RtChatMessageActionsDirective } from '../../rt-chat-message-actions.directive';
import { RtChatComposerToolsDirective } from '../../rt-chat-states.directive';
import { RtChatComponent } from '../../rt-chat.component';
import { ERtChatMessageStatus, IRtChat } from '../../rt-chat.model';
import { CHAT_MESSAGES, CHAT_PEER } from './chat.fixture';

/** Какую матрицу рисовать: у каждой оси своя история, и выбирает её этот вход. */
export type TChatMatrixPart =
    | 'thread'
    | 'messageKind'
    | 'status'
    | 'messageActions'
    | 'reply'
    | 'typing'
    | 'header'
    | 'sign'
    | 'messenger'
    | 'loading'
    | 'presets'
    | 'themes';

const NOW: string = '2026-03-14T16:02:00.000Z';

/**
 * Время ленты мессенджера. День считается от сегодняшнего: от него зависят метки «Сегодня» и
 * «Вчера». Часы закреплены: время по часам машины меняло кадр каждую минуту.
 */
function dayAt(daysAgo: number, hours: number, minutes: number): string {
    const date: Date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
}

/**
 * Матрицы состояний `rt-chat` для витрины.
 *
 * Каждый чат стоит в ящике с заданными размерами и поверхностью, и это не украшение показа.
 *
 * Высота: хост чата — колоночная гибкая коробка без своей высоты, размер ему даёт потребитель, и
 * для приложения это верно. В показе потребитель — ящик. Без `height: 100%` на самом чате он
 * мерился по содержимому: 37 точек в ящике высотой 352, а в кадре висели отдельные куски.
 *
 * Ширина: половина набора ужимает ребёнка без ширины по содержимому — чат мерился 217 точками при
 * ячейке в 384.
 *
 * Фон и рамка: свой фон чат рисует только в полноэкранном виде, в обычном его даёт потребитель.
 * Без фона по кадру нельзя было сказать, где чат кончается.
 *
 * Размеры написаны прямо в разметке, а не собраны в `styles`: проверка однообразия называет такой
 * блок стилями не в своём файле, и у обёрток показа этого дерева они пишутся так.
 *
 * Показывать надо не перечисление входов, а состояния экрана, которые между собой не сводятся:
 *
 * - **Без `hasThread` чат рисует только подсказку выбора** — ни ленты, ни поля ответа. Это
 *   «переписка не выбрана», а не «переписка пустая», и рядом эти два случая различаются.
 * - **Шапка появляется только вместе с кнопками**: один заголовок её не создаёт.
 * - **Поле ответа гейтится `canReply`**: когда отвечать нельзя, вместо него стоит причина.
 *
 * Виды сообщения — своё, чужое, системное, с вложением — стоят одной лентой: порознь не видно,
 * что своё прижато вправо, а чужое влево.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-chat-matrix',
    template: `
        @switch (part) {
            @case ('thread') {
                <app-story-presets caption="Выбрана ли переписка в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="threadCases" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <div
                                    style="box-sizing: border-box; inline-size: 100%; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                                    <rt-chat
                                        style="height: 100%"
                                        canReply
                                        title="Договор №2024-118"
                                        emptyHint="Выберите переписку слева"
                                        placeholder="Написать сообщение"
                                        [hasThread]="item.hasThread"
                                        [messages]="item.messages" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('messageKind') {
                <app-story-presets caption="Вид реплики в обоих наборах">
                    <ng-template>
                        <div
                            style="box-sizing: border-box; inline-size: 26rem; block-size: 24rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                            <rt-chat
                                style="height: 100%"
                                hasThread
                                canReply
                                title="Договор №2024-118"
                                placeholder="Написать сообщение"
                                [messages]="messages" />
                        </div>
                    </ng-template>
                </app-story-presets>
            }

            @case ('status') {
                <app-story-presets caption="Состояние своей реплики в обоих наборах">
                    <ng-template>
                        <div
                            style="box-sizing: border-box; inline-size: 26rem; block-size: 24rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                            <rt-chat
                                style="height: 100%"
                                hasThread
                                canReply
                                title="Свои сообщения"
                                placeholder="Написать сообщение"
                                [messages]="statusMessages" />
                        </div>
                    </ng-template>
                </app-story-presets>
            }

            @case ('messageActions') {
                <app-story-presets caption="Действия у реплики в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="actionCases" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <!-- Ширина названа явно: слот ряда — flex-контейнер, и переписка без
                                     собственной ширины сжимается в нём до нуля. Кнопки у реплики
                                     проявляются наведением, поэтому на ячейке стоит признак состояния. -->
                                <div
                                    style="box-sizing: border-box; inline-size: 100%; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)"
                                    [attr.data-story-state]="'hover'">
                                    <rt-chat
                                        style="height: 100%"
                                        hasThread
                                        title="Договор №2024-118"
                                        placeholder="Написать сообщение"
                                        [messages]="actionMessages"
                                        [messageHasActions]="item.predicate">
                                        @if (item.declared) {
                                            <ng-template rtChatMessageActions let-message>
                                                <rt-menu-item glyph="link" [label]="'Ссылка на ' + message.text" />
                                            </ng-template>
                                        }
                                    </rt-chat>
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('reply') {
                <app-story-presets caption="Можно ли отвечать в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="replyCases" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <div
                                    style="box-sizing: border-box; inline-size: 100%; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                                    <rt-chat
                                        style="height: 100%"
                                        hasThread
                                        title="Договор №2024-118"
                                        placeholder="Написать сообщение"
                                        [messages]="messages"
                                        [canReply]="item.canReply"
                                        [replyBlockReason]="item.reason"
                                        [sending]="item.sending" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('typing') {
                <app-story-presets caption="Строка о том, что печатает вторая сторона, в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="typingCases" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <div
                                    style="box-sizing: border-box; inline-size: 100%; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                                    <rt-chat
                                        style="height: 100%"
                                        canReply
                                        hasThread
                                        placeholder="Написать сообщение"
                                        [messages]="messages"
                                        [typingText]="item.text" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('header') {
                <app-story-presets caption="Когда появляется шапка в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="headerCases" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <div
                                    style="box-sizing: border-box; inline-size: 100%; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                                    <rt-chat
                                        style="height: 100%"
                                        hasThread
                                        canReply
                                        placeholder="Написать сообщение"
                                        title="Договор №2024-118"
                                        [messages]="messages"
                                        [showRefresh]="item.refresh"
                                        [showExpand]="item.expand" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('sign') {
                <app-story-presets caption="Знак канала и строка под заголовком в шапке в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="signCases" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <div
                                    style="box-sizing: border-box; inline-size: 100%; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                                    <rt-chat
                                        style="height: 100%"
                                        hasThread
                                        canReply
                                        showRefresh
                                        placeholder="Написать сообщение"
                                        title="Анна Смирнова"
                                        [messages]="messages"
                                        [sign]="item.sign"
                                        [subtitle]="item.subtitle" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('messenger') {
                <app-story-presets
                    caption="Вид мессенджера в рабочем месте с карточками: метка дня, свой пузырь цвета действия, поле в одну строку и ряд кнопок">
                    <ng-template>
                        <div
                            style="box-sizing: border-box; inline-size: 100%; block-size: 40rem; padding: 1rem; background-color: var(--rt-color-bg-page)">
                            <rt-workspace cards hasActive style="block-size: 100%">
                                <ng-template rtWorkspaceList>
                                    <div style="padding: 1rem">Список разговоров</div>
                                </ng-template>
                                <ng-template rtWorkspaceCenter>
                                    <rt-chat
                                        style="height: 100%; padding: 1rem"
                                        messenger
                                        hasThread
                                        canReply
                                        attachments
                                        placeholder="Написать сообщение"
                                        title="№12 Анна Смирнова"
                                        subtitle="WhatsApp · +66 81 234 5678"
                                        [messages]="messengerMessages"
                                        [sign]="signCases[1].sign">
                                        <ng-template rtChatComposerTools>
                                            <rt-icon-button
                                                glyph="bolt"
                                                variant="ghost"
                                                size="sm"
                                                iconColor="muted"
                                                ariaLabel="Быстрые ответы" />
                                        </ng-template>
                                        <ng-template rtChatComposerTools>
                                            <rt-icon-button
                                                glyph="clock"
                                                variant="ghost"
                                                size="sm"
                                                iconColor="muted"
                                                ariaLabel="Отправить позже" />
                                        </ng-template>
                                    </rt-chat>
                                </ng-template>
                                <ng-template rtWorkspaceAside>
                                    <div style="padding: 1rem">Сведения о госте</div>
                                </ng-template>
                            </rt-workspace>
                        </div>
                    </ng-template>
                </app-story-presets>
            }

            @case ('loading') {
                <app-story-presets caption="Загрузка и догрузка в обоих наборах">
                    <ng-template>
                        <app-story-row slotWidth="24rem" [items]="loadingCases" [itemLabel]="caseLabel">
                            <ng-template let-item>
                                <div
                                    style="box-sizing: border-box; inline-size: 100%; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                                    <rt-chat
                                        style="height: 100%"
                                        hasThread
                                        canReply
                                        title="Договор №2024-118"
                                        placeholder="Написать сообщение"
                                        [messages]="item.empty ? none : messages"
                                        [loading]="item.loading"
                                        [fetching]="item.fetching" />
                                </div>
                            </ng-template>
                        </app-story-row>
                    </ng-template>
                </app-story-presets>
            }

            @case ('presets') {
                <app-story-presets caption="Переписка в обоих наборах">
                    <ng-template>
                        <div
                            style="box-sizing: border-box; inline-size: 24rem; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                            <rt-chat
                                style="height: 100%"
                                hasThread
                                canReply
                                title="Договор №2024-118"
                                placeholder="Написать сообщение"
                                [messages]="messages" />
                        </div>
                    </ng-template>
                </app-story-presets>
            }

            @case ('themes') {
                <app-story-presets caption="Переписка в обеих темах в обоих наборах">
                    <ng-template>
                        <app-story-themes>
                            <ng-template>
                                <div
                                    style="box-sizing: border-box; inline-size: 24rem; block-size: 22rem; padding: 1rem; border: 1px solid var(--rt-color-border-subtle); border-radius: var(--rt-radius-lg); background-color: var(--rt-color-bg-surface)">
                                    <rt-chat
                                        style="height: 100%"
                                        hasThread
                                        canReply
                                        title="Договор №2024-118"
                                        placeholder="Написать сообщение"
                                        [messages]="messages" />
                                </div>
                            </ng-template>
                        </app-story-themes>
                    </ng-template>
                </app-story-presets>
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtChatComponent,
        RtChatComposerToolsDirective,
        RtChatMessageActionsDirective,
        RtIconButtonComponent,
        RtMenuItemComponent,
        RtWorkspaceAsideDirective,
        RtWorkspaceCenterDirective,
        RtWorkspaceComponent,
        RtWorkspaceListDirective,

        // showcase
        StoryPresetsComponent,
        StoryRowComponent,
        StoryThemesComponent,
    ],
})
export class TestRtChatMatrixComponent {
    public part: TChatMatrixPart = 'thread';

    public readonly messages: readonly IRtChat.Message[] = CHAT_MESSAGES;
    public readonly none: readonly IRtChat.Message[] = [];

    /** Все четыре состояния своего сообщения: чужому сообщать о доставке нечего. */
    public readonly statusMessages: readonly IRtChat.Message[] = [
        { id: 11, author: 'Вы', own: true, status: ERtChatMessageStatus.Sending, text: 'Отправляется', createdAt: NOW },
        { id: 12, author: 'Вы', own: true, status: ERtChatMessageStatus.Sent, text: 'Доставлено', createdAt: NOW },
        { id: 13, author: 'Вы', own: true, status: ERtChatMessageStatus.Read, text: 'Прочитано', createdAt: NOW },
        { id: 14, author: 'Вы', own: true, status: ERtChatMessageStatus.Failed, text: 'Не ушло', createdAt: NOW },
        {
            id: 15,
            author: 'Вы',
            own: true,
            status: ERtChatMessageStatus.Undelivered,
            text: 'Записано, служба гостя не приняла',
            createdAt: NOW,
        },
    ];

    public readonly threadCases: readonly { name: string; hasThread: boolean; messages: readonly IRtChat.Message[] }[] = [
        { name: 'переписка не выбрана', hasThread: false, messages: [] },
        { name: 'выбрана и пуста', hasThread: true, messages: [] },
        { name: 'выбрана с сообщениями', hasThread: true, messages: CHAT_MESSAGES },
    ];

    /** Две реплики: своя и чужая — на них видно, как признак гасит точку действий у одной. */
    public readonly actionMessages: readonly IRtChat.Message[] = [
        { id: 21, author: CHAT_PEER, own: false, text: 'Договор на согласовании', createdAt: NOW },
        { id: 22, author: 'Вы', own: true, status: ERtChatMessageStatus.Read, text: 'Спасибо, ждём', createdAt: NOW },
    ];

    public readonly actionCases: readonly {
        name: string;
        declared: boolean;
        predicate: IRtChat.MessageActionsPredicate | null;
    }[] = [
        { name: 'шаблон не объявлен', declared: false, predicate: null },
        { name: 'объявлен, признака нет', declared: true, predicate: null },
        { name: 'признак гасит свою реплику', declared: true, predicate: (message: IRtChat.Message): boolean => !message.own },
    ];

    public readonly replyCases: readonly { name: string; canReply: boolean; reason: string | null; sending: boolean }[] = [
        { name: 'отвечать можно', canReply: true, reason: null, sending: false },
        { name: 'отправка в пути', canReply: true, reason: null, sending: true },
        { name: 'отвечать нельзя — причина', canReply: false, reason: 'Переписка закрыта', sending: false },
        { name: 'нельзя, причина не названа', canReply: false, reason: null, sending: false },
    ];

    /** Пустая строка плашку прячет, и лента в обоих случаях стоит на одном месте. */
    public readonly typingCases: readonly { name: string; text: string }[] = [
        { name: 'никто не печатает', text: '' },
        { name: 'вторая сторона печатает', text: 'Оператор печатает…' },
    ];

    public readonly headerCases: readonly { name: string; refresh: boolean; expand: boolean }[] = [
        { name: 'один заголовок — шапки нет', refresh: false, expand: false },
        { name: 'с обновлением', refresh: true, expand: false },
        { name: 'с разворотом', refresh: false, expand: true },
        { name: 'обе кнопки', refresh: true, expand: true },
    ];

    /** Знак компании — заглушка витрины: знаков чужих компаний в пакете нет. Сайт — значок кита. */
    /** Вчерашний вопрос и сегодняшний разговор: метки дней видны над первым сообщением каждого дня */
    public readonly messengerMessages: readonly IRtChat.Message[] = [
        {
            id: 1,
            author: 'Анна',
            own: false,
            text: 'Добрый день! Есть свободные даты на март?',
            createdAt: dayAt(1, 18, 20),
        },
        { id: 2, author: 'Анна', own: false, text: 'Можно заехать на час раньше?', createdAt: dayAt(0, 12, 58) },
        {
            id: 3,
            author: 'Вы',
            own: true,
            text: 'Здравствуйте! Да, дом будет готов к 13:00.',
            createdAt: dayAt(0, 13, 2),
            status: ERtChatMessageStatus.Read,
        },
        {
            id: 4,
            author: 'Вы',
            own: true,
            text: 'Ключи оставлю у охраны на въезде.',
            createdAt: dayAt(0, 13, 2),
            status: ERtChatMessageStatus.Failed,
        },
        { id: 5, author: 'Анна', own: false, text: 'Спасибо, отлично!', createdAt: dayAt(0, 13, 5) },
    ];

    public readonly signCases: readonly { name: string; sign: IRtServiceLogo.Item | null; subtitle: string }[] = [
        { name: 'без знака', sign: null, subtitle: '' },
        { name: 'знак картинкой', sign: PLACEHOLDER_MARK_BLOCK, subtitle: '' },
        { name: 'сайт — значок кита', sign: { glyph: 'globe', label: 'Сайт' }, subtitle: '' },
        { name: 'строка под заголовком', sign: PLACEHOLDER_MARK_BLOCK, subtitle: 'WhatsApp · +66 81 234 5678' },
    ];

    public readonly loadingCases: readonly { name: string; loading: boolean; fetching: boolean; empty: boolean }[] = [
        { name: 'сообщения на месте', loading: false, fetching: false, empty: false },
        { name: 'первая загрузка', loading: true, fetching: false, empty: true },
        { name: 'догрузка сверху', loading: false, fetching: true, empty: false },
    ];

    public readonly caseLabel: (value: { name: string }) => string = (value: { name: string }): string => value.name;
}
