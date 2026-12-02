# autonomous-work — what is its own here

The names and bindings of this tree, next to the rule `SKILL.md` beside it.

## What it is called here

| In the rule             | Here                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| the run task key        | `RT-<number>`; the branch is `RT-<number>-<slug>`                                                                         |
| the work queue          | the project board on GitHub; the columns are moved by `npm run task:move`                                                 |
| the morning list        | `.rt-handoff/<год>-<месяц>-<день>-ночь.md`, and the last reply of the session repeats it; a line per closed piece of work |
| description of the past | `docs/archive/RT-<number>-<slug>.md`                                                                                      |
| the task folder         | `docs/tasks/RT-<number>-<slug>/` — the grill, the plan, the progress                                                      |

## Where it lives

| What                            | Where                                              |
| ------------------------------- | -------------------------------------------------- |
| starting the night              | the command `/night` — `.claude/commands/night.md` |
| the task folder sample          | `docs/tasks/_template/`                            |
| creating a task                 | `npm run task:new`                                 |
| moving the column               | `npm run task:move -- <number> <column>`           |
| running the rules package suite | `bash projects/agent-kit/tests/run.sh`             |
| the layout audit                | `pnpm run agent-kit:check`                         |

## Where the articles are carried out

The first column is the article verbatim. An autonomous session is held by technique. The turn-exit
guard tells night from day by the newest morning list, by the line «Автономно до:» or by the quoted
order of the line «Граница:»; it names a default instead of the owner's menu and releases a night
whose work ended. Windows are refused while the night runs: the guards that ask, the plan mode and
the permission window of the host ask `.claude/hooks/night-call.sh:rt_night_call`, and an edit of the
morning list passes. The model hook on
the turn's end reads the line «Автономно до:» alone, to ask the send of an incident record. The rest
is held by no guard, and every article says so outright.

- **The branch of the next work is created from the previous one, not from main.** — **Not checked.** No guard demands the previous branch as the base; the delivery guards judge whether the base is fresh, and a base that moved during the night is refused by them on every task branch. `.claude/hooks/git-guard-delivery.sh` refuses a base without the tip of main when there is no epic, and in every case a local reference to main that lags behind the server — fixed by `git fetch`. With an epic, `.claude/hooks/git-guard-delivery-epic.sh:rt_epic_base` refuses a base without the remote epic branch and proposes a branch from the epic, and refuses an epic branch without main's tip and proposes a merge into it and a push. Each of the fixes they name breaks the chain or needs a push; the rule's fix — merge the moved base into the previous branch locally — passes all of them. It is held by the technique `git checkout -b RT-<number>-<slug> <the previous branch>` and by the order in the morning list
- **Nothing goes outside during the night except what the owner named when leaving.** — **Not checked.** A push command at night differs in nothing from a daytime one, and the push gate lets it through; it is held by the line «Разрешено:» with the owner's words in the head of the morning list
- **The allowed night calls are rehearsed before the owner leaves, and none waits on a permission prompt.** — **Not checked.** Permission prompts are the harness's and leave no trace in the tree; the owner's allow rules lie in `.claude/settings.local.json`
- **An interrupted call cancels that call, not the session.** — **Not checked.** The exit check reads an interrupt as the owner's Esc and releases the turn; that the work went on is held by the article
- **The order to work alone is not an approval.** — `tools/flow-plan.mjs:approvingEntry` — a plan is approved by the owner's choice «Одобряю …» in a menu, not by an order. A quote in a kit approval record is confirmed by the owner in the window of `.claude/hooks/kit-approval-guard.sh`
- **An incident analysis is written at night at once.** — `.claude/hooks/turn-judge.md:propose` — the model hook demands the record of an admitted miss and its send, or its line in the morning list. The analysis lies in `.claude/rt-kit/postmortems`, the send is `node dist/agent-kit/bin/agent-kit.js propose`
- **A task that needs the owner's word is not taken at all.** — **Not checked.** The board does not know what a task is waiting for; it is held by the line of a postponed task in the morning list
- **A default is written where the owner's answer would have been written.** — **Not checked.** It is written into the section «Decisions» of the grill — `docs/tasks/RT-<number>-<slug>/grill.md`; the completeness of the section is not judged by a machine
- **The readiness sign is named as a command before the stage begins.** — **Not checked.** The step guard `.claude/hooks/flow-step-guard.sh` refuses a step marked done without the mark that `tools/task-flow-script.mjs step` writes after its check passed. A plan step without a check line it lets through, and the minute the command was named it does not read
- **A red run is fixed in the same branch, not postponed.** — **Not checked.** The push gate set (`.claude/rt-kit/project.sh:rt_push_checks`) only lists commands, and its callers run on a push — and at night only the allowed is pushed. Even on a push it refuses red; it cannot tell a fix in the same branch from a postponed one
- **A guard's refusal is a work step, not the end of the session.** — `tools/flow-verdict.mjs:nightLines` — while the night runs the turn-exit guard names the default instead of the owner's menu, and `tools/decide.mjs:atNight` puts the night's closing words in place of the common ones. A question of a guard of the decision table turns into a refusal there too, and `.claude/hooks/kit-approval-guard.sh` refuses the PR with a kit edit instead of opening its window. `.claude/hooks/ask-judge.md` does not know the night and judges a question by the rules of the day. A refusal is no release case. Whether the skipped step the refusal named was done nobody judges
- **A night declared by words, with no moment named, starts with the same steps, and its list quotes the order.** — `tools/task-flow/measure/night.mjs:current` — the owner's last word that is no complaint about a stop and no ban on questions holds the quote of the line «Граница:» as whole words; a list with no quote is day. That the quote is the last message before leaving, and that the list is written first, nobody judges
- **A question window is not opened while the night runs.** — `.claude/hooks/night-ask-guard.sh:night_action` — asks the engine by `night-call` before `AskUserQuestion` and refuses from the decision table, the night read by `tools/task-flow/measure/night.mjs:current`. The window of the host that approves a plan passes
- **No other window is opened at night either.** — `.claude/hooks/decide.sh:rt_decide` asks the night for a question before a call and `tools/decide.mjs:atNight` refuses it; `.claude/hooks/night-permission-guard.sh:permission_refusal` refuses the permission window of the host on the event `PermissionRequest`. That the refused call is not repeated in another form nobody judges
- **Every address to a person is one banned call at night.** — **Not checked as a whole.** The question window, the plan mode and the permission window are refused by `.claude/hooks/night-ask-guard.sh:night_action` and `.claude/hooks/night-permission-guard.sh:permission_refusal`. A menu in the reply, a request for an approval in text and the button of the wrap-up are held by the article alone
- **The plan mode is not entered at night.** — `.claude/hooks/night-ask-guard.sh:night_action` — `EnterPlanMode` is refused while the night runs; the exit passes
- **A turn the host ended is named at the start of the next one.** — `.claude/hooks/turn-capped-notice.sh:capped_refusals` — reads the host's system record in the conversation record on `UserPromptSubmit`
- **A night with no work left ends by a line of the list.** — `tools/task-flow/measure/night.mjs:over` — the last line of the newest list opens with «Работа ночи кончилась», and the release case `nightOver` lets the turn end. That the queue holds nothing nobody asks. A new night of the command `.claude/commands/night.md` removes the line
- **The morning list is written along the way, not recalled at the end.** — **Not checked.** The file is created by the command `/night`; that it was appended in time is invisible to a machine
- **The session is started by the command `/night`, and the time boundary goes to it as an argument.** — **Not checked.** The command `.claude/commands/night.md` takes the boundary in `ARGUMENTS`, and the session fills it into the block that writes the head of the list; that a night is started by this command and not by words alone nothing judges
- **The command called without a boundary asks the owner for one and starts nothing.** — **Not checked.** No guard reads the arguments of a command; it is held by the text of the command
- **The owner's word or return before the boundary ends the night at once.** — **Not checked.** The session edits the line «Автономно до:» by hand; the night refusals of `.claude/hooks/kit-approval-guard.sh` and `.claude/hooks/night-ask-guard.sh` name that edit, and no guard sees that the owner is back
- **The command does not repeat the order of the night.** — **Not checked.** The command raises the rule and the pattern; the absence of a second source is judged by reading

## What else is worth knowing when reading the code

- A request the owner did not name does not open overnight, so the task folder is taken apart into
  the description of the past by the last commit of the branch: the branch stays ready for the
  request the owner will open in the morning.
- A cargo mark in the intake waits for the merge: it states that the edit is in the main branch. At
  night it is set only where the owner named both the merge and the send.
- `.claude/hooks/cargo-mark-guard.sh` refuses a turn that removed the task folder by `git rm` while
  the grill names cargo record keys and no mark was set. A mark that waits must not be set for it.
  The archive pattern removes the folder by `rm -r`, and a night task taken from the cargo follows
  it.
- The turn-exit guard holds a working turn until the scenario of the task flow is over or a release
  case of its description is met (`.claude/hooks/turn-exit-guard.sh`, `tools/flow-verdict.mjs`).
  The night adds one case, the line of the end of its work; its boundary only turns the owner's menu
  into a default.

## What this is checked by

- `bash projects/agent-kit/tests/run.sh` — the rules package suites are green after a resource edit.
- `pnpm run agent-kit:check` — the laid-out matches the package.
- `npm run check:docs`, `npm run check:specs` — the document paths and the specs without divergences.
