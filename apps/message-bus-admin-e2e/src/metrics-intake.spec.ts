import { APIRequestContext, APIResponse, expect, test } from '@playwright/test';
import { CARGO_SCHEMA_VERSION } from '@rt-tools/agent-kit-cargo';
import { readFileSync } from 'node:fs';

import { metricsDayRows } from '../stand/metrics-day-rows.mjs';
import { API_ORIGIN, STAND_TREE_TOKEN_FILE, TREES } from '../stand/stand.mjs';

/**
 * Строка дня через настоящую операцию и настоящую базу стенда.
 *
 * Записанное спека сверяет сырой строкой хранилища: раздел «Качество» показывает только суммы. Поэтому она
 * читает из базы стенда напрямую.
 */

interface IDayLine {
    readonly stamp: number;
    readonly metrics: Readonly<Record<string, unknown>>;
}

function send(request: APIRequestContext, origin: string, line: IDayLine): Promise<APIResponse> {
    return request.post(`${API_ORIGIN}/api/intake/metrics`, {
        headers: { 'x-tree-token': readFileSync(STAND_TREE_TOKEN_FILE, 'utf8').trim() },
        // Версия формата — та, что объявляет пакет: приёмник принимает её по тому же псевдониму.
        data: { schema: CARGO_SCHEMA_VERSION, tree: TREES[0].slug, origin, day: '2026-11-07', version: '0.35.0', ...line },
    });
}

test.describe('строка дня', () => {
    test('SC-AK-1284 — две отправки одного дня принимаются и итог не меняют', async ({ request }) => {
        const origin: string = `same-${test.info().project.name}`;
        const line: IDayLine = { stamp: 200, metrics: { sessions: 3, 'guardRefusals:git-guard-push': 2 } };

        expect((await send(request, origin, line)).status()).toBe(200);
        expect((await send(request, origin, line)).status()).toBe(200);
        expect(await (await send(request, origin, line)).json()).toEqual({ tree: TREES[0].slug, day: '2026-11-07' });
        expect(await metricsDayRows(origin)).toEqual([line.metrics]);
    });

    test('SC-AK-1303 — более старая строка получает код и запись не меняет', async ({ request }) => {
        const origin: string = `older-${test.info().project.name}`;

        await send(request, origin, { stamp: 300, metrics: { sessions: 5 } });

        const older: APIResponse = await send(request, origin, { stamp: 100, metrics: { sessions: 1 } });

        expect(older.status()).toBe(409);
        expect((await older.json()).code).toBe('metrics-stale');
        expect(await metricsDayRows(origin)).toEqual([{ sessions: 5 }]);
    });

    test('SC-AK-1280 — чужой ключ получает код и строка не ложится', async ({ request }) => {
        const origin: string = `foreign-${test.info().project.name}`;
        const answer: APIResponse = await send(request, origin, { stamp: 100, metrics: { taskTitle: 1 } });

        expect(answer.status()).toBe(400);
        expect((await answer.json()).code).toBe('metrics-field-refused');
        expect(await metricsDayRows(origin)).toEqual([]);
    });
});
