#!/usr/bin/env bash
# The count of `session-time.mjs --rules`: the starts of a journal and whether the rules of the
# beginning were loaded before the first call that went through. The records are written by hand.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

# Prints «<branch>.<kind>=<loaded>/<starts>» of the cells that hold a start, for the journals given as JSON.
count() {
    node --input-type=module -e "
        import { rulesOf } from '$TOOLS/session-time-rules.mjs';
        const t = rulesOf(JSON.parse(process.argv[1]));
        const out = [];
        for (const [b, kinds] of Object.entries(t)) for (const [k, c] of Object.entries(kinds)) if (c.starts) out.push(b + '.' + k + '=' + c.loaded + '/' + c.starts);
        console.log(out.join(' ') || 'none');
    " "$1"
}

use() { printf '{"type":"assistant","gitBranch":"%s","message":{"content":[{"type":"tool_use","id":"%s","name":"%s","input":%s}]}}' "$1" "$2" "$3" "$4"; }
result() { printf '{"type":"user","message":{"content":[{"type":"tool_result","tool_use_id":"%s","is_error":%s}]}}' "$1" "$2"; }
compact='{"type":"system","subtype":"compact_boundary"}'
B=RT-1-x
skills="$(use $B s1 Skill '{"skill":"task-flow"}'),$(result s1 false),$(use $B s2 Skill '{"skill":"task-delivery-loop"}'),$(result s2 false)"
bash_ok="$(use $B b1 Bash '{"command":"ls"}'),$(result b1 false)"

report 'both rules before the first call count as loaded' "$(count "[[${skills},${bash_ok}]]")" 'task.launch=1/1'
report 'a call that went through before the rules does not' "$(count "[[${bash_ok},${skills}]]")" 'task.launch=0/1'
refused="$(use $B r1 Bash '{"command":"ls"}'),$(result r1 true)"
report 'a refused call before the rules is not judged' "$(count "[[${refused},${skills},${bash_ok}]]")" 'task.launch=1/1'
one="$(use $B s1 Skill '{"skill":"task-flow"}'),$(result s1 false)"
report 'one rule of the two is not enough' "$(count "[[${one},${bash_ok}]]")" 'task.launch=0/1'
read="$(use $B d1 Read '{"file_path":"/x/.claude/skills/task-flow/SKILL.md"}'),$(result d1 false),$(use $B d2 Read '{"file_path":"/x/.claude/skills/task-delivery-loop/SKILL.md"}'),$(result d2 false)"
report 'a Read of SKILL.md counts as a load' "$(count "[[${read},${bash_ok}]]")" 'task.launch=1/1'
part="$(use $B p1 Read '{"file_path":"/x/.claude/skills/task-flow/SKILL.md","limit":1}'),$(result p1 false),$(use $B p2 Read '{"file_path":"/x/.claude/skills/task-delivery-loop/SKILL.md","offset":5}'),$(result p2 false)"
report 'a Read of a part of SKILL.md is no load' "$(count "[[${part},${bash_ok}]]")" 'task.launch=0/1'
report 'a compaction is a start of its own' "$(count "[[${skills},${bash_ok},${compact},${bash_ok}]]")" 'task.launch=1/1 task.compaction=0/1'
blob="$(printf '{"type":"api-request-blob","message":{"role":"assistant","content":[{"type":"tool_use","id":"q1","name":"Bash","input":{"command":"ls"}}]}}')"
report 'a copy of a request after a compaction is not a call' "$(count "[[${skills},${bash_ok},${compact},${blob},${skills},${bash_ok}]]")" 'task.launch=1/1 task.compaction=1/1'
main_ok="$(use main m1 Bash '{"command":"ls"}'),$(result m1 false)"
report 'the main branch is counted apart' "$(count "[[${main_ok}]]")" 'main.launch=0/1'
report 'a start with no call that went through is not judged' "$(count "[[${refused}]]")" 'none'
report 'two journals are two launches' "$(count "[[${bash_ok}],[${skills},${bash_ok}]]")" 'task.launch=1/2'

# The text of a rule laid by a hook: «laid <id> <event> <header> <rule>…» is the record of the context.
frames() { for rule in "$@"; do printf '=== .claude/skills/%s/SKILL.md ===\\ntext\\n' "$rule"; done; }
laid() { printf '{"type":"attachment","attachment":{"type":"hook_additional_context","hookEvent":"%s","toolUseID":"%s","content":["%s\\n\\n%s"]}}' "$2" "$1" "$3" "$(frames "${@:4}")"; }
refusal() { printf '{"type":"user","message":{"content":[{"type":"tool_result","tool_use_id":"%s","is_error":true,"content":"%s\\n%s"}]}}' "$1" "$2" "$(frames "${@:3}")"; }
STEP='Rules of the step «stage» come by themselves'
both="$(laid b1 PostToolUse "$STEP" task-flow task-delivery-loop)"

report 'rules laid beside the first call count as loaded' "$(count "[[${bash_ok},${both}]]")" 'task.launch=1/1'
report 'one rule laid of the two is not enough' "$(count "[[${bash_ok},$(laid b1 PostToolUse "$STEP" task-flow)]]")" 'task.launch=0/1'
later="$(use $B b2 Bash '{"command":"ls"}'),$(result b2 false),$(laid b2 PostToolUse "$STEP" task-flow task-delivery-loop)"
report 'rules laid beside the second call come after the first' "$(count "[[${bash_ok},${later}]]")" 'task.launch=0/1'
gate="$(use $B g1 Edit '{}'),$(refusal g1 'PreToolUse:Edit hook error: Refused by the rules gate' task-flow task-delivery-loop)"
report 'rules inside the refusal of a hook count as loaded' "$(count "[[${gate},${bash_ok}]]")" 'task.launch=1/1'
failed="$(use $B g1 Bash '{}'),$(refusal g1 'Exit code 1' task-flow task-delivery-loop)"
report 'the same frames in the output of a failed command do not' "$(count "[[${failed},${bash_ok}]]")" 'task.launch=0/1'

# Prints «<count>/<edited>/<beginning>/<step>» of the вложения of the journals given as JSON.
delivered() {
    node --input-type=module -e "
        import { deliveriesOf } from '$TOOLS/session-time-rules.mjs';
        const d = deliveriesOf(JSON.parse(process.argv[1]));
        console.log([d.count, d.edited, d.beginning, d.step].join('/') + (d.chars > 0 ? ' chars' : ''));
    " "$1"
}
edit="$(use $B e1 Edit '{}'),$(result e1 false)"
step="$(use $B b3 Bash '{"command":"ls"}'),$(result b3 false),$(laid b3 PostToolUse "$STEP" task-flow-plan)"
report 'вложения of a start are counted, and both came before the edit' "$(delivered "[[${bash_ok},${both},${step},${edit}]]")" '2/1/1/1 chars'
report 'a rule of the step laid after the edit did not come before it' "$(delivered "[[${bash_ok},${both},${edit},${step}]]")" '2/1/1/0 chars'
report 'an edit before any rule is a start without them' "$(delivered "[[${edit},${bash_ok},${both}]]")" '1/1/0/0 chars'
report 'a start without an edit gives only the count' "$(delivered "[[${bash_ok},${both}]]")" '1/0/0/0 chars'
area="$(laid b1 PreToolUse 'Passed by the rules gate' doc-style)"
report 'a rule of an area laid by the gate is no вложение of the step' "$(delivered "[[${bash_ok},${area},${edit}]]")" '0/1/0/0'
report 'the main branch gives none' "$(delivered "[[$(use main m2 Edit '{}'),$(result m2 false)]]")" '0/0/0/0'
# The report knows a delivery by the words of the hook: an edit of either alone would count none in silence.
hook="$(cat "$TOOLS/../projects/agent-kit/assets/hooks/step-rules.sh")"
said="$(printf '%s\n' "$hook" | grep -c 'text="Rules of the step «') $(printf '%s\n' "$hook" | grep -c '^=== ${rules_dir}/${name}/SKILL.md ===$')"
report 'the hook of the step rules says the words the report looks for' "$said" '1 1'
lines="$(node --input-type=module -e "
    import { deliveryLines } from '$TOOLS/session-time-rules.mjs';
    console.log(deliveryLines({ count: 2, chars: 900, edited: 3, beginning: 2, step: 1 }).join(' | '));")"
report 'the lines name the вложения and the starts' "$lines" 'Вложения правил шага: 2, знаков 900 | Старты с правкой на ветке задачи: 3; правила начала до первой правки — 2, вложение правил шага до неё — 1'

suite_result 'session-time-rules'
