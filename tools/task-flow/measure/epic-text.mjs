// rt-kit v0.43.0 · task-flow/measure/epic-text.mjs · 780a4adb0e1f · правится надстройкой, не здесь

/**
 * The plan of an epic: its number, its branch and the rows of its task table, in their order.
 * A row is `| <#> | <KEY>-<n> — <name> | <state> |`, and its key is the key of the task branches; the state «отложено» defers the task,
 * «влито» marks it merged. Any other state, the old mark «шаг владельца» among them, is an ordinary
 * row.
 */
export function epicPlan(text) {
    const epic = text.match(/\*\*Эпик:\*\*\s+[A-Z]+-(\d+)/)?.[1] ?? null;
    const branch = text.match(/\*\*Ветка эпика:\*\*\s+`([^`]+)`/)?.[1] ?? null;
    const rows = [];
    for (const line of text.split('\n')) {
        const m = line.match(/^\|\s*(?:\d+|—|-)\s*\|\s*([A-Z]+)-(\d+)\b[^|]*\|\s*([^|]*?)\s*\|\s*$/);
        if (!m) continue;
        const state = m[3];
        rows.push({
            key: m[1],
            task: Number(m[2]),
            state,
            deferred: state === 'отложено',
            merged: state === 'влито',
        });
    }
    return { epic: epic === null ? null : Number(epic), branch, rows };
}

/** The plan of the epic numbered so among the texts of the plans directory, or null. */
export function findEpicPlan(texts, epic) {
    return texts.map(epicPlan).find((p) => p.epic === epic) ?? null;
}

// The task number of a branch is read by the source `git` as `taskOf`, in the form of the tree profile.
