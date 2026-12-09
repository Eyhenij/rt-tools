#!/usr/bin/env node
/**
 * The native binary `rt-kit` of `@rt-tools/agent-kit` and its four platform packages.
 *
 * `--build [--target <triple>] [--out <dir>]` builds the crate with cargo from `$CARGO`, else from `rustup which cargo`
 * at the tree root, else from `$HOME/.cargo/bin/cargo`; `RUSTC`, when unset, comes from `rustup which rustc` only when
 * cargo came from rustup too. A rustup installed outside `~/.cargo` puts nothing there. The binary is copied to `dist/agent-kit/native/rt-kit` or `<dir>/rt-kit`.
 * `--package <platform> --binary <file> --out <dir>` writes the platform package `@rt-tools/agent-kit-<platform>`.
 * `--manifest` writes the platform packages into the optional dependencies of the built main package and
 * takes the binary of the build machine out of it: the main package carries no binary.
 * `--host --verify` packs the built main package and the package of this machine, installs both into an
 * empty temporary directory and runs the binary the installed package finds; it prints what the binary answers.
 * `--check-workflow <file>` and `--check-versions` read the release: four platforms published before the
 * main package, and the version of the crate equal to the version of the package.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const CRATE = join(ROOT, 'projects/agent-kit/rust');
const DIST = join(ROOT, 'dist/agent-kit');
const PLATFORMS = {
    'darwin-arm64': { os: 'darwin', cpu: 'arm64', target: 'aarch64-apple-darwin' },
    'darwin-x64': { os: 'darwin', cpu: 'x64', target: 'x86_64-apple-darwin' },
    'linux-x64': { os: 'linux', cpu: 'x64', target: 'x86_64-unknown-linux-musl' },
    'linux-arm64': { os: 'linux', cpu: 'arm64', target: 'aarch64-unknown-linux-musl' },
};
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? (args[args.indexOf(name) + 1] ?? '') : undefined);
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const run = (cmd, argv, cwd = ROOT) => execFileSync(cmd, argv, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const fail = (text) => {
    console.error(`agent-kit-platforms: ${text}`);
    process.exit(1);
};

/**
 * A machine without cargo takes the binary of its platform from the registry, the same version: a copy of
 * the tree without Rust would otherwise refuse every event and could not run the command that lays it.
 * Only while the crate and its pin are as the version's tag holds them: otherwise the hooks would run the
 * checks of the release, not of the branch. Copies to `dest`; answers why it did not, or null.
 */
function published(platform, dest) {
    const { version } = json(join(ROOT, 'projects/agent-kit/package.json'));
    const tag = `rt-agent-kit@${version}`;
    const same = spawnSync('git', ['diff', '--quiet', tag, '--', 'projects/agent-kit/rust', 'rust-toolchain.toml'], { cwd: ROOT });
    if (same.status !== 0) return `the crate differs from ${tag} or the tag is missing, so the published binary is not this one`;
    const work = mkdtempSync(join(tmpdir(), 'rt-kit-published-'));
    try {
        const got = spawnSync('npm', ['pack', '--silent', `@rt-tools/agent-kit-${platform}@${version}`, '--pack-destination', work], {
            encoding: 'utf8',
        });
        if (got.status !== 0)
            return /E404/.test(got.stderr)
                ? `the registry has no @rt-tools/agent-kit-${platform}@${version}`
                : `the registry did not answer: ${got.stderr.trim()}`;
        const tar = spawnSync('tar', ['-xzf', join(work, got.stdout.trim().split('\n').pop()), '-C', work]);
        if (tar.status !== 0 || !existsSync(join(work, 'package/bin/rt-kit'))) return `the package of ${platform} holds no bin/rt-kit`;
        copyFileSync(join(work, 'package/bin/rt-kit'), dest);
        console.log(
            `agent-kit-platforms: no cargo — rt-kit taken from @rt-tools/agent-kit-${platform}@${version}, the crate is as ${tag} holds it`
        );
        return null;
    } finally {
        rmSync(work, { recursive: true, force: true });
    }
}

function build() {
    const target = opt('--target');
    // A missing rustup or its refusal, whatever it printed, is no answer: the default path follows, and with it the old
    // refusal. rustc comes from rustup only together with cargo: a cargo the caller named keeps its own rustc.
    const askCargo = process.env.CARGO ? null : spawnSync('rustup', ['which', 'cargo'], { cwd: ROOT, encoding: 'utf8' });
    const fromRustup = askCargo?.status === 0 && askCargo.stdout.trim();
    const askRustc = !fromRustup || process.env.RUSTC ? null : spawnSync('rustup', ['which', 'rustc'], { cwd: ROOT, encoding: 'utf8' });
    const cargo = process.env.CARGO || fromRustup || join(homedir(), '.cargo/bin/cargo');
    if (askRustc?.status === 0 && askRustc.stdout.trim()) process.env.RUSTC = askRustc.stdout.trim();
    const out = resolve(opt('--out') || join(DIST, 'native'));
    mkdirSync(out, { recursive: true });
    if (!existsSync(cargo)) {
        const why = target ? 'a target build takes cargo' : published(`${process.platform}-${process.arch}`, join(out, 'rt-kit'));
        if (why)
            fail(
                `no cargo at ${cargo}, and ${why}: install Rust in your own terminal — rustup (https://rustup.rs), the version comes from rust-toolchain.toml`
            );
    } else {
        run(cargo, ['build', '--release', '--manifest-path', join(CRATE, 'Cargo.toml'), ...(target ? ['--target', target] : [])]);
        copyFileSync(join(CRATE, 'target', target ?? '', 'release/rt-kit'), join(out, 'rt-kit'));
    }
    chmodSync(join(out, 'rt-kit'), 0o755);
}

/** Assembles the platform package `@rt-tools/agent-kit-<platform>` from one binary into `out`. */
function assemble(platform, binary, out) {
    const spec = PLATFORMS[platform] ?? fail(`platform «${platform}» is none of ${Object.keys(PLATFORMS).join(', ')}`);
    const main = json(join(ROOT, 'projects/agent-kit/package.json'));
    mkdirSync(join(out, 'bin'), { recursive: true });
    copyFileSync(binary, join(out, 'bin/rt-kit'));
    chmodSync(join(out, 'bin/rt-kit'), 0o755);
    const manifest = {
        name: `@rt-tools/agent-kit-${platform}`,
        version: main.version,
        description: `The rt-kit binary of @rt-tools/agent-kit for ${platform}`,
        license: main.license,
        repository: main.repository,
        os: [spec.os],
        cpu: [spec.cpu],
        files: ['bin/rt-kit'],
    };
    writeFileSync(join(out, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
}

function manifest(dir = DIST) {
    const file = join(dir, 'package.json');
    const pkg = json(file);
    pkg.optionalDependencies = Object.fromEntries(Object.keys(PLATFORMS).map((p) => [`@rt-tools/agent-kit-${p}`, pkg.version]));
    writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
    rmSync(join(dir, 'native'), { recursive: true, force: true });
}

function verifyHost() {
    const platform = `${process.platform}-${process.arch}`;
    if (!PLATFORMS[platform]) fail(`this machine is ${platform}, none of ${Object.keys(PLATFORMS).join(', ')}`);
    if (!existsSync(join(DIST, 'native/rt-kit'))) fail('no dist/agent-kit/native/rt-kit: pnpm run build:agent-kit');
    const work = mkdtempSync(join(tmpdir(), 'rt-kit-verify-'));
    try {
        const mainDir = join(work, 'main');
        cpSync(DIST, mainDir, { recursive: true });
        assemble(platform, join(DIST, 'native/rt-kit'), join(work, 'platform'));
        manifest(mainDir);
        const pack = (dir) => join(work, run('npm', ['pack', '--silent', '--pack-destination', work], dir).trim().split('\n').pop());
        const tarballs = [pack(mainDir), pack(join(work, 'platform'))];
        const app = join(work, 'app');
        mkdirSync(app);
        writeFileSync(join(app, 'package.json'), '{"name":"rt-kit-verify","private":true}\n');
        run('npm', ['install', '--silent', '--no-audit', '--no-fund', '--offline', ...tarballs], app);
        const installed = join(app, 'node_modules/@rt-tools/agent-kit');
        const lib = join(installed, 'lib/binary.js');
        const probe = `import { packageBinary } from ${JSON.stringify(lib)}; console.log(packageBinary(${JSON.stringify(installed)}) ?? '')`;
        // The stub of the suites, `RT_KIT_BIN`, would stand for the platform package: the probe runs without it.
        const env = { ...process.env, RT_KIT_BIN: '' };
        const found = execFileSync('node', ['--input-type=module', '-e', probe], { cwd: app, env, encoding: 'utf8' }).trim();
        if (!found || existsSync(join(app, 'node_modules/@rt-tools/agent-kit/native')))
            fail(`the installed package found no binary of its platform package: «${found}»`);
        process.stdout.write(run(found, ['--version']));
    } finally {
        rmSync(work, { recursive: true, force: true });
    }
}

function checkWorkflow(file) {
    const text = readFileSync(file, 'utf8');
    const missing = Object.entries(PLATFORMS)
        .filter(([p, s]) => !text.includes(s.target) || !text.includes(p))
        .map(([p]) => p);
    if (missing.length) fail(`${file}: the release builds no ${missing.join(', ')}`);
    const platforms = text.indexOf('agent-kit-platforms.mjs --publish');
    const main = text.indexOf('pnpm run packagr:agent-kit');
    if (platforms < 0 || main < 0 || platforms > main) fail(`${file}: the platform packages are not published before the main package`);
    if (!text.includes('--host --verify')) fail(`${file}: the release does not install the built package clean`);
    console.log(`publish: ${Object.keys(PLATFORMS).length} platforms before the main package`);
}

function checkVersions() {
    const pkg = json(join(ROOT, 'projects/agent-kit/package.json')).version;
    const crate = /^version = "([^"]+)"/m.exec(readFileSync(join(CRATE, 'Cargo.toml'), 'utf8'))?.[1];
    const lock = /name = "rt-kit"\nversion = "([^"]+)"/.exec(readFileSync(join(CRATE, 'Cargo.lock'), 'utf8'))?.[1];
    if (crate !== pkg || lock !== pkg) fail(`versions: package ${pkg}, crate ${crate}, lock ${lock}`);
    console.log(`versions: package ${pkg}, crate ${crate}`);
}

/** Publishes the four platform packages; one already in the registry under this version is skipped (a republish). */
function publish(dir) {
    for (const platform of Object.keys(PLATFORMS)) {
        const { name, version } = json(join(dir, platform, 'package.json'));
        // The registry answers E404 on a name or a version it has not; any other error refuses, not passes.
        const view = spawnSync('npm', ['view', `${name}@${version}`, 'version'], { encoding: 'utf8' });
        if (view.status !== 0 && !/E404/.test(view.stderr))
            fail(`the registry did not answer on ${name}@${version}: ${view.stderr.trim()}`);
        if (view.stdout.trim() === version) console.log(`${name}@${version} is in the registry already`);
        else run('npm', ['publish', '--access', 'public', join(dir, platform)]);
    }
}

if (args.includes('--build')) build();
else if (args.includes('--package')) assemble(opt('--package'), resolve(opt('--binary')), resolve(opt('--out')));
else if (args.includes('--manifest')) manifest();
else if (args.includes('--host') && args.includes('--verify')) verifyHost();
else if (args.includes('--check-workflow')) checkWorkflow(resolve(opt('--check-workflow')));
else if (args.includes('--check-versions')) checkVersions();
else if (args.includes('--publish')) publish(resolve(opt('--publish')));
else
    fail(
        'usage: --build | --package <platform> --binary <file> --out <dir> | --manifest | --host --verify | --check-workflow <file> | --check-versions | --publish <dir>'
    );
