#!/usr/bin/env bash
# Сценарии автономной сессии через хук: до границы «Автономно до:» новейшего списка к утру вместо
# меню владельцу названо умолчание. Чтение границы и слова умолчания стоят в
# `turn-exit-guard.test.sh`. Файл подключается оттуда и берёт его обвязку; бегун пакета зовёт его и
# сам по себе — тогда обвязку он поднимает сам.
if [ -z "${TESTS:-}" ]; then
    . "$(dirname "${BASH_SOURCE[0]}")/turn-exit-lib.sh"
    TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    TE_NIGHT_ALONE=1
    echo "автономная сессия"
    git -C "$REPO" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m 'основание' >/dev/null 2>&1
fi

# Граница — местное время: под UTC случай ловит чтение как UTC.
night_local="$(cd "$TESTS" && TZ=Asia/Vladivostok node --input-type=module 2>&1 <<'JS'
import { boundary } from '../assets/task-flow/measure/night.mjs';
const at = (hour) => new Date(2026, 10, 24, hour, 0);
const list = 'Автономно до: 2026-11-24T08:00\n';
console.log(`${boundary(list, at(7))} ${boundary(list, at(9))}`);
JS
)"
report "menu: SC-AK-1930 — граница читается местным временем" "$night_local" "2026-11-24T08:00 null"

# Простой после отказа движка: граница берётся из новейшего списка к утру.
engine_refused() { jq -c -n '{type:"user",message:{content:"Stop hook feedback:\nBLOCKED by turn-exit-guard: сценарий не кончен"}}'; }
IDLE="$(input_stop "$(transcript "$(say 'делай')" "$(edited)" "$(engine_refused)")")"
MENU="The one move is the owner's menu:"
HANDOFF="$REPO/.claude/handoff"
mkdir -p "$HANDOFF"
night_list() { printf '# Список к утру\n\nАвтономно до: %s\n' "$2" > "$1/$3-ночь.md"; }
expect_reason "menu: SC-AK-1930 — без списка к утру простой зовёт меню" "$IDLE" "$MENU"
night_list "$HANDOFF" 2001-01-02T08:00 2001-01-01
expect_reason "menu: SC-AK-1930 — прошедшая граница зовёт меню и через хук" "$IDLE" "$MENU"
night_list "$HANDOFF" 2199-01-02T08:00 2198-01-01
expect_reason "menu: SC-AK-1930 — граница впереди даёт умолчание через хук" "$IDLE" 'An autonomous session does not ask the owner before its boundary, 2199-01-02T08:00'
expect_reason "menu: SC-AK-1930 — умолчание называет новейший список" "$IDLE" '.claude/handoff/2198-01-01-ночь.md'
night_list "$HANDOFF" 2001-01-02T08:00 2199-01-01
expect_reason "menu: SC-AK-1930 — старый список с границей впереди не ночь" "$IDLE" "$MENU"
rm -f "$HANDOFF/2199-01-01-ночь.md"
mkdir "$HANDOFF/2199-01-02-ночь.md"
expect_reason "menu: SC-AK-1930 — нечитаемый список зовёт меню, а не роняет движок" "$IDLE" "$MENU"
rm -rf "$HANDOFF"
ELSEWHERE="$(mktemp -d)"
night_list "$ELSEWHERE" 2199-01-02T08:00 2198-01-01
RT_HANDOFF_DIR="$ELSEWHERE" expect_reason "menu: SC-AK-1930 — каталог списка из окружения, абсолютный тоже" "$IDLE" 'An autonomous session does not ask the owner'
rm -rf "$ELSEWHERE"
# Каталог списка из профиля дерева: профиль присваивает его без `export`, проверка отдаёт его движку сама.
ELSEWHERE="$(mktemp -d)"
night_list "$ELSEWHERE" 2199-01-02T08:00 2198-01-01
mkdir -p "$REPO/.claude/rt-kit"
printf 'RT_HANDOFF_DIR=%q\n' "$ELSEWHERE" > "$REPO/.claude/rt-kit/project.sh"
case "$(printf '%s' "$IDLE" | env -u RT_HANDOFF_DIR CLAUDE_PROJECT_DIR="$REPO" "$HOOKS/turn-exit-guard.sh" 2>/dev/null | jq -r '.reason // ""' 2>/dev/null)" in
    *'An autonomous session does not ask the owner'*) got='без меню' ;;
    *) got=меню ;;
esac
report "menu: SC-AK-2039 — свой каталог из профиля" "$got" 'без меню'
rm -rf "$ELSEWHERE" "$REPO/.claude/rt-kit/project.sh"

# Ночь по словам над настоящими источниками: список в каталоге передачи и запись разговора. «без меню» —
# измеритель называет ночь, «меню» — день.
night_cases="$(cd "$TESTS" && node --input-type=module 2>&1 <<'JS'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildModel } from '../assets/checks/flow-model.mjs';
import { current } from '../assets/task-flow/measure/night.mjs';
import * as nightSource from '../assets/task-flow/source/night.mjs';
import * as ownerSource from '../assets/task-flow/source/owner.mjs';

const ORDER = 'работай далее без остановок';
const { words } = buildModel(new URL('../assets/task-flow/flow.js', import.meta.url).pathname);
const list = (...head) => `# Список к утру\n\n${head.join('\n')}\n`;
const quoted = (quote = ORDER) => list(`Граница: до слова владельца — «${quote}».`);
const typed = (text) => ({ type: 'user', message: { content: [{ type: 'text', text }] } });
const queued = (content) => ({ type: 'queue-operation', operation: 'enqueue', content });
const answer = (text) => ({ type: 'user', toolUseResult: { answers: { q: text } }, message: { content: [{ type: 'tool_result', content: `The user answered: "q"="${text}"` }] } });
const refused = (text) => ({ type: 'user', message: { content: [{ type: 'tool_result', content: `The user doesn't want to proceed with this tool use. The tool use was rejected. To tell you how to proceed, the user said:\n${text}` }] } });
const silent = [{ type: 'assistant', message: { content: [{ type: 'text', text: 'дальше' }] } }];
const said = typed(ORDER);

const home = mkdtempSync(join(tmpdir(), 'night-'));
process.env.CLAUDE_PROJECT_DIR = home;
delete process.env.RT_HANDOFF_DIR;
const run = (name, want, lists, record = [said]) => {
    rmSync(join(home, '.claude'), { recursive: true, force: true });
    mkdirSync(join(home, '.claude/handoff'), { recursive: true });
    [lists].flat().filter(Boolean).forEach((text, index) => writeFileSync(join(home, `.claude/handoff/2198-01-0${index + 1}-ночь.md`), text));
    process.env.RT_FLOW_TRANSCRIPT = join(home, 'record.jsonl');
    rmSync(process.env.RT_FLOW_TRANSCRIPT, { force: true });
    if (record) writeFileSync(process.env.RT_FLOW_TRANSCRIPT, record.map((entry) => JSON.stringify(entry)).join('\n'));
    const got = current({ night: nightSource.open(), owner: ownerSource.open() })({ words }) ? 'без меню' : 'меню';
    console.log(`menu: SC-AK-2039 — ${name}|${got}|${want}`);
};

run('приказ хвостом', 'без меню', quoted(), [typed('отчёт готов? Дальше работай далее без остановок в режиме ночи')]);
run('цитата на три строки', 'без меню', list('Граница: до слова — «работай', 'далее без', 'остановок».'));
run('регистр цитаты', 'без меню', quoted('Работай Далее без остановок'));
run('первая из двух цитат', 'без меню', list(`Граница: «${ORDER}», а не «хватит»`));
run('слов нет', 'без меню', quoted(), silent);
run('приказ в очереди', 'без меню', quoted(), [typed('привет'), queued(ORDER)]);
run('приказ ответом окна', 'без меню', quoted(), [typed('привет'), answer(ORDER)]);
run('приказ набран в отказе', 'без меню', quoted(), [typed('привет'), refused(ORDER)]);
run('событие проверки в очереди', 'без меню', quoted(), [said, queued('<ci-monitor-event>run failed</ci-monitor-event>')]);
run('письмо соседней сессии в очереди', 'без меню', quoted(), [said, queued('<cross-session-message from="x">готово</cross-session-message>')]);
run('перезапуск приложения в очереди', 'без меню', quoted(), [said, queued('The app was quit while you were working. Please continue from where you left off.')]);
run('простой соседней сессии в очереди', 'без меню', quoted(), [said, queued('[Cross-session idle notice] "Выпуск" is idle now')]);
run('поручение другой сессии набранным', 'без меню', quoted(), [said, typed('Task (from the session that started this one): проверь')]);
run('письмо напарника в очереди', 'без меню', quoted(), [said, queued('<teammate-message from="x">готово</teammate-message>')]);
const LONG = 'Бери эпик.\n\nГлавное: работай «без остановок» до конца';
run('цитата с пустой строкой и полем внутри', 'без меню', quoted(LONG), [typed(LONG)]);
run('список с переносами CRLF', 'без меню', list('Граница: до слова владельца —', `«${ORDER}»`).replaceAll('\n', '\r\n'));
run('кусок вложенной цитаты', 'меню', quoted('делай «эпик «ночь» целиком» до утра'), [typed('эпик «ночь» целиком брось')]);
run('приказ внутри слова', 'меню', quoted('да'), [typed('когда это кончится?')]);
run('цитата не закрыта', 'меню', list(`Граница: «${ORDER}`));
run('приказ началом слова', 'меню', quoted('да'), [typed('дата какая?')]);
run('вложенная цитата читается до своей кавычки', 'меню', quoted('делай «эпик» целиком'), [typed('делай «эпик» брось')]);
const HUGE = 'иди '.repeat(9000).trim();
run('приказ длиннее предела шаблона', 'без меню', quoted(HUGE), [typed(HUGE)]);
run('только поручение другой сессии', 'без меню', quoted(), [typed('Task (from the session that started this one): проверь')]);
run('команда в очереди', 'меню', quoted(), [said, queued('/compact')]);
run('записи нет', 'меню', quoted(), null);
run('второе сообщение', 'меню', quoted(), [said, typed('что лежит в ветке?')]);
run('слово в очереди', 'меню', quoted(), [said, queued('подожди, посмотрю')]);
run('жалоба после приказа', 'без меню', quoted(), [said, typed('почему ты стоишь?')]);
run('две жалобы после приказа', 'без меню', quoted(), [said, typed('чего ты ждёшь?'), queued('хватит спрашивать')]);
run('приказ с жалобой внутри', 'без меню', quoted('не останавливайся до утра'), [typed('не останавливайся до утра')]);
run('жалоба после чужого сообщения', 'меню', quoted(), [said, typed('что лежит в ветке?'), typed('почему ты стоишь?')]);
run('не запрещаю после приказа', 'меню', quoted(), [said, typed('я не запрещаю тебе останавливаться')]);
run('одни жалобы без приказа', 'меню', quoted(), [typed('почему ты стоишь?')]);
run('жалоба и стоп одним сообщением', 'меню', quoted(), [said, typed('хватит спрашивать, стоп')]);
const BANS = ['не задавай мне вопросов', 'не задавайте лишних вопросов', 'хватит задавать вопросы', 'прекрати задавать мне вопросы', 'не спрашивай меня', 'перестань спрашивать', 'запрещаю тебе задавать вопросы', 'работай без вопросов', 'без вопросов',
    'хватит уже спрашивать', 'хватит задавать одни и те же вопросы', 'прекрати вопросы', 'вопросов не задавай', 'никаких вопросов', 'не надо меня спрашивать', 'не смей задавать мне вопросы', 'тебе запрещено задавать вопросы', 'работай дальше без вопросов', 'не задавай мне вопросов, просто работай',
    'не задавай мне вопросов до утра', 'не задавай мне вопросов пожалуйста', 'не задавай вопросов сегодня', 'не задавай мне вопросов я сплю', 'не задавай мне вопросов 🙏', 'не задавай вопросов - работай', 'не спрашивай ничего', 'не спрашивай меня ночью', 'хватит спрашивать работай', 'хватит спрашивать каждые пять минут', 'хватит спрашивать?', 'хватит задавать вопросы до утра', 'прекрати задавать вопросы по пустякам', 'не спрашивай у меня разрешения'];
for (const ban of BANS) run(`запрет вопросов «${ban}»`, 'без меню', quoted(), [said, typed(ban)]);
// Стоп рядом с запретом, пересказ, вопрос о запрете, цитата и «спрашивать» о другом ночь не держат.
const NOT_BANS = ['стой, не задавай вопросов', 'Стоп. Хватит задавать вопросы', 'стоп, хватит спрашивать', 'не спрашивай, на сегодня всё', 'хватит спрашивать, жди', 'я не запрещаю тебе задавать вопросы', 'не задавай стили в шаблоне',
    'не задавай шрифт для вопросов', 'не спрашивай базу в цикле', 'прекрати спрашивать базу в цикле', 'хватит спрашивать API дважды', 'не спрашивай у приёмника', 'кто тебе сказал: не спрашивай?', 'без вопросов это не работает','убери фразу «не задавай вопросов»', 'что значит не спрашивай?', 'я не говорил не задавай вопросов', 'без вопросов, согласен', 'хватит ждать и спрашивать, стоп'];
for (const word of NOT_BANS) run(`не запрет «${word}»`, 'меню', quoted(), [said, typed(word)]);
run('запрет вопросов без приказа', 'меню', quoted(), [typed('не задавай мне вопросов')]);
run('ответ окном без приказа', 'меню', quoted(), [said, answer('да')]);
run('слово набрано в отказе', 'меню', quoted(), [said, refused('не так')]);
run('граница без цитаты', 'меню', list('Граница: до утра'));
run('пустая цитата', 'меню', list('Граница: «»'));
run('цитата другой строки', 'меню', list('Граница: до утра', `Разрешено: «${ORDER}»`));
run('цитата за пустой строкой', 'меню', list('Граница: до утра', '', `«${ORDER}»`));
run('граница после таблицы', 'меню', list('| Работа |', '| --- |', `Граница: «${ORDER}»`));
run('прошедшая граница с цитатой', 'меню', quoted() + 'Автономно до: 2001-01-02T08:00\n');
run('нечитаемая граница с цитатой', 'меню', quoted() + 'Автономно до: 8 утра\n');
run('новейший список дневной', 'меню', [quoted(), list('Граница: до утра')]);
run('списка нет', 'меню', null);
rmSync(home, { recursive: true, force: true });
JS
)"
report "menu: SC-AK-2039 — случаи прочитаны" "$(printf '%s\n' "$night_cases" | grep -c '^menu: SC-AK-2039')" "98"
while IFS='|' read -r label got want; do
    [ -n "$want" ] || continue
    report "$label" "$got" "$want"
done <<< "$night_cases"

# Строка конца работы через хук: отказ с умолчанием называет её, а ночь с ней последней отпускает ход.
mkdir -p "$HANDOFF"
ORDER='работай далее без остановок'
NIGHT_IDLE="$(input_stop "$(transcript "$(say "$ORDER")" "$(edited)" "$(engine_refused)")")"
night_end() { printf '# Список к утру\n\n%b' "$1" > "$HANDOFF/2198-01-01-ночь.md"; }
engine_failures() { local count; count="$(grep -c 'движок упал' "$REPO/.git/rt-kit/turn-exit.log" 2>/dev/null)"; echo "${count:-0}"; }
# Пустой ответ даёт и упавший движок: отпуск считается, когда журнал не прибавил строки о нём.
night_stop() {
    local got=держит failed
    failed="$(engine_failures)"
    [ -n "$(printf '%s' "${3:-$NIGHT_IDLE}" | "$HOOKS/turn-exit-guard.sh" 2>/dev/null)" ] || got=отпущен
    [ "$(engine_failures)" = "$failed" ] || got='движок упал'
    report "menu: SC-AK-2040 — $1" "$got" "$2"
}
BY_WORDS="Граница: до слова владельца — «${ORDER}».\n\n"
ENDED='Работа ночи кончилась: очередь пуста.\n'
night_end "${BY_WORDS}${ENDED}"
night_stop 'ночь по словам, строка последней' отпущен
night_end "Автономно до: 2199-01-02T08:00\n\n${ENDED}"
night_stop 'ночь с границей, строка последней' отпущен
night_end "${BY_WORDS}| Работа |\n| --- |\n| RT-1 |\n\n${ENDED}\n\n"
night_stop 'строка после таблицы' отпущен
night_end "$BY_WORDS"
night_stop 'без строки' держит
case "$(printf '%s' "$NIGHT_IDLE" | "$HOOKS/turn-exit-guard.sh" 2>/dev/null | jq -r '.reason // ""' 2>/dev/null)" in
    *"holds its order «${ORDER}»"*'opens with «Работа ночи кончилась»'*) named=названа ;;
    *) named='не названа' ;;
esac
report "menu: SC-AK-2040 — отказ называет строку" "$named" названа
night_end "${BY_WORDS}${ENDED}Осталось: ничего\n"
night_stop 'строка не последняя' держит
night_end "${BY_WORDS}${ENDED}"
night_stop 'жалоба после строки конца' держит "$(input_stop "$(transcript "$(say "$ORDER")" "$(say 'почему ты стоишь?')" "$(edited)" "$(engine_refused)")")"
night_end "Автономно до: 2001-01-02T08:00\n\n${ENDED}"
night_stop 'днём' держит
# Дерево убрало измеритель ночи надстройкой: проверка держит ход, а не падает.
mkdir -p "$REPO/.claude/rt-kit/overrides/task-flow"
printf "({ release: { nightOver: null, reason: 'без ночи' }, measure: { night: null, reason: 'без ночи' } });\n" > "$REPO/.claude/rt-kit/overrides/task-flow/flow.js"
night_end "${BY_WORDS}${ENDED}"
night_stop 'измеритель убран надстройкой' держит
rm -rf "$REPO/.claude/rt-kit/overrides"

# Отказ конца хода ночью не велит задавать вопросы и не зовёт владельца; днём он прежний.
reason_of() { printf '%s' "$1" | "$HOOKS/turn-exit-guard.sh" 2>/dev/null | jq -r '.reason // ""' 2>/dev/null; }
night_says() { grep -qF -- "$1" <<<"$night_reason" && echo да || echo нет; }
night_case() { report "menu: SC-AK-2055 — $1" "$2" "$3"; }
FIRST="$(input_stop "$(transcript "$(say "$ORDER")" "$(edited)")")"
night_end "$BY_WORDS"
night_reason="$(reason_of "$FIRST")"
night_case 'первый отказ ночью без вопроса' "$(night_says 'then ask the questions') $(night_says 'each question goes as a line into the morning list')" 'нет да'
night_case 'хвост отказа не зовёт владельца' "$(night_says 'wait for their word') $(night_says 'bring the owner') $(night_says 'nothing is asked of the owner before morning')" 'нет нет да'
night_case 'названо, куда идёт ждущее владельца' "$(night_says 'goes as a line into the morning list `.claude/handoff/2198-01-01-ночь.md`')" да
night_case 'внешний шаг ждёт в списке' "$(night_says 'an outside step the line «Разрешено:» does not name waits there too')" да
night_reason="$(reason_of "$(input_stop "$(transcript "$(edited)")")")"
night_case 'в ночи по словам без слов хвост ночной' "$(night_says 'wait for their word') $(night_says 'nothing is asked of the owner before morning')" 'нет да'
# Замер задачи, к которому отсылает отказ, ночью называет ночное действие.
night_end 'Автономно до: 2199-01-02T08:00\n'
night_reason="$(cd "$REPO" && CLAUDE_PROJECT_DIR="$REPO" RT_HANDOFF_DIR="$HANDOFF" node "$TESTS/../assets/checks/task-flow-script.mjs" measure 2>/dev/null | grep '^next:')"
night_case 'замер задачи ночью называет ночное действие' "$(night_says 'then ask the questions') $(night_says 'each question goes as a line into the morning list')" 'нет да'
# Удержание на «стоп» владельца ночных слов не берёт: они увели бы к следующей работе.
ago() { node -e "console.log(new Date(Date.now() - $1 * 60000).toISOString())"; }
night_bg_run="$(jq -c -n '{type:"assistant",message:{content:[{type:"tool_use",id:"bg1",name:"Bash",input:{command:"pnpm test",run_in_background:true}}]}}')"
night_bg_on="$(jq -c -n --arg t "$(ago 10)" '{type:"user",timestamp:$t,toolUseResult:{backgroundTaskId:"b1"},message:{content:[{type:"tool_result",tool_use_id:"bg1",content:"Command running in background with ID: b1."}]}}')"
night_stopped="$(jq -c -n --arg t "$(ago 5)" '{type:"user",timestamp:$t,message:{content:[{type:"text",text:"стоп"}]}}')"
night_reason="$(reason_of "$(input_stop "$(transcript "$(say 'делай')" "$(edited)" "$night_bg_run" "$night_bg_on" "$night_stopped")")")"
night_case 'удержание после «стоп» без ночных слов' "$(night_says 'TaskStop b1') $(night_says 'nothing is asked of the owner before morning')" 'да нет'
rm -rf "$HANDOFF"; mkdir -p "$HANDOFF"
night_reason="$(reason_of "$FIRST")"
night_case 'первый отказ днём как прежде' "$(night_says 'then ask the questions') $(night_says 'wait for their word')" 'да да'
approval="$(cd "$TESTS" && node --input-type=module 2>&1 <<'JS'
import { buildModel } from '../assets/checks/flow-model.mjs';
import { holdReason } from '../assets/checks/flow-verdict.mjs';
const model = buildModel(new URL('../assets/task-flow/flow.js', import.meta.url).pathname);
const index = model.states.findIndex((state) => state.key === 'taken') + 1;
const waits = (night) => holdReason(model, { state: 'задача-взята', index }, null, { night }).includes('once the owner approves it');
console.log(`${waits({ list: 'x.md', end: 'y' })} ${waits(null)}`);
JS
)"
night_case 'ожидание одобрения не названо' "$approval" 'false true'
code_waits="$(cd "$TESTS" && node --input-type=module 2>&1 <<'JS'
import { buildModel } from '../assets/checks/flow-model.mjs';
import { holdReason } from '../assets/checks/flow-verdict.mjs';
const model = buildModel(new URL('../assets/task-flow/flow.js', import.meta.url).pathname);
const index = model.states.findIndex((state) => state.key === 'taken') + 1;
const said = (night) => holdReason(model, { state: 'задача-взята', index }, null, { night });
const night = said({ list: 'x.md', end: 'y' });
console.log(`${night.includes('its code waits')} ${night.includes('the task is postponed')} ${said(null).includes('its code waits')}`);
JS
)"
report 'SC-AK-2073 — ночное действие задачи без одобрения откладывает только код' "$code_waits" 'true false false'

# Строка умолчания не называет выходом строку конца там, где она ход не отпускает.
end_case() { report "menu: SC-AK-2056 — $1" "$2" "$3"; }
mkdir -p "$HANDOFF"; night_end "$BY_WORDS"
for after in 'после жалобы|почему ты стоишь?' 'после запрета вопросов|не задавай мне вопросов'; do
    night_reason="$(reason_of "$(input_stop "$(transcript "$(say "$ORDER")" "$(say "${after#*|}")" "$(edited)" "$(engine_refused)")")")"
    end_case "${after%|*} строка конца не названа выходом" "$(night_says 'that line releases the turn') $(night_says 'releases nothing now')" 'нет да'
done
end_case 'названо, что сделать, чтобы конец отпустил' "$(night_says 'put that message into the quote of «Граница:», ask the queue again')" да
night_reason="$(reason_of "$NIGHT_IDLE")"
end_case 'без жалобы строка конца отпускает' "$(night_says 'that line releases the turn')" да
night_end 'Автономно до: 2199-01-02T08:00\n\n'
night_reason="$(reason_of "$(input_stop "$(transcript "$(say "$ORDER")" "$(say 'почему ты стоишь?')" "$(edited)" "$(engine_refused)")")")"
end_case 'в ночи с моментом строка конца отпускает' "$(night_says 'that line releases the turn')" да
rm -rf "$HANDOFF"

# Блок команды `/night`, как он стоит, обеими оболочками: сессия зовёт его из своей, и она бывает zsh.
# Прошлая ночь своей границей и разрешением не живёт.
NIGHT_WORDS='<the boundary in the owner words>'
NIGHT_AT='<ГГГГ-ММ-ДДTЧЧ:ММ>'
NIGHT_SAID='<the owner words, or нет>'
night_run() {
    W="$1" M="$2" A="$3" awk -v w="$NIGHT_WORDS" -v m="$NIGHT_AT" -v a="$NIGHT_SAID" '
        $0 == w { print ENVIRON["W"]; next }
        $0 == m { print ENVIRON["M"]; next }
        $0 == a { print ENVIRON["A"]; next }
        { print }' "$NIGHT_BLOCK" > "$NIGHT_TREE/run.sh"
    (cd "${4:-$NIGHT_TREE}" && env -u CLAUDE_PROJECT_DIR -u RT_HANDOFF_DIR "$NIGHT_SHELL" "$NIGHT_TREE/run.sh" 2>&1)
}
night_head() { grep -hE '^(Граница|Автономно до|Разрешено):' "$NIGHT_TREE/$HAND/$1-ночь.md" 2>/dev/null | tr '\n' ' '; }
night_files() { ls "$NIGHT_TREE/$HAND" 2>/dev/null | grep -c "$1"; }
night_wipe() { rm -rf "$NIGHT_TREE/.claude" "$NIGHT_TREE/.rt-handoff" "$NIGHT_TREE/elsewhere"; }
night_fresh() {
    night_wipe
    mkdir -p "$NIGHT_TREE/$HAND"
}
night_far() { TZ=Asia/Vladivostok node -e "const d = new Date(Date.now() + $1 * 60000); const p = (n) => String(n).padStart(2, '0'); console.log(\`\${d.getFullYear()}-\${p(d.getMonth() + 1)}-\${p(d.getDate())}T\${p(d.getHours())}:\${p(d.getMinutes())}\`)"; }
# Строка конца работы в продолженном списке: новые слова начинают ночь с работой, и строка уходит.
night_end_cases() {
    local at="menu: SC-AK-2041 [${NIGHT_SHELL##*/}]" list="$NIGHT_TREE/$HAND/2001-01-01-ночь.md"
    local head='Граница: до 8\nАвтономно до: 2199-01-02T08:00\nРазрешено: нет\n\n'
    local end='Работа ночи кончилась: очередь пуста\n'
    night_left() { grep -q 'Работа ночи кончилась' "$list" && echo остаётся || echo убрана; }
    night_fresh
    printf '%b' "${head}${end}" > "$list"
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — новые слова" "$(night_left)" убрана
    printf '%b' "${head}| Работа |\n| --- |\n| RT-1 |\n\n${end}" > "$list"
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — строка после таблицы" "$(night_left)" убрана
    printf '%b' "${head}${end}" > "$list"
    night_run "$NIGHT_WORDS" "$NIGHT_AT" "$NIGHT_SAID" >/dev/null
    report "$at — без новых слов" "$(night_left)" остаётся
    night_fresh
}
night_block_cases() {
    local at="menu: SC-AK-1931 [${NIGHT_SHELL##*/}]" today bad
    today="$(date +%Y-%m-%d)"
    local new='Граница: до 9 Автономно до: 2199-03-02T08:00 Разрешено: нет '
    HAND=.rt-handoff
    night_wipe
    night_run 'до "8 утра" `x` $HOME' 2199-01-02T08:00 "сам сливай, 'всё'
PR в main не открывай \\n" >/dev/null
    report "$at — список заведён и без каталога, слова владельца целиком и дословно" \
        "$(night_head "$today")" "Граница: до \"8 утра\" \`x\` \$HOME Автономно до: 2199-01-02T08:00 Разрешено: «сам сливай, 'всё' PR в main не открывай \\n» "
    printf '| RT-1 | строка таблицы |\nРазрешено: в строке после таблицы\n' >> "$NIGHT_TREE/$HAND/$today-ночь.md"
    report "$at — прерванная ночь без новых слов продолжается и не переписывается" \
        "$(night_run "$NIGHT_WORDS" "$NIGHT_AT" "$NIGHT_SAID" | cut -d, -f1) $(night_head "$today" | cut -d' ' -f1-3)" 'продолжается до 2199-01-02T08:00 Граница: до "8'
    mkdir -p "$NIGHT_TREE/sub"
    night_run 'до 9' 2199-03-02T08:00 нет "$NIGHT_TREE/sub" >/dev/null
    report "$at — новые слова до старой границы меняют голову, строки остаются, из подкаталога тоже" \
        "$(night_head "$today")$(grep -c 'строка таблицы' "$NIGHT_TREE/$HAND/$today-ночь.md") $(find "$NIGHT_TREE/sub" -name '*ночь*' | wc -l | tr -d ' ')" \
        "${new}Разрешено: в строке после таблицы 1 0"
    night_end_cases
    night_list "$NIGHT_TREE/$HAND" 2001-01-02T08:00 "$today"
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — вторая ночь того же дня получает свою границу и своё разрешение" "$(night_head "$today")" "$new"
    report "$at — прошлый список того же дня отложен, а не стёрт" "$(night_files 'ночь-до-')" "1"
    night_fresh
    night_list "$NIGHT_TREE/$HAND" 2199-01-02T08:00 2000-01-01
    night_list "$NIGHT_TREE/$HAND" 2001-01-02T08:00 2000-01-02
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — судится новейший список, а не старый с границей впереди" "$(night_head "$today")" "$new"
    night_fresh
    mkdir "$NIGHT_TREE/$HAND/inner"
    night_list "$NIGHT_TREE/$HAND/inner" 2199-01-02T08:00 2198-01-01
    night_list "$NIGHT_TREE/$HAND" 2001-01-02T08:00 2199-01-01
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — список с поздним именем отложен, вложенный не читается: новейшим остаётся новый" "$(night_files 'ночь.md') $(night_head "$today")" "1 $new"
    for bad in 'до слияния' 2199-13-02T08:00 '2199-01-02T08:00 (по Москве)' 9 2199-01-02; do
        night_fresh
        night_list "$NIGHT_TREE/$HAND" "$bad" 2001-01-01
        night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
        report "$at — список с границей «${bad}» ночью не считается" "$(night_head "$today")" "$new"
    done
    night_fresh
    printf 'Автономно до: 2001-01-02T08:00\nАвтономно до: 2199-01-02T08:00\n\n| RT-1 |\nАвтономно до: 2199-01-02T08:00\n' > "$NIGHT_TREE/$HAND/2001-01-01-ночь.md"
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — судится первая граница головы, строка после таблицы границей не считается" "$(night_head "$today")" "$new"
    for bad in 'до утра' 2001-01-02T08:00 2199-13-02T08:00 2199-01-02T25:00 2199-01-32T08:00 '2199-01-02T08:00 (по Москве)' "$NIGHT_AT" ''; do
        night_wipe
        report "$at — граница «${bad}» списка не заводит и названа" \
            "$(night_run 'до 9' "$bad" нет | grep -c 'список не создан') $(night_files .)" "1 0"
    done
    report "$at — незаполненные слова списка не заводят" \
        "$(night_run "$NIGHT_WORDS" 2199-03-02T08:00 нет | grep -c 'список не создан') $(night_run 'до 9' 2199-03-02T08:00 "$NIGHT_SAID" | grep -c 'список не создан') $(night_files .)" "1 1 0"
    mkdir -p "$NIGHT_TREE/.claude/rt-kit"
    printf 'RT_HANDOFF_DIR=elsewhere\n' > "$NIGHT_TREE/.claude/rt-kit/project.sh"
    HAND=elsewhere
    night_run 'до 9' 2199-03-02T08:00 нет "$NIGHT_TREE/sub" >/dev/null
    report "$at — каталог списка взят из профиля дерева" "$(night_files 'ночь.md')" "1"
    report "$at — в своём каталоге дерева, кроме списка, файлов нет" \
        "$(ls -A "$NIGHT_TREE/elsewhere" | tr '\n' ' ')$([ -e "$NIGHT_TREE/.rt-handoff" ] && echo есть || echo нет)" "$today-ночь.md нет"
    HAND=.rt-handoff
    night_wipe
    : > "$NIGHT_TREE/.rt-handoff"
    report "$at — отказ записи успехом не назван" \
        "$(night_run 'до 9' 2199-03-02T08:00 нет | grep -c '^ночь до') $(night_run 'до 9' 2199-03-02T08:00 нет | grep -c 'список не записан')" "0 1"
    # Граница в минутах по местному времени: зона далеко от UTC отличает местные часы от UTC.
    night_wipe
    report "$at — граница через пять минут — впереди" "$(TZ=Asia/Vladivostok night_run 'до 9' "$(night_far 5)" нет | grep -c '^ночь до')" "1"
    night_wipe
    report "$at — граница пять минут назад — прошла" "$(TZ=Asia/Vladivostok night_run 'до 9' "$(night_far -5)" нет | grep -c 'список не создан')" "1"
    night_new_cases
    night_carry_cases
    night_wipe
    rm -rf "$NIGHT_TREE/sub"
}
# Каталог по умолчанию: список лежит в `.rt-handoff`, и история его не видит.
night_new_cases() {
    local at="menu: SC-AK-2087 [${NIGHT_SHELL##*/}]"
    night_wipe
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — список заведён в новом каталоге, история его не видит" \
        "$(night_files 'ночь.md') $(cat "$NIGHT_TREE/.rt-handoff/.gitignore") $(git -C "$NIGHT_TREE" status --porcelain --untracked-files=all | grep -c 'rt-handoff')" '1 * 0'
}
# Список прежнего каталога с границей $1 и именем $2; его снимок лежит рядом для сравнения.
night_former() {
    night_wipe
    mkdir -p "$NIGHT_TREE/.claude/handoff"
    printf 'Граница: до 7\nАвтономно до: %s\nРазрешено: нет\n\n| RT-1 | строка прежнего |\n' "$1" > "$NIGHT_TREE/.claude/handoff/$2-ночь.md"
    cp "$NIGHT_TREE/.claude/handoff/$2-ночь.md" "$NIGHT_TREE/former.md"
}
night_kept() { cmp -s "$NIGHT_TREE/.claude/handoff/$1-ночь.md" "$NIGHT_TREE/former.md" && echo цел || echo изменён; }
night_carry_cases() {
    local at="menu: SC-AK-2090 [${NIGHT_SHELL##*/}]" today said
    today="$(date +%Y-%m-%d)"
    night_former 2199-01-02T08:00 2001-01-01
    said="$(night_run "$NIGHT_WORDS" "$NIGHT_AT" "$NIGHT_SAID")"
    report "$at — без новых слов живой список идёт дальше в новом каталоге" \
        "$(printf '%s\n' "$said" | grep -c 'продолжается до 2199-01-02T08:00.*/\.rt-handoff/2001-01-01') $(cmp -s "$NIGHT_TREE/.rt-handoff/2001-01-01-ночь.md" "$NIGHT_TREE/former.md" && echo копия) $(night_kept 2001-01-01) $(git -C "$NIGHT_TREE" status --porcelain --untracked-files=all | grep -c 'rt-handoff')" '1 копия цел 0'
    night_former 2199-01-02T08:00 2001-01-01
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — новые слова меняют голову копии, строки остаются, прежний файл цел" \
        "$(night_head 2001-01-01)$(grep -c 'строка прежнего' "$NIGHT_TREE/.rt-handoff/2001-01-01-ночь.md") $(night_files 'ночь') $(night_kept 2001-01-01)" \
        'Граница: до 9 Автономно до: 2199-03-02T08:00 Разрешено: нет 1 1 цел'
    night_former 2001-01-02T08:00 "$today"
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — прошедший прежний список не переносится и не переименовывается" \
        "$(grep -c 'строка прежнего' "$NIGHT_TREE/.rt-handoff/$today-ночь.md") $(ls "$NIGHT_TREE/.claude/handoff" | grep -c .) $(night_kept "$today")" '0 1 цел'
    night_former 2199-01-02T08:00 2001-01-01
    mkdir -p "$NIGHT_TREE/.rt-handoff"
    night_list "$NIGHT_TREE/.rt-handoff" 2001-01-02T08:00 2000-01-01
    report "$at — пока в новом каталоге есть список, прежний не читается" \
        "$(night_run "$NIGHT_WORDS" "$NIGHT_AT" "$NIGHT_SAID" | grep -c 'список не создан') $(night_files .)" '1 1'
    night_former 2199-01-02T08:00 2001-01-01
    mkdir -p "$NIGHT_TREE/real"
    ln -s "$NIGHT_TREE/real" "$NIGHT_TREE/.rt-handoff"
    printf 'Автономно до: 2199-05-05T08:00\n\n| RT-2 | строка нового |\n' > "$NIGHT_TREE/real/2001-01-01-ночь.md"
    night_run "$NIGHT_WORDS" "$NIGHT_AT" "$NIGHT_SAID" >/dev/null
    report "$at — список нового каталога по ссылке не затирается прежним" \
        "$(grep -c 'строка нового' "$NIGHT_TREE/real/2001-01-01-ночь.md") $(night_kept 2001-01-01)" '1 цел'
    rm -rf "$NIGHT_TREE/real"
    night_former 2199-01-02T08:00 2001-01-01
    mkdir -p "$NIGHT_TREE/.claude/rt-kit"
    printf 'RT_HANDOFF_DIR=elsewhere\n' > "$NIGHT_TREE/.claude/rt-kit/project.sh"
    night_run 'до 9' 2199-03-02T08:00 нет >/dev/null
    report "$at — дерево со своим каталогом прежний список не переносит" \
        "$(grep -c 'строка прежнего' "$NIGHT_TREE/elsewhere/$today-ночь.md") $(night_kept 2001-01-01)" '0 цел'
}
# Блок команды `/night`, печатающий правила `permissions.ask` из настроек пользователя, проекта, местных и
# управляемых, обеими оболочками.
night_ask_cases() {
    local sh="$1" home tree got
    home="$(mktemp -d)"; tree="$(mktemp -d)"
    ask_run() { (cd "$tree" && env HOME="$home" CLAUDE_PROJECT_DIR="$tree" RT_MANAGED_SETTINGS="$home/managed.json" CLAUDE_CONFIG_DIR= "$sh" "$ASK_BLOCK" 2>&1); }
    report "menu: SC-AK-2057 — ${sh##*/}: без файлов настроек тихо" "$(ask_run)" ''
    mkdir -p "$home/.claude" "$tree/.claude"
    printf '{"permissions":{"ask":["Bash(rm:*)"]}}\n' >"$home/.claude/settings.json"
    printf '{"permissions":{"ask":["Bash(git push:*)"]}}\n' >"$tree/.claude/settings.json"
    printf '{"permissions":{"ask":["Bash(docker:*)"]}}\n' >"$tree/.claude/settings.local.json"
    printf '{"permissions":{"ask":["WebFetch"]}}\n' >"$home/managed.json"
    got="$(ask_run | sed 's/.*: //' | tr '\n' ' ')"
    report "menu: SC-AK-2057 — ${sh##*/}: правила ask всех файлов напечатаны" "$got" 'Bash(rm:*) Bash(git push:*) Bash(docker:*) WebFetch '
    rm -rf "$home" "$tree"
}
ASK_BLOCK="$(mktemp)"
awk '/^```bash$/ { inside = 1; text = ""; next } /^```$/ { if (inside && text ~ /permissions\.ask/) printf "%s", text; inside = 0; next } inside { text = text $0 "\n" }' \
    "$TESTS/../assets/commands/night.md" > "$ASK_BLOCK"
for night_shell in bash zsh; do
    command -v "$night_shell" >/dev/null && night_ask_cases "$(command -v "$night_shell")"
done
rm -f "$ASK_BLOCK"

NIGHT_TREE="$(mktemp -d)"
git init -q "$NIGHT_TREE" >/dev/null 2>&1
NIGHT_BLOCK="$NIGHT_TREE/block.sh"
awk '/^```bash$/ { inside = 1; text = ""; next } /^```$/ { if (inside && text ~ /Автономно до: %s/) printf "%s", text; inside = 0; next } inside { text = text $0 "\n" }' \
    "$TESTS/../assets/commands/night.md" > "$NIGHT_BLOCK"
report "menu: SC-AK-1931 — блок списка взят из команды" "$(grep -c 'Автономно до: %s' "$NIGHT_BLOCK")" "1"
for night_shell in bash zsh; do
    NIGHT_SHELL="$(command -v "$night_shell")" || continue
    night_block_cases
done
rm -rf "$NIGHT_TREE"

[ -n "${TE_NIGHT_ALONE:-}" ] && suite_result "автономная сессия"
