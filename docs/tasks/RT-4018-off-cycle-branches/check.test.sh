#!/usr/bin/env bash
# The checks of the steps of RT-4018 on probe files: a correct file passes every mode, and each fault
# turns its own mode red. The probes are built from the snapshot of the script itself and live in a
# temporary directory.
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CHECK="$HERE/check.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
ok=0
bad=0

node --input-type=module - "$CHECK" "$WORK" <<'NODE'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [check, out] = process.argv.slice(2);
const rows = [...readFileSync(check, 'utf8').matchAll(/\['(RT-[^']+)', \[([\d.]+), (\d+)\]\]/g)].map((m) => [m[1], +m[2], +m[3]]);
const cause = (b) => (b.includes('3958') || b.includes('3942') ? 'закрыта без PR' : 'вне сценария');
let t = '# x\n\nДо 19.11: 36 веток, $1 697.71, 233 сообщения владельца — не разбираются.\n\n## Ветки\n\n';
t += '| Ветка | Начало | Конец | Деньги | Часы | Сообщения | Предмет | Причина |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n';
for (const [b, m, o] of rows) t += `| ${b} | 2026-11-20 | 2026-11-21 | $${m.toFixed(2)} | 1.5 | ${o} | правила | ${cause(b)} — пояснение тут |\n`;
const agg = {};
for (const [b, m, o] of rows) {
    const c = cause(b);
    agg[c] ??= [0, 0, 0];
    agg[c] = [agg[c][0] + 1, agg[c][1] + m, agg[c][2] + o];
}
t += '\n## Причины\n\n| Причина | Веток | Деньги | Сообщения | Решение |\n| --- | --- | --- | --- | --- |\n';
for (const [c, [n, m, o]] of Object.entries(agg)) t += `| ${c} | ${n} | $${m.toFixed(2)} | ${o} | Не чинить — ветка брошена владельцем по его решению |\n`;
const put = (dir, text) => {
    mkdirSync(join(out, dir, 'docs', 'plans'), { recursive: true });
    if (text !== null) writeFileSync(join(out, dir, 'docs', 'plans', 'session-cost-off-course.md'), text);
};
put('ok', t);
put('dodge', t.replace('$161.69', '$73.00'));
put('dash', t.replace('| вне сценария — пояснение тут |\n', '| — |\n'));
put('nodecision', t.replace('Не чинить — ветка брошена владельцем по его решению', 'чинить — —'));
put('swap', t.replace('| $78.56 |', '| X |').replace('| $77.61 |', '| $78.56 |').replace('| X |', '| $77.61 |'));
put('blankdates', t.replaceAll('| 2026-11-20 | 2026-11-21 |', '|  |  |'));
put('nosubject', t.replace('| правила | вне', '|  | вне'));
put('stranger', t.replace('RT-3958-plan-approval-once', 'RT-3329-task-flow-scenario'));
put('noold', t.replace(/^До 19\.11.*\n/m, ''));
put('dashes', t.replace('| вне сценария — пояснение тут |\n', '| — — |\n'));
put('tbd', t.replace('| вне сценария — пояснение тут |\n', '| вне сценария — TBD TBD |\n'));
put('dashdecision', t.replace('Не чинить — ветка брошена владельцем по его решению', 'чинить — — — — — —'));
put('emptymessages', t.replace(/(\| RT-3959-approval-holds-plan-text \|[^|]*\|[^|]*\|[^|]*\|[^|]*\|) 0 \|/, '$1  |'));
put('olddates', t.replace('| 2026-11-20 | 2026-11-21 |', '| 2025-01-01 | 2025-01-02 |'));
put('bighours', t.replace('| 1.5 |', '| 999 |'));
put('fewcells', t.replace(/\| правила \| вне сценария — пояснение тут \|\n/, '|\n'));
put('none', null);
NODE

# expect <probe> <mode> <green|red>
expect() {
    got="$(cd "$WORK/$1" && node "$CHECK" "$2" 2>/dev/null)"
    # Red is a count of faults above zero: a crash prints nothing and is no red.
    if { [ "$3" = green ] && [ "$got" = 0 ]; } || { [ "$3" = red ] && [[ "$got" =~ ^[1-9][0-9]*$ ]]; }; then
        ok=$((ok + 1))
    else
        bad=$((bad + 1))
        echo "  FAIL $1 $2: expected $3, got $got"
    fi
}

for mode in branches reasons causes decisions old; do expect ok "$mode" green; done
expect dodge causes red
expect dash reasons red
expect nodecision decisions red
expect swap branches red
expect blankdates branches red
expect nosubject branches red
expect stranger branches red
expect noold old red
expect dashes reasons red
expect tbd reasons red
expect dashdecision decisions red
expect emptymessages branches red
expect olddates branches red
expect bighours branches red
expect fewcells branches red
for mode in branches reasons causes decisions old; do expect none "$mode" red; done

echo "RT-4018 checks: $ok ok, $bad failures"
[ "$bad" = 0 ]
