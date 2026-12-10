// rt-kit v0.50.0 · task-flow/source/host-azure.mjs · 40e63a4b2c84 · правится надстройкой, не здесь
/**
 * The reads of the hosting for a tree on Azure DevOps: the work item and the PRs, through the `az`
 * client. The source «source.host» takes them in place of its GitHub reads when the tree profile names
 * `azure`; the cache, the repeat and the reads of `git` stay its own.
 *
 *   reads(remoteUrl, pipeline)  { issue(number), pulls(head), mergedPulls(), openPulls(), runs(sha),
 *                     pipeline() } in the shapes the GitHub reads give; `pipeline` is `flow.pipeline`, 0 — any
 *
 * The repository is named by the address of `origin`: `dev.azure.com/<org>/<project>/_git/<repo>`,
 * `<org>.visualstudio.com/[DefaultCollection/]<project>/_git/<repo>` or the ssh form
 * `ssh.dev.azure.com:v3/<org>/<project>/<repo>`; any other refuses aloud. A work item goes to a column
 * of the engine by the category the hosting gives its state, so a process may name its states as it
 * likes. A refusal of the settings carries `refused`: the source does not repeat it.
 *
 * The runs of a head are the runs of `az pipelines runs list` built from the head, of the pipeline
 * `flow.pipeline` where the tree names it: a branch run carries the head in `sourceVersion`, a run of a
 * PR policy builds the merge commit and carries the head in `triggerInfo['pr.sourceSha']`. Every base
 * wakes the pipeline; a head with no run waits for one only where the tree names the pipeline: without
 * it the hosting may have no pipeline for a PR at all. The list is the newest 100 runs of the project:
 * an older head is read as one without a run.
 *
 *   runsOfHead(call, where, sha, pipeline)  the runs of a head, read by the call given
 *   runVerdict(runs)                        `none`, `running`, `failure` or `success`, as the GitHub helper says
 *   pullsCall(call, where, extra)           the PRs of the repository, as `az` gives them
 *   notFound(error), shortRef(ref)          the answer of a missing number, a branch without `refs/heads/`
 */
import { spawnSync } from 'node:child_process';

/** The column of the engine for each category of a work item state. */
const COLUMN_OF_CATEGORY = {
    Proposed: 'backlog',
    InProgress: 'in-progress',
    Resolved: 'review',
    Completed: 'closed',
    Removed: 'closed',
};

/** The states of a work item type: `6.0`, since `6.0-preview.1` makes `az` 2.62.0 fail before the request. */
const STATES_API = '6.0';

const PR_STATE = { active: 'OPEN', completed: 'MERGED', abandoned: 'CLOSED' };

/** The result of a run as the engine reads a conclusion: `succeeded` passes, anything else is red. */
const CONCLUSION = { succeeded: 'success', partiallySucceeded: 'partially_succeeded', failed: 'failure', canceled: 'cancelled' };

/** A pipeline run as the engine reads a run of a head. */
function runOf(run) {
    const done = run.status === 'completed';
    return {
        id: run.id,
        attempt: 1,
        status: done ? 'completed' : 'in_progress',
        conclusion: done ? (CONCLUSION[run.result] ?? String(run.result ?? 'failure')) : null,
        endedAt: done ? Date.parse(run.finishTime ?? '') : null,
        pipeline: run.definition?.id ?? null,
    };
}

const refusal = (message) => Object.assign(new Error(message), { refused: true });

const decoded = (part) => {
    try {
        return decodeURIComponent(part);
    } catch {
        return part;
    }
};

const REMOTES = [
    /ssh\.dev\.azure\.com[:/]v3\/([^/]+)\/([^/]+)\/([^/\s]+)/,
    /vs-ssh\.visualstudio\.com[:/]v3\/([^/]+)\/([^/]+)\/([^/\s]+)/,
    /dev\.azure\.com\/([^/]+)\/([^/]+)\/_git\/([^/\s]+)/,
    /([^/.@]+)\.visualstudio\.com\/(?:DefaultCollection\/)?([^/]+)\/_git\/([^/\s]+)/,
];

/** The organisation, the project and the repository of an Azure DevOps remote, or null. */
export function remoteOf(url) {
    // The limited-refs forms `_git/_optimized/<repo>` and `_git/_full/<repo>` name the same repository.
    const text = String(url ?? '').replace(/\/+$/, '').replace(/\.git$/, '').replace(/\/_git\/_(?:optimized|full)\//, '/_git/');
    // The old form without a project: the project is named as the repository.
    const old =
        text.match(/([^/.@]+)\.visualstudio\.com\/(?:DefaultCollection\/)?_git\/([^/\s]+)/) ?? text.match(/dev\.azure\.com\/([^/]+)\/_git\/([^/\s]+)/);
    if (old) return { org: `https://dev.azure.com/${decoded(old[1])}`, project: decoded(old[2]), repo: decoded(old[2]) };
    for (const form of REMOTES) {
        const found = text.match(form);
        if (found) {
            const [org, project, repo] = found.slice(1).map(decoded);
            return { org: `https://dev.azure.com/${org}`, project, repo };
        }
    }
    return null;
}

export const shortRef = (ref) => String(ref ?? '').replace(/^refs\/heads\//, '');

/** The refusal of `az` for a number the hosting does not know. */
export const notFound = (error) => /does not exist|could not be found|TF401232/i.test(String(error?.message ?? error));

/** The PRs of the repository of `where`, as `az repos pr list` gives them, read by the call given. */
export function pullsCall(call, { org, project, repo }, extra) {
    const answer = call(['repos', 'pr', 'list', '--org', org, '--project', project, '--repository', repo, ...extra]);
    return (Array.isArray(answer) ? answer : []).filter((pr) => pr && typeof pr === 'object');
}

/** Whether a run was built from the head: a branch run by `sourceVersion`, a PR run by `pr.sourceSha`. */
const builtFrom = (run, sha) => Boolean(sha) && (run?.sourceVersion === sha || run?.triggerInfo?.['pr.sourceSha'] === sha);

/** The runs of a head, the newest 100 of the project, of the pipeline where one is named. */
export function runsOfHead(call, { org, project }, sha, pipeline = 0) {
    const answer = call(['pipelines', 'runs', 'list', '--org', org, '--project', project, '--top', '100', ...(pipeline > 0 ? ['--pipeline-ids', String(pipeline)] : [])]);
    return (Array.isArray(answer) ? answer : []).filter((run) => builtFrom(run, sha)).map(runOf);
}

/** The verdict on the runs of a head in the words of the GitHub helper, by the newest run of each pipeline. */
export function runVerdict(runs) {
    // A queue-again of a policy is a new run on the same tip: the newest run of each pipeline counts.
    const newest = new Map();
    for (const run of runs) if (!newest.has(run.pipeline) || run.id > newest.get(run.pipeline).id) newest.set(run.pipeline, run);
    const last = [...newest.values()];
    if (last.length === 0) return 'none';
    if (last.some((run) => run.status !== 'completed')) return 'running';
    return last.some((run) => run.conclusion !== 'success') ? 'failure' : 'success';
}

/** A work item as the engine reads a card, by the categories of the states of its type. */
function cardOf(item, categories) {
    const fields = item?.fields ?? {};
    const state = String(fields['System.State'] ?? '');
    const category = Object.hasOwn(categories, state) ? categories[state] : null;
    const column = category && Object.hasOwn(COLUMN_OF_CATEGORY, category) ? COLUMN_OF_CATEGORY[category] : undefined;
    if (!column) throw refusal(`source.host: state: the work item state «${state}» has the category «${category}», which no column of the engine takes`);
    return { open: column !== 'closed', status: column, epic: null, outside: null, isEpic: fields['System.WorkItemType'] === 'Epic' };
}

/** A PR as the engine reads it. */
function pullOf(pr) {
    return {
        number: pr.pullRequestId,
        state: PR_STATE[pr.status] ?? String(pr.status ?? '').toUpperCase(),
        base: shortRef(pr.targetRefName),
        head: shortRef(pr.sourceRefName),
        headRefOid: pr.lastMergeSourceCommit?.commitId ?? null,
        reviewers: (pr.reviewers ?? []).map((r) => r?.uniqueName ?? r?.displayName).filter(Boolean),
        draft: pr.isDraft === true,
        mergedAt: pr.status === 'completed' ? (pr.closedDate ?? null) : null,
        createdAt: Date.parse(pr.creationDate ?? ''),
    };
}

export const azCall = (args) => {
    const out = spawnSync('az', [...args, '-o', 'json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (out.error) throw refusal(`source.host: the client az does not start: ${out.error.message}`);
    if (out.status !== 0) throw new Error((out.stderr ?? '').trim() || `az ${args.slice(0, 3).join(' ')} exited ${out.status}`);
    try {
        return JSON.parse(out.stdout || 'null');
    } catch {
        throw new Error(`source.host: az ${args.slice(0, 3).join(' ')} answered with no JSON`);
    }
};

const az = azCall;

/** The states of a work item type in the process order, `[{ name, category }]`, read by the call given. */
export function statesOf(call, { org, project }, type) {
    const answer = call(['devops', 'invoke', '--org', org, '--area', 'wit', '--resource', 'workItemTypeStates', '--api-version', STATES_API,
        '--route-parameters', `project=${project}`, `type=${type}`]);
    return (answer?.value ?? []).map((s) => ({ name: s.name, category: s.category }));
}

export function reads(remoteUrl, pipeline = 0) {
    const where = () => {
        const found = remoteOf(remoteUrl());
        if (!found) throw refusal('source.host: origin: the profile names azure, and origin is not an Azure DevOps repository');
        return found;
    };
    const prs = (extra) => pullsCall(az, where(), extra).map(pullOf);
    // The categories of the states of a work item type, read once per run.
    const known = new Map();
    const categoriesOf = (type) => {
        if (!known.has(type)) {
            known.set(type, Object.fromEntries(statesOf(az, where(), type).map((s) => [s.name, s.category])));
        }
        return known.get(type);
    };

    return {
        issue: (number) => {
            let item;
            try {
                item = az(['boards', 'work-item', 'show', '--id', String(number), '--org', where().org]);
            } catch (error) {
                if (notFound(error)) return null;
                throw error;
            }
            return cardOf(item, categoriesOf(String(item?.fields?.['System.WorkItemType'] ?? '')));
        },
        pulls: (head) => prs(['--source-branch', head, '--status', 'all']),
        mergedPulls: () => prs(['--status', 'completed', '--top', '300']),
        openPulls: () => prs(['--status', 'active', '--top', '200']),
        runs: (sha) => runsOfHead(az, where(), sha, pipeline),
        pipeline: () => ({ file: '', bases: null, fresh: pipeline > 0 }),
    };
}
