# Findings of the epic about the time and money of agent sessions — RT-4021

The findings of the rules review of RT-4021 lie here, next to the plan `docs/plans/session-cost.md`,
apart from `docs/plans/session-cost-findings.md`: that file comes into the epic branch by the PR of
RT-4021, and one file added by two branches would collide. The owner reads them when the epic is
over; the two files merge into one then.

## RT-4021 — the findings frame of the roles

The review of the rules by the role `skill-curator`, 08.12. Ready texts of each edit stand in its
reply; the lines below name the finding, its price and its address.

- **The conscience guard stops a turn on the mark quoted inside a line.** The regex of
  `assets/hooks/conscience-guard.sh` takes «СОВЕСТЬ: повтор» anywhere in a record: a finding of
  `goal-critic` that quoted the mark and a request to `skill-curator` that described the first stop
  held two turns of one session. An executor that learns to call such stops false will call a real
  repeat false too. **Address:** rules layer — the mark counts only as a line of its own, indented in
  a hand-back or not; three cases in `tests/conscience-guard.test.sh`, a sentence and a scenario in
  the spec `turn-claims`.
- **Untracked drafts of a set-aside epic stall every push set of the copy.** The push set needs a
  clean copy, and `flow-step-guard.sh` refuses any shell command naming the plans directory, so the
  drafts of RT-3980 cost two owner questions in RT-4017 and two in RT-4021, and RT-4018 meets them
  again. **Address:** rules layer — a common miss of `patterns/epic-flow-declare.md`: the filled plan
  of an epic set aside goes into its branch by a second working tree in the turn of the owner's word.
  The owner's words on the drafts — «Разреши исключение» 07.12, «Перенести вне копии» and «Исключить
  на время» 08.12 — go into the epic plan.
- **A `PLAN-DIFF` line of an older head is refused at the push.** The fixes of round two and the
  merge of the base changed the digest; nothing orders `qa-engineer` to read `plan-diff-read` again.
  One run of the set, about four minutes. **Address:** tree — `task-delivery-loop`: after the fixes of
  round two the role reads `plan-diff-read` on the new head by `SendMessage`, then the set.
- **An edit of the task folder while the set ran left the set without a verdict.** The rule already
  says nobody touches the copy; the exemption the session assumed holds only for a record commit
  after green. One run, 135 s of suites. **Address:** tree — `task-delivery-loop` names the task
  folder in «nobody touches the copy», the run pattern stops the run before any edit.
- **The record of RT-4021 explains the old edition of a role wrongly.** The host reads
  `.claude/agents/*.md` at the start of a session and at a compaction, not at `agent-kit:sync`; the
  record says «с начала сессии». **Address:** tree — a pitfall of `agent-kit-source`: a live check of a
  role edit is a launch in a new session, and the digest in `prompt_snapshot` names the edition.
