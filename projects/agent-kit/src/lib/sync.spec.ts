import { accessSync, chmodSync, constants, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { parseConfig } from './config.js';
import { IAmbiguousName } from './integrity.js';
import { ISyncResult, runSync } from './sync.js';

// Бинарник диспетчера — заглушка с версией фикстуры: спекам не нужен `cargo` (SC-AK-2410).
const STUB_DIR: string = mkdtempSync(join(tmpdir(), 'rt-kit-stub-'));
beforeAll(() => {
    writeFileSync(join(STUB_DIR, 'rt-kit'), '#!/bin/sh\necho "rt-kit 0.0.0"\n', { mode: 0o755 });
    process.env['RT_KIT_BIN'] = join(STUB_DIR, 'rt-kit');
});
afterAll(() => {
    delete process.env['RT_KIT_BIN'];
    rmSync(STUB_DIR, { recursive: true, force: true });
});

/**
 * Дерево-источник: один хук и одна проверка, обе без права на исполнение.
 *
 * Бит на диске теряется молча — архив без прав, файловая система без бита, репозиторий с
 * выключенным учётом режима, — и раскладка, читающая право с диска, положила бы гард с правами
 * 644. Выглядело бы это установленным: файл на месте, раскладка отчиталась.
 */
function assets(): string {
    const dir: string = mkdtempSync(join(tmpdir(), 'rt-kit-assets-'));

    mkdirSync(join(dir, 'hooks'), { recursive: true });
    mkdirSync(join(dir, 'checks'), { recursive: true });
    writeFileSync(join(dir, 'hooks', 'probe-guard.sh'), '#!/usr/bin/env bash\nexit 0\n', 'utf8');
    writeFileSync(join(dir, 'checks', 'probe-check.mjs'), 'process.exit(0);\n', 'utf8');
    chmodSync(join(dir, 'hooks', 'probe-guard.sh'), 0o644);
    chmodSync(join(dir, 'checks', 'probe-check.mjs'), 0o644);

    return dir;
}

/**
 * Право на исполнение у файла на диске: спрашивается система, а не биты режима руками, — тем же
 * приёмом, каким его читает каталог ресурсов.
 */
function executable(path: string): boolean {
    try {
        accessSync(path, constants.X_OK);

        return true;
    } catch {
        return false;
    }
}

describe('runSync — право на исполнение у разложенного (SC-AK-886)', () => {
    let assetsDir: string;
    let root: string;

    beforeEach(() => {
        assetsDir = assets();
        root = mkdtempSync(join(tmpdir(), 'rt-kit-root-'));
    });

    afterEach(() => {
        rmSync(assetsDir, { recursive: true, force: true });
        rmSync(root, { recursive: true, force: true });
    });

    it('хук ложится исполняемым, даже когда бит источника потерян', () => {
        runSync(parseConfig('{}'), root, '0.0.0', assetsDir);

        expect(executable(join(root, '.claude/hooks/probe-guard.sh'))).toBe(true);
    });

    it('проверка права по роду не получает: часть из них зовётся исполнителем', () => {
        runSync(parseConfig('{}'), root, '0.0.0', assetsDir);

        expect(executable(join(root, 'tools/probe-check.mjs'))).toBe(false);
    });

    it('проверка с правом на исполнение в источнике кладётся исполняемой', () => {
        chmodSync(join(assetsDir, 'checks', 'probe-check.mjs'), 0o755);
        runSync(parseConfig('{}'), root, '0.0.0', assetsDir);

        expect(executable(join(root, 'tools/probe-check.mjs'))).toBe(true);
    });
});

describe('runSync — одноимённые ресурсы одного рода', () => {
    let assetsDir: string;
    let root: string;

    beforeEach(() => {
        assetsDir = mkdtempSync(join(tmpdir(), 'rt-kit-assets-'));
        root = mkdtempSync(join(tmpdir(), 'rt-kit-root-'));
        mkdirSync(join(assetsDir, 'laws', 'application'), { recursive: true });
        writeFileSync(join(assetsDir, 'laws', 'access.md'), '# Law on access\n\n## Articles\n', 'utf8');
        writeFileSync(join(assetsDir, 'laws', 'application', 'access.md'), '# Law on access\n\n## Articles\n', 'utf8');
    });

    afterEach(() => {
        rmSync(assetsDir, { recursive: true, force: true });
        rmSync(root, { recursive: true, force: true });
    });

    it('SC-AK-1186 — раскладка называет оба закона и не пишет ни одного файла', () => {
        const result: ISyncResult = runSync(parseConfig('{}'), root, '0.0.0', assetsDir);

        expect(result.ambiguous.map((one: IAmbiguousName): string => `${one.kind}/${one.name}`)).toEqual(['laws/access']);
        expect(result.written).toEqual([]);
        expect(existsSync(join(root, 'docs/constitution/access.md'))).toBe(false);
    });
});

describe('runSync — надстройка из одной шапки', () => {
    let assetsDir: string;
    let root: string;

    beforeEach(() => {
        assetsDir = mkdtempSync(join(tmpdir(), 'rt-kit-assets-'));
        root = mkdtempSync(join(tmpdir(), 'rt-kit-root-'));
        mkdirSync(join(assetsDir, 'laws'), { recursive: true });
        mkdirSync(join(root, '.claude/rt-kit/overrides/laws'), { recursive: true });
        writeFileSync(join(assetsDir, 'laws', 'access.md'), '# Law on access\n\n## Articles\n', 'utf8');
        writeFileSync(join(root, '.claude/rt-kit/overrides/laws/access.md'), '---\nmodel: x\n---\n', 'utf8');
    });

    afterEach(() => {
        rmSync(assetsDir, { recursive: true, force: true });
        rmSync(root, { recursive: true, force: true });
    });

    it('шапка над ресурсом без шапки: раскладка отказывает с путём надстройки и не пишет файла', () => {
        expect((): ISyncResult => runSync(parseConfig('{}'), root, '0.0.0', assetsDir)).toThrow(
            '.claude/rt-kit/overrides/laws/access.md: a header-only override over a resource without a header: model'
        );
        expect(existsSync(join(root, 'docs/constitution/access.md'))).toBe(false);
    });
});

describe('runSync — вывод старта в пределе (SC-AK-2341, SC-AK-2384)', () => {
    let assetsDir: string;
    let root: string;

    /** Хук старта с потолком: раскладка складывает потолки и сверяет сумму с пределом старта. */
    const startHook: (name: string, ceiling: number) => void = (name: string, ceiling: number): void => {
        writeFileSync(
            join(assetsDir, 'hooks', name),
            `#!/usr/bin/env bash\n# rt-hook: SessionStart startup\n# rt-start: 10 ${ceiling}\n`,
            'utf8'
        );
    };

    beforeEach(() => {
        assetsDir = assets();
        root = mkdtempSync(join(tmpdir(), 'rt-kit-root-'));
    });

    afterEach(() => {
        rmSync(assetsDir, { recursive: true, force: true });
        rmSync(root, { recursive: true, force: true });
    });

    it('SC-AK-2341 — потолки в пределе: раскладка идёт', () => {
        startHook('a-start.sh', 4000);
        const result: ISyncResult = runSync(parseConfig('{}'), root, '0.0.0', assetsDir);

        expect(result.start).toEqual([]);
        expect(existsSync(join(root, '.claude/hooks/a-start.sh'))).toBe(true);
    });

    it('SC-AK-2341 — сумма потолков сверх предела старта: раскладка не пишет ничего', () => {
        startHook('a-start.sh', 6000);
        startHook('b-start.sh', 6000);
        const result: ISyncResult = runSync(parseConfig('{}'), root, '0.0.0', assetsDir);

        expect(result.start).toHaveLength(1);
        expect(result.written).toEqual([]);
        expect(existsSync(join(root, '.claude/hooks/a-start.sh'))).toBe(false);
    });

    it('SC-AK-2384 — startLimit дерева ниже суммы отбивает раскладку', () => {
        startHook('a-start.sh', 3000);
        const result: ISyncResult = runSync(parseConfig('{"startLimit":2000}'), root, '0.0.0', assetsDir);

        expect(result.start[0]).toContain('startLimit дерева 2000');
        expect(result.written).toEqual([]);
    });
});
