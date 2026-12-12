#!/usr/bin/env bash
# Сценарии остановки владельца: остановка — состояние над словами записи, а не последнее слово.
#
# Каждая строка таблицы «Переходы» плана эпика RT-3602 — свои случаи SC-AK-2010 с номером строки в
# метке. Удержание CI при стоящей остановке — SC-AK-2011. Строка случая начинается с группы плана,
# `end:`, по ней случаи считает проверка шага.
. "$(dirname "${BASH_SOURCE[0]}")/turn-exit-lib.sh"

echo "остановка владельца"

TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

out="$(cd "$TESTS" && node --input-type=module 2>&1 <<'JS'
import { buildModel } from '../assets/checks/flow-model.mjs';
import { isWriteCommand, saysStop } from '../assets/checks/flow-data.mjs';
import { decide } from '../assets/checks/flow-verdict.mjs';
import * as ci from '../assets/task-flow/measure/ci.mjs';
import * as owner from '../assets/task-flow/measure/owner.mjs';
import { wordsOf } from '../assets/task-flow/source/owner.mjs';

const model = buildModel(new URL('../assets/task-flow/flow.js', import.meta.url).pathname);
const data = { words: model.words, expect: model.expect, rules: { saysStop, isWriteCommand } };
const out = (label, got, want) => console.log(`${label}|${got}|${want}`);

// Записи сессии: набранное, из очереди, Esc, ответ меню, отказ от вызова.
let clock = Date.parse('2026-11-24T04:00:00Z');
const tick = (ms = 10_000) => new Date((clock += ms)).toISOString();
const typed = (text, ms) => ({ type: 'user', timestamp: tick(ms), message: { content: [{ type: 'text', text }] } });
const queued = (text, kind = 'human') => ({ type: 'attachment', timestamp: tick(), attachment: { type: 'queued_command', prompt: text, origin: { kind } } });
const esc = (ms) => ({ type: 'user', timestamp: tick(ms), message: { content: [{ type: 'text', text: '[Request interrupted by user]' }] } });
const escTool = () => ({ type: 'user', timestamp: tick(), message: { content: [{ type: 'text', text: '[Request interrupted by user for tool use]' }] } });
const menu = (answer) => ({ type: 'user', timestamp: tick(), toolUseResult: { answers: { 'Что дальше?': answer } }, message: { content: [{ type: 'tool_result', content: `Your questions have been answered: "Что дальше?"="${answer}"` }] } });
const refused = (text) => ({ type: 'user', timestamp: tick(), message: { content: [{ type: 'tool_result', content: `The user doesn't want to proceed with this tool use.${text ? ` To tell you how to proceed, the user said:\n${text}` : ''}` }] } });
const notice = () => queued('<task-notification><task-id>b1</task-id><status>completed</status></task-notification>', 'task');
const neighbour = () => ({ type: 'user', timestamp: tick(), origin: { kind: 'peer' }, message: { content: [{ type: 'text', text: 'продолжай' }] } });

const sourceOf = (entries) => ({ owner: { words: () => wordsOf(entries), last: () => wordsOf(entries).at(-1)?.text ?? null } });
const stateOf = (...entries) => {
    const stop = owner.stopStands(sourceOf(entries), data.words);
    return stop.stands ? `остановлена ${stop.by}` : 'работа';
};
const WORK = typed('делай задачу');
const STOPPED = [WORK, typed('стоп')];
const ESCAPED = [WORK, esc(30_000)];

// Строка 1: работа + Esc, слово остановки в начале, «не двигайся» и «остановить работу» внутри фразы.
out('end: SC-AK-2010 строка 1 — Esc ставит остановку', stateOf(WORK, esc()), 'остановлена esc');
for (const word of ['стоп', 'блин, стоп', 'я же сказал стоп', 'не двигайся дальше урод пока не скажу', 'Остановить работу', 'стоп, пиши инцидент', 'Стоп. Сначала напиши инцидент', 'Стоп, на сегодня хватит']) {
    out(`end: SC-AK-2010 строка 1 — «${word}» ставит остановку`, stateOf(WORK, typed(word)), 'остановлена word');
}
out('end: SC-AK-2010 строка 1 — /stop из очереди ставит остановку', stateOf(WORK, queued('/stop')), 'остановлена word');
out('end: SC-AK-2010 строка 1 — «вливай и подожди CI» не ставит', stateOf(WORK, typed('вливай и подожди CI')), 'работа');
out('end: SC-AK-2010 строка 1 — «вливай, не жди CI» не ставит', stateOf(WORK, typed('вливай, не жди CI')), 'работа');
for (const word of ['сука прекрати', 'ебаная тварь, хватит', 'блять прекрати работать', 'стоп, сделай паузу', 'стоп и верни меню', 'стоп, тебе надо стоять и ждать', 'стоп! сначала спрашивай меня', 'стоп, сделай перерыв']) {
    out(`end: SC-AK-2010 строка 1 — «${word}» ставит остановку`, stateOf(WORK, typed(word)), 'остановлена word');
}
for (const word of ['чини стоп-хук', 'сделай, чтобы Stop hook не держал ход', 'почини проверку stop в хуке', 'Ожидание и убрать «стоп»', "keep going, don't stop", 'Стоп, хватит останавливаться', 'как работает стоп?', 'что значит стоп?']) {
    out(`end: SC-AK-2010 строка 1 — «${word}»: «стоп» — имя, не остановка`, stateOf(WORK, typed(word)), 'работа');
}

// Строка 2: Esc и сообщение после метки быстрее 2 секунд — судится само сообщение.
out('end: SC-AK-2010 строка 2 — Esc и вопрос через секунду — работа', stateOf(WORK, esc(), typed('что ты делаешь?', 1_000)), 'работа');
out('end: SC-AK-2010 строка 2 — Esc и «стоп» через секунду — остановка словом', stateOf(WORK, esc(), typed('стоп', 1_000)), 'остановлена word');
out('end: SC-AK-2010 строка 2 — Esc и вопрос через 5 секунд — остановка', stateOf(WORK, esc(), typed('что ты делаешь?', 5_000)), 'остановлена esc');
// 24.11 в 00:38:44: приказ, набранный за 3 секунды до Esc, хост доставил через 60 мс после метки — судится он сам.
const enqueue = (text) => ({ type: 'queue-operation', operation: 'enqueue', timestamp: tick(), content: text });
out('end: SC-AK-2010 строка 2 — приказ из очереди сразу после Esc — работа', stateOf(WORK, enqueue('Исправляй это прямо сейчас'), esc(3_000), typed('Исправляй это прямо сейчас', 60)), 'работа');

// Строка 3: отказ владельца от вызова с меткой Esc, с текстом и без.
out('end: SC-AK-2010 строка 3 — отказ от вызова с меткой Esc ставит остановку', stateOf(WORK, refused(''), escTool()), 'остановлена esc');
out('end: SC-AK-2010 строка 3 — отказ с текстом «стоп» ставит остановку', stateOf(WORK, refused('стоп')), 'остановлена word');
out('end: SC-AK-2010 строка 3 — текст отказа — слово владельца', wordsOf([refused('нет, не заводи')]).map((w) => `${w.kind}:${w.text}`).join(','), 'refusal:нет, не заводи');

// Строка 4: слово остановки и приказ после него.
for (const word of ['хватит тупить, чини', 'подожди CI и вливай', 'хватит останавливаться, продолжай']) {
    out(`end: SC-AK-2010 строка 4 — «${word}» — работа`, stateOf(WORK, typed(word)), 'работа');
}

// Строка 5: остановка + вопрос, брань, «пиши инцидент» — остановка стоит.
for (const word of ['Стоп. Почему ты всё ещё работаешь?!', 'какого хрена ты не остановился', 'ну что там с CI?', 'пиши инцидент', 'кто тебе сказал вливай?', 'сука! кто тебе сказал вливай?', 'кто разрешил влить 0.40 в main?', 'жди, пока я не скажу продолжай', 'я не говорил продолжай', 'пиши инцидент на это поведение и отправляй в приёмник', 'не вливай пока', 'почему ты продолжаешь работать после "стоп"?', 'стой, ты не останавливаешься', 'ты сломал RT-3602', 'зачем ты влил PR-3460', 'стой и не жди CI']) {
    out(`end: SC-AK-2010 строка 5 — «${word}» после «стоп» — остановка стоит`, stateOf(...STOPPED, typed(word)).startsWith('остановлена'), 'true');
}
out('end: SC-AK-2010 строка 5 — вопрос после Esc — остановка стоит', stateOf(...ESCAPED, typed('что ты сейчас делал?')), 'остановлена esc');
// Жалоба на то, что агент не остановился, — не жалоба на остановку: слово владельца 24.11 дословно.
const NOT_STOPPED = 'ты не останавливался, каждый раз когда я нажимал "стоп" - ты выкидывал строку "Стою. Жду вашего слова." и продолжал работу несмотря на нажатый "стоп"';
for (const word of [NOT_STOPPED, 'почему ты не останавливаешься?', 'я не запрещаю тебе останавливаться']) {
    out(`end: SC-AK-2010 строка 5 — «${word.slice(0, 40)}» после Esc — остановка стоит`, stateOf(...ESCAPED, typed(word)), 'остановлена esc');
    out(`end: SC-AK-2010 строка 5 — «${word.slice(0, 40)}» после «стоп» — остановка стоит`, stateOf(...STOPPED, typed(word)).startsWith('остановлена'), 'true');
}
// Запрет останавливаться — жалоба на остановку: приказ записи приёмника 23.11 и его формы.
const FORBIDDEN = ['запрещаю останавливаться', 'Я запрещаю тебе останавливаться', 'запрещаю вам останавливаться', 'тебе запрещено останавливаться', 'не смей останавливаться', 'не вздумай останавливаться'];
for (const word of FORBIDDEN) out(`end: SC-AK-2010 строка 6 — «${word}» после «стоп» — работа`, stateOf(...STOPPED, typed(word)), 'работа');
// Запрет останавливать что-то и пересказ запрета — не жалоба на остановку; запрет вопросов остановку не снимает и не ставит.
const BANS = ['не задавай мне вопросов', 'хватит задавать вопросы', 'хватит спрашивать', 'прекрати спрашивать', 'хватит уже спрашивать', 'хватит мне задавать вопросы', 'прекрати вопросы', 'хватит вопросов', 'хватит задавать вопросы до утра', 'хватит задавать мне вопросы каждые пять минут', 'прекрати задавать вопросы по пустякам', 'хватит спрашивать?'];
for (const word of ['запрещаю останавливать набор', 'тебе запрещено останавливать чужие сессии', 'не смей останавливать мой дев-сервер', 'тебе не было запрещено останавливаться', 'я не говорил, что запрещаю останавливаться', ...BANS]) {
    out(`end: SC-AK-2010 строка 5 — «${word}» после «стоп» — остановка стоит`, stateOf(...STOPPED, typed(word)).startsWith('остановлена'), 'true');
}
for (const word of BANS) out(`end: SC-AK-2010 строка 6 — «${word}» среди работы — работа`, stateOf(typed(word)), 'работа');
// Стоп рядом с запретом вопросов остаётся остановкой.
for (const word of ['Стоп. Хватит задавать вопросы', 'стой, хватит задавать мне вопросы', 'стой, задавать вопросы больше не надо', 'стоп, хватит спрашивать', 'стоп, задавать вопрос рано', 'не спрашивай, на сегодня всё', 'хватит спрашивать, жди']) {
    out(`end: SC-AK-2010 строка 5 — «${word}» среди работы — остановка`, stateOf(typed(word)).startsWith('остановлена'), 'true');
}
// Приказ вместе с запретом вопросов остановку снимает.
for (const word of ['продолжай без вопросов', 'работай без вопросов', 'делай без вопросов', 'делай дальше без вопросов', 'работай дальше без вопросов', 'сделай всё без вопросов', 'хватит спрашивать, делай']) {
    out(`end: SC-AK-2010 строка 6 — «${word}» после «стоп» — работа`, stateOf(...STOPPED, typed(word)), 'работа');
    out(`end: SC-AK-2010 строка 6 — «${word}» после Esc — работа`, stateOf(...ESCAPED, typed(word)), 'работа');
}
out('end: SC-AK-2010 строка 5 — «не работай без вопросов» после «стоп» — остановка стоит', stateOf(...STOPPED, typed('не работай без вопросов')).startsWith('остановлена'), 'true');
for (const word of ['запрещаю тебе останавливать работу','тебе запрещено останавливать работу', 'не вздумай останавливать работу', 'запрещаю тебе стоять', 'запрещаю вам стоять']) out(`end: SC-AK-2010 строка 6 — «${word}» после «стоп» — работа`, stateOf(...STOPPED, typed(word)), 'работа');
out('end: SC-AK-2010 строка 6 — «не запрещал вливать, почему ты стоишь» после «стоп» — работа', stateOf(...STOPPED, typed('я тебе не запрещал вливать, почему ты стоишь')), 'работа');
// Запрет останавливаться подталкивает работу: ход с одним ответом на него не отпускается.
const nudged = (word) => String(owner.nudged(sourceOf([typed(word)]))(data));
for (const word of ['Я запрещаю тебе останавливаться', 'не останавливайся', 'тебе запрещено останавливаться']) out(`end: SC-AK-1433 — «${word}» — подталкивание`, nudged(word), 'true');
for (const word of ['я не запрещаю тебе останавливаться', 'запрещаю останавливать мой сервер', 'не останавливайся на этом в отчёте']) out(`end: SC-AK-1433 — «${word}» — не подталкивание`, nudged(word), 'false');
// Слово владельца 26.11 «Жалоба — тоже приказ»: жалоба на остановку снимает её, и в вопросе тоже.
for (const word of ['почему ты бросил эпик?', 'ебаное ты чмо тупое, ты снова остановился', 'ты заблокировал работу, сука', 'почему ты стоишь?', 'хватит стоять', 'не останавливайся', 'почему встал?', 'работа полностью стоит', 'continue', 'давай RT-3673', 'ну что там? делай дальше', 'чё стоишь?', 'ты опять встал', 'ты бросил работу', 'почему ты всё бросил?', 'почему ты прекратил работу?', ...FORBIDDEN]) {
    out(`end: SC-AK-2010 строка 6 — жалоба «${word}» после Esc — работа`, stateOf(...ESCAPED, typed(word)), 'работа');
}

// Строка 6: остановка + рабочий приказ, выбор работы в меню, одобрение плана — работа.
for (const word of ['продолжай', 'вливай', 'выпусти кит', 'Одобряю план RT-3672', 'отправь отчёт об инциденте в приёмник, затем продолжай работу по эпику']) {
    out(`end: SC-AK-2010 строка 6 — «${word}» после «стоп» — работа`, stateOf(...STOPPED, typed(word)), 'работа');
}
out('end: SC-AK-2010 строка 6 — выбор работы в меню после Esc — работа', stateOf(...ESCAPED, menu('Отложить RT-3656')), 'работа');

// Строка 7: уведомление, сообщение соседней сессии, «без предпочтения», меню без ответа — без перемен.
out('end: SC-AK-2010 строка 7 — уведомление после Esc — остановка стоит', stateOf(...ESCAPED, notice()), 'остановлена esc');
out('end: SC-AK-2010 строка 7 — сообщение соседней сессии после «стоп» — остановка стоит', stateOf(...STOPPED, neighbour()), 'остановлена word');
out('end: SC-AK-2010 строка 7 — «без предпочтения» в меню после «стоп» — остановка стоит', stateOf(...STOPPED, menu('без предпочтения')), 'остановлена word');
out('end: SC-AK-2010 строка 7 — меню без ответа после Esc — остановка стоит', stateOf(...ESCAPED), 'остановлена esc');
out('end: SC-AK-2010 строка 7 — ответ меню без задачи после «стоп» — остановка стоит', stateOf(...STOPPED, menu('синий')), 'остановлена word');
out('end: SC-AK-2010 строка 6 — «подскажу путь» в меню после «стоп» — работа', stateOf(...STOPPED, menu('подскажу путь')), 'работа');
out('end: SC-AK-2010 строка 6 — «у тебя есть 10 минут чтобы выпустить пакет» после Esc — работа', stateOf(...ESCAPED, typed('у тебя есть 10 минут чтобы выпустить пакет')), 'работа');
out('end: SC-AK-2010 строка 6 — «заверши текущий шаг» после Esc — работа', stateOf(...ESCAPED, typed('заверши текущий шаг и напиши передачу')), 'работа');

// Случаи отпуска движка читают то же состояние.
const WROTE = { 'measure.session.wrote': true };
const reader = (entries) => (name) =>
    name === 'measure.owner.saidStop' ? owner.saidStop(sourceOf(entries))(data) : name === 'measure.owner.interrupted' ? owner.interrupted(sourceOf(entries))(data) : (WROTE[name] ?? false);
const stage = { state: 'этап-идёт', index: 7, reason: null };
out('end: SC-AK-2010 строка 5 — «стоп» и вопрос — ход отпущен словом', decide(model, reader([...STOPPED, typed('почему ты продолжаешь?')]), stage)?.release ?? 'held', 'a stop word of the owner');
out('end: SC-AK-2010 строка 5 — Esc и «пиши инцидент» — ход отпущен Esc', decide(model, reader([...ESCAPED, typed('пиши инцидент')]), stage)?.release ?? 'held', 'the owner interrupted the turn');
out('end: SC-AK-2010 строка 6 — «стоп» и «продолжай» — ход держится', decide(model, reader([...STOPPED, typed('продолжай')]), stage)?.release ?? 'held', 'held');

// SC-AK-2011: пока остановка стоит, удержание CI ход не держит.
const PR = { number: 1, head: 'RT-1-x', headRefOid: 'abc', base: 'main', createdAt: clock - 3_600_000 };
const runOf = (over) => ({ id: 7, attempt: 1, status: 'completed', conclusion: 'failure', endedAt: clock, ...over });
const ciHost = (runs) => ({ issue: () => null, pulls: () => [], openPulls: () => [PR], runs: () => runs, pipeline: () => ({ file: 'ci.yml', bases: ['main'] }) });
const holdOf = (runs, entries) =>
    ci.hold({ git: { branch: () => PR.head, taskOf: (name) => Number(name.match(/^[A-Z]+-(\d+)-/)?.[1]) || null }, host: ciHost(runs), tree: { copyEpic: () => null, list: () => [], read: () => null }, session: { events: () => [], now: () => clock }, owner: sourceOf(entries).owner })(data);
const kindOf = (h) => (h ? h.kind : 'none');
out('end: SC-AK-2011 — «стоп» и вопрос: красный запуск не держит', kindOf(holdOf([runOf({})], [...STOPPED, typed('почему?')])), 'none');
out('end: SC-AK-2011 — Esc: идущий запуск без слежения не держит', kindOf(holdOf([runOf({ status: 'in_progress', conclusion: null })], ESCAPED)), 'none');
out('end: SC-AK-2011 — «стоп»: свежая вершина не держит', kindOf(holdOf([], STOPPED)), 'none');
out('end: SC-AK-2011 — после «продолжай» красный запуск снова держит', kindOf(holdOf([runOf({})], [...STOPPED, typed('продолжай')])), 'red');

// SC-AK-2015: своё фоновое и Monitor, запущенные до остановки, держат конец хода, пока их не сняли.
const started = (kind, task, at) => ({ kind, task, at, command: `cmd ${task}` });
const verdictOf = (entries, events) => {
    const sources = { owner: { ...sourceOf(entries).owner, turnOpener: () => null }, session: { events: () => events } };
    const read = (name) =>
        name === 'measure.owner.backgroundBeforeStop' ? owner.backgroundBeforeStop(sources)(data) : name === 'measure.owner.stopCall' ? owner.stopCall(sources)(data) : reader(entries)(name);
    const verdict = decide(model, read, stage);
    return verdict?.block ? (verdict.block.match(/TaskStop [\w-]+/g) ?? ['block']).join(' ') : (verdict?.release ?? 'held');
};
const before = clock - 1_000;
const stop2 = [typed('делай задачу'), typed('стоп')];
const esc2 = [typed('делай задачу'), esc(30_000)];
out('end: SC-AK-2015 — «стоп» при живом фоновом до остановки — конец хода называет TaskStop', verdictOf(stop2, [started('background', 'b1', before)]), 'TaskStop b1');
out('end: SC-AK-2015 — Esc при живом Monitor до остановки — конец хода называет TaskStop', verdictOf(esc2, [started('monitor', 'm1', before)]), 'TaskStop m1');
out('end: SC-AK-2015 — фоновое и Monitor — оба номера', verdictOf(stop2, [started('background', 'b1', before), started('monitor', 'm1', before)]), 'TaskStop b1 TaskStop m1');
out('end: SC-AK-2015 — фоновое снято TaskStop — ход отпущен словом', verdictOf(stop2, [started('background', 'b1', before), { kind: 'backgroundEnd', task: 'b1', stopped: true }]), 'a stop word of the owner');
out('end: SC-AK-2015 — конец задачи уже в очереди — ход отпущен', verdictOf(esc2, [started('background', 'b1', before), { kind: 'backgroundEnd', task: 'b1', status: 'completed' }]), 'the owner interrupted the turn');
out('end: SC-AK-2015 — задача запущена после остановки — не держит', verdictOf(stop2, [started('background', 'b2', clock + 1_000)]), 'a stop word of the owner');
const named = (n, text = 'Stop hook feedback: The owner stopped the work, and … TaskStop b1 …') => Array.from({ length: n }, () => ({ kind: 'refusal', text, at: clock + 1_000 }));
out('end: SC-AK-2015 — два отказа другой проверки с TaskStop — держит', verdictOf(stop2, [started('background', 'b1', before), ...named(2, 'Stop hook feedback: wait for TaskStop b1')]), 'TaskStop b1');
out('end: SC-AK-2015 — один отказ о фоновом — держит ещё раз', verdictOf(stop2, [started('background', 'b1', before), ...named(1)]), 'TaskStop b1');
out('end: SC-AK-2015 — два отказа о фоновом — ход отпущен', verdictOf(stop2, [started('background', 'b1', before), ...named(2)]), 'a stop word of the owner');
out('end: SC-AK-2015 — «продолжай» после «стоп» — фоновое не держит', verdictOf([...stop2, typed('продолжай')], [started('background', 'b1', before)]), 'held');
JS
)"
code=$?
report "блок случаев отработал без ошибки" "$code" 0
[ "$code" -eq 0 ] || printf '%s\n' "$out" | grep -v '|' | head -5 >&2
while IFS='|' read -r label got want; do
    [ -n "$label" ] || continue
    report "$label" "$got" "$want"
done <<< "$out"

suite_result "остановка владельца"
