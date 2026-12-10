/**
 * Счёт цены контекста.
 *
 * Проверяется главным образом то, что число снимается не с файла: описание правила заход
 * получает полем, а словарь — выводом хука. Сверка «вес файла против веса того, что получено»
 * и есть весь смысл этой команды: считать файлы целиком проще, и разница между этими числами
 * больше самой экономии, которую по ним потом ищут.
 */
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { costLines, costOf, CostUnavailableError, entryParts, entryTexts, ICost, IWeighed, listedRule, weigh } from './cost.js';

/** Слово, которое печатает хук словаря: по нему видно, что вывод хука попал в счёт. */
const SPOKEN_BY_HOOK: string = 'словарное слово из вывода хука';

/** Объявление хука, который хост зовёт на новом заходе: место 60, потолок 1000. */
const STARTUP_HOOK: string = '# rt-hook: SessionStart startup|resume|compact|clear\n# rt-start: 60 1000';

/** Тело правила, много длиннее своего описания: на нём видно, что считалось полем, а не файлом. */
const LONG_BODY: string = 'строка тела правила, которой заход не получает.\n'.repeat(40);

let root: string;

/** Правило в дереве: описание полем, длинное тело и спутник рядом. */
function layRule(name: string, description: string): void {
    const dir: string = join(root, '.claude', 'skills', name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'SKILL.md'), `---\nname: ${name}\ndescription: ${description}\n---\n\n${LONG_BODY}`, 'utf8');
    writeFileSync(join(dir, 'implementation.md'), 'привязка правила к коду\n', 'utf8');
}

/** Хук дерева: объявления старта сверху, тело ниже; запускается как исполняемый файл. */
function layHook(name: string, declarations: string, body: string): void {
    const dir: string = join(root, '.claude', 'hooks');
    mkdirSync(dir, { recursive: true });
    const path: string = join(dir, `${name}.sh`);
    writeFileSync(path, `#!/bin/sh\n${declarations}\n${body}\n`, 'utf8');
    chmodSync(path, 0o755);
}

/** Хук старта, который печатает своё слово: заход получает его вывод, а не его исходник. */
function layGlossaryHook(): void {
    layHook('glossary-load', STARTUP_HOOK, `cat >/dev/null\nprintf '%s' '${SPOKEN_BY_HOOK}'`);
}

/** Файл дерева по пути от корня. */
function layFile(path: string, text: string): void {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text, 'utf8');
}

/** Снимок дерева: путь, размер и время правки каждого файла. По нему видна любая запись. */
function snapshotOf(dir: string): readonly string[] {
    const taken: string[] = [];
    const walk: (current: string) => void = (current: string): void => {
        for (const entry of readdirSync(current, { withFileTypes: true })) {
            const path: string = join(current, entry.name);
            if (entry.isDirectory()) {
                walk(path);
            } else {
                taken.push(`${path}:${statSync(path).size}:${statSync(path).mtimeMs}`);
            }
        }
    };
    walk(dir);
    return taken.sort();
}

beforeEach((): void => {
    root = mkdtempSync(join(tmpdir(), 'rt-cost-'));
    mkdirSync(join(root, 'docs', 'constitution'), { recursive: true });
    writeFileSync(join(root, 'docs', 'constitution', 'law.md'), '# Закон\n\nСтатья закона.\n', 'utf8');
    layRule('маленькое', 'короткое описание');
    layRule('большое-правило', 'описание правила подлиннее прежнего, но всё равно короче тела');
    layGlossaryHook();
});

afterEach((): void => {
    rmSync(root, { recursive: true, force: true });
});

describe('costOf', (): void => {
    it('SC-AK-613 — команда печатает три веса', (): void => {
        const cost: ICost = costOf(root, null);

        expect(cost.entry.chars).toBeGreaterThan(0);
        expect(cost.rule.chars).toBeGreaterThan(0);
        expect(cost.layer.chars).toBeGreaterThan(0);
    });

    it('SC-AK-614 — рядом с числами стоит, чем считано', (): void => {
        const cost: ICost = costOf(root, null);

        expect(cost.countedBy).not.toBe('');
        expect(costLines(cost, false)[0]).toContain(cost.countedBy);
    });

    it('SC-AK-615 — описание правила считается полем, а не файлом', (): void => {
        const file: string = readFileSync(join(root, '.claude', 'skills', 'большое-правило', 'SKILL.md'), 'utf8');
        const cost: ICost = costOf(root, null);

        expect(file.length).toBeGreaterThan(cost.entry.chars);
    });

    it('SC-AK-616 — словарь считается выводом хука, а не его исходником', (): void => {
        expect(entryTexts(entryParts(root))).toContain(SPOKEN_BY_HOOK);
    });

    it('SC-AK-618 — названного правила в дереве нет', (): void => {
        expect((): ICost => costOf(root, 'такого-нет')).toThrow(CostUnavailableError);
    });

    it('SC-AK-619 — машиночитаемый вывод даёт те же числа', (): void => {
        const cost: ICost = costOf(root, null);

        expect(JSON.parse(costLines(cost, true).join('\n'))).toEqual(cost);
    });

    it('SC-AK-620 — команда ничего не пишет и в сеть не ходит', (): void => {
        layHook('sender', STARTUP_HOOK, 'cat >/dev/null\n[ -n "$RT_KIT_TEST" ] || : > "$CLAUDE_PROJECT_DIR/sent"');
        layHook('marker', '# rt-hook: SessionStart startup\n# rt-start: 80 0', 'cat >/dev/null\n: > "$CLAUDE_PROJECT_DIR/marked"');
        const before: readonly string[] = snapshotOf(root);
        costOf(root, null);

        expect(snapshotOf(root)).toEqual(before);
        for (const file of ['cost.ts', 'entry-start.ts']) {
            expect(readFileSync(join(__dirname, file), 'utf8')).not.toMatch(/node:https?|fetch\(/);
        }
    });

    it('SC-AK-623 — символы и байты печатаются оба и у кириллицы не равны', (): void => {
        const weighed: IWeighed = weigh('проба', ['кириллица']);

        expect(weighed.bytes).toBeGreaterThan(weighed.chars);
    });

    it('SC-AK-624 — слой в дереве не разложен', (): void => {
        rmSync(join(root, '.claude', 'skills'), { recursive: true, force: true });

        expect((): ICost => costOf(root, null)).toThrow(CostUnavailableError);
    });
});

describe('entryTexts', (): void => {
    it('SC-AK-2535 — `CLAUDE.md` корня входит во вход целиком, а без него эта часть стоит ноль', (): void => {
        expect(costOf(root, null).entry.parts.claudeMd).toBe(0);

        layFile('CLAUDE.md', '# Вступление дерева\n');

        expect(entryTexts(entryParts(root))).toContain('# Вступление дерева\n');
        expect(costOf(root, null).entry.parts.claudeMd).toBe('# Вступление дерева\n'.length);
    });

    it('SC-AK-2536 — правило в списке весит столько, сколько показывает значение `skillOverrides`', (): void => {
        expect(listedRule('правило', 'описание', undefined)).toBe('правило: описание');
        expect(listedRule('правило', 'описание', 'on')).toBe('правило: описание');
        expect(listedRule('правило', 'описание', 'непонятное')).toBe('правило: описание');
        expect(listedRule('правило', 'описание', 'name-only')).toBe('правило');
        expect(listedRule('правило', 'описание', 'user-invocable-only')).toBe('');
        expect(listedRule('правило', 'описание', 'off')).toBe('');

        layFile('.claude/settings.json', JSON.stringify({ skillOverrides: { маленькое: 'name-only', 'большое-правило': 'off' } }));

        expect(entryTexts(entryParts(root))).toContain('маленькое');
        expect(costOf(root, null).entry.parts.rules).toBe('маленькое'.length);
    });

    it('SC-AK-2537 — местная настройка важнее общей, а сломанная настройка — отказ', (): void => {
        layFile('.claude/settings.json', JSON.stringify({ skillOverrides: { маленькое: 'off', 'большое-правило': 'off' } }));
        layFile('.claude/settings.local.json', JSON.stringify({ skillOverrides: { маленькое: 'name-only' } }));

        expect(costOf(root, null).entry.parts.rules).toBe('маленькое'.length);

        layFile('.claude/settings.local.json', '{ сломано');

        expect((): ICost => costOf(root, null)).toThrow(CostUnavailableError);
    });

    it('SC-AK-2538 — старт — ответы хуков старта, запущенных так, как их зовёт хост на новом заходе', (): void => {
        layFile('.claude/settings.json', JSON.stringify({ env: { RT_PROBE: 'общая' } }));
        layFile('.claude/settings.local.json', JSON.stringify({ env: { RT_PROBE: 'местная' } }));
        layHook(
            'a-json',
            '# rt-hook: SessionStart\n# rt-start: 10 500',
            `seen="$(cat | sed 's/.*"hook_event_name":"\\([A-Za-z]*\\)".*"source":"\\([a-z]*\\)".*/\\1 \\2/')"\nprintf '{"hookSpecificOutput":{"additionalContext":"вход %s"}}' "$seen"`
        );
        layHook(
            'b-env',
            '# rt-hook: SessionStart *\n# rt-start: 20 500',
            `cat >/dev/null\nprintf 'env %s %s\\n' "$RT_PROBE" "$RT_START_HANDOFF"`
        );
        layHook('c-resume', '# rt-hook: SessionStart resume|compact\n# rt-start: 30 500', `cat >/dev/null\nprintf 'не на старте'`);
        layHook('d-silent', '# rt-hook: SessionStart startup\n# rt-start: 40 0', `cat >/dev/null\nprintf 'потолок ноль'`);
        layHook('e-number', '# rt-hook: SessionStart startup\n# rt-start: 70 500', `cat >/dev/null\nprintf '42\\n'`);
        const start: string = entryTexts(entryParts(root)).find((text: string): boolean => text.startsWith('вход ')) ?? '';

        expect(start).toBe(`вход SessionStart startup\n\nenv местная 0\n\n${SPOKEN_BY_HOOK}\n\n42`);
        expect(start).not.toContain('не на старте');
        expect(start).not.toContain('потолок ноль');
        expect(start).not.toContain('hookSpecificOutput');
    });

    it('SC-AK-2538 — хуки старта объявлены, но ни один не ответил — отказ', (): void => {
        layHook('glossary-load', STARTUP_HOOK, 'cat >/dev/null\nexit 1');

        expect((): ICost => costOf(root, null)).toThrow(CostUnavailableError);
    });

    it('SC-AK-2538 — один хук старта упал, другой ответил — отказ называет упавший', (): void => {
        layHook('broken-start', STARTUP_HOOK, 'cat >/dev/null\nexit 3');

        expect((): ICost => costOf(root, null)).toThrow('хуки старта упали: broken-start.sh');
    });

    it('SC-AK-2539 — роли с их инструментами и команды входят во вход', (): void => {
        layFile(
            '.claude/agents/проверяющий.md',
            '---\nname: проверяющий\ndescription: >\n  Проверяет\n  работу.\ntools: Read, Bash\n---\n\nтело роли\n'
        );
        layFile('.claude/commands/ночь.md', '---\ndescription: ночная работа\n---\n\nтело команды\n');
        const texts: readonly string[] = entryTexts(entryParts(root));

        expect(texts).toContain('проверяющий: Проверяет работу. (Tools: Read, Bash)');
        expect(texts).toContain('ночь: ночная работа');
        expect(costOf(root, null).entry.parts.agents).toBe('проверяющий: Проверяет работу. (Tools: Read, Bash)'.length);
    });

    it('SC-AK-2540 — части `--json` складываются во вход, и строка «вес входа» берёт тот же вход', (): void => {
        layFile('CLAUDE.md', '# Вступление\n');
        const cost: ICost = costOf(root, null);
        const parsed: ICost = JSON.parse(costLines(cost, true).join('\n')) as ICost;

        expect(Object.values(parsed.entry.parts).reduce((sum: number, part: number): number => sum + part, 0)).toBe(parsed.entry.chars);
        expect(parsed.entry.parts.start).toBe(SPOKEN_BY_HOOK.length);
        expect(readFileSync(join(__dirname, 'metrics.ts'), 'utf8')).toContain('costOf(root, null).entry.chars');
    });
});
