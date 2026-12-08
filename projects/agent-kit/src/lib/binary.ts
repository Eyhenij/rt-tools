/**
 * Бинарник `rt-kit` в дереве: где его найти в пакете, как положить и как узнать, что он не тот.
 *
 * Пакет ищет бинарник своей платформы от собственного каталога, а не от корня дерева: при pnpm
 * необязательная зависимость пакета не поднимается в корень `node_modules`, и путь к ней из
 * оболочки не угадать. Поэтому бинарник кладёт раскладка, а диспетчер зовёт уже положенный.
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

/** Куда раскладка кладёт бинарник, от корня дерева. */
export const BINARY_TARGET: string = '.claude/rt-kit/bin/rt-kit';

/** Строка `.gitignore`: бинарник одной платформы в историю не попадает. */
export const BINARY_IGNORE: string = '.claude/rt-kit/bin/';

/** Строка `.gitignore`: карта веток и запомненные проверки диспетчера — не история, их потеря стоит одной пересборки. */
export const CACHE_IGNORE: string = '.claude/rt-kit/cache/';

export const PLATFORMS: readonly string[] = ['darwin-arm64', 'darwin-x64', 'linux-x64', 'linux-arm64'];

/** Платформа машины из четырёх поддержанных; `null` — машина ни одна из них. */
export function platformOf(system: string, arch: string): string | null {
    const platform: string = `${system}-${arch}`;

    return PLATFORMS.includes(platform) ? platform : null;
}

/**
 * Бинарник платформы, который видит пакет из своего каталога: сначала платформенный пакет, затем
 * собранный рядом `native/rt-kit` — так раскладывается дерево, собирающее пакет само. `null` — нет.
 * Наборы пакета называют заглушку в `RT_KIT_BIN`: фикстурам не нужен ни `cargo`, ни реестр.
 */
export function packageBinary(packageDir: string, platform: string | null = platformOf(process.platform, process.arch)): string | null {
    if (!platform) {
        return null;
    }
    const stub: string | undefined = process.env['RT_KIT_BIN'];
    if (stub && existsSync(stub)) {
        return stub;
    }
    try {
        const manifest: string = createRequire(join(packageDir, 'package.json')).resolve(`@rt-tools/agent-kit-${platform}/package.json`);
        const found: string = join(dirname(manifest), 'bin/rt-kit');
        if (existsSync(found)) {
            return found;
        }
    } catch {
        // Платформенного пакета нет: остаётся собранный рядом бинарник.
    }
    const native: string = join(packageDir, 'native/rt-kit');

    return existsSync(native) ? native : null;
}

/** Что бинарник отвечает на `--version`; `null` — не запустился. */
function versionOf(path: string): string | null {
    const answer: { status: number | null; stdout: string } = spawnSync(path, ['--version'], { encoding: 'utf8', timeout: 5000 });

    return answer.status === 0 ? answer.stdout.trim() : null;
}

/** Строка отказа о бинарнике дерева; `null` — бинарник лежит и отвечает версией пакета. */
export function binaryFault(root: string, version: string, answer: (path: string) => string | null = versionOf): string | null {
    const path: string = join(root, BINARY_TARGET);
    if (!existsSync(path)) {
        return `бинарника ${BINARY_TARGET} нет: его кладёт \`agent-kit sync\``;
    }
    const said: string | null = answer(path);

    return said === `rt-kit ${version}` ? null : `бинарник ${BINARY_TARGET} отвечает «${said ?? 'ничего'}», а пакет — v${version}`;
}

export interface ILaidBinary {
    readonly written: readonly string[];
    readonly fault: string | null;
}

/** Строки `.gitignore` дописываются по одному разу; `true` — дописана хоть одна сейчас. */
function ignoreBinary(root: string): boolean {
    const file: string = join(root, '.gitignore');
    const text: string = existsSync(file) ? readFileSync(file, 'utf8') : '';
    const lines: string[] = text.split('\n').map((line: string): string => line.trim());
    const missing: string[] = [BINARY_IGNORE, CACHE_IGNORE].filter(
        (want: string): boolean => !lines.includes(want) && !lines.includes(`/${want}`)
    );
    if (missing.length === 0) {
        return false;
    }
    const added: string = missing.map((line: string): string => line + '\n').join('');
    writeFileSync(file, `${text}${text && !text.endsWith('\n') ? '\n' : ''}${added}`, 'utf8');

    return true;
}

/** Положить бинарник платформы машины в дерево и строку в `.gitignore`. Отказ не пишет ничего. */
export function layBinary(
    root: string,
    packageDir: string,
    platform: string | null = platformOf(process.platform, process.arch)
): ILaidBinary {
    if (!platform) {
        return {
            written: [],
            fault: `платформа ${process.platform}-${process.arch} не поддержана: бинарник есть для ${PLATFORMS.join(', ')}`,
        };
    }
    const source: string | null = packageBinary(packageDir, platform);
    if (!source) {
        return { written: [], fault: `нет бинарника для ${platform}: пакет @rt-tools/agent-kit-${platform} не установлен` };
    }
    const target: string = join(root, BINARY_TARGET);
    const same: boolean = existsSync(target) && readFileSync(target).equals(readFileSync(source));
    const written: string[] = [];
    if (!same) {
        mkdirSync(dirname(target), { recursive: true });
        // A new file under a temporary name, then a rename: a hook that starts the binary meanwhile
        // runs the old file or the new one, never a half-written one, which macOS kills.
        const laying: string = `${target}.${process.pid}`;
        try {
            copyFileSync(source, laying);
            chmodSync(laying, 0o755);
            renameSync(laying, target);
        } finally {
            rmSync(laying, { force: true });
        }
        written.push(BINARY_TARGET);
    }

    return { written: ignoreBinary(root) ? [...written, '.gitignore'] : written, fault: null };
}
