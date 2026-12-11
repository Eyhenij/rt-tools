import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, DebugElement } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { map, BehaviorSubject, Observable } from 'rxjs';

import { RtIconComponent } from '../../../../lib/components/icon/rt-icon.component';
import { QuillMock } from '../../../../testing/quill-mock';
import { createRtFixture, hostClasses, qa, qaAll, setInputs, textOf } from '../../../../testing/rt-kit-testing';
import { IRtChat } from '../chat';
import { RtChatWidgetCaptchaDirective } from './rt-chat-widget-captcha.directive';
import { RtChatWidgetComponent } from './rt-chat-widget.component';
import { ERtChatWidgetView, IRtChatWidget } from './rt-chat-widget.model';

// Переписка тянет редактор с разметкой, а он грузит Quill динамическим импортом — в jsdom он не поднимается.
jest.mock('quill', (): { __esModule: true; default: typeof QuillMock } => ({ __esModule: true, default: QuillMock }));

const QUESTIONS: readonly IRtChatWidget.QuickQuestion[] = [{ id: 1, text: 'Сколько стоит?' }];

/** Окно браузера уже или шире 1080: подменяет наблюдателя порогов, jsdom ширины не знает. */
class NarrowObserver {
    public readonly matches: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

    public readonly queries: string[] = [];

    public observe(query: string): Observable<BreakpointState> {
        this.queries.push(query);
        return this.matches.pipe(map((matches: boolean): BreakpointState => ({ matches, breakpoints: {} })));
    }
}

function setup(
    inputs: Readonly<Record<string, unknown>> = {},
    narrow: NarrowObserver = new NarrowObserver()
): ComponentFixture<RtChatWidgetComponent> {
    return createRtFixture(RtChatWidgetComponent, inputs, { providers: [{ provide: BreakpointObserver, useValue: narrow }] });
}

/** Узел по `qa-dataid`; его отсутствие — провал теста, а не `null` дальше по цепочке. */
function node<T>(fixture: ComponentFixture<T>, id: string): HTMLElement {
    const found: DebugElement | null = qa(fixture, id);

    if (found === null) {
        throw new Error(`нет узла ${id}`);
    }

    return found.nativeElement as HTMLElement;
}

function type(fixture: ComponentFixture<RtChatWidgetComponent>, id: string, value: string): void {
    const field: HTMLInputElement | null = node(fixture, id).querySelector('input, textarea');

    if (field === null) {
        throw new Error(`нет поля ввода в ${id}`);
    }

    field.value = value;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
}

/** Входы и перерисовка: `setInputs` только ставит входы. */
function set(fixture: ComponentFixture<RtChatWidgetComponent>, inputs: Readonly<Record<string, unknown>>): void {
    setInputs(fixture, inputs);
    fixture.detectChanges();
}

function submitButton(fixture: ComponentFixture<RtChatWidgetComponent>): HTMLButtonElement {
    return node(fixture, 'chat-widget-submit') as HTMLButtonElement;
}

@Component({
    selector: 'rt-chat-widget-captcha-host',
    template: `
        <rt-chat-widget [open]="true">
            <ng-template rtChatWidgetCaptcha><span qa-dataid="own-captcha">проверка</span></ng-template>
        </rt-chat-widget>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RtChatWidgetComponent, RtChatWidgetCaptchaDirective],
})
class CaptchaHostComponent {}

describe('RtChatWidgetComponent', (): void => {
    it('SC-UKV-2131 — кнопка открывает окно, крестик закрывает, open сообщает об этом', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup();
        const changes: boolean[] = [];
        fixture.componentInstance.open.subscribe((open: boolean): number => changes.push(open));
        const launcherButton: HTMLElement | null = node(fixture, 'chat-widget-launcher').querySelector('button');
        const closeButton: HTMLElement | null = node(fixture, 'chat-widget-close').querySelector('button');

        launcherButton?.click();
        fixture.detectChanges();
        expect(hostClasses(fixture)).toContain('rt-chat-widget--open');
        expect(document.activeElement).toBe(closeButton);

        closeButton?.click();
        fixture.detectChanges();
        expect(changes).toEqual([true, false]);
        expect(node(fixture, 'chat-widget-panel').hasAttribute('inert')).toBe(true);
        expect(document.activeElement).toBe(launcherButton);
    });

    it('SC-UKV-2131 — Escape закрывает окно, во весь экран оно модальное', (): void => {
        const narrow: NarrowObserver = new NarrowObserver();
        narrow.matches.next(true);
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true }, narrow);
        const panel: HTMLElement = node(fixture, 'chat-widget-panel');
        expect(panel.getAttribute('aria-modal')).toBe('true');

        panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(hostClasses(fixture)).not.toContain('rt-chat-widget--open');
        expect(panel.hasAttribute('aria-modal')).toBe(false);
    });

    it('SC-UKV-2132 — счётчик стоит на закрытом окне и прячется на открытом и на нуле', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ unread: 3 });
        const launcher: HTMLElement = node(fixture, 'chat-widget-launcher');
        expect(launcher.textContent).toContain('3');
        expect(launcher.querySelector('button')?.getAttribute('aria-label')).toContain('3');

        set(fixture, { open: true });
        expect(launcher.querySelector('.rt-badge--hidden, [hidden]') ?? launcher.classList.contains('rt-badge--hidden')).toBeTruthy();

        set(fixture, { open: false, unread: 0 });
        expect(launcher.querySelector('button')?.getAttribute('aria-label')).toBe('Open chat');
    });

    it('SC-UKV-2133 — форма уходит только заполненной и не во время отправки', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true });
        const sent: IRtChatWidget.Intake[] = [];
        fixture.componentInstance.submitIntake.subscribe((intake: IRtChatWidget.Intake): number => sent.push(intake));

        type(fixture, 'chat-widget-name', 'Анна');
        type(fixture, 'chat-widget-email', 'anna@example');
        type(fixture, 'chat-widget-message', 'Сколько стоит?');
        expect(submitButton(fixture).disabled).toBe(true);

        expect(node(fixture, 'chat-widget-email').closest('rt-field')?.classList).toContain('rt-field--invalid');

        type(fixture, 'chat-widget-email', 'anna@example.com ');
        expect(submitButton(fixture).disabled).toBe(false);

        set(fixture, { submitBlocked: true });
        expect(submitButton(fixture).disabled).toBe(true);

        set(fixture, { submitBlocked: false });
        submitButton(fixture).click();
        expect(sent).toEqual([{ name: 'Анна', email: 'anna@example.com', message: 'Сколько стоит?' }]);
    });

    it('SC-UKV-2134 — вопрос в форме ложится в поле, в переписке уходит выходом ask', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true, quickQuestions: QUESTIONS });
        const asked: IRtChatWidget.QuickQuestion[] = [];
        fixture.componentInstance.ask.subscribe((question: IRtChatWidget.QuickQuestion): number => asked.push(question));

        type(fixture, 'chat-widget-message', 'Здравствуйте!');
        node(fixture, 'chat-widget-intake-quick-question').click();
        fixture.detectChanges();
        const message: HTMLTextAreaElement = node(fixture, 'chat-widget-message').querySelector('textarea') as HTMLTextAreaElement;
        expect(message.value).toBe('Здравствуйте!\nСколько стоит?');
        expect(asked).toEqual([]);

        set(fixture, { view: ERtChatWidgetView.Conversation });
        node(fixture, 'chat-widget-quick-question').click();
        expect(asked).toEqual([QUESTIONS[0]]);
    });

    it('SC-UKV-2135 — «Попробовать снова» поднимает retry, окно остаётся открытым', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true, view: ERtChatWidgetView.Unavailable });
        let retries: number = 0;
        fixture.componentInstance.retry.subscribe((): number => (retries += 1));

        node(fixture, 'chat-widget-retry').click();
        fixture.detectChanges();
        expect(retries).toBe(1);
        expect(hostClasses(fixture)).toContain('rt-chat-widget--open');
    });

    it('SC-UKV-2136 — подписи кита стоят, пока вход их не заменит', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true });
        const kitLabel: string = textOf(node(fixture, 'chat-widget-submit'));
        expect(kitLabel.length).toBeGreaterThan(0);

        set(fixture, { labels: { submit: 'Написать' }, title: 'Помощь' });
        expect(textOf(node(fixture, 'chat-widget-submit'))).toBe('Написать');
        expect(textOf(qa(fixture, 'chat-widget-title'))).toBe('Помощь');
    });

    it('SC-UKV-2182 —уже 1080 открытое окно во весь экран, кнопка прячется только у открытого', (): void => {
        const narrow: NarrowObserver = new NarrowObserver();
        narrow.matches.next(true);
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({}, narrow);
        expect(narrow.queries).toEqual(['(max-width: 1079.98px)']);
        expect(hostClasses(fixture)).toContain('rt-chat-widget--fullscreen');
        expect(hostClasses(fixture)).not.toContain('rt-chat-widget--open');

        set(fixture, { open: true });
        expect(hostClasses(fixture)).toEqual(expect.arrayContaining(['rt-chat-widget--fullscreen', 'rt-chat-widget--open']));

        narrow.matches.next(false);
        fixture.detectChanges();
        expect(hostClasses(fixture)).not.toContain('rt-chat-widget--fullscreen');
    });

    it('SC-UKV-2168 — письмо не ушло: сообщение под полями, поля заполнены, во время отправки сообщения нет', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true });
        expect(qa(fixture, 'chat-widget-intake-failed')).toBeNull();

        type(fixture, 'chat-widget-message', 'Сколько стоит второй канал?');
        set(fixture, { intakeFailed: true });
        expect(textOf(qa(fixture, 'chat-widget-intake-failed')).length).toBeGreaterThan(0);
        expect((node(fixture, 'chat-widget-message').querySelector('textarea') as HTMLTextAreaElement).value).toBe(
            'Сколько стоит второй канал?'
        );

        set(fixture, { sending: true });
        expect(qa(fixture, 'chat-widget-intake-failed')).toBeNull();
    });

    it('SC-UKV-2181 —переписка не загрузилась: заглушка ошибки с заголовком, описанием и повтором', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true, view: ERtChatWidgetView.Unavailable });
        const state: HTMLElement = node(fixture, 'chat-widget-unavailable-state');

        expect(state.classList).toContain('rt-empty-state--danger');
        expect(textOf(qa(fixture, 'empty-state-title')).length).toBeGreaterThan(0);
        expect(textOf(qa(fixture, 'empty-state-description')).length).toBeGreaterThan(0);
        expect(state.querySelector('[qa-dataid="chat-widget-retry"]')).not.toBeNull();
    });

    it('SC-UKV-2138 — текст сбоя проверки стоит над «Отправить», пустой прячет его', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true, captchaError: 'Проверка не загрузилась' });
        expect(textOf(qa(fixture, 'chat-widget-captcha-error'))).toContain('Проверка не загрузилась');

        set(fixture, { captchaError: '' });
        expect(qa(fixture, 'chat-widget-captcha-error')).toBeNull();
    });

    it('SC-UKV-2243 — плашка входа стоит над формой, «Войти» поднимает signIn и письма не отправляет', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true });
        let signIns: number = 0;
        let sent: number = 0;
        fixture.componentInstance.signIn.subscribe((): number => (signIns += 1));
        fixture.componentInstance.submitIntake.subscribe((): number => (sent += 1));
        type(fixture, 'chat-widget-name', 'Анна');
        type(fixture, 'chat-widget-email', 'anna@example.com');
        type(fixture, 'chat-widget-message', 'Сколько стоит?');
        expect(qa(fixture, 'chat-widget-sign-in')).toBeNull();

        set(fixture, { signInPrompt: true });
        expect(node(fixture, 'chat-widget-intake').firstElementChild?.firstElementChild).toBe(node(fixture, 'chat-widget-sign-in'));
        expect(textOf(node(fixture, 'chat-widget-sign-in-button'))).toBe('Sign in');
        node(fixture, 'chat-widget-sign-in-button').click();
        expect(signIns).toBe(1);
        expect(sent).toBe(0);

        set(fixture, { labels: { signInLead: 'Вы здесь уже были', signIn: 'Вход' } });
        expect(textOf(node(fixture, 'chat-widget-sign-in'))).toContain('Вы здесь уже были');
        expect(textOf(node(fixture, 'chat-widget-sign-in-button'))).toBe('Вход');

        set(fixture, { view: ERtChatWidgetView.Conversation });
        expect(qa(fixture, 'chat-widget-sign-in')).toBeNull();

        set(fixture, { view: ERtChatWidgetView.Intake, signedIn: true });
        expect(qa(fixture, 'chat-widget-sign-in')).toBeNull();
    });

    it('SC-UKV-2244 — вошедшему вместо формы переписка, вопрос уходит выходом ask, набранное в форме не тронуто', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true, quickQuestions: QUESTIONS });
        const asked: IRtChatWidget.QuickQuestion[] = [];
        fixture.componentInstance.ask.subscribe((question: IRtChatWidget.QuickQuestion): number => asked.push(question));
        type(fixture, 'chat-widget-message', 'Здравствуйте!');

        set(fixture, { signedIn: true });
        expect(qa(fixture, 'chat-widget-intake')).toBeNull();
        expect(node(fixture, 'chat-widget-thread').tagName).toBe('RT-CHAT');
        node(fixture, 'chat-widget-quick-question').click();
        expect(asked).toEqual([QUESTIONS[0]]);

        set(fixture, { signedIn: false });
        expect((node(fixture, 'chat-widget-message').querySelector('textarea') as HTMLTextAreaElement).value).toBe('Здравствуйте!');

        set(fixture, { signedIn: true, view: ERtChatWidgetView.Unavailable });
        expect(qa(fixture, 'chat-widget-unavailable')).not.toBeNull();
        expect(qa(fixture, 'chat-widget-thread')).toBeNull();
    });

    it('SC-UKV-2244 — первое письмо вошедшего уходит выходом send', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ open: true, signedIn: true });
        const sent: IRtChat.SendPayload[] = [];
        fixture.componentInstance.send.subscribe((payload: IRtChat.SendPayload): number => sent.push(payload));
        const payload: IRtChat.SendPayload = { text: 'Здравствуйте!' };

        qa(fixture, 'chat-widget-thread')?.triggerEventHandler('send', payload);
        expect(sent).toEqual([payload]);
    });

    it('SC-UKV-2245 — плашка почты стоит над перепиской, писать можно, вне переписки её нет', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({
            open: true,
            view: ERtChatWidgetView.Conversation,
            confirmEmail: 'Ссылка ушла на anna@example.com',
        });
        const plate: HTMLElement = node(fixture, 'chat-widget-confirm-email');
        expect(textOf(plate)).toContain('anna@example.com');
        expect(plate.nextElementSibling).toBe(node(fixture, 'chat-widget-thread'));
        expect(node(fixture, 'chat-widget-thread').querySelector('textarea, [contenteditable]')).not.toBeNull();

        set(fixture, { view: ERtChatWidgetView.Intake });
        expect(qa(fixture, 'chat-widget-confirm-email')).toBeNull();

        set(fixture, { view: ERtChatWidgetView.Unavailable });
        expect(qa(fixture, 'chat-widget-confirm-email')).toBeNull();

        set(fixture, { view: ERtChatWidgetView.Conversation, confirmEmail: '' });
        expect(qa(fixture, 'chat-widget-confirm-email')).toBeNull();
    });

    it('SC-UKV-2246 — без кнопки запуска окно открывает приложение, фокус возвращается туда, где стоял', (): void => {
        const own: HTMLButtonElement = document.createElement('button');
        document.body.append(own);
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ launcher: false, unread: 3 });
        expect(qa(fixture, 'chat-widget-launcher')).toBeNull();
        expect(hostClasses(fixture)).toContain('rt-chat-widget--no-launcher');

        own.focus();
        set(fixture, { open: true });
        const closeButton: HTMLElement | null = node(fixture, 'chat-widget-close').querySelector('button');
        expect(document.activeElement).toBe(closeButton);

        closeButton?.click();
        fixture.detectChanges();
        expect(document.activeElement).toBe(own);
        own.remove();
    });

    it('SC-UKV-2246 — человек ушёл в поле страницы: приложение закрывает окно, фокус остаётся в поле', (): void => {
        const own: HTMLButtonElement = document.createElement('button');
        const field: HTMLInputElement = document.createElement('input');
        document.body.append(own, field);
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ launcher: false });
        own.focus();
        set(fixture, { open: true });
        field.focus();

        set(fixture, { open: false });
        expect(hostClasses(fixture)).not.toContain('rt-chat-widget--open');
        expect(document.activeElement).toBe(field);
        own.remove();
        field.remove();
    });

    it('SC-UKV-2246 — вернуться некуда: кнопка страницы исчезла, закрытие не падает и окно закрыто', (): void => {
        const own: HTMLButtonElement = document.createElement('button');
        document.body.append(own);
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup({ launcher: false });
        own.focus();
        set(fixture, { open: true });
        own.remove();

        expect((): void => set(fixture, { open: false })).not.toThrow();
        expect(hostClasses(fixture)).not.toContain('rt-chat-widget--open');
        expect(document.activeElement).not.toBe(own);
    });

    it('SC-UKV-2247 — значок шапки и закрытой кнопки задаёт приложение, у открытой крестик', (): void => {
        const fixture: ComponentFixture<RtChatWidgetComponent> = setup();
        const signs: () => (string | null)[] = (): (string | null)[] =>
            fixture.debugElement
                .queryAll(By.directive(RtIconComponent))
                .filter((icon: DebugElement): boolean =>
                    (icon.nativeElement as HTMLElement).matches('.rt-chat-widget__sign *, [qa-dataid="chat-widget-launcher"] *')
                )
                .map((icon: DebugElement): string | null => {
                    const drawn: RtIconComponent = icon.componentInstance as RtIconComponent;

                    return drawn.name() ?? drawn.glyph();
                });
        expect(signs()).toEqual(['comment', 'comment']);

        set(fixture, { glyph: 'ico-support' });
        expect(signs()).toEqual(['ico-support', 'ico-support']);

        set(fixture, { open: true });
        expect(signs()).toEqual(['ico-support', 'close']);

        set(fixture, { open: false, glyph: '' });
        expect(signs()).toEqual(['comment', 'comment']);
    });

    it('SC-UKV-2133 — шаблон проверки потребителя встаёт в форму', (): void => {
        const fixture: ComponentFixture<CaptchaHostComponent> = createRtFixture(CaptchaHostComponent);
        expect(qaAll(fixture, 'own-captcha')).toHaveLength(1);
    });
});
