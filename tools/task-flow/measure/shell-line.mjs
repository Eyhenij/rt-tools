// rt-kit v0.51.0 · task-flow/measure/shell-line.mjs · d49ef3210cc5 · правится надстройкой, не здесь
/**
 * The commands of a shell line, for the PR call reader: the words of every command with the quotes
 * taken off, the commands inside substitutions and `bash -c`, and the call a runner word stands
 * before. Imports nothing: the reader next to it reaches it in the package and in a laid-out tree.
 */

/**
 * The runner words of `hook-input.sh:RT_CMD_RUNNER` and what may follow them: a runner takes a
 * command and runs it as its own argument, so the call after it is the same call. The list is closed:
 * any word before the call would count `echo gh pr merge` as a merge.
 */
const RUNNERS = new Set(['timeout', 'nohup', 'time', 'command', 'exec', 'builtin', 'nice', 'stdbuf', 'sudo', 'env', 'caffeinate', 'setsid', 'ionice', 'xargs']);
// The words of the shell grammar a command stands after: a call after `then` or `do` is a call.
const KEYWORDS = new Set(['{', '!', 'if', 'then', 'else', 'elif', 'while', 'until', 'do']);
const RUNNER_ARG = /^(-\S+|[0-9]+(\.[0-9]+)?[smhd]?)$/;
const ASSIGN = /^[A-Za-z_][A-Za-z0-9_]*=/;
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash']);

/** The words of a command from its client on: assignments, runners and their arguments, a brace taken off. */
function callWords(words) {
    let at = 0;
    while (at < words.length) {
        const w = words[at];
        if (ASSIGN.test(w) || KEYWORDS.has(w)) { at += 1; continue; }
        if (!RUNNERS.has(w.replace(/^.*\//, ''))) break;
        at += 1;
        while (at < words.length && (RUNNER_ARG.test(words[at]) || ASSIGN.test(words[at]))) at += 1;
    }
    return words.slice(at);
}

/**
 * The commands of a shell line, each as its words with the quotes taken off. A line breaks at `;`, `&`,
 * `|`, a subshell bracket and a new line outside quotes and substitutions. The text of a here-document
 * goes to the `stdin` of its command, never into the next commands: a body that says `gh pr merge`
 * merges nothing.
 */
function splitLine(line) {
    const out = [];
    let words = [];
    let word = null;
    let heredocs = [];
    let cmd = { words, stdin: null };
    const end = () => {
        if (word !== null) words.push(word);
        word = null;
    };
    const next = () => {
        end();
        if (words.length > 0) out.push(cmd);
        words = [];
        cmd = { words, stdin: null };
    };
    let i = 0;
    const raw = (open, close) => {
        // A substitution is kept as written: its quotes nest, its operators do not break the line.
        let depth = 0;
        let s = '';
        let quote = null;
        for (; i < line.length; i += 1) {
            const ch = line[i];
            s += ch;
            if (quote) { if (ch === '\\' && quote === '"') { s += line[++i] ?? ''; } else if (ch === quote) quote = null; continue; }
            if (ch === '"' || ch === "'") quote = ch;
            else if (ch === open) depth += 1;
            else if (ch === close && --depth === 0) return s;
        }
        return s;
    };
    while (i < line.length) {
        const ch = line[i];
        if (ch === '\n') {
            const owner = cmd;
            next();
            i += 1;
            for (const { tag, strip } of heredocs) {
                const lines = [];
                while (i < line.length) {
                    const stop = line.indexOf('\n', i);
                    const text = line.slice(i, stop === -1 ? line.length : stop);
                    i = stop === -1 ? line.length : stop + 1;
                    if ((strip ? text.replace(/^\t+/, '') : text) === tag) break;
                    lines.push(strip ? text.replace(/^\t+/, '') : text);
                }
                owner.stdin = lines.join('\n');
            }
            heredocs = [];
            continue;
        }
        if (/\s/.test(ch)) { end(); i += 1; continue; }
        if (ch === ';' || ch === '&' || ch === '|') { next(); i += 1; continue; }
        // A subshell bracket outside a word: `(gh pr create …)` is the call itself.
        if (ch === '(' && word === null) { next(); i += 1; continue; }
        // A closing bracket outside a substitution ends the command and the word before it.
        if (ch === ')') { next(); i += 1; continue; }
        if (ch === '<' && line[i + 1] === '<' && line[i + 2] !== '<') {
            const m = /^<<(-?)\s*(?:'([^']*)'|"([^"]*)"|([^\s;&|<>]+))/.exec(line.slice(i));
            if (m) { end(); heredocs.push({ tag: m[2] ?? m[3] ?? m[4], strip: m[1] === '-' }); i += m[0].length; continue; }
        }
        if (ch === "'") {
            const stop = line.indexOf("'", i + 1);
            word = (word ?? '') + line.slice(i + 1, stop === -1 ? line.length : stop);
            i = stop === -1 ? line.length : stop + 1;
            continue;
        }
        if (ch === '"') {
            let s = '';
            i += 1;
            while (i < line.length && line[i] !== '"') {
                if (line[i] === '\\' && /["\\$`\n]/.test(line[i + 1] ?? '')) { s += line[i + 1]; i += 2; continue; }
                if (line[i] === '$' && line[i + 1] === '(') { i += 1; s += `$${raw('(', ')')}`; i += 1; continue; }
                s += line[i];
                i += 1;
            }
            word = (word ?? '') + s;
            i += 1;
            continue;
        }
        if ((ch === '$' || ch === '<' || ch === '>') && line[i + 1] === '(') { i += 1; word = `${word ?? ''}${ch}${raw('(', ')')}`; i += 1; continue; }
        if (ch === '`') {
            // An old-style substitution is one part of the word, its spaces included.
            const stop = line.indexOf('`', i + 1);
            word = (word ?? '') + line.slice(i, stop === -1 ? line.length : stop + 1);
            i = stop === -1 ? line.length : stop + 1;
            continue;
        }
        if (ch === '\\') { word = (word ?? '') + (line[i + 1] ?? ''); i += 2; continue; }
        word = (word ?? '') + ch;
        i += 1;
    }
    next();
    return out;
}

/** The texts a word runs inside itself: every `$( … )` and every backquoted part, outermost first. */
function substitutions(word) {
    const found = [];
    for (let i = 0; i < word.length; i += 1) {
        if (word[i] === '`') {
            const stop = word.indexOf('`', i + 1);
            if (stop === -1) break;
            found.push(word.slice(i + 1, stop));
            i = stop;
        } else if (word[i] === '$' && word[i + 1] === '(') {
            let depth = 0;
            let j = i + 1;
            for (; j < word.length; j += 1) {
                if (word[j] === '(') depth += 1;
                else if (word[j] === ')' && --depth === 0) break;
            }
            found.push(word.slice(i + 2, j));
            i = j;
        }
    }
    return found;
}

/**
 * Every command a shell line runs, in the order they stand: the commands of the line and, after
 * each, the commands inside its substitutions and its `bash -c` script. Their words begin at the
 * client: assignments and runner words are taken off.
 */
export function commandsOf(line, depth = 0) {
    const out = [];
    for (const cmd of splitLine(String(line ?? ''))) {
        const words = callWords(cmd.words);
        if (words.length > 0) out.push({ words, stdin: cmd.stdin });
        if (depth >= 4) continue;
        for (const inner of cmd.words.flatMap(substitutions)) out.push(...commandsOf(inner, depth + 1));
        const at = words.findIndex((w) => /^-[a-z]*c$/.test(w));
        if (SHELLS.has((words[0] ?? '').replace(/^.*\//, '')) && at > 0 && words[at + 1] !== undefined) out.push(...commandsOf(words[at + 1], depth + 1));
        // `eval` runs its words joined as one more line.
        if (words[0] === 'eval' && words.length > 1) out.push(...commandsOf(words.slice(1).join(' '), depth + 1));
    }
    return out;
}
