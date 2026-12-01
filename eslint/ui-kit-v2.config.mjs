import { allBoundaries } from './boundaries/index.mjs';

const neighbourReexportMessage =
    'Не реэкспортируй символ соседнего пакета @rt-tools. Импортируй его из того пакета, которому он принадлежит.';

const classSearchMessage =
    'Тест ищет узел по роли, тегу или qa-dataid. Класс проверяется в expect у найденного узла, искать по нему нельзя.';

// Селектор по классу: класс в начале или после связки, класс кита после тега, атрибут `class`.
// Имя файла, почта и ключ хранилища с точкой внутри под него не попадают.
const CLASS_SELECTOR = '/(^|[\\s>,+~()\\]*])\\.-?[_a-zA-Z]|^[a-z-]+\\.(rt|cdk|own)-|\\[class[~|^$*]?=/';

// Отбор узла: класс внутри него — тот же поиск.
const SEARCH = 'CallExpression[callee.property.name=/^(find|findIndex|findLast|filter)$/]';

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
                { selector: `TemplateElement[value.raw=${CLASS_SELECTOR}]`, message: classSearchMessage },
                { selector: 'CallExpression[callee.property.name="getElementsByClassName"]', message: classSearchMessage },
                { selector: `${SEARCH} MemberExpression[property.name=/^(classList|className)$/]`, message: classSearchMessage },
                { selector: `${SEARCH} Identifier[name=/^(classesOf|hostClasses)$/]`, message: classSearchMessage },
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
