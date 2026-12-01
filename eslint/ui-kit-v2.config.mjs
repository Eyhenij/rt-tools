import { allBoundaries } from './boundaries/index.mjs';

const neighbourReexportMessage =
    'Не реэкспортируй символ соседнего пакета @rt-tools. Импортируй его из того пакета, которому он принадлежит.';

const classSearchMessage =
    'Тест ищет узел по роли, тегу или qa-dataid. Класс проверяется в expect у найденного узла, искать по нему нельзя.';

// Поиск по классу в строке теста. Предел правила: селектор из переменной, `matches(SEL)` и отбор
// функцией, вынесенной из вызова, по тексту не видны.
// Текст стилей с `{`, расширение файла, почта, ключ хранилища и слово с прописной под него не попадают.
const NOT_FILE = '(?!(?:[cm]?[jt]s|s?css|html|json|mdx?|svg|spec|component)(?![\\w-]))';
const TAG = '(?:button|div|form|h[1-6]|img|input|label|li|mark|nav|ol|option|section|span|svg|table|td|th|tr|ul)';
const KIT_CLASS = '\\.(?:rt|cdk|mat|own)-';
// Класс после тега или id: класс кита — после любого, прочий — после тега HTML.
const AFTER_TAG = `(?:^|[\\s>,+~(])(?:[a-z#][\\w-]*(?::[\\w-]+(?:\\([^)]*\\))?)*${KIT_CLASS}|${TAG}(?::[\\w-]+)*\\.(?:$|${NOT_FILE}[a-z]))`;
const INNER = `[\\s>,+~()\\]*]\\.(?:$|-?${NOT_FILE}[_a-z])|${AFTER_TAG}|\\[class[~|^$*]?=`;
const classIn = (pattern) => `/^(?![^]*\\{)[^]*?(?:${pattern})/`;
const CLASS_SELECTOR = classIn(`^\\.-?${NOT_FILE}[_a-z]|${INNER}`);
const CLASS_PREFIX = classIn(`^\\.(?:$|-?${NOT_FILE}[_a-z])|${INNER}`);
// Кусок шаблона после подстановки: точка в его начале продолжает чужое имя, если это не класс кита.
const CLASS_TAIL = classIn(`^${KIT_CLASS}|${INNER}`);

// Отбор узла: класс в его условии — тот же поиск. Проверка вида у того, что отбирают, законна.
const SEARCH = 'CallExpression[callee.property.name=/^(find|findIndex|findLast|filter|query|queryAll)$/] > .arguments';

// Блоки второго кита. Корневой конфиг подключает их после общего запрета реэкспорта: в плоском
// конфиге правило берётся из последнего подошедшего блока, и исключение для корня кита должно
// стоять ниже запрета, который оно уточняет.
export const uiKitV2Config = [
    {
        // Второй кит собран точками входа: ядро, по одной на компонент и `rich-editor`. Вход берёт
        // соседний по имени пакета: сборщик пакета собирает входы порознь, и относительный путь в
        // чужой вход он отвергает. Файлы входов лежат не над исходниками, поэтому правило само
        // входы не узнаёт — исключение названо здесь.
        files: ['projects/ui-kit-v2/src/**/*.ts'],
        ignores: ['**/*.spec.ts', '**/stories/**', 'projects/ui-kit-v2/src/showcase/**', 'projects/ui-kit-v2/src/testing/**'],
        rules: {
            '@nx/enforce-module-boundaries': [
                'error',
                {
                    enforceBuildableLibDependency: true,
                    allow: [
                        '@rt-tools/ui-kit-v2',
                        '@rt-tools/ui-kit-v2/*',
                        '@rt-tools/agent-kit/cargo',
                        '^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$',
                    ],
                    depConstraints: allBoundaries,
                },
            ],
        },
    },
    {
        // Корень второго кита переотдаёт свои же точки входа: так приложение берёт компонент из
        // корня, а сборщик кладёт в кусок только модуль этого компонента. Соседний пакет
        // реэкспортировать по-прежнему нельзя.
        files: ['projects/ui-kit-v2/src/public-api.ts'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: 'ExportNamedDeclaration[source.value=/^@rt-tools\\//]:not([source.value=/^@rt-tools\\/ui-kit-v2\\//])',
                    message: neighbourReexportMessage,
                },
                {
                    selector: 'ExportAllDeclaration[source.value=/^@rt-tools\\//]:not([source.value=/^@rt-tools\\/ui-kit-v2\\//])',
                    message: neighbourReexportMessage,
                },
            ],
        },
    },
    {
        // Прежние имена держат два входа: `core` отдаёт модель таблицы, пока имена не сняты, таблица —
        // свою модель. Другой вход кита и соседний пакет они не переотдают.
        files: ['projects/ui-kit-v2/src/lib/core.ts', 'projects/ui-kit-v2/src/lib/components/data-table/index.ts'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: 'ExportNamedDeclaration[source.value=/^@rt-tools\\//]',
                    message: neighbourReexportMessage,
                },
                {
                    selector:
                        'ExportAllDeclaration[source.value=/^@rt-tools\\//]:not([exported=null][exportKind="value"][source.value=/^@rt-tools\\/ui-kit-v2\\/data-table-model$/])',
                    message: neighbourReexportMessage,
                },
            ],
        },
    },
    {
        // Тесты этих компонентов ищут узел по роли, тегу или `qa-dataid`: поиск по классу падал на правке
        // раскладки при прежнем поведении. Класс остаётся в проверке вида, в `expect` у найденного узла.
        // Два первых запрета повторены из общего блока: в плоском конфиге правило берётся из последнего.
        files: ['projects/ui-kit-v2/src/lib/components/{select,dynamic-selector,side-menu,icon-button,inline-edit}/**/*.spec.ts'],
        rules: {
            'no-restricted-syntax': [
                'error',
                { selector: 'ExportNamedDeclaration[source.value=/^@rt-tools\\//]', message: neighbourReexportMessage },
                { selector: 'ExportAllDeclaration[source.value=/^@rt-tools\\//]', message: neighbourReexportMessage },
                { selector: `Literal[value=${CLASS_SELECTOR}]`, message: classSearchMessage },
                { selector: `BinaryExpression[operator="+"] > Literal[value=${CLASS_PREFIX}]`, message: classSearchMessage },
                { selector: `TemplateElement[tail=true]:first-child[value.raw=${CLASS_SELECTOR}]`, message: classSearchMessage },
                { selector: `TemplateElement[tail=false]:first-child[value.raw=${CLASS_PREFIX}]`, message: classSearchMessage },
                { selector: `TemplateElement:not(:first-child)[value.raw=${CLASS_TAIL}]`, message: classSearchMessage },
                { selector: 'CallExpression[callee.property.name="getElementsByClassName"]', message: classSearchMessage },
                { selector: `${SEARCH} MemberExpression[property.name=/^(classList|className|classes)$/]`, message: classSearchMessage },
                { selector: `${SEARCH} Identifier[name=/^(classesOf|hostClasses)$/]`, message: classSearchMessage },
                { selector: `${SEARCH} CallExpression > Literal[value="class"]`, message: classSearchMessage },
            ],
        },
    },
    {
        // Второй кит рисует себя сам: `@angular/cdk` и свои свойства оформления, без Material. Из
        // первого кита в него переезжают восемь семейств, и Material стоит в шестидесяти его
        // файлах — приедет он с первым же перенесённым семейством одной строкой импорта, и пакет
        // потянет зависимость, о которой не договаривался. Поэтому запрет стоит там, где импорт
        // пишут. Список исключений не заводится: пустой подсказывал бы, что исключения бывают.
        files: ['projects/ui-kit-v2/**/*.ts'],
        rules: {
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            group: ['@angular/material', '@angular/material/*', '@angular/material/**'],
                            message:
                                '@rt-tools/ui-kit-v2 обходится без Material: он рисует себя своими свойствами оформления поверх @angular/cdk. Готовое из Material переносится в кит своим семейством, а не зовётся отсюда.',
                        },
                    ],
                },
            ],
        },
    },
];
