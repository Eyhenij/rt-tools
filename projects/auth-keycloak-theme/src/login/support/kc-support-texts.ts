import { computed, inject, Provider, Signal } from '@angular/core';
import { RT_KIT_LABELS, RT_KIT_TRANSLATOR, TRtKitLabelKey, TRtKitLabelMap, TRtKitLabelParams, TRtKitTranslator } from '@rt-tools/ui-kit-v2';

import { KC_MESSAGES } from '../kc-i18n';

/** The kit labels the window of the chat draws. */
type TSupportKitLabel = Extract<
    TRtKitLabelKey,
    | 'chatComposerAria'
    | 'chatComposerHint'
    | 'chatEmptyThread'
    | 'chatEmptyThreadHint'
    | 'chatPlaceholder'
    | 'chatRetryAria'
    | 'chatRetryTooltip'
    | 'chatSendAria'
    | 'chatSendLabel'
    | 'chatStatusFailed'
    | 'chatStatusSending'
    | 'chatStatusSent'
    | 'chatWidgetClose'
    | 'chatWidgetEmail'
    | 'chatWidgetEmailHint'
    | 'chatWidgetIntakeFailed'
    | 'chatWidgetLead'
    | 'chatWidgetMessage'
    | 'chatWidgetMessagePlaceholder'
    | 'chatWidgetName'
    | 'chatWidgetNameHint'
    | 'chatWidgetOpen'
    | 'chatWidgetQuickLead'
    | 'chatWidgetRetry'
    | 'chatWidgetSignIn'
    | 'chatWidgetSignInLead'
    | 'chatWidgetSubmit'
    | 'chatWidgetTitle'
    | 'chatWidgetUnavailable'
    | 'chatWidgetUnavailableHint'
    | 'chatWidgetUnread'
>;

/** The texts of the chat that are the theme's own. */
export interface ISupportTexts {
    /** How soon the support replies, under the title of the window. */
    readonly status: string;
    /** Who wrote a message: the support or the person. */
    readonly support: string;
    readonly person: string;
    readonly captchaFailed: string;
    /** The robot check did not load: until the page is loaded again, a letter cannot go. */
    readonly captchaMissing: string;
    /** The plate about an unconfirmed address; `{0}` is the address. */
    readonly confirmEmail: string;
    readonly questions: readonly string[];
}

/** The languages of the theme texts; another language gets English. */
type TSupportLanguage = 'en' | 'ru' | 'de' | 'th' | 'zh-CN' | 'zh-TW';

const TEXTS: Readonly<Record<TSupportLanguage, ISupportTexts>> = {
    en: {
        status: 'We reply within an hour',
        support: 'Support',
        person: 'You',
        captchaFailed: 'The robot check did not pass. Try again.',
        captchaMissing: 'The robot check did not load. Reload the page to write to us.',
        confirmEmail: 'We sent a link to {0}. Confirm the address, and the conversation will stay in your account.',
        questions: ['How much does it cost?', 'How do I connect a channel?', 'How do I try the demo?'],
    },
    ru: {
        status: 'Отвечаем в течение часа',
        support: 'Поддержка',
        person: 'Вы',
        captchaFailed: 'Проверка «я не робот» не прошла. Попробуйте ещё раз.',
        captchaMissing: 'Проверка «я не робот» не загрузилась. Обновите страницу, чтобы написать нам.',
        confirmEmail: 'Мы отправили ссылку на {0}. Подтвердите почту — и разговор сохранится в вашей учётной записи.',
        questions: ['Сколько стоит?', 'Как подключить канал?', 'Как попробовать демо?'],
    },
    de: {
        status: 'Wir antworten innerhalb einer Stunde',
        support: 'Support',
        person: 'Sie',
        captchaFailed: 'Die Roboterprüfung ist fehlgeschlagen. Versuchen Sie es erneut.',
        captchaMissing: 'Die Roboterprüfung wurde nicht geladen. Laden Sie die Seite neu, um uns zu schreiben.',
        confirmEmail:
            'Wir haben einen Link an {0} gesendet. Bestätigen Sie die Adresse, und das Gespräch bleibt in Ihrem Konto gespeichert.',
        questions: ['Was kostet es?', 'Wie verbinde ich einen Kanal?', 'Wie teste ich die Demo?'],
    },
    th: {
        status: 'เราตอบกลับภายในหนึ่งชั่วโมง',
        support: 'ฝ่ายสนับสนุน',
        person: 'คุณ',
        captchaFailed: 'การตรวจสอบว่าไม่ใช่หุ่นยนต์ไม่ผ่าน โปรดลองอีกครั้ง',
        captchaMissing: 'ไม่สามารถโหลดการตรวจสอบว่าไม่ใช่หุ่นยนต์ได้ โปรดโหลดหน้านี้ใหม่เพื่อส่งข้อความถึงเรา',
        confirmEmail: 'เราส่งลิงก์ไปที่ {0} แล้ว ยืนยันอีเมลเพื่อให้บทสนทนาอยู่ในบัญชีของคุณ',
        questions: ['ราคาเท่าไร', 'เชื่อมต่อช่องทางอย่างไร', 'ทดลองใช้เดโมอย่างไร'],
    },
    'zh-CN': {
        status: '我们会在一小时内回复',
        support: '客服',
        person: '您',
        captchaFailed: '人机验证未通过，请重试。',
        captchaMissing: '人机验证未能加载。请刷新页面后再给我们留言。',
        confirmEmail: '我们已向 {0} 发送链接。确认邮箱后，对话将保存在您的账号中。',
        questions: ['费用是多少？', '如何连接渠道？', '如何试用演示版？'],
    },
    'zh-TW': {
        status: '我們會在一小時內回覆',
        support: '客服',
        person: '您',
        captchaFailed: '真人驗證未通過，請再試一次。',
        captchaMissing: '人機驗證未能載入。請重新整理頁面後再傳送訊息給我們。',
        confirmEmail: '我們已將連結寄至 {0}。確認電子信箱後，對話會保存在您的帳號中。',
        questions: ['費用是多少？', '如何連接管道？', '如何試用示範版？'],
    },
};

/** The kit labels of the chat in every language but English, which the kit has itself. */
const KIT_LABELS: Readonly<Record<Exclude<TSupportLanguage, 'en'>, Readonly<Record<TSupportKitLabel, string>>>> = {
    ru: {
        chatComposerAria: 'Поле ввода сообщения',
        chatComposerHint: 'Enter — отправить, Shift + Enter — новая строка',
        chatEmptyThread: 'Сообщений пока нет',
        chatEmptyThreadHint: 'Напишите первое сообщение — ответ придёт сюда.',
        chatPlaceholder: 'Напишите сообщение…',
        chatRetryAria: 'Повторить отправку',
        chatRetryTooltip: 'Повторить',
        chatSendAria: 'Отправить сообщение',
        chatSendLabel: 'Отправить',
        chatStatusFailed: 'Не отправлено',
        chatStatusSending: 'Отправляется',
        chatStatusSent: 'Доставлено',
        chatWidgetClose: 'Закрыть чат',
        chatWidgetEmail: 'Почта',
        chatWidgetEmailHint: 'Ответ продублируем на эту почту',
        chatWidgetIntakeFailed: 'Сообщение не отправилось. Проверьте подключение к интернету и отправьте ещё раз.',
        chatWidgetLead: 'Задайте вопрос — ответим в этом окне и продублируем ответ на вашу почту.',
        chatWidgetMessage: 'Сообщение',
        chatWidgetMessagePlaceholder: 'Опишите вопрос',
        chatWidgetName: 'Имя',
        chatWidgetNameHint: 'Как к вам обращаться',
        chatWidgetOpen: 'Открыть чат',
        chatWidgetQuickLead: 'Частые вопросы',
        chatWidgetRetry: 'Попробовать снова',
        chatWidgetSignIn: 'Войти',
        chatWidgetSignInLead: 'Уже писали нам? Войдите — и вся переписка будет здесь.',
        chatWidgetSubmit: 'Отправить',
        chatWidgetTitle: 'Поддержка',
        chatWidgetUnavailable: 'Переписка не загрузилась',
        chatWidgetUnavailableHint: 'Проверьте подключение к интернету и попробуйте ещё раз.',
        chatWidgetUnread: 'Непрочитанных ответов: {{count}}',
    },
    de: {
        chatComposerAria: 'Nachrichtenfeld',
        chatComposerHint: 'Enter sendet, Umschalt + Enter beginnt eine neue Zeile',
        chatEmptyThread: 'Noch keine Nachrichten',
        chatEmptyThreadHint: 'Schreiben Sie die erste Nachricht – die Antwort kommt hierher.',
        chatPlaceholder: 'Nachricht schreiben…',
        chatRetryAria: 'Erneut senden',
        chatRetryTooltip: 'Erneut senden',
        chatSendAria: 'Nachricht senden',
        chatSendLabel: 'Senden',
        chatStatusFailed: 'Nicht gesendet',
        chatStatusSending: 'Wird gesendet',
        chatStatusSent: 'Zugestellt',
        chatWidgetClose: 'Chat schließen',
        chatWidgetEmail: 'E-Mail',
        chatWidgetEmailHint: 'Wir senden die Antwort auch an diese Adresse',
        chatWidgetIntakeFailed: 'Die Nachricht wurde nicht gesendet. Prüfen Sie die Internetverbindung und senden Sie sie erneut.',
        chatWidgetLead: 'Stellen Sie eine Frage – wir antworten in diesem Fenster und zusätzlich per E-Mail.',
        chatWidgetMessage: 'Nachricht',
        chatWidgetMessagePlaceholder: 'Beschreiben Sie Ihre Frage',
        chatWidgetName: 'Name',
        chatWidgetNameHint: 'Wie dürfen wir Sie ansprechen',
        chatWidgetOpen: 'Chat öffnen',
        chatWidgetQuickLead: 'Häufige Fragen',
        chatWidgetRetry: 'Erneut versuchen',
        chatWidgetSignIn: 'Anmelden',
        chatWidgetSignInLead: 'Haben Sie uns schon geschrieben? Melden Sie sich an, dann sehen Sie hier das ganze Gespräch.',
        chatWidgetSubmit: 'Senden',
        chatWidgetTitle: 'Support',
        chatWidgetUnavailable: 'Das Gespräch wurde nicht geladen',
        chatWidgetUnavailableHint: 'Prüfen Sie die Internetverbindung und versuchen Sie es erneut.',
        chatWidgetUnread: 'Ungelesene Antworten: {{count}}',
    },
    th: {
        chatComposerAria: 'ช่องพิมพ์ข้อความ',
        chatComposerHint: 'Enter เพื่อส่ง, Shift + Enter เพื่อขึ้นบรรทัดใหม่',
        chatEmptyThread: 'ยังไม่มีข้อความ',
        chatEmptyThreadHint: 'พิมพ์ข้อความแรก แล้วคำตอบจะแสดงที่นี่',
        chatPlaceholder: 'พิมพ์ข้อความ…',
        chatRetryAria: 'ส่งอีกครั้ง',
        chatRetryTooltip: 'ส่งอีกครั้ง',
        chatSendAria: 'ส่งข้อความ',
        chatSendLabel: 'ส่ง',
        chatStatusFailed: 'ส่งไม่สำเร็จ',
        chatStatusSending: 'กำลังส่ง',
        chatStatusSent: 'ส่งแล้ว',
        chatWidgetClose: 'ปิดแชต',
        chatWidgetEmail: 'อีเมล',
        chatWidgetEmailHint: 'เราจะส่งคำตอบไปที่อีเมลนี้ด้วย',
        chatWidgetIntakeFailed: 'ส่งข้อความไม่สำเร็จ ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วส่งอีกครั้ง',
        chatWidgetLead: 'ถามคำถามได้เลย เราจะตอบในหน้าต่างนี้และส่งคำตอบไปที่อีเมลของคุณ',
        chatWidgetMessage: 'ข้อความ',
        chatWidgetMessagePlaceholder: 'อธิบายคำถามของคุณ',
        chatWidgetName: 'ชื่อ',
        chatWidgetNameHint: 'ให้เราเรียกคุณว่าอะไร',
        chatWidgetOpen: 'เปิดแชต',
        chatWidgetQuickLead: 'คำถามที่พบบ่อย',
        chatWidgetRetry: 'ลองอีกครั้ง',
        chatWidgetSignIn: 'เข้าสู่ระบบ',
        chatWidgetSignInLead: 'เคยติดต่อเราแล้วใช่ไหม เข้าสู่ระบบเพื่อดูบทสนทนาทั้งหมดที่นี่',
        chatWidgetSubmit: 'ส่ง',
        chatWidgetTitle: 'ฝ่ายสนับสนุน',
        chatWidgetUnavailable: 'โหลดบทสนทนาไม่สำเร็จ',
        chatWidgetUnavailableHint: 'ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองอีกครั้ง',
        chatWidgetUnread: 'คำตอบที่ยังไม่ได้อ่าน: {{count}}',
    },
    'zh-CN': {
        chatComposerAria: '消息输入框',
        chatComposerHint: 'Enter 发送，Shift + Enter 换行',
        chatEmptyThread: '暂无消息',
        chatEmptyThreadHint: '发送第一条消息，回复会显示在这里。',
        chatPlaceholder: '输入消息…',
        chatRetryAria: '重新发送',
        chatRetryTooltip: '重新发送',
        chatSendAria: '发送消息',
        chatSendLabel: '发送',
        chatStatusFailed: '发送失败',
        chatStatusSending: '发送中',
        chatStatusSent: '已送达',
        chatWidgetClose: '关闭聊天',
        chatWidgetEmail: '电子邮箱',
        chatWidgetEmailHint: '回复也会发送到此邮箱',
        chatWidgetIntakeFailed: '消息未发送。请检查网络连接后重新发送。',
        chatWidgetLead: '请提出您的问题，我们会在此窗口回复，并将回复发送到您的邮箱。',
        chatWidgetMessage: '消息',
        chatWidgetMessagePlaceholder: '描述您的问题',
        chatWidgetName: '姓名',
        chatWidgetNameHint: '我们该如何称呼您',
        chatWidgetOpen: '打开聊天',
        chatWidgetQuickLead: '常见问题',
        chatWidgetRetry: '重试',
        chatWidgetSignIn: '登录',
        chatWidgetSignInLead: '之前联系过我们？登录后即可在此查看全部对话。',
        chatWidgetSubmit: '发送',
        chatWidgetTitle: '客服',
        chatWidgetUnavailable: '对话未能加载',
        chatWidgetUnavailableHint: '请检查网络连接后重试。',
        chatWidgetUnread: '未读回复：{{count}}',
    },
    'zh-TW': {
        chatComposerAria: '訊息輸入框',
        chatComposerHint: 'Enter 傳送，Shift + Enter 換行',
        chatEmptyThread: '尚無訊息',
        chatEmptyThreadHint: '傳送第一則訊息，回覆會顯示在這裡。',
        chatPlaceholder: '輸入訊息…',
        chatRetryAria: '重新傳送',
        chatRetryTooltip: '重新傳送',
        chatSendAria: '傳送訊息',
        chatSendLabel: '傳送',
        chatStatusFailed: '傳送失敗',
        chatStatusSending: '傳送中',
        chatStatusSent: '已送達',
        chatWidgetClose: '關閉聊天',
        chatWidgetEmail: '電子信箱',
        chatWidgetEmailHint: '回覆也會寄到此信箱',
        chatWidgetIntakeFailed: '訊息未傳送。請檢查網路連線後重新傳送。',
        chatWidgetLead: '請提出您的問題，我們會在此視窗回覆，並將回覆寄到您的信箱。',
        chatWidgetMessage: '訊息',
        chatWidgetMessagePlaceholder: '描述您的問題',
        chatWidgetName: '姓名',
        chatWidgetNameHint: '我們該如何稱呼您',
        chatWidgetOpen: '開啟聊天',
        chatWidgetQuickLead: '常見問題',
        chatWidgetRetry: '重試',
        chatWidgetSignIn: '登入',
        chatWidgetSignInLead: '之前聯絡過我們？登入後即可在此查看全部對話。',
        chatWidgetSubmit: '傳送',
        chatWidgetTitle: '客服',
        chatWidgetUnavailable: '對話未能載入',
        chatWidgetUnavailableHint: '請檢查網路連線後重試。',
        chatWidgetUnread: '未讀回覆：{{count}}',
    },
};

/** The texts of the chat in the language of the page. */
export function supportTextsOf(languageTag: string): ISupportTexts {
    return Object.hasOwn(TEXTS, languageTag) ? TEXTS[languageTag as TSupportLanguage] : TEXTS.en;
}

/** A kit label of the chat in the language of the page; empty where the theme has none. */
function kitLabelOf(languageTag: string, key: TRtKitLabelKey, params: TRtKitLabelParams = {}): string {
    const labels: Readonly<Partial<Record<TRtKitLabelKey, string>>> =
        languageTag !== 'en' && Object.hasOwn(KIT_LABELS, languageTag) ? KIT_LABELS[languageTag as keyof typeof KIT_LABELS] : {};

    // The kit leaves the values inside a label to its application.
    return (labels[key] ?? '').replace('{{count}}', String(params['count'] ?? ''));
}

/**
 * The kit labels of the chat, for the components of the chat alone: they come with its piece of the
 * build, and the page keeps its own labels.
 */
export const SUPPORT_LABEL_PROVIDERS: Provider[] = [
    {
        provide: RT_KIT_TRANSLATOR,
        useFactory: (): Signal<TRtKitTranslator> => {
            const page: Signal<TRtKitTranslator> = inject(RT_KIT_TRANSLATOR, { skipSelf: true });
            const language: string = inject(KC_MESSAGES).currentLanguage.languageTag;

            return computed(
                (): TRtKitTranslator =>
                    (key: TRtKitLabelKey, params?: TRtKitLabelParams): string =>
                        kitLabelOf(language, key, params) || page()(key, params)
            );
        },
    },
    {
        provide: RT_KIT_LABELS,
        useFactory: (): Signal<TRtKitLabelMap> => {
            const page: Signal<TRtKitLabelMap> = inject(RT_KIT_LABELS, { skipSelf: true });
            const translator: Signal<TRtKitTranslator> = inject(RT_KIT_TRANSLATOR);

            return computed((): TRtKitLabelMap => {
                const keys: TRtKitLabelKey[] = Object.keys(page()) as TRtKitLabelKey[];

                return Object.fromEntries(
                    keys.map((key: TRtKitLabelKey): [TRtKitLabelKey, string] => [key, translator()(key) || page()[key]])
                ) as TRtKitLabelMap;
            });
        },
    },
];
