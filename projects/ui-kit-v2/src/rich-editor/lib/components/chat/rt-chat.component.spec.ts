import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { DebugElement } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { QuillMock } from '../../../../testing/quill-mock';
import { createRtFixture, el, hostClasses, qa, qaAll, textOf } from '../../../../testing/rt-kit-testing';
import { RtTooltipDirective } from '../../../../lib/components/tooltip/rt-tooltip.directive';
import { ERtChatMessageStatus, IRtChat } from './rt-chat.model';
import { RtChatComponent } from './rt-chat.component';

// Редактор с разметкой грузит Quill динамическим импортом — в jsdom он не
// поднимается. `__esModule` обязателен для интеропа.
jest.mock('quill', (): { __esModule: true; default: typeof QuillMock } => ({ __esModule: true, default: QuillMock }));

function message(patch: Partial<IRtChat.Message> = {}): IRtChat.Message {
    return {
        id: 1,
        author: 'Иванов',
        own: false,
        text: 'Здравствуйте',
        createdAt: '2026-03-15T10:00:00Z',
        ...patch,
    };
}

/**
 * По умолчанию переписка выбрана: без неё чат рисует только подсказку выбора,
 * и проверять в нём нечего.
 */
function setup(inputs: Readonly<Record<string, unknown>> = {}): ComponentFixture<RtChatComponent> {
    return createRtFixture(RtChatComponent, { hasThread: true, ...inputs });
}

function messages(fixture: ComponentFixture<RtChatComponent>): HTMLElement[] {
    return qaAll(fixture, 'chat-message').map((node: DebugElement): HTMLElement => node.nativeElement as HTMLElement);
}

describe('RtChatComponent', (): void => {
    it('несёт свой BEM-блок и ленту сообщений', (): void => {
        const fixture: ComponentFixture<RtChatComponent> = setup();

        expect(hostClasses(fixture)).toContain('rt-chat');
        expect(qa(fixture, 'chat-thread')).not.toBeNull();
    });

    describe('лента', (): void => {
        it('рисует по сообщению на запись', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messages: [message(), message({ id: 2, own: true, text: 'Добрый день' })],
            });

            expect(messages(fixture).length).toBe(2);
            expect(qaAll(fixture, 'chat-message-text').map((node: DebugElement): string => textOf(node))).toEqual([
                'Здравствуйте',
                'Добрый день',
            ]);
        });

        it('первая загрузка рисует заглушки вместо сообщений', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ loading: true });

            expect(qaAll(fixture, 'chat-message-skeleton').length).toBeGreaterThan(0);
        });

        it('SC-UKV-2178 —пустая переписка рисует заглушку кита: значок, заголовок, описание только при поле ответа', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ canReply: true });
            const empty: HTMLElement = qa(fixture, 'chat-empty-thread')?.nativeElement as HTMLElement;
            const readonly: HTMLElement = qa(setup(), 'chat-empty-thread')?.nativeElement as HTMLElement;

            expect(empty.classList).toContain('rt-empty-state');
            expect(empty.querySelector('[qa-dataid="empty-state-icon"]')).not.toBeNull();
            expect(empty.querySelector('[qa-dataid="empty-state-title"]')?.textContent?.trim()).toBe('No messages yet');
            expect(empty.querySelector('[qa-dataid="empty-state-description"]')?.textContent?.trim()).toBe(
                'Write the first message — the reply will come here.'
            );
            expect(readonly.querySelector('[qa-dataid="empty-state-title"]')?.textContent?.trim()).toBe('No messages yet');
            expect(readonly.querySelector('[qa-dataid="empty-state-description"]')).toBeNull();
        });

        it('SC-UKV-2176 — ошибка разговора без своего текста: заглушка ошибки с заголовком по умолчанию', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ error: '' });
            const error: HTMLElement = qa(fixture, 'chat-error')?.nativeElement as HTMLElement;

            expect(error.classList).toContain('rt-empty-state--danger');
            expect(error.querySelector('[qa-dataid="empty-state-title"]')?.textContent?.trim()).toBe('The conversation did not load');
            expect(textOf(qa(fixture, 'chat-retry'))).toBe('Try again');
        });

        it('удалённое сообщение показывается отдельной пометкой, а не текстом', (): void => {
            // Текст стёрт, но место в переписке остаётся: иначе непонятно,
            // на что отвечали соседние реплики.
            const fixture: ComponentFixture<RtChatComponent> = setup({ messages: [message({ deleted: true })] });

            expect(qa(fixture, 'chat-message-deleted')).not.toBeNull();
            expect(qa(fixture, 'chat-message-text')).toBeNull();
        });

        it('SC-UKV-1236 — снятая своя реплика несёт оба признака на пузыре', (): void => {
            // По паре признаков стили вида мессенджера отличают снятую свою реплику от обычной
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messenger: true,
                messages: [message({ own: true, deleted: true })],
            });
            const bubble: HTMLElement = el(fixture, '.rt-chat__message')?.nativeElement as HTMLElement;
            const placeholder: HTMLElement = qa(fixture, 'chat-message-deleted')?.nativeElement as HTMLElement;

            expect(bubble.classList).toContain('rt-chat__message--own');
            expect(bubble.classList).toContain('rt-chat__message--deleted');
            expect(placeholder.classList).toContain('rt-chat__message-text--deleted');
        });

        it('автор и время рисуются рядом с текстом', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ messages: [message()] });

            expect(textOf(qa(fixture, 'chat-message-author'))).toContain('Иванов');
            expect(qa(fixture, 'chat-message-date')).not.toBeNull();
        });

        it('неотправленное сообщение получает кнопку повтора', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messages: [message({ own: true, status: ERtChatMessageStatus.Failed })],
            });

            expect(qa(fixture, 'chat-message-retry')).not.toBeNull();
        });

        it('SC-UKV-914 — недоставленный ответ рисует значок и подпись без кнопки повтора', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messages: [message({ own: true, status: ERtChatMessageStatus.Undelivered })],
            });

            expect(el(fixture, '[qa-dataid="chat-message-status"] rt-icon')).not.toBeNull();
            expect(textOf(qa(fixture, 'chat-message-undelivered'))).toContain('Not delivered');
            expect(qa(fixture, 'chat-message-retry')).toBeNull();
        });

        it('вложения сообщения рисуются списком', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messages: [message({ attachments: [{ id: 1, name: 'Договор.pdf', publicId: 'abc' }] })],
            });

            expect(qaAll(fixture, 'chat-message-attachment').length).toBe(1);
        });
    });

    describe('поле ответа', (): void => {
        it('без разрешения ответа поля нет — вместо него причина', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ replyBlockReason: 'Переписка закрыта' });

            expect(qa(fixture, 'chat-composer')).toBeNull();
            expect(textOf(qa(fixture, 'chat-reply-block'))).toContain('Переписка закрыта');
        });

        it('с разрешением появляется поле и кнопка отправки', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ canReply: true });

            expect(qa(fixture, 'chat-composer-input')).not.toBeNull();
            expect(qa(fixture, 'chat-composer-send')).not.toBeNull();
        });

        it('отправка отдаёт текст наружу', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ canReply: true });
            const sent: IRtChat.SendPayload[] = [];
            fixture.componentInstance.send.subscribe((payload: IRtChat.SendPayload): void => {
                sent.push(payload);
            });
            const field: HTMLTextAreaElement = qa(fixture, 'chat-composer-input')?.nativeElement as HTMLTextAreaElement;
            field.value = 'Спасибо';
            field.dispatchEvent(new Event('input'));
            fixture.detectChanges();

            qa(fixture, 'chat-composer-send')?.nativeElement.click();
            fixture.detectChanges();

            expect(sent.length).toBe(1);
            expect(sent[0].text).toBe('Спасибо');
        });
    });

    describe('подпись и значок вместо времени', (): void => {
        function date(fixture: ComponentFixture<RtChatComponent>): string {
            return textOf(qa(fixture, 'chat-message-date')).trim();
        }

        it('SC-UKV-1163 — подпись стоит вместо времени', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messages: [message({ own: true, dateLabel: 'Уйдёт 8 ноября в 10:00' })],
            });

            expect(date(fixture)).toBe('Уйдёт 8 ноября в 10:00');
        });

        it('SC-UKV-1163 — подпись дня считается от createdAt, а не от подписи', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messenger: true,
                messages: [message({ createdAt: '2026-03-15T10:00:00Z', dateLabel: 'Уйдёт 8 ноября в 10:00' })],
            });

            expect(textOf(qa(fixture, 'chat-day'))).toContain('15');
            expect(textOf(qa(fixture, 'chat-day'))).not.toContain('8');
        });

        it('SC-UKV-1163 — без подписи стоит время', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ messages: [message()] });

            expect(date(fixture)).not.toBe('');
            expect(date(fixture)).toMatch(/\d/);
        });

        it('SC-UKV-1164 — значок встаёт на место значка статуса', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messenger: true,
                messages: [message({ own: true, status: ERtChatMessageStatus.Sent, dateIcon: 'clock' })],
            });
            const icon: HTMLElement = el(fixture, '[qa-dataid="chat-message-status"] rt-icon')?.nativeElement as HTMLElement;

            expect(fixture.debugElement.query(By.css('[qa-dataid="chat-message-status"] rt-icon')).componentInstance.name()).toBe('clock');
            expect(fixture.debugElement.query(By.css('[qa-dataid="chat-message-status"] rt-icon')).componentInstance.size()).toBe('sm');
            expect(icon).not.toBeNull();
        });

        it('SC-UKV-1164 — значок стоит и без статуса', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ messages: [message({ dateIcon: 'clock' })] });

            expect(qa(fixture, 'chat-message-date-icon')).not.toBeNull();
            expect(qa(fixture, 'chat-message-status')).toBeNull();
        });

        it('SC-UKV-2235 — строка значка даты сильнее его имени кита', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ messages: [message({ dateIcon: 'clock', dateGlyph: 'schedule' })] });
            const icon: { name: () => unknown; glyph: () => unknown } = fixture.debugElement.query(
                By.css('[qa-dataid="chat-message-date-icon"] rt-icon')
            ).componentInstance;

            expect(icon.glyph()).toBe('schedule');
            expect(icon.name()).toBeNull();
        });

        it('SC-UKV-2235 — строка значка даты своего сообщения сильнее его имени кита', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messenger: true,
                messages: [message({ own: true, status: ERtChatMessageStatus.Sent, dateIcon: 'clock', dateGlyph: 'schedule' })],
            });
            const icon: { name: () => unknown; glyph: () => unknown } = fixture.debugElement.query(
                By.css('[qa-dataid="chat-message-status"] rt-icon')
            ).componentInstance;

            expect(icon.glyph()).toBe('schedule');
            expect(icon.name()).toBeNull();
        });

        it('SC-UKV-2235 — пустая строка значка даты своего сообщения снимает значок', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messenger: true,
                messages: [message({ own: true, status: ERtChatMessageStatus.Sent, dateGlyph: '' })],
            });

            expect(fixture.debugElement.query(By.css('[qa-dataid="chat-message-status"] rt-icon'))).toBeNull();
            expect(
                setup({ messenger: true, messages: [message({ own: true, status: ERtChatMessageStatus.Sent })] }).debugElement.query(
                    By.css('[qa-dataid="chat-message-status"] rt-icon')
                )
            ).not.toBeNull();
        });

        it('SC-UKV-1164 — значок не закрывает ошибку отправки', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messages: [message({ own: true, status: ERtChatMessageStatus.Failed, dateIcon: 'clock' })],
            });

            expect(fixture.debugElement.query(By.css('[qa-dataid="chat-message-status"] rt-icon')).componentInstance.name()).toBe(
                'exclamation-circle'
            );
            expect(qa(fixture, 'chat-message-retry')).not.toBeNull();
        });
    });

    describe('набор текста', (): void => {
        function typeInto(fixture: ComponentFixture<RtChatComponent>, field: HTMLTextAreaElement | HTMLInputElement, value: string): void {
            field.value = value;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            fixture.detectChanges();
        }

        function typingSignals(fixture: ComponentFixture<RtChatComponent>): boolean[] {
            const signals: boolean[] = [];
            fixture.componentInstance.typing.subscribe((typing: boolean): number => signals.push(typing));
            return signals;
        }

        it('SC-UKV-582 — ввод в обычное поле шлёт «начал», выбор файла ничего не шлёт', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ canReply: true, attachments: true });
            const signals: boolean[] = typingSignals(fixture);

            typeInto(fixture, qa(fixture, 'chat-composer-file-input')?.nativeElement as HTMLInputElement, '');
            expect(signals).toEqual([]);

            typeInto(fixture, qa(fixture, 'chat-composer-input')?.nativeElement as HTMLTextAreaElement, 'Сп');
            typeInto(fixture, qa(fixture, 'chat-composer-input')?.nativeElement as HTMLTextAreaElement, 'Спа');
            expect(signals).toEqual([true]);
        });

        it('SC-UKV-582 — ввод в поле с оформлением шлёт «начал»', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ canReply: true, richComposer: true });
            const signals: boolean[] = typingSignals(fixture);
            const field: HTMLTextAreaElement = el(fixture, '[qa-dataid="chat-composer-rich"] textarea')
                ?.nativeElement as HTMLTextAreaElement;

            typeInto(fixture, field, 'Да');

            expect(signals).toEqual([true]);
        });

        it('SC-UKV-581 — отправка кончает отрезок набора', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ canReply: true });
            const signals: boolean[] = typingSignals(fixture);

            typeInto(fixture, qa(fixture, 'chat-composer-input')?.nativeElement as HTMLTextAreaElement, 'Спасибо');
            qa(fixture, 'chat-composer-send')?.nativeElement.click();
            fixture.detectChanges();

            expect(signals).toEqual([true, false]);
        });

        it('SC-UKV-583 — строка второй стороны показывается по тексту и прячется пустой, живая область остаётся', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ typingText: 'Оператор печатает…' });
            const line: HTMLElement = qa(fixture, 'chat-typing')?.nativeElement as HTMLElement;

            expect(line.getAttribute('aria-live')).toBe('polite');
            expect(line.textContent?.trim()).toBe('Оператор печатает…');
            expect(line.classList).toContain('rt-chat__typing--shown');

            fixture.componentRef.setInput('typingText', '');
            fixture.detectChanges();

            expect(qa(fixture, 'chat-typing')).not.toBeNull();
            expect(line.textContent?.trim()).toBe('');
            expect(line.classList).not.toContain('rt-chat__typing--shown');
        });
    });

    describe('шапка', (): void => {
        it('заголовок рисуется, когда задан', (): void => {
            expect(textOf(qa(setup({ title: 'Переписка по заявке', showRefresh: true }), 'chat-title'))).toBe('Переписка по заявке');
        });

        it('SC-UKV-911 — знак канала стоит перед заголовком, размером xs', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                title: 'Анна Смирнова',
                showRefresh: true,
                sign: { icon: 'globe', label: 'Сайт' },
            });

            const sign: HTMLElement = qa(fixture, 'chat-sign')?.nativeElement as HTMLElement;
            expect(sign.classList).toContain('rt-service-logo--size-xs');
            expect(sign.nextElementSibling?.querySelector('[qa-dataid="chat-title"]')).not.toBeNull();
            expect(sign.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Сайт');
        });

        it('SC-UKV-912 — без знака шапка рисует только заголовок', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ title: 'Анна Смирнова', showRefresh: true });

            expect(qa(fixture, 'chat-sign')).toBeNull();
            expect(textOf(qa(fixture, 'chat-title'))).toBe('Анна Смирнова');
        });

        it('SC-UKV-1062 — строка под заголовком стоит под ним в одном столбце', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({
                title: '№12 Анна Смирнова',
                subtitle: 'WhatsApp · +66 81 234 5678',
                showRefresh: true,
                sign: { icon: 'globe', label: 'WhatsApp' },
            });

            const subtitle: HTMLElement = qa(fixture, 'chat-subtitle')?.nativeElement as HTMLElement;
            expect(textOf(qa(fixture, 'chat-subtitle'))).toBe('WhatsApp · +66 81 234 5678');
            expect(subtitle.previousElementSibling?.getAttribute('qa-dataid')).toBe('chat-title');
            expect(subtitle.parentElement?.classList).toContain('rt-chat__names');
            expect(qa(fixture, 'chat-sign')?.nativeElement.nextElementSibling?.classList).toContain('rt-chat__names');
            expect(subtitle.hidden).toBe(false);
        });

        it('SC-UKV-1063 — без строки шапка прежняя: строка под заголовком скрыта', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ title: 'Анна Смирнова', showRefresh: true });

            expect(textOf(qa(fixture, 'chat-title'))).toBe('Анна Смирнова');
            expect((qa(fixture, 'chat-subtitle')?.nativeElement as HTMLElement).hidden).toBe(true);
        });

        it('SC-UKV-1064 — длинный заголовок держится одной строкой и целиком виден в подсказке', (): void => {
            const title: string = '№1287 Александра Константинопольская-Вознесенская';
            const fixture: ComponentFixture<RtChatComponent> = setup({ title, subtitle: 'WhatsApp · +66 81 234 5678', showRefresh: true });

            const node: DebugElement = fixture.debugElement.query(By.css('[qa-dataid="chat-title"]'));
            const tip: RtTooltipDirective = node.injector.get(RtTooltipDirective);
            expect(tip.text()).toBe(title);
            expect(tip.whenTruncated()).toBe(true);

            const scss: string = readFileSync(join(__dirname, 'rt-chat.component.scss'), 'utf8');
            const rule: string = scss.slice(scss.indexOf('&__title {'), scss.indexOf('}', scss.indexOf('&__title {')));
            expect(rule).toContain('white-space: nowrap');
            expect(rule).toContain('text-overflow: ellipsis');
            expect(rule).toContain('overflow: hidden');
        });

        it('кнопки обновления и разворота появляются по входам', (): void => {
            expect(qa(setup(), 'chat-refresh')).toBeNull();
            expect(qa(setup({ showRefresh: true }), 'chat-refresh')).not.toBeNull();
            expect(qa(setup({ showExpand: true }), 'chat-expand')).not.toBeNull();
        });

        it('обновление поднимает своё событие', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ showRefresh: true });
            const refreshes: jest.Mock = jest.fn();
            fixture.componentInstance.refresh.subscribe(refreshes);

            el(fixture, '[qa-dataid="chat-refresh"] [qa-dataid="icon-button-control"]')?.nativeElement.click();
            fixture.detectChanges();

            expect(refreshes).toHaveBeenCalledTimes(1);
        });
    });

    it('без выбранной переписки рисуется подсказка выбора', (): void => {
        const fixture: ComponentFixture<RtChatComponent> = setup({ hasThread: false });

        expect(qa(fixture, 'chat-empty-hint')).not.toBeNull();
    });

    describe('вид мессенджера', (): void => {
        it('SC-UKV-1067 — вид мессенджера ставит метку дня и поле кита со скрепкой внутри рамки', (): void => {
            const today: string = new Date().toISOString();
            const fixture: ComponentFixture<RtChatComponent> = setup({
                messenger: true,
                canReply: true,
                attachments: true,
                richComposer: true,
                formatting: true,
                messages: [message({ createdAt: today }), message({ id: 2, own: true, createdAt: today })],
            });

            expect(hostClasses(fixture)).toContain('rt-chat--messenger');
            const days: HTMLElement[] = qaAll(fixture, 'chat-day').map((node: DebugElement): HTMLElement => node.nativeElement);
            expect(days.map((day: HTMLElement): boolean => day.hidden === true)).toEqual([false, true]);
            expect(textOf(qa(fixture, 'chat-day'))).toBe('today');
            const prompt: HTMLElement = qa(fixture, 'chat-composer-prompt')?.nativeElement as HTMLElement;
            expect(qa(fixture, 'chat-composer-rich')).toBeNull();
            expect(qa(fixture, 'chat-composer')).toBeNull();
            const attach: HTMLElement = qa(fixture, 'chat-composer-tools-attach')?.nativeElement as HTMLElement;
            expect(prompt.contains(attach)).toBe(true);
            expect(attach.hidden).toBe(false);

            const scss: string = readFileSync(join(__dirname, 'rt-chat-messenger.scss'), 'utf8');
            expect(scss).toContain('.rt-chat__message-author {\n                display: none;');
            expect(scss).toContain('--rt-chat-bubble-own-bg: var(--rt-color-action-primary);');
        });

        it('SC-UKV-1067 — без входа меток дня не видно и подпись автора на месте', (): void => {
            const fixture: ComponentFixture<RtChatComponent> = setup({ messages: [message()] });

            expect(hostClasses(fixture)).not.toContain('rt-chat--messenger');
            expect((qa(fixture, 'chat-day')?.nativeElement as HTMLElement).hidden).toBe(true);
            expect(qa(fixture, 'chat-message-author')).not.toBeNull();
        });
    });
});
