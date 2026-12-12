import { ChangeDetectionStrategy, Component, computed, input, InputSignal, Signal } from '@angular/core';

import { IRtServiceLogo } from '../../../../../../lib/components/service-logo/rt-service-logo.model';
import { RtTagComponent } from '../../../../../../lib/components/tag/rt-tag.component';
import { RtThreadListComponent } from '../../../../../../lib/components/thread-list/rt-thread-list.component';
import {
    RtThreadListFiltersDirective,
    RtThreadListRowDirective,
    RtThreadListTabsDirective,
} from '../../../../../../lib/components/thread-list/rt-thread-list.directives';
import { IRtThreadList } from '../../../../../../lib/components/thread-list/rt-thread-list.model';
import { RtToggleButtonGroupComponent } from '../../../../../../lib/components/toggle-button-group/rt-toggle-button-group.component';
import { IRtToggleButtonGroup } from '../../../../../../lib/components/toggle-button-group/rt-toggle-button-group.model';
import { RtWorkspaceDetailsComponent } from '../../../../../../lib/components/workspace-details/rt-workspace-details.component';
import { IRtWorkspaceDetails } from '../../../../../../lib/components/workspace-details/rt-workspace-details.model';
import { RtWorkspaceComponent } from '../../../../../../lib/components/workspace/rt-workspace.component';
import {
    RtWorkspaceAsideDirective,
    RtWorkspaceCenterDirective,
    RtWorkspaceListDirective,
} from '../../../../../../lib/components/workspace/rt-workspace.directives';
import { IRtWorkspace } from '../../../../../../lib/components/workspace/rt-workspace.model';
import { RtChatComponent } from '../../rt-chat.component';
import { ERtChatMessageStatus, IRtChat } from '../../rt-chat.model';

/** Ширина окна, под которую нарисован кадр макета. */
export enum ETestOperatorDeskDevice {
    Desktop = 'desktop',
    Tablet = 'tablet',
    Phone = 'phone',
}

const GUEST_NAME: string = 'Анна Смирнова';

/** Поле вокруг рабочего стола по кадру макета каждой ширины; высоту держит холст без прокрутки. */
const FRAMES: Readonly<Record<ETestOperatorDeskDevice, string>> = {
    [ETestOperatorDeskDevice.Desktop]: 'padding-inline: 46px; block-size: 100dvh',
    [ETestOperatorDeskDevice.Tablet]: 'padding-inline: 17px; block-size: 100dvh',
    [ETestOperatorDeskDevice.Phone]: 'padding-inline: 1px; block-size: 100dvh; background: var(--rt-color-bg-page)',
};

/** Строка списка разговоров: имя, последняя реплика и метка ожидания */
interface IDeskRow extends IRtThreadList.Row {
    readonly title: string;
    readonly preview: string;
    readonly waiting?: boolean;
}

/** Сегодняшнее время по часам браузера: макет пишет время ленты местными часами */
function today(hours: number, minutes: number): string {
    const date: Date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
}

/**
 * Время в закреплённый день 11.12.2026: лента на телефоне печатает полную дату, и день от часов
 * браузера менял бы кадр каждые сутки.
 */
function fixedDay(hours: number, minutes: number): string {
    return new Date(2026, 11, 11, hours, minutes, 0, 0).toISOString();
}

/** Реплики разговора со временем, которое даёт `at`. */
function talk(at: (hours: number, minutes: number) => string): readonly IRtChat.Message[] {
    return [
        { id: 1, author: GUEST_NAME, own: false, text: 'Добрый день! Можно заехать на час раньше?', createdAt: at(12, 40) },
        {
            id: 2,
            author: 'Вы',
            own: true,
            text: 'Здравствуйте! Да, дом будет готов к 13:00.',
            createdAt: at(12, 40),
            status: ERtChatMessageStatus.Read,
        },
        { id: 3, author: GUEST_NAME, own: false, text: 'Спасибо, отлично!', createdAt: at(12, 40) },
    ];
}

/**
 * Рабочий стол оператора: список разговоров, разговор и карточка человека. Данные взяты из кадров
 * набора «Workspace» макета, чтобы историю можно было наложить на кадр.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-operator-desk',
    templateUrl: './test-operator-desk.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtChatComponent,
        RtTagComponent,
        RtThreadListComponent,
        RtThreadListFiltersDirective,
        RtThreadListRowDirective,
        RtThreadListTabsDirective,
        RtToggleButtonGroupComponent,
        RtWorkspaceAsideDirective,
        RtWorkspaceCenterDirective,
        RtWorkspaceComponent,
        RtWorkspaceDetailsComponent,
        RtWorkspaceListDirective,
    ],
})
export class TestOperatorDeskComponent {
    protected readonly frame: Signal<string> = computed((): string => `box-sizing: border-box; ${FRAMES[this.device()]}`);

    protected readonly phone: Signal<boolean> = computed((): boolean => this.device() === ETestOperatorDeskDevice.Phone);

    protected readonly desktop: Signal<boolean> = computed((): boolean => this.device() === ETestOperatorDeskDevice.Desktop);

    /** На телефоне день закреплён: там лента печатает дату; шире — «Сегодня», как в макете. */
    protected readonly messages: Signal<readonly IRtChat.Message[]> = computed((): readonly IRtChat.Message[] =>
        talk(this.phone() ? fixedDay : today)
    );

    public readonly device: InputSignal<ETestOperatorDeskDevice> = input<ETestOperatorDeskDevice>(ETestOperatorDeskDevice.Desktop);

    /** Что стоит в середине на планшете и телефоне: переключает приложение. */
    public readonly view: InputSignal<IRtWorkspace.NarrowView | null> = input<IRtWorkspace.NarrowView | null>(null);

    public readonly sign: IRtServiceLogo.Item = { glyph: 'globe', label: 'Сайт' };

    public readonly tabOptions: ReadonlyArray<IRtToggleButtonGroup.Option<string>> = [
        { value: 'all', label: 'Все' },
        { value: 'waiting', label: 'Ждут ответа' },
        { value: 'archive', label: 'Архив' },
    ];

    public readonly rows: readonly IDeskRow[] = [
        { id: 1, hasUnread: true, sign: this.sign, title: 'Иван Петров', preview: 'Отправил документы' },
        { id: 2, hasUnread: false, sign: this.sign, title: GUEST_NAME, preview: 'Можно заехать на час раньше?', waiting: true },
        { id: 3, hasUnread: false, sign: this.sign, title: 'Мария Козлова', preview: 'Спасибо за отдых!' },
        { id: 4, hasUnread: false, sign: this.sign, title: 'Олег Иванов', preview: 'Бронь подтверждена' },
    ];

    public readonly booking: readonly IRtWorkspaceDetails.Row[] = [
        { label: 'Гость', value: GUEST_NAME },
        { label: 'Телефон', value: '+7 900 123-45-67' },
        { label: 'Статус', value: 'Подтверждено', tag: 'success' },
    ];

    public readonly money: readonly IRtWorkspaceDetails.MoneyRow[] = [
        { label: 'Проживание, 3 ночи', amount: 45000 },
        { label: 'Уборка', amount: 3000 },
        { label: 'Комиссия площадки', amount: -2400 },
        { label: 'Итого', amount: 45600, total: true },
    ];

    public readonly toggles: readonly IRtWorkspaceDetails.Toggle[] = [{ id: 'reminder', label: 'Напоминание гостю', value: true }];

    public readonly transition: IRtWorkspaceDetails.Transition = {
        options: [],
        loading: false,
        error: null,
        submitting: false,
        submitError: null,
        success: null,
        currentStageLabel: null,
        noTransitionsText: 'Переходов нет',
    };

    public readonly audit: IRtWorkspaceDetails.Audit = {
        steps: [],
        loading: false,
        loadingMore: false,
        hasMore: false,
        error: null,
        emptyText: 'Событий нет',
    };

    public readonly bookingActions: readonly IRtWorkspaceDetails.Action[] = [
        { id: 'confirm', label: 'Подтвердить бронь', glyph: 'check' },
        { id: 'cancel', label: 'Отменить', glyph: 'ico-close', theme: 'danger', appearance: 'outlined' },
    ];

    public readonly profile: IRtWorkspaceDetails.Profile = { sign: this.sign, name: 'Анна С.', contact: 'anna.s@example.com' };

    public readonly notice: IRtWorkspaceDetails.Notice = {
        severity: 'warning',
        text: 'Возможно, это тот же человек: Анна Смирнова, anna@example.com. Почта подтверждена, организация «Вилла у моря».',
    };

    public readonly person: readonly IRtWorkspaceDetails.Row[] = [
        { label: 'Страница начала', value: 'example.com/ru/pricing' },
        { label: 'Язык', value: 'Русский' },
        { label: 'Почта', value: 'Не подтверждена', tag: 'warning' },
    ];

    public readonly personActions: readonly IRtWorkspaceDetails.Action[] = [{ id: 'merge', label: 'Склеить разговоры', glyph: '' }];
}
