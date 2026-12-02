// rt-kit v0.43.0 · task-flow/source/host-azure.mjs · 5dd1dc790f4f · правится надстройкой, не здесь
/**
 * The reads of the hosting for a tree on Azure DevOps: the work item and the PRs, through the `az`
 * client. The source «source.host» takes them in place of its GitHub reads when the tree profile names
 * `azure`; the cache, the repeat and the reads of `git` stay its own.
 *
 *   reads(remoteUrl)  { issue(number), pulls(head), mergedPulls(), openPulls(), runs() } in the shapes
 *                     the GitHub reads give
 *
 * The repository is named by the address of `origin`: `dev.azure.com/<org>/<project>/_git/<repo>` or
 * `<org>.visualstudio.com/<project>/_git/<repo>`; any other refuses aloud. A work item goes to a column
 * of the engine by the category the hosting gives its state, so a process may name its states as it
 * likes. Pipeline runs are not read here: the measurer of runs gets an empty list, as on a tree
 * without a PR pipeline.
 */
import { spawnSync } from 'node:child_process';

/** The column of the engine for each category of a work item state. */
export const COLUMN_OF_CATEGORY = {
    Proposed: 'backlog',
    InProgress: 'in-progress',
    Resolved: 'review',
    Completed: 'closed',
    Removed: 'closed',
};

const PR_STATE = { active: 'OPEN', completed: 'MERGED', abandoned: 'CLOSED' };

/** The organisation, the project and the repository of an Azure DevOps remote, or null. */
export function remoteOf(url) {
    const text = String(url ?? '');
    const found = text.match(/dev\.azure\.com\/([^/]+)\/([^/]+)\/_git\/([^/\s]+)/) ?? text.match(/([^/.@]+)\.visualstudio\.com\/(?:DefaultCollection\/)?([^/]+)\/_git\/([^/\s]+)/);
    if (!found) return null;
    const [org, project, repo] = found.slice(1).map((part) => decodeURIComponent(part));
    return { org: `https://dev.azure.com/${org}`, project, repo };
}

const shortRef = (ref) => String(ref ?? '').replace(/^refs\/heads\//, '');

/** A work item as the engine reads a card, by the categories of the states of its type. */
export function cardOf(item, categories) {
    const fields = item?.fields ?? {};
    const state = String(fields['System.State'] ?? '');
    const category = categories[state] ?? null;
    const column = category ? COLUMN_OF_CATEGORY[category] : undefined;
    if (!column) throw new Error(`source.host: state: the work item state «${state}» has the category «${category}», which no column of the engine takes`);
    return { open: column !== 'closed', status: column, epic: null, outside: null, isEpic: fields['System.WorkItemType'] === 'Epic' };
}

/** A PR as the engine reads it. */
export function pullOf(pr) {
    return {
        number: pr.pullRequestId,
        state: PR_STATE[pr.status] ?? String(pr.status ?? '').toUpperCase(),
        base: shortRef(pr.targetRefName),
        head: shortRef(pr.sourceRefName),
        headRefOid: pr.lastMergeSourceCommit?.commitId ?? null,
        reviewers: (pr.reviewers ?? []).map((r) => r.uniqueName ?? r.displayName).filter(Boolean),
        mergedAt: pr.status === 'completed' ? (pr.closedDate ?? null) : null,
        createdAt: Date.parse(pr.creationDate ?? ''),
    };
}

const az = (args) => {
    const out = spawnSync('az', [...args, '-o', 'json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (out.error) throw new Error(`source.host: the client az does not start: ${out.error.message}`);
    if (out.status !== 0) throw new Error((out.stderr ?? '').trim() || `az ${args.slice(0, 3).join(' ')} exited ${out.status}`);
    return JSON.parse(out.stdout || 'null');
};

export function reads(remoteUrl) {
    const where = () => {
        const found = remoteOf(remoteUrl());
        if (!found) throw new Error('source.host: origin: the profile names azure, and origin is not an Azure DevOps repository');
        return found;
    };
    const prs = (extra) => {
        const { org, project, repo } = where();
        return (az(['repos', 'pr', 'list', '--org', org, '--project', project, '--repository', repo, ...extra]) ?? []).map(pullOf);
    };
    // The categories of the states of a work item type, read once per run.
    const known = new Map();
    const categoriesOf = (type) => {
        if (!known.has(type)) {
            const { org, project } = where();
            const answer = az(['devops', 'invoke', '--org', org, '--area', 'wit', '--resource', 'workItemTypeStates', '--route-parameters', `project=${project}`, `type=${type}`]);
            known.set(type, Object.fromEntries((answer?.value ?? []).map((s) => [s.name, s.category])));
        }
        return known.get(type);
    };

    return {
        issue: (number) => {
            let item;
            try {
                item = az(['boards', 'work-item', 'show', '--id', String(number), '--org', where().org]);
            } catch (error) {
                if (/does not exist|could not be found|TF401232/i.test(error.message)) return null;
                throw error;
            }
            return cardOf(item, categoriesOf(String(item?.fields?.['System.WorkItemType'] ?? '')));
        },
        pulls: (head) => prs(['--source-branch', head, '--status', 'all']),
        mergedPulls: () => prs(['--status', 'completed', '--top', '300']),
        openPulls: () => prs(['--status', 'active', '--top', '200']),
        runs: () => [],
    };
}
