#!/usr/bin/env bash
# The lint rule of the tests that find nodes by a role, a tag or `qa-dataid`: what it refuses and what
# it lets through in every folder it covers, and that the bans it stands over are still there.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the search by a class in the tests of the kit"

ROOT_DIR="$(cd "$TOOLS/.." && pwd)"
RESULT="$(cd "$ROOT_DIR" && node --input-type=module - <<'JS'
import { readdirSync } from 'node:fs';
import { ESLint } from 'eslint';

const KIT = 'projects/ui-kit-v2/src/lib/components';
const FOLDERS = ['select', 'dynamic-selector', 'side-menu', 'icon-button', 'inline-edit'];
const BAD = [
    "document.querySelector('.rt-select__label');",
    "By.css('.rt-select__label rt-icon');",
    "el(fixture, '.rt-select__clear button');",
    "node.closest('.cdk-overlay-pane');",
    "document.querySelector('[qa-dataid=\"x\"] .own-picture');",
    "document.querySelector('span.rt-select__label');",
    'document.querySelectorAll(`.rt-popover-sheet ${selector}`);',
    "document.querySelector('[class*=\"label\"]');",
    "document.getElementsByClassName('rt-select');",
    "nodes.find((node) => node.classList.contains('rt-side-menu__panel-body'));",
    "nodes.filter((node) => classesOf(node).includes('rt-x'));",
    "nodes.filter((node) => node.className === 'rt-x');",
    "document.querySelector('[qa-dataid=\"x\"] button.rt-select__clear');",
    "document.querySelector('rt-popover-sheet span.rt-select__label');",
    "document.querySelector('rt-icon, h2.rt-x');", "document.querySelector('#id.rt-x');", "document.querySelector('input:checked.rt-x');",
    "document.querySelector('button.primary');", "By.css('a.active');", "node.matches('.component');", "node.closest('[class]');",
    'By.css(`a.${NAME}__row`);', 'el(fixture, `${ROW}.active`);', "document.querySelector('rt-icon.' + NAME);",
    "const SEL = 'rt-x span.rt-select__label';", "nodes.find((node) => node['className'] === 'x');",
    'document.querySelector(`.${NAME}__label`);',
    'document.querySelector(`rt-icon .${NAME}`);',
    'document.querySelector(`span.${NAME}`);',
    'document.querySelector(`${NAME}.rt-x`);',
    "document.querySelector('.' + NAME);",
    "debugElement.query((node) => node.classes['rt-x']);",
    "nodes.find((node) => node.getAttribute('class') === 'rt-x');",
    "export * from '@rt-tools/core';",
    "export { x } from '@rt-tools/core';",
];
const GOOD = [
    "document.querySelector('[qa-dataid=\"select-label\"] rt-icon');",
    "document.querySelector('[role=\"option\"][aria-selected=\"true\"]');",
    "expect(node.classList.contains('rt-select__option--active')).toBe(true);",
    "expect(classesOf(node)).toContain('rt-select--open');",
    "nodes.find((node) => node.id === 'x').classList.contains('rt-x');",
    "const mail = 'a@x.com';",
    "const key = 'rt.migrated.rt.side-menu';",
    "const file = 'rt-select.component.scss';",
    "import { x } from '../rt-select.logic';",
    "const rule = /\\.rt-select__panel \\{/;",
    "const text = 'Готово. Дальше';",
    "const text = 'Пишется на .NET';",
    "expect(classesOf(node).filter((name) => name.startsWith('rt-x--'))).toEqual([]);",
    "expect(Array.from(node.classList).find((name) => name === 'rt-x')).toBeUndefined();",
    "expect(nodes.some((node) => node.classList.contains('rt-x--card'))).toBe(false);",
    "debugElement.query(By.directive(X)).nativeElement.classList.contains('rt-x');",
    "file.endsWith('.scss');", 'const path = `${file}.scss`;', 'const key = `rt.${id}.width`;', "const accept = '.pdf,.png';",
    'const template = `<rt-select [options]="cfg().opts" [label]="items()[0].name" [title]="a || option.value" />`;',
    "const text = 'Save the form. Выбрано (2).';", "const key = 'label.save';", "document.querySelector('[href=\"a.b\"]');",
    "const styles = ['.host { color: red }'];",
];
const SEARCH_MESSAGE = 'Тест ищет узел';
const eslint = new ESLint();
const refused = async (code, filePath) => {
    const [{ messages }] = await eslint.lintText(code, { filePath });
    const wanted = code.startsWith('export') ? 'Не реэкспортируй' : SEARCH_MESSAGE;
    return messages.some(({ ruleId, message }) => ruleId === 'no-restricted-syntax' && message.startsWith(wanted));
};
for (const folder of FOLDERS) {
    const file = readdirSync(`${KIT}/${folder}`, { recursive: true }).find((path) => path.endsWith('.spec.ts'));
    const path = `${KIT}/${folder}/${file}`;
    for (const code of BAD) console.log(`${folder}\trefused\t${await refused(code, path)}\t${code}`);
    for (const code of GOOD) console.log(`${folder}\taccepted\t${!(await refused(code, path))}\t${code}`);
}
const outside = `${KIT}/tabs/rt-tabs-more.spec.ts`;
console.log(`outside\taccepted\t${!(await refused(BAD[0], outside))}\t${BAD[0]}`);
JS
)"

# An empty answer is a broken run, not a green one.
report "every line was judged" "$(printf '%s\n' "$RESULT" | grep -c "$(printf '\t')")" "301"
while IFS="$(printf '\t')" read -r folder want got code; do
    report "$folder $want: $code" "$got" "true"
done <<< "$RESULT"

suite_result "spec-selectors-lint"
