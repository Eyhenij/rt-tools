import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import * as ts from 'typescript';

/**
 * Обход полей значков в данных и настройках кита (RT-3872): у каждого поля значка — имени `icon`,
 * `icons`, `*Icon` или с типом имени кита — в том же наборе полей стоит поле-строка, а у токена
 * `*_ICONS` в том же файле — токен `*_GLYPHS`. Поле без пары падает, если его нет в исключениях.
 */
const SRC: string = join(__dirname, '..', '..', '..');

/** Поле без пары: владелец и поле — причина, по которой пары нет. */
const RT_ICON_FIELD_EXCEPTIONS: Readonly<Record<string, string>> = {
    'IRtIconSet.names': 'имена набора значков, а не значок',
    'IButton.PlaceLook.icon': 'флаг места кнопки: значок снят или нет',
    'IRtAsideSheetButton.icon': 'флаг кнопки шторки: со значком или без',
    'IRtSideMenuIconContext.icon': 'то, что боковое меню отдаёт своему шаблону: уже выбранная строка',
    'IRtSideMenuFavoritesIcons.remove': 'пара на уровне настройки: icons → glyphs',
    'IRtSideMenuFavoritesIcons.drag': 'пара на уровне настройки: icons → glyphs',
    'IRtDataTable.Column.icon': 'тип значка таблицы уже задаётся строкой glyph',
    'IRtDataTable.Header.icon': 'тип значка таблицы уже задаётся строкой glyph',
    'IRtIconPlace.name': 'место значка, которое кит считает сам',
    'IRtIconRef.name': 'ссылка на рисунок набора, которую кит считает сам',
    'IRtPageHeaderView.Entry.icon': 'вид пункта шапки, который кит считает сам из glyph и icon',
    'IRtPageHeaderView.Group.icon': 'вид группы шапки, который кит считает сам из glyph и icon',
    'IRtDynamicSelectorDefaults.invitationButtonIcon': 'значение по умолчанию входа, которое кит считает из настроек',
    'IRtDynamicSelectorDefaults.clearIcon': 'значение по умолчанию входа, которое кит считает из настроек',
    RT_AI_CHAT_PREVIEW_ICONS: 'значение по умолчанию входа emptyPreviewIcons, пара входа — emptyPreviewGlyphs',
};

function isExported(node: ts.Node): boolean {
    return (
        ts.canHaveModifiers(node) &&
        (ts.getModifiers(node) ?? []).some((it: ts.Modifier): boolean => it.kind === ts.SyntaxKind.ExportKeyword)
    );
}

/** Пара поля значка: `icon` → `glyph`, `icons` → `glyphs`, `dateIcon` → `dateGlyph`; не поле значка — оно само. */
function glyphPairOf(field: string): string {
    return field
        .replace(/Icons$/, 'Glyphs')
        .replace(/Icon$/, 'Glyph')
        .replace(/^icons$/, 'glyphs')
        .replace(/^icon$/, 'glyph');
}

function isIconField(name: string, typeText: string): boolean {
    return /^icons?$|Icons?$/.test(name) || /\bIRtIcon\.Name\b/.test(typeText);
}

interface IWalk {
    readonly source: ts.SourceFile;
    readonly found: string[];
}

/** Набор полей интерфейса или литерала типа и поля во вложенных литералах. */
function walkType(walk: IWalk, owner: string, node: ts.Node): void {
    if (!ts.isTypeLiteralNode(node) && !ts.isInterfaceDeclaration(node)) {
        ts.forEachChild(node, (child: ts.Node): void => walkType(walk, owner, child));
        return;
    }
    const fields: ts.PropertySignature[] = node.members.filter(ts.isPropertySignature);
    const names: Set<string> = new Set<string>(fields.map((field: ts.PropertySignature): string => field.name.getText(walk.source)));
    for (const field of fields) {
        const name: string = field.name.getText(walk.source);
        const pair: string = glyphPairOf(name);
        if (isIconField(name, field.type?.getText(walk.source) ?? '') && (pair === name || !names.has(pair))) {
            walk.found.push(`${owner}.${name}`);
        }
        if (field.type) {
            walkType(walk, `${owner}.${name}`, field.type);
        }
    }
}

function walkStatement(walk: IWalk, tokens: Set<string>, node: ts.Node, prefix: string): void {
    if (!isExported(node)) {
        return;
    }
    if (ts.isModuleDeclaration(node) && node.body && ts.isModuleBlock(node.body)) {
        const inner: string = `${prefix}${node.name.getText(walk.source)}.`;
        node.body.statements.forEach((statement: ts.Statement): void => walkStatement(walk, tokens, statement, inner));
    } else if (ts.isInterfaceDeclaration(node)) {
        walkType(walk, `${prefix}${node.name.text}`, node);
    } else if (ts.isTypeAliasDeclaration(node)) {
        walkType(walk, `${prefix}${node.name.text}`, node.type);
    } else if (ts.isVariableStatement(node)) {
        node.declarationList.declarations.forEach((declaration: ts.VariableDeclaration): void => {
            tokens.add(declaration.name.getText(walk.source));
        });
    }
}

/** Поля значков без пары в одном исходнике: `Владелец.поле` или имя токена. */
function unpairedIconFields(fileName: string, text: string): string[] {
    const walk: IWalk = { source: ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true), found: [] };
    const tokens: Set<string> = new Set<string>();
    walk.source.statements.forEach((statement: ts.Statement): void => walkStatement(walk, tokens, statement, ''));
    for (const token of tokens) {
        if (/_ICONS$/.test(token) && !tokens.has(token.replace(/_ICONS$/, '_GLYPHS'))) {
            walk.found.push(token);
        }
    }
    return walk.found;
}

/** Исходники кита с моделями, схемами, настройками и токенами: всё, кроме тестов, историй и витрины. */
function kitSources(dir: string): string[] {
    return readdirSync(dir).flatMap((entry: string): string[] => {
        const path: string = join(dir, entry);
        if (statSync(path).isDirectory()) {
            return ['stories', 'showcase'].includes(entry) ? [] : kitSources(path);
        }
        return /\.ts$/.test(entry) && !/\.(spec|stories)\.ts$/.test(entry) ? [path] : [];
    });
}

describe('обход полей значков в данных и настройках кита', (): void => {
    it('подложенный исходник с одним полем без пары даёт ровно одно поле', (): void => {
        const text: string = [
            'export namespace IRtSample {',
            '    export interface Item { icon?: IRtIcon.Name; glyph?: string; dateIcon?: string; dateGlyph?: string; }',
            '    export interface Bare { badge: IRtIcon.Name | null; }',
            '    interface Inner { icon: IRtIcon.Name; }',
            '}',
            'export const RT_SAMPLE_ICONS = {}; export const RT_SAMPLE_GLYPHS = {};',
        ].join('\n');

        expect(unpairedIconFields('sample.model.ts', text)).toEqual(['IRtSample.Bare.badge']);
    });

    it('у каждого поля значка кита есть поле-строка или строка в исключениях', (): void => {
        const unpaired: string[] = kitSources(join(SRC, 'lib'))
            .concat(kitSources(join(SRC, 'rich-editor')))
            .flatMap((path: string): string[] =>
                unpairedIconFields(path, readFileSync(path, 'utf8'))
                    .filter((field: string): boolean => !(field in RT_ICON_FIELD_EXCEPTIONS))
                    .map((field: string): string => `${relative(SRC, path)}: ${field}`)
            );

        expect(unpaired).toEqual([]);
    });
});
