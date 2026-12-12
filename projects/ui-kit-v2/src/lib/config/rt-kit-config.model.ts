import { IButton, IRtIcon, IRtInput, TRtDataTableLook, TRtLabelCase, TRtRadius, TRtTooltipPlacement } from '../models';
import { ITheme } from '../platform/theme.model';

/**
 * Настройки кита: то, чем приложение задаёт вид на старте.
 *
 * Всё необязательное — и сам объект, и каждое его поле. Кит, которому не дали
 * ни одной настройки, рисует ровно то же, что рисовал до их появления.
 */
export namespace IRtKitConfig {
    /** Умолчания на весь кит. */
    export interface Global {
        /** Тема первой прорисовки, пока человек ничего не выбирал. Годится и «за машиной». */
        theme?: ITheme.Choice;
    }

    /** Умолчания кнопки. Названы только те виды, которые у кнопки уже есть входом. */
    export interface Button {
        appearance?: IButton.Appearance;
        size?: IButton.Size;
        /** Шаг скругления всех кнопок, пока на кнопке не назван свой. */
        radius?: TRtRadius;
    }

    /** Умолчания шторы. */
    export interface Aside {
        /**
         * Закрывает ли `Escape` открытую штору.
         *
         * Умолчание кита — закрывает. Приложению, которому это мешает, иначе
         * пришлось бы писать отказ на каждом вызове, и забытый вызов отличался
         * бы от остальных.
         */
        closeOnEscape?: boolean;
    }

    /** Умолчания таблицы первого кита — и отдельной, и той, что стоит внутри списка. */
    export interface DataTable {
        /** Вид семьи. Умолчание кита — вид первого кита. */
        look?: TRtDataTableLook;
    }

    /** Умолчания списка первого кита. */
    export interface DataList {
        /** Вид поля поиска. Умолчание кита — `fill`, как у поля Material первого кита. */
        appearance?: IRtInput.Appearance;

        /** Вид полей отбора. Умолчание кита — `outline`, как у первого кита. */
        filterAppearance?: IRtInput.Appearance;
    }

    /**
     * Умолчания поля выбора записей и поля строк. Оба читают значки, вид кнопки приглашения и перенос
     * названия; поиск и пустой результат есть только у поля выбора записей.
     */
    export interface DynamicSelector {
        /**
         * Значок кнопки приглашения. Умолчание кита — кнопка без значка.
         * @deprecated Задайте `invitationButtonGlyph`; поле снимается не раньше следующей минорной версии после выпуска с RT-3872.
         */
        invitationButtonIcon?: IRtIcon.Name | null;
        /** Значок кнопки приглашения строкой; сильнее `invitationButtonIcon`. Вход компонента сильнее обоих. */
        invitationButtonGlyph?: string;
        /** Вид кнопки приглашения. Умолчание кита — `outlined`. */
        invitationButtonAppearance?: IButton.Appearance;
        /**
         * Значок кнопки «Очистить список». Умолчание кита — `close`.
         * @deprecated Задайте `clearGlyph`; поле снимается не раньше следующей минорной версии после выпуска с RT-3872.
         */
        clearIcon?: IRtIcon.Name;
        /** Значок кнопки «Очистить список» строкой; сильнее `clearIcon`. Вход компонента сильнее обоих. */
        clearGlyph?: string;
        /** Вид поля поиска в окне выбора. Умолчание кита — `outline`. */
        searchAppearance?: IRtInput.Appearance;
        /** Подпись пустого результата поиска. Умолчание кита — пустая строка, то есть подпись кита. */
        emptyResultsText?: string;
        /** Переносится ли название строки списка. Умолчание кита — переносится. */
        titleWrap?: boolean;
        /** Шаг скругления поля поиска в окне выбора. Умолчание кита — скругление самого поля. */
        searchRadius?: TRtRadius | null;
        /** Выделять ли в подписи пункта символы, совпавшие с поиском. Умолчание кита — не выделять. */
        highlightSearch?: boolean;
        /** Подпись кнопки применения в окне выбора. Умолчание кита — пустая строка, то есть подпись кита. */
        applyLabel?: string;
        /** Регистр подписи кнопки применения. Умолчание кита — `none`, подпись как есть. */
        applyLabelCase?: TRtLabelCase;
        /** Получает ли поле поиска фокус при открытии окна выбора. Умолчание кита — не получает. */
        autofocusSearch?: boolean;
    }

    /**
     * Умолчания подсказки `rtTooltip`. Вход на элементе перебивает их, как у кнопки: приложению с
     * сотнями подсказок не приходится повторять одно и то же на каждой.
     */
    export interface Tooltip {
        /** Прячет ли клик открытую подсказку. Умолчание кита — прячет; `false` — как у Material. */
        hideOnClick?: boolean;
        /** Сторона подсказки. Умолчание кита — сверху, под материальным набором снизу. */
        placement?: TRtTooltipPlacement;
        /** Задержка показа при наведении, мс. Умолчание кита — 300. */
        showDelay?: number;
    }

    /**
     * Умолчания полей общей базы: ввода, автокомплита, числа, дат, выбора и прочих. Вход на поле
     * перебивает их.
     */
    export interface FormControl {
        /** Доходит ли крестик очистки по Tab. Умолчание кита — не доходит. */
        clearTabbable?: boolean;
    }

    /** Умолчания по узлам: каждое действует на одну семью и перебивает общее. */
    export interface Components {
        button?: Button;
        formControl?: FormControl;
        aside?: Aside;
        dataTable?: DataTable;
        dataList?: DataList;
        dynamicSelector?: DynamicSelector;
        tooltip?: Tooltip;
    }

    /** Весь объект настроек целиком. */
    export interface Config {
        global?: Global;
        components?: Components;
    }
}
