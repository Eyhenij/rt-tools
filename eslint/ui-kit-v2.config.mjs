import { allBoundaries } from './boundaries/index.mjs';

const neighbourReexportMessage =
    'Не реэкспортируй символ соседнего пакета @rt-tools. Импортируй его из того пакета, которому он принадлежит.';

const classSearchMessage =
    'Тест ищет узел по роли, тегу или qa-dataid. Класс проверяется в expect у найденного узла, искать по нему нельзя.';

// Поиск по классу в тесте. В самом вызове поиска запрещён любой класс: точка с именем или атрибут
// `class`. В прочих строках — только класс кита и слоёв CDK: точка есть и в разметке, и в именах
// файлов, и в тексте, и остальное там не отличить. Предел: свой класс в константе или аргументе своего
// помощника, отбор через `some`, `reduce`, цикл или функцию, вынесенную из вызова.
const CLASS = '\\.(?:$|-?[_a-zA-Z])|\\[\\s*class\\b';
const KIT_CLASS = '/\\.(?:rt|cdk|mat|own)-|\\[\\s*class\\s*[~|^$*]?=/';
// Целая строка: точка внутри кавычек атрибута классом не считается.
const CLASS_STRING = `/^(?:[^"']|"[^"]*"|'[^']*')*?(?:${CLASS})/`;
const CALLS = ['callee.property.name=/^(querySelector|querySelectorAll|closest|matches|css)$/', 'callee.name=/^(el|els)$/'];
const inCalls = (argument) => CALLS.map((call) => `CallExpression[${call}] > ${argument}`).join(', ');

// Отбор узла: класс в его условии — тот же поиск. Проверка вида у того, что отбирают, законна.
const SEARCH = 'CallExpression[callee.property.name=/^(find|findIndex|findLast|findLastIndex|filter|query|queryAll)$/] > .arguments';
const CLASS_FIELD = '/^(class|classList|className|classes)$/';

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
                { selector: inCalls(`Literal.arguments[value=${CLASS_STRING}]`), message: classSearchMessage },
                { selector: inCalls(`TemplateLiteral.arguments > TemplateElement[value.raw=/${CLASS}/]`), message: classSearchMessage },
                { selector: inCalls(`BinaryExpression.arguments Literal[value=/${CLASS}/]`), message: classSearchMessage },
                { selector: `Literal[value=${KIT_CLASS}]`, message: classSearchMessage },
                { selector: `TemplateElement[value.raw=${KIT_CLASS}]`, message: classSearchMessage },
                { selector: 'CallExpression[callee.property.name="getElementsByClassName"]', message: classSearchMessage },
                { selector: `${SEARCH} MemberExpression[property.name=${CLASS_FIELD}]`, message: classSearchMessage },
                { selector: `${SEARCH} MemberExpression[property.value=${CLASS_FIELD}]`, message: classSearchMessage },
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
