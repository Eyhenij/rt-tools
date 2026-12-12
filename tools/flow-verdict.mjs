// rt-kit v0.52.0 · checks/flow-verdict.mjs · b8e0c930b1cf · правится надстройкой, не здесь
/**
 * The verdict at the end of a turn — the engine command `verdict`, called by the hook on Stop.
 *
 * The turn is released by the first release case of the description whose condition is met, in the
 * order of the cases; otherwise it is held, and the refusal names one move: the next step of the
 * scenario. In the state where the stages go on, that move is the current step of the progress and
 * the command that measures it.
 *
 * When another check refused the same step twice for the same reason, or the executor stopped again
 * with no call after a refusal of the engine itself,
 * the one move is the owner's menu: the options of `words.menu`, with the key and number of the task put in.
 * A stop again after refusals of other stop hooks only names those hooks and the move instead.
 * While the boundary of an autonomous session lies ahead, the default takes the place of that menu.
 *
 * The case of the silent hosting counts only when the measurement itself stopped on the silence: a
 * read that failed for a state passed over says nothing when a later local exit is unmet. Any other
 * case the hosting could not answer is not met.
 */
import { evaluateCondition } from './flow-condition.mjs';
import { planOfBranch } from './flow-plan-of.mjs';
import { stepsOfPlan, stepsOfProgress } from './work-steps-lib.mjs';

/** The measurer whose answer depends on where the measurement stopped. */
const SILENCE = 'measure.host.silent';

/** The measurers that name why the next move is the owner's menu. */
const MENU_CAUSES = { unread: 'measure.session.unread', hung: 'measure.session.hung', forbidden: 'measure.session.forbidden', idle: 'measure.session.idle' };

/** The measurer of the CI hold, read before the release cases and before the cause of the menu. */
const CI_HOLD = 'measure.ci.hold';

/**
 * The CI hold: { kind, pr, run } of `measure.ci.hold`, or null. A description without the measurer
 * holds nothing; a hosting that did not answer holds nothing either — the release cases decide then.
 */
export function ciHold(model, read) {
    if (!(model.measures ?? []).some((m) => m.entry === 'ci' && m.caps?.hold)) return null;
    try {
        return read(CI_HOLD) || null;
    } catch (error) {
        if (error?.name === 'HostSilent') return null;
        throw error;
    }
}

/**
 * The ready commands of the moves on Azure: a loop over `az pipelines runs show`, and the read of a run.
 * A refusal of `az` — no sign-in, no connection — ends the loop with code 1 instead of waiting forever.
 */
const AZ_WATCH = (id) => `until s="$(az pipelines runs show --id ${id} --query status -o tsv)" || exit 1; [ "$s" = completed ]; do sleep 30; done; az pipelines runs show --id ${id} --query result -o tsv`;

/** The refusal of a CI hold on Azure: the same three holds, the moves by `az`. */
function azHoldReason(hold, where) {
    const { pr, run } = hold;
    if (hold.kind === 'running') {
        return `The CI run ${run.id} of ${where} is running, and no background task of this session watches it.\nThe one move is to watch it in the background: \`${AZ_WATCH(run.id)}\` with run_in_background — its notice wakes the session when the run ends.`;
    }
    if (hold.kind === 'fresh') {
        const sha = String(pr.headRefOid ?? '');
        // A branch run carries the head in `sourceVersion`, a run of a PR policy in `pr.sourceSha`.
        const list = `az pipelines runs list --query "[?sourceVersion=='${sha}' || triggerInfo.\\"pr.sourceSha\\"=='${sha}'].id | [0]" -o tsv`;
        return `The head ${sha.slice(0, 7)} of ${where} was pushed less than two minutes ago, and the hosting shows no CI run on it yet.\nThe one move is a background watch of that head: \`for i in $(seq 30); do id=$(${list}); [ -n "$id" ] && break; sleep 10; done; [ -n "$id" ] && ${AZ_WATCH('"$id"')}\` with run_in_background.`;
    }
    return `The CI run ${run.id} of ${where} ended «${run.conclusion}», and no call after its end has read it.\nThe one move is to read it: \`az pipelines runs show --id ${run.id}\` and its log by \`az devops invoke --area build --resource logs --route-parameters project=<project> buildId=${run.id}\` — then fix what fell when it is this session's work. No owner's menu is offered while the run is unread.`;
}

/** The refusal of a CI hold: the run, the PR, and the one move with its ready command. */
export function ciHoldReason(hold) {
    const { pr, run } = hold;
    const where = `PR #${pr.number} (\`${pr.head}\` into \`${pr.base}\`)`;
    if (hold.client === 'az') return azHoldReason(hold, where);
    if (hold.kind === 'running') {
        return [
            `The CI run ${run.id} of ${where} is running, and no background task of this session watches it.`,
            `The one move is to watch it in the background: \`command gh run watch ${run.id} --exit-status --interval 30\` with run_in_background — its notice wakes the session when the run ends. The watch lifts this hold; the scenario decides the rest of the turn.`,
        ].join('\n');
    }
    if (hold.kind === 'fresh') {
        const sha = String(pr.headRefOid ?? '');
        const workflow = String(hold.file ?? '').split('/').pop();
        const list = `command gh run list --commit ${sha}${workflow ? ` --workflow ${workflow}` : ''} --json databaseId --jq '.[0].databaseId'`;
        return [
            `The head ${sha.slice(0, 7)} of ${where} was pushed less than two minutes ago, and the hosting shows no CI run on it yet.`,
            `The one move is a background watch of that head: \`for i in $(seq 30); do id=$(${list}); [ -n "$id" ] && break; sleep 10; done; [ -n "$id" ] && command gh run watch "$id" --exit-status --interval 30\` with run_in_background.`,
        ].join('\n');
    }
    return [
        `The CI run ${run.id} of ${where} ended «${run.conclusion}», and no call after its end has read it.`,
        `The one move is to read it: \`command gh run view ${run.id} --log-failed | tail -n 200\` — then fix what fell when it is this session's work, or name the run in the reply when another session already fixes it. No owner's menu is offered while the run is unread.`,
    ].join('\n');
}

/** Own background started before the owner's stop and still alive: [{ task, command }]; empty without the measurer. */
export function stopHold(model, read) {
    if (!(model.measures ?? []).some((m) => m.entry === 'owner' && m.caps?.backgroundBeforeStop && m.caps?.stopCall)) return [];
    return read('measure.owner.backgroundBeforeStop') === true ? (read('measure.owner.stopCall').background ?? []) : [];
}

/** The refusal of an end of a turn after the owner's stop: a `TaskStop` for each own task, then words. */
export function stopHoldReason(list) {
    const moves = list.map(({ task, command }) => `\`TaskStop ${task}\`${command ? ` — ${String(command).slice(0, 80)}` : ''}`);
    return [`The owner stopped the work, and own background started before the stop still runs.`, `The one move is to take it down: ${moves.join('; ')}. Then end the turn; a turn a notice opened ends with no words, and nothing else is done.`].join('\n');
}

/**
 * The verdict on a measured branch: { block } of own background after the owner's stop and of a CI hold first — the end of the scenario does not
 * pass it — then { release } of the first release case, or null when the turn is held by the
 * scenario.
 */
export function decide(model, read, result) {
    const own = stopHold(model, read);
    if (own.length > 0) return { block: stopHoldReason(own) };
    const hold = ciHold(model, read);
    if (hold) return { block: ciHoldReason(hold) };
    const released = releaseCase(model, read, result);
    return released ? { release: released.log ?? released.key } : null;
}

/** The first release case met, or null. `read` answers a measurer by its reference. */
export function releaseCase(model, read, result) {
    const stoppedOnSilence = result.state !== null && result.reason !== null;
    const answer = (name) => {
        try {
            return read(name);
        } catch (error) {
            // A case the hosting could not answer is not met: an unknown fact releases nothing.
            if (error?.name === 'HostSilent') return false;
            throw error;
        }
    };
    const reader = (name) => (name === SILENCE ? stoppedOnSilence && answer(name) : answer(name));
    return model.release.find((entry) => evaluateCondition(entry.when, reader)) ?? null;
}

/**
 * Why the next move is the owner's menu: { by: '<guard>' }, { idle: true }, or null. A measurer the
 * description does not declare, or the hosting could not answer, names no cause. An unread
 * background task comes first, { unread: { task, output, agent } }: while it is unread the move is to
 * read it, and no menu is offered. A stop refused only by other hooks gives { foreign: ['<hook>', …] }:
 * the hold names those hooks and the move of the state, not the menu.
 */
export function menuCause(read) {
    const answer = (name) => {
        try {
            return read(name);
        } catch {
            return false;
        }
    };
    const unread = answer(MENU_CAUSES.unread);
    if (unread) return { unread };
    const by = answer(MENU_CAUSES.forbidden);
    if (by) return { by: String(by) };
    // A task past the bound of the wait is hung: the move is to deal with it, not the owner's menu.
    // A step another check refused twice still goes to the owner's menu above.
    const hung = answer(MENU_CAUSES.hung);
    if (hung && typeof hung === 'object') return { hung };
    const idle = answer(MENU_CAUSES.idle);
    // A stop refused only by other hooks is no idle one: no menu, the refusal is named in one line.
    const foreign = idle && typeof idle === 'object' ? [idle.foreign ?? []].flat().filter(Boolean).map(String) : [];
    if (foreign.length > 0) return { foreign };
    return idle ? { idle: true } : null;
}

/** The lines of the default that takes the place of the owner's menu in an autonomous session. */
function nightLines({ until, order, list, end, endStays }) {
    const bound = until ? `before its boundary, ${until}` : `while the owner's last word holds its order «${order}»`;
    return [
        `An autonomous session does not ask the owner ${bound}: no menu is offered.`,
        'The one move is the default of the rule `autonomous-work`: do what the refusal named.',
        `Where that takes an outside step the line «Разрешено:» does not name, or a guard's window, the work waits: its line in the morning list \`${list}\` names the step, its card and its branch stay, and the next work of the chain is taken.`,
        `Where that takes the owner's word or a red run cannot be fixed, the work stops: its line in the list names the reason, its card goes back, and the next work is taken from the last green branch.`,
        endStays
            ? `The line «${end}» releases nothing now: the owner's last word, a complaint about a stop or a ban on questions, does not hold the order. Remove that line if it stands, put that message into the quote of «Граница:», ask the queue again, and write the line only with no work left.`
            : `With no next work left, the list is completed and its last line opens with «${end}»: that line releases the turn.`,
    ];
}

/** The line of a refusal at night where the default is not spelled out: where the waiting on the owner goes. */
const nightNote = ({ list }) =>
    `At night nothing is asked of the owner: what waits for their word goes as a line into the morning list \`${list}\`, and an outside step the line «Разрешено:» does not name waits there too.`;

/** The action of a state: at night the field `night` of the description, where the day action asks the owner. */
export const nightAction = (state, night) => (night && state?.night) || state?.action || '';

/** The options of the owner's menu: `words.menu`, the key and number of the task branch, `VM-4171`, put in place of RT-N. */
export function menuOptions(words, task) {
    return (words.menu ?? []).map((option) => (task ? option.replace(/RT-N$/, task) : option));
}

/** The current step of a progress text and the count of steps not done: { number, name, left }, or null. */
export function currentStep(progress) {
    const steps = stepsOfProgress(progress ?? '').steps;
    const step = steps.find((s) => s.mark === '>');
    return step ? { number: step.number, name: step.name, left: steps.filter((s) => s.mark !== 'x').length } : null;
}

/**
 * The step the stages wait for: the current one of the progress, else the first step of the plan that
 * the progress does not mark done or that has no matched mark. `{ number, name, left, done }`, or null;
 * `matched(number)` answers the mark of a step.
 */
export function pendingStep(progress, matched, plan = '') {
    const marked = stepsOfProgress(progress ?? '').steps;
    const planned = plan ? stepsOfPlan(plan).map((s) => ({ ...s, mark: marked.find((m) => m.number === s.number)?.mark ?? ' ' })) : marked;
    const open = planned.filter((s) => s.mark !== 'x' || !matched(s.number));
    const step = marked.find((s) => s.mark === '>') ?? open[0];
    return step ? { number: step.number, name: step.name, left: open.length, done: step.mark === 'x' } : null;
}

/**
 * The step of a running stage with no current step: from `text`, the progress on disk, or with no
 * folder from the last progress of the history, with the commit that took the folder apart. Null when
 * no progress is found.
 */
export function stageStep(git, marks, folder, branch, text = null) {
    if (text === null && git.profile?.().taskFolder === 'workcopy') return lostStep(git, marks, branch);
    const progress = text ?? git.lastVersion(`${folder}/progress.md`);
    const plan = git.lastVersion(`${folder}/plan.md`) ?? '';
    const pending = progress === null ? null : pendingStep(progress, (number) => marks.step(branch, number)?.matched === true, plan);
    return pending ? { ...pending, removedBy: text === null ? git.removedAt(folder) : null } : null;
}

/** A folder of the working copy lost from disk: the first step of the frozen plan with no green mark, `lost`. */
function lostStep(git, marks, branch) {
    let plan;
    try {
        plan = planOfBranch(git);
    } catch {
        return null;
    }
    const green = (number) => marks.step(branch, number)?.matched === true;
    const progress = ['## Steps', '', ...stepsOfPlan(plan.text).map((s) => `- [${green(s.number) ? 'x' : ' '}] ${s.number} ${s.name}`)].join('\n');
    const pending = pendingStep(progress, green, plan.text);
    return pending ? { ...pending, lost: true } : null;
}

/** The lines of the step the stages wait for; `removedBy` names the commit that took the folder apart. */
function stepLines(step) {
    const measure = `\`node tools/task-flow-script.mjs step ${step.number}\``;
    if (step.lost) {
        const back = '`node tools/task-flow-script.mjs restore`';
        return [`${step.left} steps of the plan have no matched mark, and the task folder is not on disk.`, `The next move is step ${step.number} «${step.name}»: put the folder back from its frozen copy — ${back} — then do the step and measure it — ${measure}.`];
    }
    const back = step.removedBy ? `\`git revert --no-edit ${step.removedBy}\`` : null;
    if (!back) {
        // A step read with the marks: its count is not the one of `check-work-steps`, which reads the progress alone.
        const count = step.done === undefined ? 'are not done, counted by `node tools/check-work-steps.mjs`' : 'are not done or have no matched mark';
        return [`${step.left} steps of the plan ${count}.`, `The next move is step ${step.number} «${step.name}»: do it, then measure it — ${measure}.`];
    }
    const lines = [`${step.left} steps of the plan are not done or have no matched mark, read from the last progress of the history: the task folder is taken apart by ${step.removedBy.slice(0, 9)}.`];
    if (!step.done) {
        lines.push(`The next move is step ${step.number} «${step.name}»: the history does not mark it done, so bring the folder back — ${back} — then do the step and measure it — ${measure}.`);
    } else {
        lines.push(`The next move is step ${step.number} «${step.name}»: measure it — ${measure}; the command puts the folder back for the run.`);
        lines.push(`A step that does not match again is fixed where its check reads; a fix that lies in the folder — a check replaced in the progress — needs the folder back — ${back} — then take it apart again.`);
    }
    return lines;
}

/** The lines with the move of the state after them: the step when the stages go on, else the action. */
function withNextMove(lines, step, state, night = null) {
    if (step && state?.key === 'stage') {
        lines.push(...stepLines(step));
    } else {
        lines.push(`The next move is the action of this state: ${nightAction(state, night)} (pattern \`${state?.pattern ?? ''}\`).`);
    }
    lines.push('`node tools/task-flow-script.mjs measure` names the exits read.');
    return lines.join('\n');
}

/**
 * The reason of a held turn: the measured state, its action, and the step when the stages go on. With a
 * cause of the menu the one move is the owner's menu instead, or the default when `menu.night` carries
 * the night of `measure.night.current`: `{ list, end, until }` or `{ list, end, order }`. At night the
 * action of a state is the night one, and no refusal calls the owner.
 */
export function holdReason(model, result, step, menu = null) {
    const total = model.states.length;
    const state = model.states[result.index - 1];
    const lines = [`The scenario is not over: the work stands in the state \`${result.state}\` (${result.index} of ${total}), whose exit is not met.`];
    if (result.gaps) {
        lines.push('The code does not hold what the decision of the plan promised:', ...result.gaps.map((gap) => `- ${gap}`));
        lines.push('Fix the code and commit the fix — places, suites and budgets are read at the head, not in the working tree — or lift a mismatch by a line of the decisions of the progress — of a commit, once the folder is taken apart: the path, or the place `path:symbol` of a place, or its symbol at the start of a line with no other file, the word «превышение» or «отказ от» («overrun», «waived») and the reason; a mismatch of links takes the line with its outgoing numbers. A refusal of `check-coupling` is lifted only as the command itself lifts it.');
    }
    if (menu?.cause?.unread) {
        const { task, output, agent } = menu.cause.unread;
        if (agent) {
            lines.push(`The background agent \`${task}\` ended after the last call, and its notice has not been read.`);
            lines.push('The first move is to take its report from the notice and act on it. No owner\'s menu is offered while it is unread.');
        } else {
            const where = output ? ` — its output is \`${output}\`` : '';
            lines.push(`The background task \`${task}\` ended after the last call, and its notice has not been read${where}.`);
            lines.push('The first move is to read that output and act on it: a red result is fixed now. No owner\'s menu is offered while the task is unread.');
        }
    } else if (menu?.cause?.hung) {
        const { task, minutes, output } = menu.cause.hung;
        const where = output ? ` — its output is \`${output}\`` : '';
        lines.push(`The background task \`${task}\` runs ${minutes} minutes with no notice, past the bound of the wait: it is hung${where}.`);
        lines.push('The first move is to read its output, then stop it or start it again, and go on with the step. No owner\'s menu is offered while it hangs.');
    } else if (menu?.cause?.foreign) {
        const hooks = menu.cause.foreign.map((hook) => `\`${hook}\``).join(', ');
        lines.push(`The previous refusal came from ${hooks}, not from this check, and no owner's menu is offered for it. Do what it named; when it is not yours, say so in one line and make the move below in the same turn: a stop with no call after this refusal gives the menu.`);
    } else if (menu?.cause) {
        lines.push(
            menu.cause.idle
                ? 'The previous refusal named a move, and no call followed it.'
                : `The check \`${menu.cause.by}\` refused the same step twice for the same reason.`,
        );
        if (menu.night) {
            lines.push(...nightLines(menu.night));
            // An idle stop has a move of its own below; a step refused twice is the one the default replaces.
            return menu.cause.idle ? withNextMove(lines, step, state, menu.night) : lines.join('\n');
        }
        // After the approved plan the owner is not asked: an idle stop takes the move of the state, a step
        // refused twice the fork decider; a step goes off only after two red commits of its own check.
        if (menu.afterPlan && menu.cause.idle) return withNextMove([...lines, "After the approved plan no owner's menu is offered: make the move the refusal named, or the move below."], step, state);
        if (menu.afterPlan) {
            const n = step?.number ?? 'N.M';
            const off = menu.red >= 2 ? ` --option 'отложить шаг ${n}' --undo 'отложить шаг ${n}=<minutes>'` : '';
            lines.push(`After the approved plan no owner's menu is offered: the one move is the fork decider — \`node tools/fork.mjs --question 'Как закончить шаг ${n}: ${menu.cause.by}?' --option '<a way to do what the check names>' --option '<another way>'${off} --reversible --undo '<a way>=<minutes>' --undo '<another way>=<minutes>'\` — it picks by the written rules and writes the line into the progress; take the picked way in the same turn.`);
            lines.push(menu.red >= 2 ? `The engine measured the check of step ${n} red at two commits: the option «отложить шаг ${n}» puts the step off, and \`node tools/task-flow-script.mjs step ${n}\` then marks it «отложен решателем».` : 'A step is put off only after the engine measured its own check red at two commits: until then the options are ways to do what the check names.');
            return lines.join('\n');
        }
        const options = menuOptions(model.words, menu.task);
        lines.push(`The one move is the owner's menu: ask through the question tool with exactly these options — ${options.map((o) => `«${o}»`).join(', ')} — and say in the question that the way goes into its free field. The window is one question with no preview, not multi-select, the labels without quotes (a « (Recommended)» tail allowed), its question stays within 400 characters and asks nothing about the content of the plan, each description within 160.`);
        lines.push('Then do what the owner chose: a deferral marks the task «отложено» in the plan of the epic and takes the next unblocked task; a way written by the owner is taken in the same step. A bare «подскажу путь» with no text is followed by the same menu again: its free field takes the way.');
        return lines.join('\n');
    }
    if (menu?.night) lines.push(nightNote(menu.night));
    return withNextMove(lines, step, state, menu?.night);
}
