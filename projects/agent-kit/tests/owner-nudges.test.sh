#!/usr/bin/env bash
# Сценарии счётчика метрики `owner-nudges.mjs`: подталкивания, набранные сообщения, отказы и тупики
# по записям разговоров.
#
# Решения зовутся как функции на записях, собранных в случае; командная строка гоняется на файлах
# jsonl во временном каталоге, который стоит вместо `~/.claude/projects`. Момент — всегда параметр
# `--until`: часы набор не читает.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "счётчик метрики"

TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ON_DIR="$(mktemp -d)"
export ON_DIR

# Случаи группы: JS печатает строки `метка|получено|ожидалось`, каждая идёт в report.
on_run() {
    local out label got want
    out="$(cd "$TESTS" && node --input-type=module 2>&1)"
    while IFS='|' read -r label got want; do
        [ -n "$label" ] || continue
        report "$label" "$got" "$want"
    done <<< "$out"
}

on_run <<'JS'
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as on from '../assets/checks/owner-nudges.mjs';
import { buildModel } from '../assets/checks/flow-model.mjs';

const out = (label, got, want) => console.log(`${label}|${got}|${want}`);
const nudge = buildModel(new URL('../assets/task-flow/flow.js', import.meta.url).pathname).words.nudge;

let n = 0;
const at = (time) => `2026-11-${time}Z`;
const owner = (text, time = '14T10:00:00', extra = {}) => ({ type: 'user', uuid: `u${++n}`, timestamp: at(time), message: { role: 'user', content: text }, ...extra });
const call = (time = '14T10:01:00', name = 'Bash') => ({ type: 'assistant', uuid: `u${++n}`, timestamp: at(time), message: { content: [{ type: 'tool_use', id: `t${n}`, name, input: {} }] } });
const stopRefusal = (guard, line, time = '14T10:02:00') => owner(`Stop hook feedback:\nBLOCKED by ${guard}: ${line}\n\nMore text.`, time, { isMeta: true });
const agentStopRefusal = (guard, line, time = '14T10:02:00') => owner(`Stop hook feedback:\nAgent hook condition was not met: BLOCKED by ${guard}: ${line}`, time, { isMeta: true });
const toolResult = (text, isError, time = '14T10:01:30') => owner([{ type: 'tool_result', tool_use_id: 'x', content: text, is_error: isError }], time);
const passed = (time = '14T10:03:00') => ({ type: 'system', subtype: 'stop_hook_summary', uuid: `u${++n}`, timestamp: at(time), hookErrors: [] });
const copy = (name, ...sessions) => ({ name, sessions: sessions.map((entries, index) => ({ id: `s${index}`, entries })) });
const day = on.windowOf({ days: 1, until: '2026-11-14' });

// SC-AK-1541 — подталкивания на сто вызовов
{
    const copies = [copy('main', [owner('ну что там?'), call(), call(), owner('почему ты стоишь?'), call(), owner('не продолжай'), owner('переработай план'), call()])];
    const got = on.measureNudges(copies, day, nudge);
    out('SC-AK-1541 — подталкивания и вызовы по образцу words.nudge', `${got.nudges} ${got.calls}`, '2 4');
    out('SC-AK-1541 — строка счёта', on.nudgesLine(got), 'owner nudges per 100 calls: 50.00 (2 nudges, 4 calls)');
    out('SC-AK-1541 — без вызовов счёт 0.00', on.nudgesLine({ nudges: 0, calls: 0 }), 'owner nudges per 100 calls: 0.00 (0 nudges, 0 calls)');
}

// SC-AK-1542 — что считается набранным сообщением владельца
{
    const cases = [
        ['строка владельца', owner('продолжай'), 'продолжай'],
        ['текст частями', owner([{ type: 'text', text: 'делай дальше' }]), 'делай дальше'],
        ['мета-запись', owner('продолжай', undefined, { isMeta: true }), 'null'],
        ['сводка сжатия', owner('продолжай', undefined, { isCompactSummary: true }), 'null'],
        ['ответ меню', owner([{ type: 'tool_result', content: 'The user answered: "Q"="продолжай"' }], undefined, { toolUseResult: { answers: { Q: 'продолжай' } } }), 'null'],
        ['результат вызова', toolResult('продолжай', false), 'null'],
        ['отзыв хука на Stop', owner('Stop hook feedback:\nпродолжай'), 'null'],
        ['напоминание обвязки', owner('<system-reminder>продолжай</system-reminder>'), 'null'],
        ['прерванный ход', owner([{ type: 'text', text: '[Request interrupted by user]' }]), 'null'],
        ['уведомление задачи', owner('<task-notification>продолжай</task-notification>', undefined, { origin: { kind: 'task-notification' } }), 'null'],
        ['запись субагента', owner('продолжай', undefined, { isSidechain: true }), 'null'],
    ];
    for (const [what, entry, want] of cases) out(`SC-AK-1542 — ${what}`, String(on.typedText(entry)), want);
}

// SC-AK-1544 — отказы на сто вызовов по группам
{
    const entries = [
        call(), call(), call(), call(), call(), call(), call(), call(), call(), call(),
        stopRefusal('turn-exit-guard', 'the work stands in the state X'),
        toolResult('PreToolUse:Edit hook error: [hook]: BLOCKED by flow-step-guard: step 1.1 has no green mark', true),
        toolResult('PreToolUse:AskUserQuestion hook error: BLOCKED by grill-gate: a guard refused', true),
        agentStopRefusal('turn-judge', 'the owner ordered work'),
        toolResult('PreToolUse:Write hook error: BLOCKED by prose-style-guard: a long sentence', true),
        toolResult('grep output\nBLOCKED by turn-exit-guard: a line of a hook source', false),
        toolResult('Exit code 1\nBLOCKED by turn-exit-guard: a line of a hook source', true),
        owner('the refusal starts with `BLOCKED by <guard>:`'),
    ];
    const got = on.measureRefusals([copy('main', entries)], day);
    out('SC-AK-1544 — отказы по группам', `${got.calls} ${got.all} ${got.exit} ${got.base} ${got.fresh}`, '10 5 1 2 2');
    out('SC-AK-1544 — строка счёта', on.refusalsLine(got), 'refusals per 100 calls: all 50.00, exit 10.00, base 20.00, new 20.00');
    out('SC-AK-1544 — проверки базы и новые названы списком', `${on.BASE_GUARDS.includes('stand-login-guard')} ${on.NEW_GUARDS.join(',')}`, 'true turn-exit-guard,flow-step-guard');
}

// SC-AK-1545 — тупик: 10 и больше отказов на Stop подряд с одной причиной
{
    const series = (count, line = 'the folder is removed') => Array.from({ length: count }, () => [call(), stopRefusal('turn-exit-guard', line)]).flat();
    const found = (entries) => on.findDeadlocks([copy('main', entries)], day).map((s) => s.refusals).join(',') || 'none';
    out('SC-AK-1545 — десять отказов подряд — тупик', found(series(10)), '10');
    out('SC-AK-1545 — девять отказов — не тупик', found(series(9)), 'none');
    out('SC-AK-1545 — сообщение владельца серию не прерывает', found([...series(5), owner('ты стоишь'), ...series(6)]), '11');
    out('SC-AK-1545 — пропущенный Stop прерывает серию', found([...series(5), passed(), call(), ...series(5)]), 'none');
    out('SC-AK-1545 — другая причина прерывает серию', found([...series(6), ...series(6, 'another state')]), 'none');
    out('SC-AK-1545 — отказ agent-хука после сводки Stop серию не прерывает', found([...series(5), passed(), agentStopRefusal('turn-exit-guard', 'the folder is removed'), ...series(4)]), '10');
    out('SC-AK-1545 — строка счёта', on.deadlocksLine([{ refusals: 12 }, { refusals: 10 }]), 'deadlocks: 2 series of 10+ stop refusals at one state and step, 22 refusals');
}

// SC-AK-1546 — окно: дата --until входит целиком, момент — параметр
{
    const w = on.windowOf({ days: 7, until: '2026-11-15' });
    out('SC-AK-1546 — 7 дней до конца 15.11', `${new Date(w.from).toISOString()} ${new Date(w.to).toISOString()}`, '2026-11-09T00:00:00.000Z 2026-11-16T00:00:00.000Z');
    const s = on.windowOf({ since: '2026-10-13', until: '2026-11-15' });
    out('SC-AK-1546 — --since начинает с начала дня', new Date(s.from).toISOString(), '2026-10-13T00:00:00.000Z');
    const m = on.windowOf({ days: 1, until: '2026-11-14T12:00:00Z' });
    out('SC-AK-1546 — момент со временем берётся как есть', new Date(m.to).toISOString(), '2026-11-14T12:00:00.000Z');
    const edge = [copy('main', [owner('a', '14T23:59:59'), owner('b', '15T00:00:00'), owner('c', '13T00:00:00'), owner('d', '12T23:59:59')])];
    out('SC-AK-1546 — запись по времени сообщения', String(on.measureTyped(edge, day).messages), '1');
    const thrown = (args) => { try { on.windowOf(args); return 'no'; } catch { return 'thrown'; } };
    out('SC-AK-1546 — окно без --days и --since отказано', thrown({ until: '2026-11-14' }), 'thrown');
    out('SC-AK-1546 — не дата отказана', thrown({ days: 1, until: 'вчера' }), 'thrown');
    out('SC-AK-1546 — две меры сразу отказаны', (() => { try { on.parseArgs(['--typed', '--refusals']); return 'no'; } catch { return 'thrown'; } })(), 'thrown');
}

// Записи для командной строки: две копии дерева, чужой каталог, запись субагента, повтор записи.
{
    const tree = '/work/tree';
    const root = process.env.ON_DIR;
    const write = (dir, file, entries) => {
        mkdirSync(join(root, dir), { recursive: true });
        writeFileSync(join(root, dir, file), entries.map((e) => JSON.stringify(e)).join('\n') + '\nnot json\n');
    };
    const main = on.recordDirOf(tree);
    const shared = owner('ну что там?', '14T09:00:00');
    write(main, 'a.jsonl', [shared, call(), call(), owner('сделай план'), stopRefusal('turn-exit-guard', 'x'), call()]);
    write(`${main}--claude-worktrees-side`, 'b.jsonl', [shared, owner('продолжай', '14T11:00:00'), call()]);
    write(`${main}-old`, 'c.jsonl', [owner('продолжай'), call()]);
    write(`${main}/a/subagents`, 'agent-1.jsonl', [owner('продолжай'), call()]);
    out('SC-AK-1543 — копии дерева: каталог корня и его рабочих копий', `${on.isCopyDir(main, tree)} ${on.isCopyDir(`${main}--claude-worktrees-side`, tree)} ${on.isCopyDir(`${main}-old`, tree)}`, 'true true false');
}

// SC-AK-1553 — окно последних вызовов
{
    const copies = [copy('main', [call('14T10:00:00'), call('14T10:05:00'), call('14T10:09:00')])];
    const open = { from: Date.parse('2026-11-14T00:00:00Z'), to: Number.POSITIVE_INFINITY };
    out('SC-AK-1553 — окно начинается с первого из последних вызовов', new Date(on.lastCallsFrom(copies, open, 2)).toISOString(), '2026-11-14T10:05:00.000Z');
    out('SC-AK-1553 — вызовов меньше окна — с начала окна', on.lastCallsFrom(copies, open, 9) === open.from, 'true');
    out('SC-AK-1553 — ветка без имени движка не несёт', on.branchLaid('/nowhere')(''), 'false');
}
JS

# Мера на влитый PR: события владельца, вид сессии, PR из истории, метки и выгрузка.
on_run <<'JS'
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as nudges from '../assets/checks/owner-nudges.mjs';
import * as perPr from '../assets/checks/owner-per-pr.mjs';

const on = { ...nudges, ...perPr };

const out = (label, got, want) => console.log(`${label}|${got}|${want}`);
let n = 0;
const at = (time) => `2026-11-${time}Z`;
const user = (content, time = '14T10:00:00', extra = {}) => ({ type: 'user', uuid: `p${++n}`, timestamp: at(time), message: { role: 'user', content }, ...extra });
const result = (text, time) => user([{ type: 'tool_result', tool_use_id: 'x', content: text, is_error: true }], time);
const edit = (path, time = '14T10:01:00', branch = '') => ({ type: 'assistant', uuid: `p${++n}`, timestamp: at(time), gitBranch: branch, message: { content: [{ type: 'tool_use', id: `e${n}`, name: 'Edit', input: { file_path: path } }] } });
const tree = '/work/tree';
const window = on.windowOf({ since: '2026-11-10', until: '2026-11-14' });
const copyOf = (sessions) => [{ name: 'main', sessions: Object.entries(sessions).map(([id, entries]) => ({ id, entries })) }];

// SC-AK-2260 — события владельца
{
    const answered = (q, a) => result(`Your questions have been answered: "${q}"="${a}"`);
    const entries = [
        user('[Request interrupted by user]'),
        result('[Request interrupted by user for tool use]'),
        result("The user doesn't want to proceed with this tool use. The tool use was rejected."),
        answered('Какой путь?', 'Первый'),
        answered('RT-1: план?', 'Одобряю plan.md RT-1'),
        answered('RT-1: снова?', 'Одобряю plan.md RT-1'),
        answered('RT-2: план?', 'Одобряю plan.md RT-2'),
        answered('Одобряете план RT-1?', 'Сначала правка плана'),
        { ...answered('ignored', 'ignored'), toolUseResult: { answers: { 'Одобряете план RT-2?': 'Одобряю' } } },
    ];
    const kinds = entries.map((e) => on.ownerEventOf(e)?.kind ?? 'none');
    const count = (k) => kinds.filter((x) => x === k).length;
    out('SC-AK-2260 — Esc, отказанный вызов и ответы', `${count('esc')} ${count('refused')} ${count('answer') + count('approval')}`, '2 1 6');
    out('SC-AK-2260 — одобрение несёт ключи задачи', on.ownerEventOf(entries[4]).keys.join(','), 'RT-1');
    out('SC-AK-2260 — вопрос об одобрении с ответом-отказом — не одобрение', on.ownerEventOf(entries[7]).kind, 'answer');
    out('SC-AK-2260 — ответ без ключа одобряет ключ вопроса', on.ownerEventOf(entries[8]).keys.join(','), 'RT-2');
    out('SC-AK-2260 — «Не одобряю» — не одобрение', on.ownerEventOf(answered('RT-3: план?', 'Не одобряю plan.md RT-3')).kind, 'answer');
    out('SC-AK-2260 — «Неодобряю» и «I don\'t approve» — не одобрение', `${on.ownerEventOf(answered('RT-3?', 'Неодобряю')).kind} ${on.ownerEventOf(answered('RT-3?', "I don't approve RT-3")).kind}`, 'answer answer');
    out('SC-AK-2260 — смешанный ответ одобряет только своё', on.ownerEventOf(answered('RT-1 и RT-2?', 'Одобряю RT-1, но не одобряю RT-2')).keys.join(','), 'RT-1');
    const rejected = [result("The user doesn't want to proceed with this tool use."), user([{ type: 'text', text: '[Request interrupted by user for tool use]' }]), user('[Request interrupted by user]')];
    const pair = on.measurePerPr(copyOf({ r: rejected }), window, { tree }).kinds.talk;
    out('SC-AK-2260 — Esc сразу после отказанного вызова — то же действие', `${pair.refused} ${pair.esc}`, '1 1');
    const turn = { type: 'assistant', uuid: `p${++n}`, timestamp: at('14T10:20:00'), message: { content: [{ type: 'text', text: 'работаю' }] } };
    const later = [result("The user doesn't want to proceed with this tool use."), turn, user('продолжай', '14T10:25:00'), user([{ type: 'text', text: '[Request interrupted by user for tool use]' }], '14T10:30:00')];
    const gap = on.measurePerPr(copyOf({ g: later }), window, { tree }).kinds.talk;
    out('SC-AK-2260 — Esc после хода агента и слова владельца — свой', `${gap.refused} ${gap.esc}`, '1 1');
    out('SC-AK-2260 — одобрено снова: вторые одобрения RT-1 и RT-2', on.measurePerPr(copyOf({ s: entries }), window, { tree }).kinds.talk.again, '2');
}

// SC-AK-2261 — вид сессии по правкам
{
    const kindOf = (...paths) => on.sessionKindOf(paths.map((p) => edit(p)), tree);
    out('SC-AK-2261 — папки задач и пути вне копии — разговор', kindOf('/work/tree/docs/tasks/RT-1-x/progress.md', '/elsewhere/a.ts'), 'talk');
    out('SC-AK-2261 — одна из трёх правок под .claude/ в рабочей копии — обвязка', kindOf('/work/tree/.claude/worktrees/side/.claude/hooks/a.sh', '/work/tree/.claude/worktrees/side/libs/a.ts', '/work/tree/libs/b.ts'), 'harness');
    const notebook = { ...edit('/work/tree/.claude/a.ipynb'), message: { content: [{ type: 'tool_use', id: 'nb', name: 'NotebookEdit', input: { file_path: '/work/tree/.claude/a.ipynb' } }] } };
    out('SC-AK-2261 — правка блокнота — правка', on.sessionKindOf([notebook], tree), 'harness');
    out('SC-AK-2261 — одна из четырёх — продукт', kindOf('/work/tree/.claude/a.md', '/work/tree/libs/a.ts', '/work/tree/libs/b.ts', '/work/tree/apps/c.ts'), 'product');
}

// SC-AK-2262 — PR из истории и его сессия
{
    const repo = mkdtempSync(join(tmpdir(), 'on-pr-'));
    const git = (args, date) => spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', env: { ...process.env, TZ: 'Asia/Bangkok', GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } });
    git(['init', '-q']);
    writeFileSync(join(repo, 'f.txt'), 'a\n');
    git(['add', 'f.txt']);
    git(['commit', '-q', '-m', '[RT-8] раньше окна (#9)'], '2026-11-01T10:00:00Z');
    writeFileSync(join(repo, 'f.txt'), 'b\n');
    git(['stash', '-q'], '2026-11-13T10:00:00Z');
    for (const [subject, date] of [['[RT-9] другое (#11)', '2026-11-12T10:00:00Z'], ['[RT-5] работа (#10)', '2026-11-14T23:00:00Z'], ['Merge main (#10)', '2026-11-14T23:30:00Z'], ['[RT-7] позже (#12)', '2026-11-15T01:00:00Z']]) git(['commit', '-q', '--allow-empty', '-m', subject], date);
    process.env.TZ = 'Asia/Bangkok';
    const prs = on.mergedPrs(repo, window);
    out('SC-AK-2262 — PR окна, номер один раз, последний день по UTC', prs.map((p) => `${p.number}@${new Date(p.at).toISOString()}:${p.keys}`).join(' '), '11@2026-11-12T10:00:00.000Z:RT-9 10@2026-11-14T23:00:00.000Z:RT-5');
    const copies = copyOf({ a: [edit('/work/tree/libs/a.ts', '14T10:00:00', 'RT-5-work')], b: [edit('/work/tree/.claude/a.md', '14T20:00:00', 'RT-5-work')] });
    const got = on.measurePerPr(copies, window, { tree, prs });
    out('SC-AK-2262 — PR у последней сессии ветки, покрытие', `${got.kinds.product.prs} ${got.kinds.harness.prs} ${got.tied} of ${got.total}`, '0 1 1 of 2');
}

// SC-AK-2263 — метки
{
    const a = [edit('/work/tree/libs/a.ts', '14T10:00:00'), user('нет, не так', '14T10:05:00'), user('займись обвязкой', '14T10:06:00')];
    const b = [edit('/work/tree/.claude/a.md', '14T11:00:00'), user('ты стоишь', '14T11:05:00')];
    const ids = ['aa11', 'bb22'];
    const tsv = ['sid\tts\tcode', `aa\t${at('14T10:05:00')}\tQUALITY`, `aa\t${at('14T10:06:00')}\tMETA`, `bb\t${at('14T11:05:00')}\tKIT`, `aa\t${at('14T12:00:00')}\tGOAL`, `aa\t${at('15T09:00:00')}\tSTALL`].join('\n');
    const got = on.measurePerPr(copyOf({ aa11: a, bb22: b }), window, { tree, prs: [{ number: 1, at: Date.parse(at('14T23:00:00')), keys: ['X-1'] }], labels: on.readLabels(tsv, ids) });
    const { product, harness } = got.kinds;
    out('SC-AK-2263 — строки: всего, в окне, без записи', `${got.labels.rows} ${got.labels.inWindow} ${got.labels.without}`, '5 4 1');
    out('SC-AK-2263 — вмешательства и неверные по видам, META ни то ни другое', `${product.interventions} ${product.wrong} ${harness.interventions} ${harness.wrong}`, '1 1 1 0');
    const refused = (text, list = ids) => { try { on.readLabels(text, list); return 'read'; } catch (error) { return error instanceof on.Refused ? 'refused' : String(error); } };
    out('SC-AK-2263 — файл без заголовка отказан', refused('aa\t2026-11-14T10:05:00Z\tKIT'), 'refused');
    out('SC-AK-2263 — неизвестный код отказан', refused('sid\tts\tcode\naa\t2026-11-14T10:05:00Z\tOOPS'), 'refused');
    out('SC-AK-2263 — sid начинает две сессии — отказ', refused('sid\tts\tcode\naa\t2026-11-14T10:05:00Z\tKIT', ['aa11', 'aa22']), 'refused');
    out('SC-AK-2263 — момент не дата — отказ', refused('sid\tts\tcode\naa\tвчера\tKIT'), 'refused');
    out('SC-AK-2263 — одна запись дважды через разные префиксы — отказ', refused('sid\tts\tcode\naa\t2026-11-14T10:05:00Z\tKIT\naa11\t2026-11-14T10:05:00Z\tQUALITY'), 'refused');
    out('SC-AK-2263 — одна запись размечена дважды — отказ', refused('sid\tts\tcode\naa\t2026-11-14T10:05:00Z\tKIT\naa\t2026-11-14T10:05:00Z\tQUALITY'), 'refused');
}

// SC-AK-2264 — строки меры; записи для командной строки — в своём корне
{
    const kinds = { product: { sessions: 2, prs: 3, esc: 1, refused: 0, again: 2, interventions: 4, wrong: 1 }, harness: { sessions: 1, prs: 0, esc: 0, refused: 0, again: 0, interventions: 0, wrong: 0 }, talk: { sessions: 0, prs: 0, esc: 0, refused: 0, again: 0, interventions: 0, wrong: 0 } };
    out('SC-AK-2264 — разделитель pnpm перед аргументами пропущен', on.parseArgs(['--per-pr', '--', '--since', '2026-11-10']).since, '2026-11-10');
    const lines = on.perPrLines({ kinds, tied: 3, total: 5, labels: { rows: 9, inWindow: 8, without: 0 } });
    out('SC-AK-2264 — строка вида', lines[0], 'product: 2 sessions, 3 PRs · per PR: Esc 0.33, refused 0.00, approved again 0.67');
    out('SC-AK-2264 — вид без PR', lines[1], 'harness: 1 sessions, 0 PRs · per PR: none');
    out('SC-AK-2264 — строка меток', lines[4], 'labels: 9 rows, 8 in the window, 0 without a record · product: interventions 1.33, wrong 0.33 per PR · harness: none per PR');
    const cliTree = join(process.env.ON_DIR, 'tree');
    mkdirSync(cliTree, { recursive: true });
    spawnSync('git', ['-C', cliTree, 'init', '-q']);
    const dir = join(process.env.ON_DIR, 'pp', on.recordDirOf(cliTree));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'd.jsonl'), `${JSON.stringify(user('ZEBRA пиши дальше', '14T12:00:00'))}\n`);
}
JS

ON="$TESTS/../assets/checks/owner-nudges.mjs"
on_cli() { node "$ON" --root "$ON_DIR" --tree /work/tree "$@" 2>&1; }

report "SC-AK-1541 — командная строка: подталкивания по копиям дерева" \
    "$(on_cli --days 7 --until 2026-11-15)" 'owner nudges per 100 calls: 50.00 (2 nudges, 4 calls)'
report "SC-AK-1543 — набранные сообщения всех копий, повтор записи один раз" \
    "$(on_cli --typed --since 2026-11-01 --until 2026-11-15)" 'owner typed messages: 3 in 2 copies'
report "SC-AK-1543 — запись вне окна не считается" \
    "$(on_cli --typed --days 1 --until 2026-11-13)" 'owner typed messages: 0 in 0 copies'
report "SC-AK-1544 — командная строка: отказы" \
    "$(on_cli --refusals --days 1 --until 2026-11-14)" 'refusals per 100 calls: all 25.00, exit 25.00, base 0.00, new 25.00'
report "SC-AK-1545 — командная строка: тупики" \
    "$(on_cli --deadlocks --days 7 --until 2026-11-15)" 'deadlocks: 0 series of 10+ stop refusals at one state and step, 0 refusals'
node "$ON" --root "$ON_DIR" --tree /work/tree --until 2026-11-15 >/dev/null 2>&1
report "SC-AK-1546 — окно без --days и --since — код 2" "$?" '2'
report "SC-AK-1546 — каталог записей отсутствует — счёт нулевой" \
    "$(node "$ON" --root "$ON_DIR/none" --tree /work/tree --typed --days 1 --until 2026-11-14 2>&1)" 'owner typed messages: 0 in 0 copies'

node "$ON" --root "$ON_DIR" --tree /work/tree --missed >/dev/null 2>&1
report "SC-AK-1553 — --missed без --last — код 2" "$?" '2'
report "SC-AK-1553 — дерево без раскладки движка — пропусков нет" \
    "$(on_cli --missed --last 200)" 'missed stops with open work: 0 of 0 stops in the last 200 calls'

pp_cli() { node "$ON" --root "$ON_DIR/pp" --tree "$ON_DIR/tree" --per-pr --since 2026-11-10 --until 2026-11-14 "$@"; }
PP_OUT="$(pp_cli --extract "$ON_DIR/out.jsonl" 2>&1)"
report "SC-AK-2264 — командная строка: строка разговора" \
    "$(printf '%s\n' "$PP_OUT" | grep '^talk:')" 'talk: 1 sessions, 0 PRs · per PR: none'
report "SC-AK-2264 — в выводе нет текста сообщения" "$(printf '%s\n' "$PP_OUT" | grep -c ZEBRA)" '0'
report "SC-AK-2264 — выгрузка вне дерева несёт текст" "$(grep -c ZEBRA "$ON_DIR/out.jsonl")" '1'
pp_cli --extract "$ON_DIR/tree/out.jsonl" >/dev/null 2>&1
report "SC-AK-2264 — выгрузка в дерево — код 2" "$?" '2'
pp_cli --extract "$ON_DIR/TREE/out.jsonl" >/dev/null 2>&1
report "SC-AK-2264 — выгрузка в дерево другим регистром — код 2" "$?" '2'
ln -s "$ON_DIR/tree" "$ON_DIR/link"
pp_cli --extract "$ON_DIR/link/out.jsonl" >/dev/null 2>&1
report "SC-AK-2264 — выгрузка в дерево через ссылку — код 2" "$?" '2'
ln -s "$ON_DIR/tree/ghost.jsonl" "$ON_DIR/dangling.jsonl"
pp_cli --extract "$ON_DIR/dangling.jsonl" >/dev/null 2>&1
report "SC-AK-2264 — выгрузка через висячую ссылку в дерево — код 2" "$?" '2'
report "SC-AK-2264 — в дереве не появилось файла выгрузки" "$(ls "$ON_DIR/tree" | wc -l | tr -d ' ')" '0'
pp_cli --extract "$ON_DIR/no/such/dir/out.jsonl" >/dev/null 2>&1
report "SC-AK-2264 — выгрузка в несуществующую папку — код 2" "$?" '2'
node "$ON" --root "$ON_DIR/pp" --tree "$ON_DIR/pp" --per-pr --since 2026-11-10 --until 2026-11-14 >/dev/null 2>&1
report "SC-AK-2262 — история дерева не читается — код 2" "$?" '2'
printf 'sid\tts\tcode\nzz\t2026-11-14T10:00:00Z\tOOPS\n' > "$ON_DIR/bad.tsv"
pp_cli --labels "$ON_DIR/bad.tsv" >/dev/null 2>&1
report "SC-AK-2263 — командная строка: неизвестный код — код 2" "$?" '2'
pp_cli --labels "$ON_DIR/none.tsv" >/dev/null 2>&1
report "SC-AK-2263 — командная строка: нет файла меток — код 2" "$?" '2'
pp_cli --labels "$ON_DIR" >/dev/null 2>&1
report "SC-AK-2263 — командная строка: папка вместо файла меток — код 2" "$?" '2'

rm -rf "$ON_DIR"
suite_result "счётчик метрики"
