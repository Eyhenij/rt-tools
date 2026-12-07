/**
 * Карта хуков: что гард говорит о себе и что из этого собирается для настройки агента.
 *
 * Набор стоит отдельно от сквозных сценариев команд потому, что проверяет не раскладку, а разбор
 * объявлений: гард с двумя событиями доезжал до готового куска настройки одним из них, и увидеть
 * это на разложенном дереве было нечем — файл лежал и подключённым выглядел.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import {
    agentChecksOf,
    agentRecord,
    bindAgentChecks,
    driftedAgents,
    IAgentBindResult,
    IAgentCheck,
    IAgentDrift,
    unboundAgentChecks,
} from './agent-checks.js';
import {
    bindDispatch,
    bindingsOf,
    DISPATCH_PATH,
    driftedMatchers,
    hooksSection,
    IBindResult,
    IHookBinding,
    IMatcherDrift,
    SETTINGS_PATH,
    unboundHooks,
} from './hooks-map.js';

const GUARD: string = '.claude/hooks/window-fill-guard.sh';

const TWO_EVENTS: string = ['#!/usr/bin/env bash', '# rt-hook: PostToolUse .*', '# rt-hook: PreToolUse .*', 'exit 0'].join('\n');

const eventsOf: (bindings: readonly IHookBinding[]) => readonly string[] = (bindings: readonly IHookBinding[]): readonly string[] =>
    bindings.map((binding: IHookBinding): string => binding.event);

describe('bindingsOf', () => {
    it('SC-AK-42 — гард с двумя объявлениями доезжает до настройки обоими', (): void => {
        const bindings: readonly IHookBinding[] = bindingsOf(TWO_EVENTS, GUARD);
        const section: Record<string, unknown> = hooksSection(bindings);

        expect(eventsOf(bindings)).toEqual(['PostToolUse', 'PreToolUse']);
        expect(JSON.stringify(section['PreToolUse'])).toContain(`${DISPATCH_PATH} PreToolUse`);
        expect(JSON.stringify(section['PostToolUse'])).toContain(`${DISPATCH_PATH} PostToolUse`);
    });

    it('гард без объявления к агенту не подключается вовсе', (): void => {
        expect(bindingsOf('#!/usr/bin/env bash\nexit 0\n', GUARD)).toEqual([]);
    });

    it('событие без образца встаёт записью без образца: пустому не соответствует ни один вызов', (): void => {
        const section: Record<string, unknown> = hooksSection(bindingsOf('#!/usr/bin/env bash\n# rt-hook: Stop\n', GUARD));

        expect(JSON.stringify(section['Stop'])).not.toContain('matcher');
    });
});

describe('unboundHooks', () => {
    it('настройки нет вовсе — не подключён ни один', (): void => {
        expect(unboundHooks(bindingsOf(TWO_EVENTS, GUARD), '/дерева-с-таким-именем-нет')).toHaveLength(2);
    });
});

/** Дерево с настройкой агента, в которой гард стоит под названным образцом. */
function treeWithMatcher(event: string, matcher: string): string {
    const root: string = mkdtempSync(join(tmpdir(), 'rt-hooks-'));
    const path: string = join(root, SETTINGS_PATH);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(
        path,
        JSON.stringify({
            hooks: { [event]: [{ matcher, hooks: [{ type: 'command', command: `$CLAUDE_PROJECT_DIR/${GUARD}` }] }] },
        })
    );

    return root;
}

const ONE_EVENT: string = ['#!/usr/bin/env bash', '# rt-hook: PreToolUse Edit|Bash', 'exit 0'].join('\n');

describe('driftedMatchers', () => {
    it('SC-AK-260 — гард, подписанный не на то, что объявляет, находится сверкой', (): void => {
        const root: string = treeWithMatcher('PreToolUse', 'Edit');
        try {
            const drifts: readonly IMatcherDrift[] = driftedMatchers(bindingsOf(ONE_EVENT, GUARD), root);

            expect(drifts).toHaveLength(1);
            expect(drifts[0]?.declared).toBe('Edit|Bash');
            expect(drifts[0]?.bound).toBe('Edit');
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-261 — сошедшийся образец расхождением не считается', (): void => {
        const root: string = treeWithMatcher('PreToolUse', 'Edit|Bash');
        try {
            expect(driftedMatchers(bindingsOf(ONE_EVENT, GUARD), root)).toEqual([]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('неподключённый гард здесь не называется: о нём говорит своя строка', (): void => {
        const root: string = treeWithMatcher('PostToolUse', 'Edit');
        try {
            expect(driftedMatchers(bindingsOf(ONE_EVENT, GUARD), root)).toEqual([]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('настройки, которую не разобрать, расхождений не даёт: образец лежит полем, а не текстом', (): void => {
        const root: string = mkdtempSync(join(tmpdir(), 'rt-hooks-'));
        try {
            mkdirSync(join(root, '.claude'), { recursive: true });
            writeFileSync(join(root, SETTINGS_PATH), '{ // так JSON не разбирается\n"hooks": {}');

            expect(driftedMatchers(bindingsOf(ONE_EVENT, GUARD), root)).toEqual([]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });
});

/**
 * Дерево с настройкой названного содержимого. Текстом, а не объектом: судится и неразбираемая.
 *
 * Диспетчер кладётся на диск: запись дописывается только тому, кто там лежит, и дерево без него
 * настройки не получает вовсе.
 */
function treeWithSettings(text: string, withDispatcher: boolean = true): string {
    const root: string = mkdtempSync(join(tmpdir(), 'rt-hooks-'));
    const path: string = join(root, SETTINGS_PATH);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);

    if (withDispatcher) {
        const dispatcher: string = join(root, DISPATCH_PATH);
        mkdirSync(dirname(dispatcher), { recursive: true });
        writeFileSync(dispatcher, '#!/usr/bin/env bash\nexit 0\n');
    }

    return root;
}

const settingsOf: (root: string) => string = (root: string): string => readFileSync(join(root, SETTINGS_PATH), 'utf8');

describe('bindDispatch', () => {
    it('SC-AK-682 — событие, которого в настройке нет, встаёт туда записью к диспетчеру', (): void => {
        const root: string = treeWithSettings('{\n  "hooks": {}\n}\n');
        try {
            const bound: IBindResult = bindDispatch(bindingsOf(TWO_EVENTS, GUARD), root);

            expect(bound.added).toEqual(['PostToolUse', 'PreToolUse']);
            expect(settingsOf(root)).toContain(`${DISPATCH_PATH} PreToolUse`);
            expect(settingsOf(root)).toContain(`${DISPATCH_PATH} PostToolUse`);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1080 — дерево без диспетчера записи не получает', (): void => {
        const root: string = treeWithSettings('{\n  "hooks": {}\n}\n', false);
        try {
            const bound: IBindResult = bindDispatch(bindingsOf(TWO_EVENTS, GUARD), root);

            expect(bound.missing).toBe(true);
            expect(bound.added).toEqual([]);
            expect(settingsOf(root)).not.toContain(DISPATCH_PATH);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1080 — с диспетчером на диске запись дописывается', (): void => {
        const root: string = treeWithSettings('{\n  "hooks": {}\n}\n');
        try {
            const bound: IBindResult = bindDispatch(bindingsOf(TWO_EVENTS, GUARD), root);

            expect(bound.missing).toBe(false);
            expect(settingsOf(root)).toContain(DISPATCH_PATH);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-683 — чужая запись остаётся на месте: своя дописывается рядом', (): void => {
        const root: string = treeWithSettings(
            JSON.stringify(
                {
                    permissions: { allow: ['Bash'] },
                    hooks: { PreToolUse: [{ matcher: 'Edit', hooks: [{ type: 'command', command: 'своя-команда-дерева' }] }] },
                },
                null,
                2
            )
        );
        try {
            const bound: IBindResult = bindDispatch(bindingsOf(ONE_EVENT, GUARD), root);
            const text: string = settingsOf(root);

            expect(bound.added).toEqual(['PreToolUse']);
            expect(text).toContain('своя-команда-дерева');
            expect(text).toContain('"permissions"');
            expect(text).toContain(`${DISPATCH_PATH} PreToolUse`);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-684 — настройку, которую не разобрать, раскладка не правит', (): void => {
        const broken: string = '{ // так JSON не разбирается\n"hooks": {}';
        const root: string = treeWithSettings(broken);
        try {
            const bound: IBindResult = bindDispatch(bindingsOf(ONE_EVENT, GUARD), root);

            expect(bound.unreadable).toBe(true);
            expect(bound.added).toEqual([]);
            expect(settingsOf(root)).toBe(broken);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('событие, уже отданное диспетчеру, второй записи не получает', (): void => {
        const root: string = treeWithSettings(
            JSON.stringify(
                { hooks: { PreToolUse: [{ hooks: [{ type: 'command', command: `$CLAUDE_PROJECT_DIR/${DISPATCH_PATH} PreToolUse` }] }] } },
                null,
                2
            )
        );
        try {
            const before: string = settingsOf(root);

            expect(bindDispatch(bindingsOf(ONE_EVENT, GUARD), root).added).toEqual([]);
            expect(settingsOf(root)).toBe(before);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1205 — новая запись диспетчера несёт объявленный гардом предел времени', (): void => {
        const root: string = treeWithSettings('{\n  "hooks": {}\n}\n');
        try {
            bindDispatch(bindingsOf(`${ONE_EVENT}\n# rt-hook-timeout: 1800`, GUARD), root);
            const settings: { hooks: Record<string, { hooks: { timeout?: number }[] }[]> } = JSON.parse(settingsOf(root));

            expect(settings.hooks['PreToolUse'][0].hooks[0].timeout).toBe(2400);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1205 — стоящая запись с меньшим пределом не переписывается, а называется', (): void => {
        const root: string = treeWithSettings(
            JSON.stringify(
                { hooks: { PreToolUse: [{ hooks: [{ type: 'command', command: `$CLAUDE_PROJECT_DIR/${DISPATCH_PATH} PreToolUse` }] }] } },
                null,
                2
            )
        );
        try {
            const before: string = settingsOf(root);
            const bound: IBindResult = bindDispatch(bindingsOf(`${ONE_EVENT}\n# rt-hook-timeout: 1800`, GUARD), root);

            expect(bound.short).toEqual([{ event: 'PreToolUse', need: 2400, have: null }]);
            expect(settingsOf(root)).toBe(before);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1205 — запись с достаточным пределом не называется', (): void => {
        const root: string = treeWithSettings(
            JSON.stringify(
                {
                    hooks: {
                        PreToolUse: [
                            { hooks: [{ type: 'command', command: `$CLAUDE_PROJECT_DIR/${DISPATCH_PATH} PreToolUse`, timeout: 2400 }] },
                        ],
                    },
                },
                null,
                2
            )
        );
        try {
            expect(bindDispatch(bindingsOf(`${ONE_EVENT}\n# rt-hook-timeout: 1800`, GUARD), root).short).toEqual([]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('отступ берётся у настройки, а не у пакета: иначе точечная правка переписывает весь файл', (): void => {
        const root: string = treeWithSettings('{\n    "hooks": {}\n}\n');
        try {
            bindDispatch(bindingsOf(ONE_EVENT, GUARD), root);

            expect(settingsOf(root)).toContain('\n    "hooks"');
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });
});

const JUDGE_PATH: string = '.claude/hooks/judge.md';
const JUDGE_TEXT: string = '# Judge\n<!-- rt-hook-agent event=Stop limit=120 model=model-a words=Do the round `x` first. -->\n\nText.\n';
const MENU_TEXT: string = '# Menu\n<!-- rt-hook-agent event=PreToolUse pattern=AskUserQuestion limit=60 -->\n\nText.\n';
const MENU_PATH: string = '.claude/hooks/menu.md';

const JUDGE: IAgentCheck = agentChecksOf(JUDGE_TEXT, JUDGE_PATH, 'hooks/judge.md')[0];
const MENU: IAgentCheck = agentChecksOf(MENU_TEXT, MENU_PATH, 'hooks/menu.md')[0];

/** Дерево с настройкой и файлами проверок на диске. Диспетчера нет, если не названо иное. */
function treeWithChecks(settings: string, checks: readonly IAgentCheck[], withDispatcher: boolean = false): string {
    const root: string = treeWithSettings(settings, withDispatcher);
    for (const check of checks) {
        mkdirSync(dirname(join(root, check.path)), { recursive: true });
        writeFileSync(join(root, check.path), '# check\n');
    }

    return root;
}

const withRecord: (record: Record<string, unknown>, event: string) => string = (record: Record<string, unknown>, event: string): string =>
    JSON.stringify({ hooks: { [event]: [record] } }, null, 2) + '\n';

describe('модельные проверки', () => {
    it('SC-AK-1773 — записи из объявлений настоящих файлов равны записям дерева и пропускают вызов без файла', (): void => {
        const assets: string = join(__dirname, '..', '..', 'assets', 'hooks');
        const tree: { hooks: Record<string, unknown[]> } = JSON.parse(
            readFileSync(join(__dirname, '..', '..', '..', '..', SETTINGS_PATH), 'utf8')
        );

        for (const name of ['turn-judge', 'ask-judge']) {
            const path: string = `.claude/hooks/${name}.md`;
            const [check]: readonly IAgentCheck[] = agentChecksOf(readFileSync(join(assets, `${name}.md`), 'utf8'), path);
            const standing: unknown[] = (tree.hooks[check.event] ?? []).filter((record: unknown): boolean =>
                JSON.stringify(record).includes(check.path)
            );

            expect(JSON.stringify(agentRecord(check))).toMatch(new RegExp(`Read the file ${path} and .*where the file itself lies\\.`));
            expect(JSON.stringify(agentRecord(check))).toMatch(/On no file or no read — .*\{\\"ok\\": true\} and judge nothing else/);
            expect(standing).toHaveLength(1);
            expect(agentRecord(check)).toEqual(standing[0]);
        }
    });

    it('SC-AK-1767 — стоящая запись не дублируется и не переписывается', (): void => {
        const record: Record<string, unknown> = agentRecord({ ...JUDGE, words: 'other words' });
        const root: string = treeWithChecks(withRecord(record, 'Stop'), [JUDGE]);
        try {
            const before: string = settingsOf(root);
            const bound: IAgentBindResult = bindAgentChecks([JUDGE], root);

            expect(bound.added).toEqual([]);
            expect(settingsOf(root)).toBe(before);
            expect(unboundAgentChecks([JUDGE], root)).toEqual([]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1768 — запись, разошедшаяся с объявлением, называется: слова, образец и малый предел отказывают', (): void => {
        const wrong: Record<string, unknown> = {
            matcher: 'Other',
            hooks: [{ type: 'agent', prompt: `Read the file ${JUDGE.path} other`, model: 'model-b', timeout: 30 }],
        };
        const root: string = treeWithChecks(withRecord(wrong, 'Stop'), [JUDGE]);
        try {
            const [drift]: readonly IAgentDrift[] = driftedAgents([JUDGE], root);

            expect(drift.refused).toBe(true);
            expect(drift.differs.join('\n')).toMatch(/вызова[\s\S]*образец[\s\S]*30; подними timeout до \d+ или удали запись/);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1768 — другая модель и больший предел только называются, запись без model отказывает с выходом', (): void => {
        const command: Record<string, unknown> = (agentRecord(JUDGE)['hooks'] as Record<string, unknown>[])[0];
        for (const model of ['model-b', undefined, '', command['model']]) {
            const same: boolean = model === command['model'];
            const timeout: unknown = same ? command['timeout'] : 300;
            const root: string = treeWithChecks(withRecord({ hooks: [{ ...command, model, timeout }] }, 'Stop'), [JUDGE]);
            try {
                const drift: IAgentDrift | undefined = driftedAgents([JUDGE], root)[0];
                const way: boolean = !!drift?.differs.join('').includes('sync');
                expect([!!drift?.refused, drift?.differs.length ?? 0, way]).toEqual([!model, same ? 0 : 2, !model]);
            } finally {
                rmSync(root, { recursive: true, force: true });
            }
        }
    });

    it('SC-AK-1770 — дерево без диспетчера получает обе записи', (): void => {
        const root: string = treeWithChecks('{\n  "hooks": {}\n}\n', [JUDGE, MENU], false);
        try {
            const bound: IAgentBindResult = bindAgentChecks([JUDGE, MENU], root);
            const settings: { hooks: Record<string, { matcher?: string }[]> } = JSON.parse(settingsOf(root));

            expect(bound.added.map((one: IAgentCheck): string => one.path)).toEqual([JUDGE_PATH, MENU_PATH]);
            expect(settings.hooks['Stop']).toHaveLength(1);
            expect(settings.hooks['PreToolUse'][0].matcher).toBe('AskUserQuestion');
            expect(existsSync(join(root, DISPATCH_PATH))).toBe(false);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('файл проверки, которого нет на диске, записью не зовётся', (): void => {
        const root: string = treeWithChecks('{\n  "hooks": {}\n}\n', [], false);
        try {
            expect(bindAgentChecks([JUDGE], root).added).toEqual([]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });
});

describe('объявление и стоящие записи модельных проверок', () => {
    it('SC-AK-1768 — расхождение слов называет обе стороны и выход', (): void => {
        const wrong: Record<string, unknown> = agentRecord({ ...JUDGE, words: 'other words' });
        const root: string = treeWithChecks(withRecord(wrong, 'Stop'), [JUDGE]);
        try {
            const [drift]: readonly IAgentDrift[] = driftedAgents([JUDGE], root);

            expect(drift.differs[0]).toContain('объявлено «Read the file');
            expect(drift.differs[0]).toContain('other words');
            expect(drift.differs[0]).toContain('удали запись и повтори sync');
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1767 — запись, зовущая файл с тем же началом пути, не считается стоящей', (): void => {
        const other: Record<string, unknown> = agentRecord({ ...JUDGE, path: `${JUDGE_PATH}.bak` });
        const root: string = treeWithChecks(withRecord(other, 'Stop'), [JUDGE]);
        try {
            expect(unboundAgentChecks([JUDGE], root)).toEqual([JUDGE]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1771 — список события не массив: настройка не правится и читается как не разбираемая', (): void => {
        const text: string = '{\n  "hooks": { "Stop": {} }\n}\n';
        const root: string = treeWithChecks(text, [JUDGE]);
        try {
            const bound: IAgentBindResult = bindAgentChecks([JUDGE], root);

            expect(bound.unreadable).toBe(true);
            expect(bound.pending).toEqual([JUDGE]);
            expect(settingsOf(root)).toBe(text);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1773 — разбор объявления: знак равенства в словах, пустые слова, плохой предел', (): void => {
        const make: (line: string) => readonly IAgentCheck[] = (line: string): readonly IAgentCheck[] =>
            agentChecksOf(`# t\n${line}\n`, '.claude/hooks/t.md');

        expect(make('<!-- rt-hook-agent event=Stop limit=5 words=a=b --> c -->')[0].words).toBe('a=b --> c');
        expect(make('<!-- rt-hook-agent event=Stop limit=5 -->')[0].words).toBe('');
        expect(make('<!-- rt-hook-agent event=Stop limit=0 -->')).toEqual([]);
        expect(make('<!-- rt-hook-agent event=Stop limit= -->')).toEqual([]);
        expect(make('<!-- rt-hook-agent limit=5 -->')).toEqual([]);
        expect(make('<!-- rt-hook-agentX event=Stop limit=5 -->')).toEqual([]);
    });

    it('SC-AK-1767 — запись, зовущая файл с корнем проекта в пути, считается стоящей', (): void => {
        const prompt: string = `Read the file $CLAUDE_PROJECT_DIR/${JUDGE_PATH} and follow it`;
        const root: string = treeWithChecks(withRecord({ hooks: [{ type: 'agent', prompt, timeout: 120 }] }, 'Stop'), [JUDGE]);
        try {
            expect(unboundAgentChecks([JUDGE], root)).toEqual([]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-1771 — раздел hooks не объект: настройка не правится и читается как не разбираемая', (): void => {
        for (const text of ['{ "hooks": [] }\n', '{ "hooks": null }\n']) {
            const root: string = treeWithChecks(text, [JUDGE]);
            try {
                expect(bindAgentChecks([JUDGE], root).unreadable).toBe(true);
                expect(settingsOf(root)).toBe(text);
            } finally {
                rmSync(root, { recursive: true, force: true });
            }
        }
    });
});
