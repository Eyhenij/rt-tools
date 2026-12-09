/**
 * Бинарник `rt-kit` в дереве: откуда пакет его берёт, как кладёт и как называет не тот.
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
    BINARY_IGNORE,
    BINARY_TARGET,
    binaryFault,
    CACHE_IGNORE,
    ILaidBinary,
    layBinary,
    packageBinary,
    platformOf,
    PLATFORMS,
} from './binary.js';

const VERSION: string = '0.46.0';

describe('бинарник диспетчера', () => {
    let work: string;
    let root: string;
    let pkg: string;
    const saved: string | undefined = process.env['RT_KIT_BIN'];

    /** Исполняемый файл, отвечающий на `--version` строкой `rt-kit <версия>`. */
    const binaryAt: (path: string, version: string) => string = (path: string, version: string): string => {
        mkdirSync(join(path, '..'), { recursive: true });
        writeFileSync(path, `#!/bin/sh\necho "rt-kit ${version}"\n`, { mode: 0o755 });

        return path;
    };

    beforeEach(() => {
        delete process.env['RT_KIT_BIN'];
        // Настоящий путь: на macOS временный каталог — ссылка, а поиск модулей отвечает путём без неё.
        work = realpathSync(mkdtempSync(join(tmpdir(), 'rt-kit-binary-')));
        root = join(work, 'tree');
        pkg = join(work, 'node_modules/@rt-tools/agent-kit');
        mkdirSync(root, { recursive: true });
        mkdirSync(pkg, { recursive: true });
        writeFileSync(join(pkg, 'package.json'), '{"name":"@rt-tools/agent-kit"}\n');
    });

    afterEach(() => {
        rmSync(work, { recursive: true, force: true });
        if (saved === undefined) {
            delete process.env['RT_KIT_BIN'];
        } else {
            process.env['RT_KIT_BIN'] = saved;
        }
    });

    it('SC-AK-2506 — sync кладёт бинарник платформы и строку .gitignore, повтор второй строки не дописывает', () => {
        binaryAt(join(work, 'node_modules/@rt-tools/agent-kit-linux-x64/bin/rt-kit'), VERSION);
        writeFileSync(join(work, 'node_modules/@rt-tools/agent-kit-linux-x64/package.json'), '{"name":"@rt-tools/agent-kit-linux-x64"}\n');
        writeFileSync(join(root, '.gitignore'), 'node_modules');

        const first: ILaidBinary = layBinary(root, pkg, 'linux-x64');
        const second: ILaidBinary = layBinary(root, pkg, 'linux-x64');

        expect(first).toEqual({ written: [BINARY_TARGET, '.gitignore'], fault: null });
        expect(second).toEqual({ written: [], fault: null });
        expect(readFileSync(join(root, '.gitignore'), 'utf8')).toBe(`node_modules\n${BINARY_IGNORE}\n${CACHE_IGNORE}\n`);
        expect(binaryFault(root, VERSION)).toBeNull();
    });

    it('SC-AK-2505 — новый бинарник ложится новым файлом через переименование, без остатков рядом', () => {
        const laidAt: string = join(work, 'node_modules/@rt-tools/agent-kit-linux-x64/bin/rt-kit');
        binaryAt(laidAt, VERSION);
        writeFileSync(join(work, 'node_modules/@rt-tools/agent-kit-linux-x64/package.json'), '{"name":"@rt-tools/agent-kit-linux-x64"}\n');
        layBinary(root, pkg, 'linux-x64');
        const before: number = statSync(join(root, BINARY_TARGET)).ino;

        binaryAt(laidAt, '0.46.1');
        const laid: ILaidBinary = layBinary(root, pkg, 'linux-x64');

        expect(laid.written).toContain(BINARY_TARGET);
        expect(statSync(join(root, BINARY_TARGET)).ino).not.toBe(before);
        expect(readdirSync(join(root, BINARY_TARGET, '..'))).toEqual(['rt-kit']);
        expect(binaryFault(root, '0.46.1')).toBeNull();
    });

    it('SC-AK-2506 — без платформенного пакета берётся собранный рядом native/rt-kit', () => {
        const native: string = binaryAt(join(pkg, 'native/rt-kit'), VERSION);

        expect(packageBinary(pkg, 'darwin-arm64')).toBe(native);
    });

    it('SC-AK-2506 — платформенный пакет идёт раньше собранного рядом', () => {
        binaryAt(join(pkg, 'native/rt-kit'), VERSION);
        const platform: string = binaryAt(join(work, 'node_modules/@rt-tools/agent-kit-darwin-x64/bin/rt-kit'), VERSION);
        writeFileSync(
            join(work, 'node_modules/@rt-tools/agent-kit-darwin-x64/package.json'),
            '{"name":"@rt-tools/agent-kit-darwin-x64"}\n'
        );

        expect(packageBinary(pkg, 'darwin-x64')).toBe(platform);
    });

    it('SC-AK-2506 — бинарника нигде нет: раскладка отказывает, называет пакет и ничего не пишет', () => {
        const laid: ILaidBinary = layBinary(root, pkg, 'linux-arm64');

        expect(laid.written).toEqual([]);
        expect(laid.fault).toContain('@rt-tools/agent-kit-linux-arm64');
        expect(binaryFault(root, VERSION)).toContain(`бинарника ${BINARY_TARGET} нет`);
    });

    it('SC-AK-2506 — sync --check называет бинарник с чужой версией', () => {
        binaryAt(join(root, BINARY_TARGET), '0.45.0');

        expect(binaryFault(root, VERSION)).toBe(`бинарник ${BINARY_TARGET} отвечает «rt-kit 0.45.0», а пакет — v${VERSION}`);
    });

    it('SC-AK-2509 — на платформе вне четырёх отказ называет четыре', () => {
        expect(platformOf('win32', 'x64')).toBeNull();
        expect(platformOf('linux', 'arm64')).toBe('linux-arm64');
        const laid: ILaidBinary = layBinary(root, pkg, null);

        expect(laid.written).toEqual([]);
        for (const platform of PLATFORMS) {
            expect(laid.fault).toContain(platform);
        }
    });

    it('SC-AK-2506 — заглушка наборов из RT_KIT_BIN идёт раньше пакета', () => {
        binaryAt(join(pkg, 'native/rt-kit'), VERSION);
        process.env['RT_KIT_BIN'] = binaryAt(join(work, 'stub/rt-kit'), VERSION);

        expect(packageBinary(pkg, 'linux-x64')).toBe(join(work, 'stub/rt-kit'));
    });
});
