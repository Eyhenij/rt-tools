/**
 * Текст старта: то, что хуки начала захода кладут ему в контекст.
 *
 * Диспетчер отвечает только на вход с `source` и на старте шлёт метрики в сеть, поэтому ответ
 * повторяется без него: те же хуки, в порядке мест, через ту же пустую строку, разобранные теми же
 * разборами, что у карты хуков и потолков. Хук с потолком ноль (запись, отправка) не запускается.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import { bindingsOf, IHookBinding } from './hooks-map.js';
import { IStartDeclaration, START_SEPARATOR, startDeclaration } from './start-ceilings.js';

/** Источник, которым хост открывает новый заход. */
const STARTUP: string = 'startup';

/** Склеенный текст старта, сколько хуков объявили себя его частью и какие из них упали. */
export interface IStartOutput {
    readonly text: string;
    readonly declared: number;
    readonly failed: readonly string[];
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

/** Разобранный JSON ответа или `null` для простого текста. */
function jsonOf(answer: string): unknown {
    try {
        return JSON.parse(answer);
    } catch {
        return null;
    }
}

/** Текст одного ответа, как его читает диспетчер: объект JSON — до `additionalContext`, остальное — простой текст. */
function answerText(answer: string): string {
    const parsed: unknown = jsonOf(answer);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return answer.trimEnd();
    }
    const context: unknown = Reflect.get(Reflect.get(parsed, 'hookSpecificOutput') ?? {}, 'additionalContext');
    return typeof context === 'string' ? context : '';
}

/** Ответ одного хука на старт; упавший хук — `null`. */
function runHook(root: string, path: string, env: Readonly<Record<string, string>>): string | null {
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
        return null;
    }
}

/** Текст старта нового захода: ответы хуков с объявлением старта, склеенные как у диспетчера. */
export function startOutput(root: string, env: Readonly<Record<string, string>>): IStartOutput {
    const hooks: readonly IStartHook[] = startHooks(root);
    const answers: readonly (string | null)[] = hooks.map((hook: IStartHook): string | null => runHook(root, hook.path, env));
    const texts: readonly string[] = answers.filter((text: string | null): text is string => text !== null && text.length > 0);
    const failed: readonly string[] = hooks.flatMap((hook: IStartHook, i: number): string[] =>
        answers[i] === null ? [basename(hook.path)] : []
    );
    return { text: texts.join('\n'.repeat(START_SEPARATOR)), declared: hooks.length, failed };
}
