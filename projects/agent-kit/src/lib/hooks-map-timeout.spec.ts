/**
 * Предел записи диспетчера в настройке приложения.
 *
 * Приложение, дождавшись предела хука, пропускает вызов без ответа. Поэтому запись должна
 * держать объявленные пределы гардов события и сверх них своё умолчание, а проверка файлов —
 * краснеть на записи короче.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { IEnvironment, init, IOutcomeOfCommand, sync } from './commands.js';
import { CONFIG_PATH } from './config.js';
import { bindingsOf, DISPATCH_PATH, hooksSection, IHookBinding, SETTINGS_PATH, shortInSettings } from './hooks-map.js';

const ASSETS: string = join(__dirname, '..', '..', 'assets');

// Бинарник диспетчера — заглушка с версией фикстуры: спекам не нужен `cargo` (SC-AK-90004).
const STUB_DIR: string = mkdtempSync(join(tmpdir(), 'rt-kit-stub-'));
beforeAll(() => {
    writeFileSync(join(STUB_DIR, 'rt-kit'), '#!/bin/sh\necho "rt-kit 0.1.0"\n', { mode: 0o755 });
    process.env['RT_KIT_BIN'] = join(STUB_DIR, 'rt-kit');
});
afterAll(() => {
    delete process.env['RT_KIT_BIN'];
    rmSync(STUB_DIR, { recursive: true, force: true });
});

/** Гард с объявленным пределом на названном событии; `0` — предел не объявлен. */
const guard: (name: string, event: string, timeout?: number) => readonly IHookBinding[] = (
    name: string,
    event: string,
    timeout: number = 0
): readonly IHookBinding[] =>
    bindingsOf(`#!/usr/bin/env bash\n# rt-hook: ${event} Bash\n${timeout ? `# rt-hook-timeout: ${timeout}\n` : ''}`, name);

const recordOf: (event: string, timeout?: number) => Record<string, unknown> = (
    event: string,
    timeout?: number
): Record<string, unknown> => ({
    type: 'command',
    command: `$CLAUDE_PROJECT_DIR/${DISPATCH_PATH} ${event}`,
    ...(timeout === undefined ? {} : { timeout }),
});

const timeoutIn: (bindings: readonly IHookBinding[], event: string) => unknown = (
    bindings: readonly IHookBinding[],
    event: string
): unknown => (hooksSection(bindings)[event] as { hooks: { timeout?: number }[] }[])[0].hooks[0].timeout;

describe('предел записи диспетчера', () => {
    it('SC-AK-2060 — объявленные пределы события складываются с умолчанием приложения', (): void => {
        const bindings: readonly IHookBinding[] = [...guard('a.sh', 'PreToolUse', 1800), ...guard('b.sh', 'PreToolUse', 90)];

        expect(timeoutIn(bindings, 'PreToolUse')).toBe(2490);
        expect(timeoutIn(guard('a.sh', 'Stop', 90), 'Stop')).toBe(690);
        expect(timeoutIn(guard('a.sh', 'UserPromptSubmit', 90), 'UserPromptSubmit')).toBe(120);
    });

    it('SC-AK-2060 — гард с двумя объявлениями на одном событии считается один раз', (): void => {
        const twice: readonly IHookBinding[] = bindingsOf(
            '#!/usr/bin/env bash\n# rt-hook: PreToolUse Bash\n# rt-hook: PreToolUse Edit\n# rt-hook-timeout: 1800\n',
            'a.sh'
        );

        expect(timeoutIn(twice, 'PreToolUse')).toBe(2400);
    });

    it('SC-AK-2060 — без объявленных пределов поля нет', (): void => {
        expect(timeoutIn(guard('a.sh', 'PreToolUse'), 'PreToolUse')).toBeUndefined();
    });

    it('SC-AK-2060 — запись без поля и запись с прежним пределом называются, достаточная — нет', (): void => {
        const root: string = mkdtempSync(join(tmpdir(), 'rt-timeout-'));
        const bindings: readonly IHookBinding[] = guard('a.sh', 'PreToolUse', 1800);
        const withRecord: (timeout?: number) => unknown = (timeout?: number): unknown => {
            mkdirSync(dirname(join(root, SETTINGS_PATH)), { recursive: true });
            writeFileSync(
                join(root, SETTINGS_PATH),
                JSON.stringify({ hooks: { PreToolUse: [{ hooks: [recordOf('PreToolUse', timeout)] }] } })
            );

            return shortInSettings(bindings, root);
        };
        try {
            expect(withRecord()).toEqual([{ event: 'PreToolUse', need: 2400, have: null }]);
            expect(withRecord(1800)).toEqual([{ event: 'PreToolUse', need: 2400, have: 1800 }]);
            expect(withRecord(2400)).toEqual([]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-2060 — запись с другим началом пути называется так же, а запись другого события — нет', (): void => {
        const root: string = mkdtempSync(join(tmpdir(), 'rt-timeout-'));
        const bindings: readonly IHookBinding[] = guard('a.sh', 'Stop', 90);
        const command: string = `"$CLAUDE_PROJECT_DIR"/${DISPATCH_PATH} Stop`;
        try {
            mkdirSync(dirname(join(root, SETTINGS_PATH)), { recursive: true });
            writeFileSync(
                join(root, SETTINGS_PATH),
                JSON.stringify({
                    hooks: { Stop: [{ hooks: [{ type: 'command', command, timeout: 90 }, recordOf('SubagentStop', 5)] }] },
                })
            );

            expect(shortInSettings(bindings, root)).toEqual([{ event: 'Stop', need: 690, have: 90 }]);
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });

    it('SC-AK-2060 — проверка разложенного краснеет на коротком пределе и называет число и место', (): void => {
        const root: string = mkdtempSync(join(tmpdir(), 'rt-timeout-'));
        const env: IEnvironment = { root, version: '0.1.0', assetsDir: ASSETS };
        const ports: readonly string[] = ['site', 'admin', 'api', 'prodSite', 'prodApi', 'ssr', 'dockerSite', 'dockerAdmin'];
        const read: () => string = (): string => readFileSync(join(root, SETTINGS_PATH), 'utf8');
        try {
            init(root, [], { host: 'github' });
            const config: Record<string, unknown> = JSON.parse(readFileSync(join(root, CONFIG_PATH), 'utf8'));
            const vars: Record<string, string> = Object.fromEntries(ports.map((name: string): [string, string] => [`${name}Port`, '4900']));
            writeFileSync(join(root, CONFIG_PATH), JSON.stringify({ ...config, vars }));
            expect(sync(env, false).code).toBe(0);
            // Проверка отправки 1800 с, проверка доставки 3600 с, окно плана 120 с и 600 с самого приложения.
            expect(read()).toContain('"timeout": 6120');

            const before: IOutcomeOfCommand = sync(env, true);
            writeFileSync(join(root, SETTINGS_PATH), read().replace('"timeout": 6120', '"timeout": 1800'));
            const after: IOutcomeOfCommand = sync(env, true);

            expect(before.lines.join('\n')).not.toContain('запись диспетчера');
            expect(after.code).toBe(1);
            expect(after.lines.join('\n')).toContain(
                `запись диспетчера PreToolUse в \`${SETTINGS_PATH}\`: предел 1800 с, нужно 6120 с — это число ставится рукой в поле timeout этой записи`
            );
        } finally {
            rmSync(root, { recursive: true, force: true });
        }
    });
});
