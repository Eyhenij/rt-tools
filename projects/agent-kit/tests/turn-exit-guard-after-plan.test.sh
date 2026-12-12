#!/usr/bin/env bash
# rt-suite-part-of: turn-exit-guard.test.sh
# SC-AK-2746 — днём после одобрения плана вердикт хода называет решатель, а не меню владельцу: дважды
# отказанный шаг идёт в `fork.mjs`, простой — в ход состояния; до плана и ночью текст прежний. Файл
# подключается из `turn-exit-guard.test.sh`; бегун пакета зовёт его и сам по себе — тогда обвязку он
# поднимает сам.
if [ -z "${TESTS:-}" ]; then
    . "$(dirname "${BASH_SOURCE[0]}")/turn-exit-lib.sh"
    TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    TE_AFTER_PLAN_ALONE=1
    echo "вердикт хода после плана"
fi

after_plan_out="$(cd "$TESTS" && node --input-type=module 2>&1 <<'JS'
import { buildModel } from '../assets/checks/flow-model.mjs';
import { holdReason, menuCause } from '../assets/checks/flow-verdict.mjs';

const model = buildModel(new URL('../assets/task-flow/flow.js', import.meta.url).pathname);
const out = (label, got, want) => console.log(`${label}|${got}|${want}`);
const stage = { state: 'этап-идёт', index: 7, reason: null };
const STEP = { number: '2.1', name: 'Два' };
const ASKS = "The one move is the owner's menu:";
const forbidden = (name) => (name === 'measure.session.forbidden' ? 'git-guard-delivery' : false);
const idle = (name) => name === 'measure.session.idle';
const hold = (cause, more = {}, step = STEP) => holdReason(model, stage, step, { task: 'RT-7', cause: menuCause(cause), ...more });
const after = (cause, more = {}, step = STEP) => hold(cause, { afterPlan: true, red: 0, ...more }, step);

const byDay = after(forbidden);
out('menu: SC-AK-2746 — после плана дважды отказанный шаг называет решатель без меню', String(byDay.includes('node tools/fork.mjs') && !byDay.includes(ASKS)), 'true');
out('menu: SC-AK-2746 — без двух красных коммитов шага варианта отсрочки нет', String(byDay.includes("--option 'отложить шаг")), 'false');
const twoRed = after(forbidden, { red: 2 });
out('menu: SC-AK-2746 — два красных коммита дают вариант «отложить шаг 2.1»', String(twoRed.includes("--option 'отложить шаг 2.1'") && twoRed.includes('отложен решателем')), 'true');
const idleDay = after(idle);
out('menu: SC-AK-2746 — простой после плана ведёт к ходу состояния без меню', String(!idleDay.includes(ASKS) && !idleDay.includes('fork.mjs') && idleDay.includes('task-flow-script.mjs step 2.1')), 'true');
const night = after(forbidden, { night: { list: 'L.md', end: 'утро', until: '07:00' } });
out('menu: SC-AK-2746 — ночью после плана остаётся путь ночи', String(night.includes('autonomous session') && !night.includes('fork.mjs')), 'true');
const before = hold(forbidden);
out('menu: SC-AK-2746 — до плана меню владельцу прежнее', String(before.includes(ASKS) && !before.includes('fork.mjs')), 'true');
const noStep = after(forbidden, {}, null);
out('menu: SC-AK-2746 — шаг не известен — вопрос о шаге N.M', String(noStep.includes('шаг N.M') && !noStep.includes(ASKS)), 'true');
JS
)"
report "SC-AK-2746 — блок случаев отработал без ошибки" "$?" 0
while IFS='|' read -r label got want; do
    [ -n "$label" ] || continue
    report "$label" "$got" "$want"
done <<< "$after_plan_out"

[ -n "${TE_AFTER_PLAN_ALONE:-}" ] && suite_result "вердикт хода после плана"
true
