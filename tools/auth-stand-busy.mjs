/**
 * Refuses a command that raises the shared identity server while another working copy uses it.
 *
 * The compose project `rt-auth` and port 58080 are one for the whole machine: a raising from this copy
 * recreates the container under a neighbour's end-to-end suite, and the suite falls at sign-in.
 * `serve:auth`, `check:auth-stand` and the stand script of the example suite call this first, and
 * through them the other stand script, the push set, a plan step and the pipeline runner. Use is read
 * from live processes, so a copy that finished or crashed holds nothing. Exit 0 — the stand is free
 * for this copy; exit 1 — those who hold it are named.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The command lines of a running step of the stand: the two commands, an end-to-end suite, the stand
 * scripts, the realm check, the composition. A push set holds the stand only while such a step of it
 * runs: a set without one does not touch the stand. A pipeline step carries the same lines, so the
 * runner needs no word of its own. A file opened in an editor or searched by name is no use: a line
 * counts only as a call of node, nx or Docker.
 */
const USES = new RegExp(
    [
        String.raw`\brun (?:serve:auth|check:auth-stand)\b`,
        String.raw`\bnx(?:[.]js)? (?:run [\w-]+-e2e:e2e|e2e [\w-]+-e2e)\b`,
        String.raw`\bnode \S*apps/[\w-]+-e2e/stand/(?:up|drop-stale)[.]mjs`,
        String.raw`\bnode \S*tools/auth-stand-check[.]mjs`,
        String.raw`\bdocker(?:-compose| compose) -f \S*deploy/auth/compose[.]yml`,
    ].join('|'),
);

/** A stand script: when its parent is gone, its suite died and it only keeps its own servers alive. */
const STAND_SCRIPT = /[-]e2e\/stand\/(?:up|drop-stale)[.]mjs/;

/** The shell of an agent's call carries the whole call in its text, a wait included; the real command has a line of its own. */
const AGENT_SHELL = /shell-snapshots\//;

/**
 * Who holds the stand against this copy: `users` match a use, are no ancestor of this call, belong to
 * another copy and are no orphan; `orphans` are stand scripts of another copy whose parent is init.
 * `rows` — `{ pid, ppid, command, copy }`, the copy `null` when the directory was not read: such a
 * process ended between the two readings; `self` — `{ pid, copy }`.
 */
export function standUsers(rows, self) {
    const parent = new Map(rows.map((row) => [row.pid, row.ppid]));
    const ancestors = new Set();
    for (let pid = self.pid; pid > 1 && !ancestors.has(pid); pid = parent.get(pid) ?? 0) {
        ancestors.add(pid);
    }
    const foreign = rows.filter(
        (row) =>
            USES.test(row.command) && !AGENT_SHELL.test(row.command) && !ancestors.has(row.pid) && row.copy !== null && row.copy !== self.copy,
    );
    const orphan = (row) => row.ppid === 1 && STAND_SCRIPT.test(row.command);
    return { users: foreign.filter((row) => !orphan(row)), orphans: foreign.filter(orphan) };
}

/** The working copy of a directory: the nearest one holding `.git`, so a copy nested in another is its own. */
function copyOf(dir) {
    for (let at = dir; at !== dirname(at); at = dirname(at)) {
        if (existsSync(join(at, '.git'))) return at;
    }
    return dir;
}

/** The current directories of the processes by one call; a process that already ended is absent. */
function cwdsOf(pids) {
    const cwds = new Map();
    if (pids.length === 0) return cwds;
    let out = '';
    try {
        out = execFileSync('lsof', ['-a', '-d', 'cwd', '-Fpn', '-p', pids.join(',')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    } catch (error) {
        // lsof ends with 1 when one of the processes is gone, and still prints the others.
        out = error.stdout ?? '';
    }
    let pid = 0;
    for (const line of out.split('\n')) {
        if (line.startsWith('p')) pid = Number(line.slice(1));
        if (line.startsWith('n') && pid > 0) cwds.set(pid, line.slice(1));
    }
    return cwds;
}

/** The processes of the machine; the copy is read only for a line that is a use. */
function readProcesses() {
    const out = execFileSync('ps', ['-Ao', 'pid=,ppid=,command='], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    const rows = out
        .split('\n')
        .map((line) => /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(line))
        .filter(Boolean)
        .map(([, pid, ppid, command]) => ({ pid: Number(pid), ppid: Number(ppid), command }));
    const cwds = cwdsOf(rows.filter((row) => USES.test(row.command)).map((row) => row.pid));
    return rows.map((row) => ({ ...row, copy: cwds.has(row.pid) ? copyOf(cwds.get(row.pid)) : null }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
    const { users, orphans } = standUsers(readProcesses(), { pid: process.pid, copy: copyOf(root) });
    const line = (row) => `  ${row.pid} ${row.copy} — ${row.command.slice(0, 160)}`;
    for (const row of orphans) {
        console.error(`auth-stand-busy: an orphan stand script of a dead suite, it holds nothing — kill ${row.pid}`);
        console.error(line(row));
    }
    if (users.length > 0) {
        console.error('auth-stand-busy: the identity server is in use by another copy — wait in the background and repeat:');
        users.forEach((row) => console.error(line(row)));
        process.exit(1);
    }
}
