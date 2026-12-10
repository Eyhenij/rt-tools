// rt-kit v0.50.0 · task-flow/measure/pr-call.mjs · f5d5434acb5e · правится надстройкой, не здесь
/**
 * The PR call reader: one place that takes a call opening, editing, leaving draft on or merging a PR
 * apart, for `gh`, `glab`, `az` and the MCP tool of Azure DevOps.
 *
 * On `az` the form of `gh` is wrong: `-d` is the description, not a draft, and an `update` is no merge.
 * So the flags of every client are read here, and the guards read the record: `client`, `actions`
 * (open, ready, unready, merge, reviewer, link, move, edit), `base`, `head`, `title`, `body`,
 * `bodyFile`, `stdin`, `draft`, `reviewers`, `workItems` (null when not named), `number`, `bypass`,
 * `state`. An unnamed part is null; `refs/heads/<branch>` is `<branch>`. Imports only its neighbour
 * `shell-line.mjs`, which splits the line: the guards reach it by a path, from the package and from a
 * laid-out tree alike.
 */

import { commandsOf } from './shell-line.mjs';

/** The MCP tools by their name, whatever server key the tree gave Azure DevOps. */
export const MCP_PR = /^mcp__.+__repo_pull_request_write$/;
export const MCP_WORK_ITEM = /^mcp__.+__wit_work_item_write$/;

const CLIENTS = new Set(['gh', 'glab', 'az']);
const TRUE = /^(true|yes|on|1)$/i;
const FALSE = /^(false|no|off|0)$/i;

const branchOf = (ref) => (typeof ref === 'string' && ref !== '' ? ref.replace(/^refs\/heads\//, '') : null);
const flagOf = (value) => (value === true || value === false ? value : TRUE.test(String(value)) ? true : FALSE.test(String(value)) ? false : null);

function blank() {
    return { client: null, verb: null, actions: [], base: null, head: null, title: null, body: null, bodyFile: null, stdin: null, draft: null, reviewers: [], workItems: null, number: null, bypass: false, state: null };
}

/** The value of a flag: `--name value`, `--name=value`, `-n value`; for `az` every word up to the next flag. */
function flags(words, spec) {
    const found = {};
    const free = [];
    for (let i = 0; i < words.length; i += 1) {
        const w = words[i];
        const eq = w.indexOf('=');
        const name = w.startsWith('--') && eq > 0 ? w.slice(0, eq) : w;
        const key = spec.names[name];
        if (key === undefined) { if (!w.startsWith('-')) free.push(w); continue; }
        const kind = spec.kinds[key] ?? 'one';
        const take = (v) => (found[key] = kind === 'many' ? [...(found[key] ?? []), ...v] : v[v.length - 1]);
        if (name !== w) { take([kind === 'bool' ? flagOf(w.slice(eq + 1)) : w.slice(eq + 1)]); continue; }
        if (kind === 'bool') {
            const v = words[i + 1];
            if (v !== undefined && flagOf(v) !== null && spec.boolValue) { take([flagOf(v)]); i += 1; } else take([true]);
            continue;
        }
        if (kind === 'many' && spec.multi) {
            const values = [];
            while (i + 1 < words.length && !/^-[-a-zA-Z]/.test(words[i + 1])) values.push(words[++i]);
            take(values);
            continue;
        }
        if (i + 1 < words.length) take([words[++i]]);
    }
    return { found, free };
}

const GH = {
    names: { '-B': 'base', '--base': 'base', '-H': 'head', '--head': 'head', '-t': 'title', '--title': 'title', '-b': 'body', '--body': 'body', '-F': 'bodyFile', '--body-file': 'bodyFile', '-d': 'draft', '--draft': 'draft', '-r': 'reviewers', '--reviewer': 'reviewers', '--add-reviewer': 'reviewers', '--undo': 'undo', '-R': 'repo', '--repo': 'repo' },
    kinds: { draft: 'bool', undo: 'bool', reviewers: 'many' },
};
const GLAB = {
    names: { '-b': 'base', '--target-branch': 'base', '-s': 'head', '--source-branch': 'head', '-t': 'title', '--title': 'title', '-d': 'body', '--description': 'body', '--draft': 'draft', '--ready': 'ready', '--reviewer': 'reviewers' },
    kinds: { draft: 'bool', ready: 'bool', reviewers: 'many' },
};
const AZ = {
    names: { '-t': 'base', '--target-branch': 'base', '-s': 'head', '--source-branch': 'head', '--title': 'title', '-d': 'body', '--description': 'body', '--draft': 'draft', '--reviewers': 'reviewers', '--required-reviewers': 'reviewers', '--work-items': 'workItems', '--id': 'number', '--status': 'status', '--auto-complete': 'autoComplete', '--bypass-policy': 'bypass', '--state': 'state', '--fields': 'fields', '-f': 'fields' },
    kinds: { draft: 'bool', autoComplete: 'bool', bypass: 'bool', reviewers: 'many', workItems: 'many', body: 'many', fields: 'many' },
    multi: true,
    boolValue: true,
};

const split = (values) => (values ?? []).flatMap((v) => String(v).split(/[,\s]+/)).filter((v) => v !== '');

// The global flags of `az` that take a value: `az --output none repos pr update …` is the same update.
const AZ_GLOBAL_VALUE = new Set(['--output', '-o', '--query', '--subscription']);

/** The verb of an `az` call — its first three words that are no flag — and the arguments without it. */
function azVerb(args) {
    const verb = [];
    const rest = [];
    for (let i = 0; i < args.length; i += 1) {
        const w = args[i];
        if (verb.length < 3 && !w.startsWith('-')) verb.push(w);
        else if (verb.length < 3 && AZ_GLOBAL_VALUE.has(w)) i += 1;
        else if (verb.length >= 3 || !w.startsWith('-')) rest.push(w);
    }
    return { verb, rest };
}

/** The record of one shell command — its words begin at the client — or null when it is no PR call. */
function shellCall(cmd) {
    const client = (cmd.words[0] ?? '').replace(/^.*\//, '');
    if (!CLIENTS.has(client)) return null;
    const args = cmd.words.slice(1);
    const r = blank();
    r.client = client;
    const az = client === 'az' ? azVerb(args) : null;
    const verb = az ? az.verb : args.slice(0, 2);
    r.verb = verb.join(' ');
    const head2 = verb.slice(0, 2).join(' ');
    if (client === 'gh' && verb[0] === 'pr') {
        const { found, free } = flags(args.slice(2), GH);
        Object.assign(r, { base: found.base ?? null, head: found.head ?? null, title: found.title ?? null, body: found.body ?? null, bodyFile: found.bodyFile ?? null, reviewers: split(found.reviewers) });
        r.number = free[0] ?? null;
        if (verb[1] === 'create') { r.actions = ['open']; r.draft = found.draft === true; }
        else if (verb[1] === 'merge') r.actions = ['merge'];
        else if (verb[1] === 'ready') r.actions = [found.undo === true ? 'unready' : 'ready'];
        else if (verb[1] === 'edit') r.actions = r.reviewers.length > 0 ? ['reviewer'] : ['edit'];
        else return null;
    } else if (client === 'glab' && verb[0] === 'mr') {
        const { found, free } = flags(args.slice(2), GLAB);
        Object.assign(r, { base: found.base ?? null, head: found.head ?? null, title: found.title ?? null, body: found.body ?? null, reviewers: split(found.reviewers) });
        r.number = free[0] ?? null;
        if (verb[1] === 'create') { r.actions = ['open']; r.draft = found.draft === true; }
        else if (verb[1] === 'merge') r.actions = ['merge'];
        else if (verb[1] === 'update') r.actions = [found.ready === true ? 'ready' : found.draft === true ? 'unready' : r.reviewers.length > 0 ? 'reviewer' : 'edit'];
        else return null;
    } else if (client === 'az' && (head2 === 'repos pr' || r.verb === 'boards work-item update')) {
        const { found } = flags(az.rest, AZ);
        const body = found.body;
        const file = body?.length === 1 && body[0].startsWith('@') ? body[0].slice(1) : null;
        Object.assign(r, { base: branchOf(found.base), head: branchOf(found.head), title: found.title ?? null, body: file === null && body ? body.join('\n') : null, bodyFile: file, reviewers: split(found.reviewers), workItems: found.workItems === undefined ? null : split(found.workItems), number: found.number ?? null, bypass: found.bypass === true });
        const merge = /^completed$/i.test(found.status ?? '') || found.autoComplete === true;
        if (r.verb === 'boards work-item update') {
            // `--fields System.State=<state>` moves the card as `--state` does.
            const field = (found.fields ?? []).find((f) => /^System\.State=/i.test(f));
            r.state = found.state ?? (field ? field.slice(field.indexOf('=') + 1) : null);
            r.actions = r.state === null ? ['edit'] : ['move'];
        }
        else if (r.verb === 'repos pr create') { r.draft = found.draft === true; r.actions = merge ? ['open', 'merge'] : ['open']; }
        else if (r.verb === 'repos pr update') {
            r.actions = [...(merge ? ['merge'] : []), ...(found.draft === false ? ['ready'] : found.draft === true ? ['unready'] : [])];
            if (r.actions.length === 0) r.actions = ['edit'];
        } else if (r.verb === 'repos pr reviewer') r.actions = args.includes('add') ? ['reviewer'] : ['edit'];
        else if (r.verb === 'repos pr work-item') r.actions = args.includes('add') ? ['link'] : ['edit'];
        else return null;
    } else return null;
    r.stdin = cmd.stdin;
    return r;
}

/** Every PR call of a shell line, in the order they stand. */
export function prCallsOf(line) {
    return commandsOf(String(line ?? '')).map(shellCall).filter((r) => r !== null);
}

/** The record of an MCP call: the table of argument names of the agreement, and nothing outside it. */
function mcpCall(tool, a) {
    const r = blank();
    r.client = 'mcp';
    r.verb = String(a.action ?? '');
    if (MCP_WORK_ITEM.test(tool)) {
        const ops = Array.isArray(a.updates) ? a.updates : Array.isArray(a.fields) ? a.fields : [];
        const state = ops.find((op) => /System\.State$/.test(String(op?.path ?? op?.name ?? op?.referenceName ?? '')));
        r.number = a.id === undefined ? null : String(a.id);
        r.state = state ? String(state.value ?? '') : null;
        r.actions = r.verb === 'update' && state ? ['move'] : [];
        return r;
    }
    r.number = a.pullRequestId === undefined ? null : String(a.pullRequestId);
    if (r.verb === 'vote') return r;
    if (r.verb === 'update_reviewers') {
        r.reviewers = (Array.isArray(a.reviewerIds) ? a.reviewerIds : split([a.reviewerIds])).map(String);
        r.actions = a.reviewerAction === 'add' ? ['reviewer'] : ['edit'];
        return r;
    }
    Object.assign(r, { base: branchOf(a.targetRefName), title: a.title ?? null, body: a.description ?? null, bypass: flagOf(a.bypassPolicy) === true });
    if (r.verb === 'create') {
        r.head = branchOf(a.sourceRefName);
        r.workItems = a.workItems === undefined ? null : Array.isArray(a.workItems) ? a.workItems.map(String) : split([a.workItems]);
        r.draft = flagOf(a.isDraft) === true;
        // A create with auto-completion merges by itself, as `az repos pr create --auto-complete` does.
        r.actions = flagOf(a.autoComplete) === true ? ['open', 'merge'] : ['open'];
    } else if (r.verb === 'update') {
        const draft = a.isDraft === undefined ? null : flagOf(a.isDraft);
        const merge = flagOf(a.autoComplete) === true || /^completed$/i.test(String(a.status ?? ''));
        r.actions = [...(merge ? ['merge'] : []), ...(draft === false ? ['ready'] : draft === true ? ['unready'] : [])];
        if (r.actions.length === 0) r.actions = ['edit'];
    }
    return r;
}

/**
 * The PR call of a hook input — the first PR call of a shell command, or the MCP tool — or null.
 * `tool` is the tool name, `input` its arguments as the host gives them.
 */
export function readPrCall(tool, input) {
    if (MCP_PR.test(tool ?? '') || MCP_WORK_ITEM.test(tool ?? '')) return mcpCall(tool, input ?? {});
    const command = input?.command;
    return typeof command === 'string' ? (prCallsOf(command)[0] ?? null) : null;
}
