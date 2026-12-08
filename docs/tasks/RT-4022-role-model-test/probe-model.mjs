#!/usr/bin/env node
/**
 * The model the host gave a role at its last probe launch: `<role> <model>` per role.
 *
 * A probe is a launch of the role with the description «model probe». The host writes the
 * model it picked into the `meta.json` of the subagent journal; the last probe of each role by
 * the file time wins. The journals of every copy of this tree are read.
 *
 *   node docs/tasks/RT-4022-role-model-test/probe-model.mjs
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const projects = join(homedir(), '.claude', 'projects');
const prefix = process.cwd().replace(/[^A-Za-z0-9]/g, '-');
const last = new Map();

const list = (dir) => {
    try {
        return readdirSync(dir);
    } catch {
        return [];
    }
};

for (const copy of list(projects).filter((name) => name.startsWith(prefix.replace(/-\d+$/, '')))) {
    for (const session of list(join(projects, copy))) {
        const dir = join(projects, copy, session, 'subagents');
        for (const file of list(dir).filter((name) => name.endsWith('.meta.json'))) {
            const path = join(dir, file);
            let meta;
            try {
                meta = JSON.parse(readFileSync(path, 'utf8'));
            } catch {
                continue;
            }
            if (meta.description !== 'model probe' || !meta.agentType) {
                continue;
            }
            const at = statSync(path).mtimeMs;
            const seen = last.get(meta.agentType);
            if (!seen || seen.at < at) {
                last.set(meta.agentType, { at, model: meta.model ?? 'unknown' });
            }
        }
    }
}

for (const [role, { model }] of [...last].sort(([a], [b]) => a.localeCompare(b))) {
    console.log(`${role} ${model}`);
}
