/**
 * Whether the push set ran green for what the commit taking the task folder apart will hold. The verdict
 * is read from the log of the run ahead: its first line names the base and the tree, its last line
 * `push ahead:` is the verdict, and only «the set is green» is one — code 3, red, not judged, a stopped or
 * a running set are not. A run with `--no-pr` did not ask whether the PR opens, and the folder is taken
 * apart for the PR.
 *
 *   pushVerdictFault({ log, path, folder, git })
 *       null, or the refusal. `log` is the text of the log or null; `path` names it in the refusal;
 *       `git` answers `tree()` — the tree of the head, `changed(tree)` — the paths the head differs by
 *       from that tree (null when the tree is unknown), `dirty()` — the paths of uncommitted and
 *       untracked edits, `sha(ref)` — the commit of a ref or null.
 */
const GREEN = 'push ahead: the set is green, the push passes from the marks';
const HEAD = /^push ahead: base (\S+) pinned at ([0-9a-f]+), tree ([0-9a-f]+), pid /;
const RUN = 'bash .claude/hooks/git-guard-push-ahead.sh > "${TMPDIR:-/tmp}/push-ahead-$(basename "$PWD").log" 2>&1';

export function pushVerdictFault({ log, path, folder, git }) {
    const again = `run the push set and take the folder apart on its green verdict: ${RUN}`;
    if (typeof log !== 'string') return `no log of the push set: ${path} — ${again}`;
    const lines = log.split('\n').map((line) => line.trimEnd());
    const verdict = lines.filter((line) => line.startsWith('push ahead:') && !line.startsWith('push ahead: base ')).at(-1);
    if (verdict !== GREEN) return `the push set gave no green verdict: «${verdict ?? 'no verdict line, the set still runs'}» — code 3 is no verdict; ${again}`;
    if (lines.some((line) => line.startsWith('push ahead: the PR is not asked about')))
        return `the push set ran with --no-pr: whether the PR opens was not asked, and the folder is taken apart for the PR — ${again}`;
    if (lines.some((line) => line.startsWith('push ahead: the question about the PR ended with the code')))
        return `the question of the push set whether the PR opens got no answer, and the folder is taken apart for the PR — ${again}`;
    const head = lines.map((line) => line.match(HEAD)).find(Boolean);
    if (!head) return `the log names no pinned base and tree of the run: ${path} — ${again}`;
    const [, ref, base, tree] = head;
    if (!git.sha(ref)?.startsWith(base)) return `the base ${ref} moved since the green run at ${base}: merge it in — ${again}`;
    const inside = (file) => file.startsWith(`${folder}/`);
    if (!git.tree().startsWith(tree)) {
        const changed = git.changed(tree);
        if (!changed) return `the tree ${tree} of the green run is not in this copy — ${again}`;
        const outside = changed.filter((file) => !inside(file));
        if (outside.length > 0) return `the head differs from the green run outside the task folder: ${outside.slice(0, 5).join(', ')} — ${again}`;
    }
    const dirty = git.dirty().filter((file) => !inside(file));
    if (dirty.length > 0) return `edits outside the task folder are not committed and the set did not judge them: ${dirty.slice(0, 5).join(', ')} — commit them, then ${again}`;
    return null;
}
