/**
 * Поля блока `flow`, которые читает только Azure DevOps: ключ задачи, состояния по словам движения,
 * конвейер и то, что несёт заведённая карточка. Поля проверяются, а не падают в умолчание: опечатка
 * в состоянии или номере конвейера иначе читалась бы заданной настройкой, которая ничего не делает.
 */
import { ConfigError, isConfigObject, configText } from './config-value.js';

/** The move words of a card, the same on both hostings. */
const MOVE_WORDS: readonly string[] = ['backlog', 'in-progress', 'in-review', 'done'];

/** The fields of the block `flow` read only on Azure DevOps. */
export interface IFlowAzure {
    /** The task key, upper-case Latin letters; empty — `board.taskKey` of the work queue block. */
    readonly key: string;
    /** The state a move word writes, by move word. */
    readonly states: Readonly<Record<string, string>>;
    /** The pipeline whose runs count; 0 — every pipeline. */
    readonly pipeline: number;
    readonly workItemType: string;
    readonly area: string;
    readonly iteration: string;
    readonly assignee: string;
}

/** The names of the Azure fields of the block `flow`, as the tree writes them. */
const AZURE_FLOW_FIELDS: readonly (keyof IFlowAzure)[] = ['key', 'states', 'pipeline', 'workItemType', 'area', 'iteration', 'assignee'];

/** Состояния по словам движения: объект, ключ — слово движения, значение — непустое имя состояния. */
function statesOf(states: unknown): Record<string, string> {
    if (states === undefined) {
        return {};
    }
    if (!isConfigObject(states)) {
        throw new ConfigError('flow.states: ожидается объект — слово движения: состояние');
    }
    for (const [word, state] of Object.entries(states)) {
        if (!MOVE_WORDS.includes(word)) {
            throw new ConfigError(`flow.states: «${word}» — слова движения ${MOVE_WORDS.join(', ')}`);
        }
        if (typeof state !== 'string' || state.trim() === '') {
            throw new ConfigError(`flow.states.${word}: ожидается имя состояния строкой`);
        }
    }

    return states as Record<string, string>;
}

/** Номер конвейера: целое больше нуля; без поля — 0, любой конвейер. */
function pipelineOf(pipeline: unknown): number {
    if (pipeline === undefined) {
        return 0;
    }
    if (typeof pipeline !== 'number' || !Number.isInteger(pipeline) || pipeline <= 0) {
        throw new ConfigError(`flow.pipeline: «${String(pipeline)}» — ожидается номер конвейера, целое больше нуля`);
    }

    return pipeline;
}

/** Поля Azure блока `flow`; неверное поле — отказ, который его называет. */
export function azureOf(flow: Record<string, unknown>): IFlowAzure {
    const key: string = configText(flow['key'], 'flow.key');
    if (key !== '' && !/^[A-Z]+$/.test(key)) {
        throw new ConfigError(`flow.key: «${key}» — только заглавные латинские буквы`);
    }

    return {
        key,
        states: statesOf(flow['states']),
        pipeline: pipelineOf(flow['pipeline']),
        workItemType: configText(flow['workItemType'], 'flow.workItemType'),
        area: configText(flow['area'], 'flow.area'),
        iteration: configText(flow['iteration'], 'flow.iteration'),
        assignee: configText(flow['assignee'], 'flow.assignee'),
    };
}

/** Задано ли поле: число больше нуля, непустая строка, непустой объект. */
function named(value: unknown): boolean {
    if (typeof value === 'number') {
        return value > 0;
    }
    if (typeof value === 'string') {
        return value !== '';
    }

    return Object.keys(value as object).length > 0;
}

/** Первое заданное поле Azure, или `undefined`, когда не задано ни одно. */
export function azureFieldNamed(azure: IFlowAzure): string | undefined {
    return AZURE_FLOW_FIELDS.find((field: keyof IFlowAzure): boolean => named(azure[field]));
}
