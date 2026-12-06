import { expect, test } from '@playwright/test';
import { spawnSync, SpawnSyncReturns } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Куда команда дампа ведёт клиента базы.
 *
 * Сценарий дампа лежит на узле рядом с составом прода и его окружением, поэтому здесь он идёт из
 * временного каталога с настоящим составом и окружением-заглушкой. Спрашивается только чтение
 * состава: ни один контейнер не поднимается.
 */

/** Корень дерева: набор исполняется как модуль ES, где `__dirname` не определён. */
const ROOT: string = fileURLToPath(new URL('../../../', import.meta.url));

/** Переменные, без которых состав приёмника не читается. Значения — заглушки: состав только читается. */
const INTAKE_ENV: string = ['AUTH_SYNC_SECRET', 'DATABASE_URL', 'POSTGRES_DB', 'POSTGRES_PASSWORD', 'POSTGRES_USER']
    .map((name: string): string => `${name}=stand`)
    .join('\n');

/** Переменные, без которых состав узла входа не читается. */
const ENTRY_ENV: string = [
    'AUTH_HOSTS',
    'CLOUD_SQL_INSTANCE',
    'KC_ADMIN_PASSWORD',
    'KC_ADMIN_USER',
    'POSTGRES_DB',
    'POSTGRES_PASSWORD',
    'POSTGRES_USER',
]
    .map((name: string): string => `${name}=stand`)
    .join('\n');

/** Кладёт сценарий дампа рядом с составом и окружением и спрашивает, за какой службой база. */
function askWhere(composition: string, env: string): SpawnSyncReturns<string> {
    const node: string = mkdtempSync(join(tmpdir(), 'rt-dump-side-'));
    try {
        copyFileSync(join(ROOT, 'deploy/dump.sh'), join(node, 'dump.sh'));
        copyFileSync(join(ROOT, composition), join(node, 'docker-compose.prod.yml'));
        writeFileSync(join(node, '.env.prod'), `${env}\n`);

        return spawnSync('bash', [join(node, 'dump.sh'), 'where'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    } finally {
        rmSync(node, { recursive: true, force: true });
    }
}

test.describe('служба базы для дампа', () => {
    test('SC-MB-461 — the dump of the intake goes into its database service', () => {
        const intake: SpawnSyncReturns<string> = askWhere('docker-compose.prod.yml', INTAKE_ENV);
        expect(intake.status).toBe(0);
        expect(intake.stdout.trim()).toBe('db');

        // Тот же сценарий на узле входа: там базы в составе нет, и ответ другой.
        const entry: SpawnSyncReturns<string> = askWhere('deploy/auth/prod/docker-compose.prod.yml', ENTRY_ENV);
        expect(entry.status).toBe(0);
        expect(entry.stdout.trim()).toBe('cloud-sql-proxy');

        // Без переменной состав не читается: команда стоит и называет состав, а службы не называет.
        const broken: SpawnSyncReturns<string> = askWhere('docker-compose.prod.yml', '');
        expect(broken.status).toBe(1);
        expect(broken.stdout).toBe('');
        expect(broken.stderr).toContain('dump: состав не читается');
    });
});
