import { IRtSideMenu } from '../../rt-side-menu.model';

/** Длинное имя пункта: им показывают, как меню переносит текст. */
const longItemName: string = 'Item 2 Lorem Ipsum is simply dummy text of the printing and typesetting industry';

/**
 * Пункты меню витрины — те же, что в истории бокового меню первого кита: те же разделы, подписи,
 * вложенность и длинные подписи, чтобы два кадра сравнивались строка в строку. Значки Material
 * заменены значками кита по `rt-icon-sets.ts`, а где пары там нет — ближайшими по рисунку.
 * Стрелку у раздела с подменю второй кит рисует сам, поэтому кнопки со стрелкой у разделов нет.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
export const SIDE_MENU_STORY_ITEMS: readonly IRtSideMenu.Item[] = [
    {
        id: 1,
        glyph: 'clone',
        name: 'Content',
        submenu: [
            { id: 2, name: 'News', link: '/content/news' },
            { id: 3, name: 'Learn', link: '/content/learn' },
            { id: 4, name: 'Review', link: '/content/review' },
            { id: 5, name: 'Press release', link: '/content/press-release' },
            { id: 6, name: 'L1', link: '/content/l1' },
            { id: 7, name: 'L2', link: '/content/l2' },
            { id: 8, name: 'L3', link: '/content/l3' },
            { id: 9, name: 'Sidebar', link: '/content/sidebar' },
            { id: 10, name: 'Mega Menu', link: '/content/mega-menu' },
            { id: 11, name: 'Home page', link: '/content/home-page' },
        ],
    },
    { id: 12, glyph: 'cog', name: 'Settings', link: '/settings' },
    { id: 13, glyph: 'users', name: 'Users', link: '/users' },
    { id: 14, glyph: 'images', name: 'Media', link: '/media' },
    { id: 15, glyph: 'link', name: 'Links', link: '/links' },
    { id: 16, glyph: 'directions', name: 'Redirects', link: '/redirects' },
    { id: 17, glyph: 'user-plus', name: 'Add user', link: '/add-manager' },
    { id: 18, glyph: 'hashtag', name: 'Tags', link: '/tags' },
    {
        id: 19,
        glyph: 'th-large',
        name: 'Collections',
        submenu: [
            { id: 20, name: 'Products', link: '/collections/products' },
            { id: 21, name: 'Specifications', link: '/collections/specifications' },
            { id: 22, name: 'Brands', link: '/collections/brands' },
            { id: 23, name: 'Coupons', link: '/collections/coupons' },
        ],
    },
    {
        id: 24,
        glyph: 'question-circle',
        name: 'Test long name',
        submenu: [
            { id: 25, glyph: 'info-circle', name: 'Link1', link: '/test/1' },
            {
                id: 26,
                glyph: 'folder',
                name: 'Level 1 Lorem Ipsum is simply dummy text of the printing and typesetting industry',
                submenu: [
                    { id: 27, name: 'Item 1', link: '/test/level1/1', iconButton: { glyph: 'ico-plus', data: 'data' } },
                    {
                        id: 28,
                        name: longItemName,
                        link: '/test/level1/2',
                        iconButton: { glyph: 'pencil', data: 'data' },
                    },
                    {
                        id: 29,
                        glyph: 'folder',
                        name: 'Level 2',
                        submenu: [
                            {
                                id: 30,
                                name: 'Item 1 Lorem Ipsum is simply dummy text of the printing and typesetting industry',
                                link: '/test/level1/level2/1',
                                iconButton: { glyph: 'ico-plus', data: 'data' },
                            },
                            {
                                id: 31,
                                name: longItemName,
                                link: '/test/level1/level2/2',
                            },
                            {
                                id: 32,
                                glyph: 'info-circle',
                                name: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry',
                                link: '/test/level1/level2/3',
                                iconButton: { glyph: 'ico-plus', data: 'data' },
                            },
                            {
                                id: 33,
                                glyph: 'folder',
                                name: 'Level 3 Lorem Ipsum is simply dummy text of the printing and typesetting industry',
                                submenu: [
                                    {
                                        id: 34,
                                        name: 'Item 1',
                                        link: '/test/level1/level2/level3/1',
                                        iconButton: { glyph: 'ico-plus', data: 'data' },
                                    },
                                    {
                                        id: 35,
                                        name: longItemName,
                                        link: '/test/level1/level2/level3/2',
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            { id: 36, name: 'Link 2 Lorem Ipsum is simply dummy text of the printing and typesetting', link: '/test/2' },
        ],
    },
];

/** Путь до самого глубокого пункта: так первый кит показывает активное меню. */
export const SIDE_MENU_STORY_DEEP_ACTIVE: ReadonlyArray<string | number> = [24, 26, 29, 33, 35];

/**
 * Меню с именами значков Material первого кита как есть — проверка значков вне набора. Имена с
 * парой в перечне кита рисуются значками кита, «Папка» — именем кита. «Запуски» несут имя, которого
 * в ките нет, и у пункта, и у кнопки строки: без своего шаблона на их месте пусто, со своим —
 * значок приложения.
 */
export const SIDE_MENU_ICONS_STORY_ITEMS: readonly IRtSideMenu.Item[] = [
    {
        id: 501,
        glyph: 'home',
        name: 'Главная',
        submenu: [
            { id: 511, glyph: 'chart-bar', name: 'Отчёты', link: '/reports', iconButton: { glyph: 'arrow-right' } },
            { id: 512, glyph: 'th-large', name: 'Дашборды', link: '/dashboards', iconButton: { glyph: 'ico-plus' } },
            { id: 513, glyph: 'chart-line', name: 'Мониторинг', link: '/monitoring' },
            { id: 516, glyph: 'rocket_launch', name: 'Запуски', link: '/launches', iconButton: { glyph: 'rocket_launch' } },
            { id: 514, glyph: 'folder', name: 'Папка', submenu: [{ id: 515, name: 'Вложенный отчёт', link: '/reports/nested' }] },
        ],
    },
    { id: 502, glyph: 'cog', name: 'Настройки', link: '/settings' },
    { id: 503, glyph: 'th-large', name: 'Дашборды', link: '/dashboards' },
    { id: 504, glyph: 'rocket_launch', name: 'Запуски', link: '/launches' },
];

export const SIDE_MENU_ICONS_STORY_ACTIVE: ReadonlyArray<string | number> = [501, 511];
