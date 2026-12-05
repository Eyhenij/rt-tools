# Scenarios: a plan names the cause the work removes

A subdomain of the plan gate, `docs/specs/agent-kit/turn-guards/plan-read/`.

### SC-AK-2265 — a task plan without the cause line is not written

Given the plan of the checked-out task branch without a holding mark
And its header without a line `**Причина:**` or `**Cause:**`, with the line, or with a source path that is not on disk
When the plan is written
Then the write without the line is refused and names the line, the write with a path not on disk names that path, and the write with the line passes

Covered: `projects/agent-kit/tests/flow-decision.test.sh`.

### SC-AK-2266 — the forms of the source of the cause line

Given the cause line with a path in backticks to a file on disk, with a line number too, «#N», a task key, or the owner's word in «»
And the owner's word with a date before the quote, a source carried to the next line, and a code name in backticks inside the cause
And, apart, the line with no source, the template with placeholders, a placeholder path, plain quotes, and an empty cause before the dash
And a key or «#N» inside the cause with no dash, and the line below the first `##`
When the cause line is judged
Then the first nine pass, and the rest are refused as having no source or no line: the source is read after the first dash only

Covered: `projects/agent-kit/tests/flow-decision.test.sh`.

### SC-AK-2267 — a window about an epic plan without the cause or the reading of its analysis is refused

Given the epic plan of RT-3886 from history, without a cause line
And an epic plan whose cause names an analysis path, the roles of the path reading the plan but not the analysis, reading it through a pipe, or answering without a line «Cause:»
And, apart, the analysis file gone from the disk, an analysis edited after the reading, and a plan without the line that the roles have read
When a window of the exact form about the epic plan is asked
Then each is refused, the refusal names the role and gives it the reading command, the missing file is named by its path, and a plan without the line is refused before any reading
And the epic plan draft of the creation command carries the cause line with placeholders

Covered: `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/task-new-epic.test.sh`.

### SC-AK-2268 — a window about an epic plan stands once the roles of the path read its analysis

Given an epic plan whose cause names an analysis path
And every role of the path among `product-strategist` and `goal-critic` read the analysis the canonical way and gave the cause in a line «Cause:», plain, bold or in a list
And, apart, a tree with `goal-critic` switched off, and an epic plan whose cause names no path
When a window of the exact form about the epic plan is asked
Then the window stands in each case

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.
