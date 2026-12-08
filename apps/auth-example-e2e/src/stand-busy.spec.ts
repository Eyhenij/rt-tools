import { expect, test } from '@playwright/test';
import { ChildProcess, spawn, spawnSync, SpawnSyncReturns } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The busy question of the stand, the same file the raising commands call first. */
const BUSY: string = fileURLToPath(new URL('../../../tools/auth-stand-busy.mjs', import.meta.url));
/** The command line of a stand script of a suite: the double carries it from another copy. */
const STAND_LINE: string = 'node apps/auth-example-e2e/stand/up.mjs';

/** Asks the busy question from this copy and waits until its answer matches the code awaited. */
async function answerWith(code: number): Promise<SpawnSyncReturns<string>> {
    let answer: SpawnSyncReturns<string> = spawnSync('node', [BUSY], { encoding: 'utf8' });
    await expect.poll(() => (answer = spawnSync('node', [BUSY], { encoding: 'utf8' })).status, { timeout: 10_000 }).toBe(code);
    return answer;
}

test.describe('the stand of the suite', () => {
    test('SC-AUTH-140 — the stand is not raised while another working copy uses it', async () => {
        // A copy is the nearest directory with `.git`, and a copy of this tree holds the composition of
        // the stand: the double lives in such a copy outside this one
        const copy: string = realpathSync(mkdtempSync(join(tmpdir(), 'e2e-auth-busy-')));
        mkdirSync(join(copy, '.git'));
        mkdirSync(join(copy, 'deploy', 'auth'), { recursive: true });
        writeFileSync(join(copy, 'deploy', 'auth', 'compose.yml'), '');
        const double: ChildProcess = spawn('sleep', ['30'], { cwd: copy, argv0: STAND_LINE, stdio: 'ignore' });
        try {
            const refusal: SpawnSyncReturns<string> = await answerWith(1);
            expect(refusal.stderr).toContain(`${double.pid} ${copy} — ${STAND_LINE}`);
        } finally {
            double.kill();
            rmSync(copy, { recursive: true, force: true });
        }
    });
});
