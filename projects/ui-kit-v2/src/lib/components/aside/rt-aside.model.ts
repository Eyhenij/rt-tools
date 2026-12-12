/**
 * Варианты ширины side-sheet:
 * - `sm` — 400px (`--rt-aside-width-sm`)
 * - `md` — 540px (`--rt-aside-width-md`, дефолт)
 * - `lg` — 720px (`--rt-aside-width-lg`)
 */
export type TRtAsideSize = 'sm' | 'md' | 'lg';

/**
 * Раскладка контентной зоны side-sheet:
 * - `default` — контентная зона сама скроллится при overflow (штатный режим);
 * - `tabs` — контент — это `rt-tabs`: внешняя зона перестаёт быть скроллером,
 *   полоса вкладок прибита, скроллится только контент активной вкладки
 *   (`rt-tabs__content`).
 */
export type TRtAsideContentLayout = 'default' | 'tabs';
