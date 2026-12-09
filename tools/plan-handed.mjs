// rt-kit v0.49.0 · checks/plan-handed.mjs · 3188ba155fe8 · правится надстройкой, не здесь
/**
 * Whether the owner was handed the plan they approve as a file in the side panel, not only the preview
 * of the window. The file carries the effective text, the one the window approves, and its name carries
 * the fingerprint: an edit of the plan by any way gives a new name and asks for a new hand-off.
 *
 *   handedFault({ calls, tool, dir, root, hash, text })
 *       null when a call of the hand-off tool, answered, neither refused by a hook nor failed, opened the file of
 *       this fingerprint in the panel (display «render»); else the refusal, after the file is laid into
 *       the handover directory. An empty tool — the tree profile lifted the check — answers null.
 *
 * The calls come as an argument, in the shape of the session events: { name, input, blocked, failed }.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export function handedFault({ calls, tool, dir, root, hash, text }) {
    if (!tool) return null;
    const path = resolve(root, join(dir || '.claude/handoff', `plan-${hash.slice(0, 12)}.md`));
    const opened = (call) =>
        call.name === tool && !call.blocked && call.failed === false && call.input?.display === 'render' && (call.input?.files ?? []).some((one) => resolve(root, String(one)) === path);
    // A file the owner was handed and that was rewritten since is no proof: its text is not the plan.
    if (calls.some(opened) && (!existsSync(path) || readFileSync(path, 'utf8') === text)) return null;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    return (
        `the plan is not handed to the owner as a file: call ${tool} with files ["${path}"] and display "render" — ` +
        'the owner reads the plan whole in the side panel, not the preview of the window; then the window, after its result, in the next answer. ' +
        'A host without that tool lifts the check by the empty line RT_PLAN_FILE_TOOL= of the tree profile'
    );
}
