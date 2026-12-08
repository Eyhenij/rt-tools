import { IDocument, ISection, mergeDocuments, parseDocument, renderDocument } from './sections.js';

const doc: (text: string) => IDocument = (text: string): IDocument => parseDocument(text);

describe('parseDocument', () => {
    it('вступление отделяется от разделов', () => {
        const parsed: IDocument = doc('# Закон\n\nЗачем он нужен.\n\n## Статьи\n\n- Первая.\n');

        expect(parsed.preamble).toBe('# Закон\n\nЗачем он нужен.');
        expect(parsed.sections).toEqual([{ heading: '## Статьи', body: '- Первая.' }]);
    });

    it('заголовок внутри блока кода разделом не считается', () => {
        const parsed: IDocument = doc('## Статьи\n\n```\n## Это пример\n```\n');

        expect(parsed.sections).toHaveLength(1);
        expect(parsed.sections[0].body).toContain('## Это пример');
    });

    it('подраздел остаётся в теле своего раздела', () => {
        const parsed: IDocument = doc('## Сквозные\n\n### Локали\n\nВосемь.\n');

        expect(parsed.sections).toHaveLength(1);
        expect(parsed.sections[0].body).toBe('### Локали\n\nВосемь.');
    });
});

describe('mergeDocuments', () => {
    const base: IDocument = doc('Вступление пакета.\n\n## Статьи\n\n- Общая.\n\n## Открытые вопросы\n\n- Q-1.\n');

    it('совпавший заголовок замещает раздел пакета', () => {
        const merged: IDocument = mergeDocuments(base, doc('## Статьи\n\n- Своя.\n'));

        expect(merged.sections.map((section: ISection): string => section.body)).toEqual(['- Своя.', '- Q-1.']);
    });

    it('новый заголовок дописывается в конец', () => {
        const merged: IDocument = mergeDocuments(base, doc('## Решения\n\nРешили так.\n'));

        expect(merged.sections.map((section: ISection): string => section.heading)).toEqual([
            '## Статьи',
            '## Открытые вопросы',
            '## Решения',
        ]);
    });

    it('пустой раздел снимает раздел пакета', () => {
        const merged: IDocument = mergeDocuments(base, doc('## Открытые вопросы\n'));

        expect(merged.sections.map((section: ISection): string => section.heading)).toEqual(['## Статьи']);
    });

    it('вступление надстройки замещает вступление пакета', () => {
        expect(mergeDocuments(base, doc('Своё вступление.\n\n## Статьи\n\n- Своя.\n')).preamble).toBe('Своё вступление.');
    });

    it('надстройка без вступления вступление пакета не трогает', () => {
        expect(mergeDocuments(base, doc('## Статьи\n\n- Своя.\n')).preamble).toBe('Вступление пакета.');
    });

    it('без надстройки текст пакета не меняется', () => {
        expect(mergeDocuments(base, null)).toBe(base);
    });

    it('порядок разделов пакета сохраняется при замещении', () => {
        const merged: IDocument = mergeDocuments(base, doc('## Открытые вопросы\n\n- Q-2.\n\n## Статьи\n\n- Своя.\n'));

        expect(merged.sections.map((section: ISection): string => section.heading)).toEqual(['## Статьи', '## Открытые вопросы']);
    });
});

describe('mergeDocuments — шапка надстройки', () => {
    const role: IDocument = doc('---\nname: critic\ndescription: Судит.\ntools: Read\n---\n\nТы судишь работу.\n\n## Правила\n\n- Одно.\n');
    const preambleWith: (override: string) => string = (override: string): string => mergeDocuments(role, doc(override)).preamble;

    it('шапка надстройки дописывает поле в конец шапки пакета, текст роли остаётся', () => {
        expect(preambleWith('---\nmodel: claude-sonnet-5-5\n---\n')).toBe(
            '---\nname: critic\ndescription: Судит.\ntools: Read\nmodel: claude-sonnet-5-5\n---\n\nТы судишь работу.'
        );
    });

    it('одноимённое поле замещается на месте', () => {
        expect(preambleWith('---\ndescription: Своё.\n---\n')).toBe(
            '---\nname: critic\ndescription: Своё.\ntools: Read\n---\n\nТы судишь работу.'
        );
    });

    it('строка без ключа относится к полю над ней', () => {
        const merged: string = mergeDocuments(
            doc('---\nname: critic\ndescription: >\n  Две\n  строки.\ntools: Read\n---\n\nТекст.\n'),
            doc('---\ndescription: Одна.\n---\n')
        ).preamble;

        expect(merged).toBe('---\nname: critic\ndescription: Одна.\ntools: Read\n---\n\nТекст.');
    });

    it('вступление с текстом после шапки замещает вступление пакета целиком', () => {
        expect(preambleWith('---\nname: own\n---\n\nСвой текст.\n')).toBe('---\nname: own\n---\n\nСвой текст.');
    });

    it('шапка без полей вступление пакета не трогает', () => {
        expect(preambleWith('---\n---\n')).toBe(role.preamble);
    });

    it('шапка надстройки над ресурсом без шапки — отказ с именами полей', () => {
        expect((): IDocument => mergeDocuments(doc('# Закон\n\nЗачем.\n'), doc('---\nmodel: x\n---\n'))).toThrow(
            'a header-only override over a resource without a header: model'
        );
    });

    it('шапка с концами строк CRLF и пробелом после ограды сливается по полям', () => {
        const expected: string = '---\nname: critic\ndescription: Судит.\ntools: Read\nmodel: x\n---\n\nТы судишь работу.';

        expect(preambleWith('---\r\nmodel: x\r\n---\r\n')).toBe(expected);
        expect(preambleWith('--- \nmodel: x\n---\n')).toBe(expected);
    });

    it('незакрытая шапка надстройки — отказ, а не замещение', () => {
        expect((): string => preambleWith('---\nmodel: x\n')).toThrow('an override header opens with --- and is never closed');
        expect((): string => preambleWith('---\ndescription: >\n  Две строки.\n')).toThrow('never closed');
    });

    it('строки без ключа в шапке надстройки полей не дают', () => {
        expect(preambleWith('---\n\n---\n')).toBe(role.preamble);
        expect(preambleWith('---\n# заметка\nmodel: x\n---\n')).toContain('tools: Read\nmodel: x\n---');
    });

    it('поле без значения — отказ с его именем', () => {
        expect((): string => preambleWith('---\nmodel:\n---\n')).toThrow('an override header field has no value: model');
        expect(preambleWith('---\ndescription: Для:\n---\n')).toContain('description: Для:');
    });

    it('вступление с текстом после черты без закрытия замещает вступление пакета, как раньше', () => {
        expect(preambleWith('---\nСвой текст.\n')).toBe('---\nСвой текст.');
    });

    it('разделы надстройки с шапкой сливаются как раньше', () => {
        const merged: IDocument = mergeDocuments(role, doc('---\nmodel: x\n---\n\n## Правила\n\n- Своё.\n'));

        expect(merged.sections).toEqual([{ heading: '## Правила', body: '- Своё.' }]);
        expect(merged.preamble).toContain('model: x');
    });
});

describe('renderDocument', () => {
    it('разбор и сборка возвращают тот же текст', () => {
        const text: string = '# Закон\n\nЗачем.\n\n## Статьи\n\n- Первая.\n\n## Открытые вопросы\n\n- Q-1.\n';

        expect(renderDocument(doc(text))).toBe(text);
    });

    it('раздел без тела остаётся одним заголовком', () => {
        expect(renderDocument({ preamble: '', sections: [{ heading: '## Пусто', body: '' }] })).toBe('## Пусто\n');
    });
});
