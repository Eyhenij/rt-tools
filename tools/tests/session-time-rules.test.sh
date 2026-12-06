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

suite_result 'session-time-rules'
