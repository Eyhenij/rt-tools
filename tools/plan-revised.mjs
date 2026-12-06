// rt-kit v0.46.0 · checks/plan-revised.mjs · 69a3a583fa9f · правится надстройкой, не здесь
/**
 * Which lines of the course of work go to the owner. A line of the progress does not touch the approval:
 * the guard of the progress asks the owner about a new line named here, and the owner allows or forbids
 * the edit. The decision reads the text of the plan and the lines alone: no disk, no record, no engine.
 *
 *   signSteps(planText) → [number]  the steps whose check stands in a command of the Sign line
 *   ownerRevisions(planText, lines, folder, numbersOf) → [reason]  the lines that go to the owner
 *   newItems(before, after) → [item]  the items of a list the edit adds, each read whole
 */
import { stepsOfPlan } from './work-steps-lib.mjs';

const SIGN = /^\s*-\s+\*\*(?:Sign|Признак):\*\*/u;
/** The start of a replacement line: the step number and the new command; its whole form is read by `replacedCheck`. */
const REPLACED = /^-\s+\*\*(?:Проверка шага|Check of step)\s+(\d+\.\d+)\s+(?:заменена|replaced):\*\*\s+`([^`]+)`/u;
const OWNER_WORD = /(?:слово владельца|the owner['’]s word)\s*:/iu;
const WAIVE = /(?<!\p{L})(?:отказ от|waiv(?:ed?|ing))(?!\p{L})/iu;
const OVERRUN = /(?<!\p{L})(?:превышени[ея]|отказ от|overruns?|waiv(?:ed?|ing))(?!\p{L})/iu;
// A bare «N.M» names a step too: «отказ от 2.1» waives it as «отказ от шага 2.1» does.
const STEP = /(?<!\p{L})(?:шаг\p{L}*|этап\p{L}*|steps?|stages?)\s+\d+(?:\.\d+)?|(?<![\d.\w])\d+\.\d+(?![\d.\w])/iu;
const SUITE = /(?:^|\/)(?:tests?|__tests__)\/\S+$|[._](?:test|spec|e2e)\.\w+$/;
const NUMBERS = (text) => text.match(/\bSC-[A-Z]{2,4}-\d+\b/g) ?? [];

/** The Sign line of a plan with the lines that continue it. */
function signOf(planText) {
    const lines = String(planText ?? '').split('\n');
    const at = lines.findIndex((line) => SIGN.test(line));
    if (at < 0) return '';
    const rest = lines.slice(at + 1);
    const end = rest.findIndex((line) => !/^\s{2,}\S/.test(line));
    return [lines[at], ...rest.slice(0, end < 0 ? rest.length : end)].join(' ');
}

/** A step stands in the Sign line when its command equals a command there, or one with a space holds the other. */
export function signSteps(planText) {
    const commands = [...signOf(planText).matchAll(/`([^`]+)`/g)].map(([, one]) => one.trim());
    const holds = (command) => commands.some((one) => one === command || (/\s/.test(one) && (one.includes(command) || command.includes(one))));
    return stepsOfPlan(String(planText ?? '')).filter(({ command }) => command && holds(command.trim())).map(({ number }) => number);
}

/**
 * The lines of a revision that go to the owner, each with its reason: the owner's word; a step or a stage
 * waived; a line of overrun or waiver about a suite or a number of the Sign line — the sign of a point is
 * the owner's; the replacement of a check of the Sign line, or one that reads the task folder. `numbersOf`
 * reads the numbers of a text, ranges spelled out where the caller has the reading.
 */
export function ownerRevisions(planText, lines, folder, numbersOf = NUMBERS) {
    const sign = signOf(planText);
    const numbers = new Set(numbersOf(sign));
    const suites = sign.split(/[\s`,;()]+/).filter((word) => SUITE.test(word)).map((word) => word.split('/').pop());
    const signed = new Set(signSteps(planText));
    return (lines ?? []).map(String).flatMap((line) => {
        // A replacement is judged as one whatever words it carries: only a step of the Sign line or the task folder asks.
        const replaced = REPLACED.exec(line.trim());
        if (replaced) {
            if (signed.has(replaced[1])) return [`«${line}» replaces the check of step ${replaced[1]}, which stands in the Sign line`];
            return folder && replaced[2].includes(folder) ? [`«${line}» replaces a check by one that reads the task folder`] : [];
        }
        if (OWNER_WORD.test(line)) return [`«${line}» carries the owner's word`];
        if (WAIVE.test(line) && STEP.test(line)) return [`«${line}» waives a step or a stage`];
        const touches = numbersOf(line).some((number) => numbers.has(number)) || suites.some((suite) => line.includes(suite));
        return OVERRUN.test(line) && touches ? [`«${line}» lifts a suite or a number of the Sign line`] : [];
    });
}

/** The items of a list the edit adds: a line «- » with the lines that continue it, up to the next item, a blank line or a heading. */
export function newItems(before, after) {
    const items = (text) =>
        String(text ?? '')
            .split('\n')
            .reduce((all, line) => {
                if (/^\s*-\s/.test(line)) all.push(line.trim());
                else if (!line.trim() || /^\s*#/.test(line)) all.push(null);
                else if (typeof all.at(-1) === 'string') all[all.length - 1] += ` ${line.trim()}`;
                return all;
            }, [])
            .filter(Boolean);
    const was = new Set(items(before));
    return items(after).filter((item) => !was.has(item));
}
