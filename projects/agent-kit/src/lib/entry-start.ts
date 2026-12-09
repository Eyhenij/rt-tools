/**
 * Текст старта: то, что хуки начала захода кладут ему в контекст.
 *
 * Диспетчер отвечает только на вход с `source` и на старте шлёт метрики в сеть, поэтому ответ
 * повторяется без него: те же хуки, в порядке мест, через ту же пустую строку, разобранные теми же
 * разборами, что у карты хуков и потолков. Хук с потолком ноль не запускается: его дело — запись и
 * отправка. Окружение приходит аргументом: настройку читает тот, кто зовёт.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { bindingsOf, IHookBinding } from './hooks-map.js';
import { IStartDeclaration, START_SEPARATOR, startDeclaration } from './start-ceilings.js';

/** Источник, которым хост открывает новый заход. */
const STARTUP: string = 'startup';

/** Склеенный текст старта и сколько хуков объявили себя его частью и были запущены. */
export interface IStartOutput {
    readonly text: string;
    readonly declared: number;
}

interface IStartHook extends IStartDeclaration {
    readonly path: string;
}

/** Матчер старта так, как его читает хост: пустой — на всё, иначе образец целиком. */
function startsOnStartup(binding: IHookBinding): boolean {
    if (binding.event !== 'SessionStart' || binding.matcher === '' || binding.matcher === '*') {
        return binding.event === 'SessionStart';
    }
    try {
        return new RegExp(`^(?:${binding.matcher})$`).test(STARTUP);
    } catch {
        return false;
    }
}

/** Хуки старта дерева с потолком больше нуля, по порядку их мест. */
function startHooks(root: string): readonly IStartHook[] {
    const dir: string = join(root, '.claude', 'hooks');
    const hooks: IStartHook[] = [];
    for (const name of existsSync(dir) ? readdirSync(dir).filter((one: string): boolean => one.endsWith('.sh')) : []) {
        const path: string = join(dir, name);
        const text: string = readFileSync(path, 'utf8');
        const declared: IStartDeclaration | null = startDeclaration(text);
        if (declared !== null && declared.ceiling > 0 && bindingsOf(text, path).some(startsOnStartup)) {
            hooks.push({ ...declared, path });
        }
    }
    return hooks.sort((a: IStartHook, b: IStartHook): number => a.place - b.place);
}

/** Текст одного ответа: JSON разворачивается до `additionalContext`, простой текст — как есть. */
function answerText(answer: string): string {
    try {
        const parsed: unknown = JSON.parse(answer);
        const context: unknown = Reflect.get(Reflect.get(Object(parsed), 'hookSpecificOutput') ?? {}, 'additionalContext');
        return typeof context === 'string' ? context : '';
    } catch {
        return answer.trimEnd();
    }
}

/** Ответ одного хука на старт; упавший хук стоит ноль. */
function runHook(root: string, path: string, env: Readonly<Record<string, string>>): string {
    try {
        return answerText(
            execFileSync(path, [], {
                cwd: root,
                env: { ...process.env, ...env, CLAUDE_PROJECT_DIR: root, RT_KIT_TEST: '1', RT_START_HANDOFF: '0' },
                input: JSON.stringify({ hook_event_name: 'SessionStart', source: STARTUP, session_id: 'cost', cwd: root }),
                encoding: 'utf8',
                timeout: 30_000,
            })
        );
    } catch {
        return '';
    }
}

/** Текст старта нового захода: ответы хуков с объявлением старта, склеенные как у диспетчера. */
export function startOutput(root: string, env: Readonly<Record<string, string>>): IStartOutput {
    const hooks: readonly IStartHook[] = startHooks(root);
    const texts: readonly string[] = hooks
        .map((hook: IStartHook): string => runHook(root, hook.path, env))
        .filter((text: string): boolean => text.length > 0);
    return { text: texts.join('\n'.repeat(START_SEPARATOR)), declared: hooks.length };
}
