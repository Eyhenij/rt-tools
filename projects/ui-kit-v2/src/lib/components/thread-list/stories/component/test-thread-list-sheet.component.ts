import { ChangeDetectionStrategy, Component, signal, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { STORY_TRIGGER_ATTRIBUTE } from '../../../../../showcase/story-overlay';
import { RtFieldComponent } from '../../../field/rt-field.component';
import { IRtSelect } from '../../../select/rt-select.model';
import { RtSelectComponent } from '../../../select/rt-select.component';
import { RtThreadListComponent } from '../../rt-thread-list.component';
import { RtThreadListFiltersDirective, RtThreadListRowDirective } from '../../rt-thread-list.directives';
import { IRtThreadList } from '../../rt-thread-list.model';

/** Строка списка витрины: подпись и последняя реплика. */
interface ISheetRow extends IRtThreadList.Row {
    readonly title: string;
    readonly meta: string;
}

/**
 * Список бесед в рамке телефона. Рамка шириной 375 даёт экран кадра 8816:2823: панель отборов,
 * которую открывает кнопка рядом с поиском, встаёт нижней шторкой «Фильтры» с полем «Состояние»,
 * «Применить» на всю ширину подвала и значком «Сбросить» в шапке. Узкий ответ даёт история
 * подменой службы точек перехода — с первой отрисовки, а не после смены окна.
 *
 * Выбор состояния — настоящий выбор кита, касание в нём пишет (`sheetTapApplies`); применённое
 * состояние держит хозяин, и отметку, сброс, «Применить», вопрос и точку видно вживую.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-thread-list-sheet',
    templateUrl: './test-thread-list-sheet.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // angular
        FormsModule,

        // components
        RtFieldComponent,
        RtSelectComponent,
        RtThreadListComponent,
        RtThreadListFiltersDirective,
        RtThreadListRowDirective,
    ],
})
export class TestRtThreadListSheetComponent {
    public readonly rows: readonly ISheetRow[] = [
        { id: 3, hasUnread: true, title: '№3 Анна Смирнова', meta: 'Подскажите, есть ли свободные номера?' },
        { id: 2, hasUnread: false, title: '№2 Игорь Петров', meta: 'Спасибо, приедем в пятницу' },
        { id: 1, hasUnread: false, title: '№1 Ольга Кузнецова', meta: 'Трансфер из аэропорта' },
    ];

    /** Первым пунктом — «все состояния»: снятый отбор выбирается тем же движением, что и любое. */
    public readonly states: readonly IRtSelect.Option<string>[] = [
        { label: 'Все состояния', value: '' },
        { label: 'Живой', value: 'live' },
        { label: 'Закрытый', value: 'closed' },
    ];

    /** Применённое состояние: им сужен список, по нему горит точка. */
    public readonly applied: WritableSignal<string> = signal<string>('');

    /** Состояние в поле: касание отмечает его, «Применить» пишет в применённое. */
    public readonly draft: WritableSignal<string> = signal<string>('');

    public readonly triggerAttribute: string = STORY_TRIGGER_ATTRIBUTE;

    public sheet: boolean = true;
}
