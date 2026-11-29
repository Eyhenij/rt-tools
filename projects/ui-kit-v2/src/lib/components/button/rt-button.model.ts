/**
 * Типы и варианты для директивы `[rtButton]`.
 *
 * Собственный `rt-button` без внешних зависимостей — палитра определяется
 * CSS-переменными `--rt-color-*` в стилях либы.
 */
export namespace IButton {
    /** Семантическая палитра. По умолчанию — `primary`. */
    export type Theme = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';

    /** Внешний вид: filled (заливка), outlined (контур), text (без фона). */
    export type Appearance = 'filled' | 'outlined' | 'text';

    /** Размер по высоте: sm — 30px, md — 40px (default), lg — 50px, xl — 60px, 2xl — 70px. */
    export type Size = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

    /** Положение иконки относительно лейбла. */
    export type IconPos = 'left' | 'right';

    /**
     * Подпись во время загрузки: `keep` — спиннер рядом с подписью, `hide` — подпись и иконка
     * невидимы, но держат ширину кнопки, а спиннер стоит по центру.
     */
    export type LoadingLabel = 'keep' | 'hide';

    /**
     * Вид, который кнопке задаёт место, где она стоит, — например слот подвала панели. Названное
     * здесь сильнее входов кнопки, неназванное берётся из входов. `icon: null` снимает значок,
     * имя значка ставит его кнопке, у которой своего нет; `label` подменяет подпись.
     */
    export interface PlaceLook {
        readonly theme?: Theme;
        readonly appearance?: Appearance;
        /** Шаг размера места: главная кнопка в шапке шторки стоит шагом `sm`, как действие шапки шторки. */
        readonly size?: Size;
        readonly icon?: string | null;
        readonly label?: string;
        /**
         * Только значок, видом «×» шапки шторки: круг 40 со значком 20, без цвета темы. Подпись
         * не рисуется и становится именем кнопки для скринридера, если своего имени у кнопки нет;
         * спиннер ожидания встаёт на место значка.
         */
        readonly iconOnly?: boolean;
    }
}
