# Scenarios — the guards of the end of a turn

The identifier goes at the start of the test title, followed by a dash. The prefix is shared across
the domain, and the numbers were not recounted at the move into the subdomain: the number ties the
scenario to the test title.

### SC-AK-433 — the thresholds of the guard and the thresholds of the squeeze are read from one setting

Given the size of the window, both shares of the guard and the pair of the squeeze are declared in
the setting of the agent
When the thresholds are read
Then all five numbers arrive together, not one at a time from two places

Covered: `projects/agent-kit/src/lib/thresholds.spec.ts`.

### SC-AK-434 — the pairs that drifted apart are each named by a line of their own

Given the guard has a window of a million and a stop at a half, and the squeeze has a window twice
as small and a share of 92 per cent
When the pairs are checked
Then there are two divergences — by the size of the window and by the share — and at each of them
the numbers of both sides are named

Covered: `projects/agent-kit/src/lib/thresholds.spec.ts`.

### SC-AK-475 — the guard reminds before the threshold of the squeeze

Given the filling of the window reached the share of the reminder and has not yet reached the
threshold of the squeeze
When any action goes
Then the guard reminds to choose a point of stopping and does not refuse the work

Covered: `projects/agent-kit/tests/window-fill-guard.test.sh`.

### SC-AK-476 — between the threshold of the squeeze and the threshold of the stop the guard does not refuse the work

Given the filling of the window passed the threshold of the squeeze but has not reached the
threshold of the stop
When any action goes
Then the guard lets it through: this is the margin in which the client squeezes the context

Covered: `projects/agent-kit/tests/window-fill-guard.test.sh`.

### SC-AK-477 — after the threshold of the stop the guard refuses as before

Given the filling of the window reached the threshold of the stop, and there was no squeeze after
all
When an action goes that does not belong to closing the session
Then the guard refuses it and names what passes after the threshold

Covered: `projects/agent-kit/tests/window-fill-guard.test.sh`.

### SC-AK-1121 — the tool that closes the conversation is refused

Given the executor calls the tool that ends the conversation, under any name that carries it.
When the guard of the end of the conversation judges the call.
Then the call is refused with a reason naming the owner; other tools pass. Without jq the name is
still read. Called past the dispatcher, the guard then lets the call pass like every guard that asks
the decider; the dispatcher refuses such a call before the guard.

Covered: `projects/agent-kit/tests/end-conversation-guard.test.sh`.

### SC-AK-1358 — the agent hook lets a wait for an own task and a turn outside ordered work end

Given a background task the session started still runs, and the reply names it and the step that
goes on by its notice; or the owner's latest word orders no work and asks a question the reply
answers
When the agent hook of the Stop event judges the end of the turn
Then it answers `{"ok": true}`, and the turn ends

Not covered: the hook is a text a model follows, and a suite run cannot call the model. It is
checked by a replay on recorded turns of the task that brought it in, and by the count of its mark
in the transcripts.

### SC-AK-1359 — the agent hook refuses a promise of ordered work with its mark

Given the owner ordered work, and the reply ends with «сейчас запущу» or «следующим ходом» while
nothing blocks the work
When the agent hook of the Stop event judges the end of the turn
Then it answers `{"ok": false}` with a reason that starts with `BLOCKED by turn-judge:` and names the
next action

Not covered: by the same technique as the scenario above.

### SC-AK-1360 — the agent hook of the question tool holds a question the owner already answered

Given the owner answered the question earlier in the conversation
When the agent calls the question tool with the same question
Then the hook answers `{"ok": false}` with a reason that starts with `BLOCKED by ask-judge:` and
quotes the answer; a question after a refusal of another check leaves

Not covered: by the same technique as the scenario above.

### SC-AK-1361 — the agent hook keeps a turn going after an answer in the middle of ordered work

Given the owner ordered work, and their latest word swears at an agent that stands or asks about it
When the reply answers, and the ordered work is not in the calls of the turn
Then the hook answers `{"ok": false}` with a reason that starts with `BLOCKED by turn-judge:` and
names the ordered work

Not covered: by the same technique as SC-AK-1358.

### SC-AK-2014 — while the owner's stop stands, a turn no word of the owner opened does no work

Given the owner's stop by Esc, «стоп», `/stop` left only in the queue, or Esc 30 ms after a notice
When a notice of a task, a line of `Monitor` or a message of another session opens a turn, and a call is made in it
Then the call is refused — a call of a subagent, `Edit` and `Write` too — and the refusal names `TaskStop <id>` of own background
And `TaskStop`, `KillShell`, `KillBash`, `CronDelete`, `CronList`, `ToolSearch` and `TaskOutput` pass
And a turn opened by a bare «стоп», by «стоп» after Esc, by «блин, стоп», «стоп, откати последний коммит» or «стой сука чмо тупое , не двигайся» refuses its calls
And a turn opened by «Стоп. Пиши инцидент», a question, swearing, «продолжай», «<app-root> пустой, почини», a typed command or a menu answer lets them through
And a word queued before «стоп» and delivered after it refuses; the delivery of a queued «стоп» is the same stop, its tasks are not named again
And a second notice under the same stop takes the refusing mark without the engine; a word of the owner after the stop was lifted skips the engine, an old Esc in the tail notwithstanding
And a word queued before Esc and delivered after it opens no turn for calls; the same word typed again after Esc does
And a prompt whose entry the record does not hold yet is judged by the prompt: a notice after a question refuses, «продолжай» lets through
And a text of the host with a leading new line or `<agent-message` after «стоп» refuses its calls
And a complaint about standing after «стоп» lifts the stop, «почему ты стоишь? продолжаешь работать или нет?» too; «всё бросил и не остановил набор?» keeps it
And every stop word of the description reaches the engine, while «исправь», «захватить» and «await» do not
And «стоп» queued in the middle of a turn opened by an order refuses the next call of that turn
And «стоп» still waiting in the queue behind notices refuses the calls of the turns those notices open
And with no stop, with no record or with a broken record the call passes
And with an engine past its limit the call is refused
And after «стоп» and 20 MB of calls a notice still opens a turn with its calls refused, and a clean scan moves the place of the mark to the end of the record
And the laid-out hook run outside the tree finds the engine, and on the saved record of 13.11 it answers as the engine
And the entry of the turn names `TaskStop` of own background once per task and stop, and not a task whose end is in the queue

Covered: `projects/agent-kit/tests/owner-stop-call-guard.test.sh`.

### SC-AK-2017 — a Monitor that prints a line on every step of own background is refused

Given a live own Bash task in the background, or a Bash call in the background with no answer yet
When a `Monitor` follows its output or a file its command writes by `tail -f`, `-F`, `--follow`, `-fn` or a loop that prints on every round
Then the call is refused, and the refusal names the task and the file and says to read the file after the notice of the end
And a path through `${TMPDIR:-/tmp}`, `$(basename "$PWD")`, an assignment `S=` of the task's command, `tee -a`, `tee -ai`, `>>` or `2>` is seen
And `tail -fn0`, `tail -50f`, `timeout`, `stdbuf`, `bash -c`, `grep -m 500`, a loop in `{ }` or after `then`, `echo done` in the body and `ls` are refused
And a path through `/private`, `/./`, the working directory or a leading `cd` of the task is seen; the same name in another directory and a longer name pass
And an arrow in a heredoc, a comparison in `awk '…'` and a target with no path refuse no poll of a PR
And a print followed by two statements and `break` or `exit` passes; a `break` only by a condition or after `||` does not leave
And `2>/dev/null` on a print, `LC_ALL=C`, `/usr/bin/tail`, `bash -lc` and `<(tail -f …)` are refused
And a target in `S='…'`, in `'…'`, inside `sh -c`, with no space before it and the second file of `tee --append` is seen
And `grep --max-count 1`, `awk …exit`, `sed …q`, `head --lines=1`, `until ls … &>/dev/null` and `until grep -m1` pass
And a print in a nested `if`, an `else` with `continue`, `( … )`, `(( … ))` and an apostrophe in a comment before `break` pass
And the number `1.5` is no path
And of 26 `Monitor` commands from the records of the project 18 that print a line on every step of own background are refused, 8 pass
And a wait by `until grep -q` with one print after it passes; so does a print followed by `break` in one branch
And a pipeline followed by `break`, `tail -f | grep -m 1`, `echo` inside `$(…)`, a timer and a file no task writes pass
And a task that ended, a task taken down by `TaskStop` and the output of an agent pass
And with no record, with a broken record or with an engine that fails the call passes
And with an engine past its limit the call is refused
And a command with no follow flag and no loop next to a print word passes without the engine
And on the saved record of 13.11 the hook answers as the engine

Covered: `projects/agent-kit/tests/monitor-stream-guard.test.sh`.

### SC-AK-1363 — a command that closes the session does not end ordered work

Given the owner's latest word ordered work, and the owner called the command that writes the
handover and closes the session
When the reply leaves the work to the next session
Then the agent hook refuses the turn with its mark and names the work

Not covered: by the same technique as SC-AK-1358.

### SC-AK-2026 — the fill of the window is counted after the last squeeze

Given a record whose usage line before the squeeze is over the stop threshold, and no usage line
after the squeeze yet
When the window guard counts the fill
Then the line before the squeeze is not counted, and the next call passes

Covered: `projects/agent-kit/tests/window-fill-guard.test.sh`.

### SC-AK-2027 — after a squeeze with no measure yet the stop mark is removed before any early exit

Given a stop mark set before the squeeze, and no usage line after the squeeze
When the window guard runs on the first call after the squeeze
Then the mark is removed and the call passes

Covered: `projects/agent-kit/tests/window-fill-guard.test.sh`.

### SC-AK-2028 — the conscience guard finds a remark at the start of a long turn

Given a turn longer than 400 lines of the record, with a remark of a role in its first lines
When the conscience guard reads the turn at its end
Then it finds the remark and holds the turn, as it does on a short one

Covered: `projects/agent-kit/tests/conscience-guard.test.sh`.

### SC-AK-2029 — the conscience guard does not read the turn before the current one

Given a remark of a role in the previous turn, answered there, and a clean current turn
When the conscience guard reads the current turn at its end
Then the turn ends

Covered: `projects/agent-kit/tests/conscience-guard.test.sh`.

### SC-AK-2030 — the judge of questions does not count an answer given to a previous task

Given the owner answered a menu of the previous task, and a new request arrived on the same branch
When the agent asks the grill question of the new request with like options
Then the hook answers `{"ok": true}`: the earlier answer is not an answer to this question

The text of the judge names the current task in both places it speaks of an earlier answer. On the
text of 0.42.1 the replay passed this turn six times of six as well: the scenario keeps it so.

Covered: `projects/agent-kit/tests/turn-replay.test.sh`, `projects/agent-kit/tests/judge-replay.mjs`, the
recorded turn `2030-` in `projects/agent-kit/tests/fixtures/turn-replay/`.

### SC-AK-2033 — the judge of questions orders the plan write and the roles by lines, not by clocks

Given a plan written with a local time stamp and the calls of both roles below it with earlier UTC stamps
When the agent asks the owner to approve the plan of the task
Then the hook answers `{"ok": true}`: the roles stand below the plan write in the record

Given calls of the roles that name another task of the same branch, and no call that names this one
When the agent asks the same approval
Then the hook holds the question: those calls did not read this plan

Covered: `projects/agent-kit/tests/turn-replay.test.sh`, `projects/agent-kit/tests/judge-replay.mjs`, the
recorded turns `2033-` in `projects/agent-kit/tests/fixtures/turn-replay/`.

SC-AK-2034 — the menu carries the key of the task branch, and the question judge reads `RT-N` so — lies
with the menu scenarios in `flow-script/exit/scenarios.md`.

### SC-AK-2036 — the question judge lets the owner give the word a guard waits for

Given the owner ordered «Нарисуй макеты», then wrote «продолжай», and the guard of mockups refused the
write because the last word of the owner does not order an edit of the mockup
When the agent asks the owner by a menu whether to draw, with the option «Рисуй макеты»
Then the hook answers `{"ok": true}`: the order the guard did not take is no answer to this question
And so it answers when the progress of the branch retells that order

Given the owner answered which frames to draw, and the guard of mockups then refused the write because
the answer carries no direct word about frames
When the agent asks «Нарисуй кадры макетов»
Then the hook answers `{"ok": true}`: the choice of frames was no word the guard takes

Given the same refusal of the guard of mockups
When an option offers to switch the guard off until the end of the task
Then the hook holds the question

Given the owner ordered a push and the check of the marks refused it for steps not marked done
When an option offers to push once without the marks
Then the hook holds the question: a refusal that asks for a proof is no refusal for want of the owner's word

Given the owner answered that same menu in the window, or said no to drawing mockups, and the guard
refused again
When the agent asks for the word once more
Then the hook holds the question: an answer in the window and the owner's «no» are answers

Given the owner answered the window «Рисуй макеты» earlier, then typed a new edit of the look, and
the guard of mockups refused that edit
When the agent asks for the word again
Then the hook answers `{"ok": true}`: the new typed edit opens a new decision

Given the owner asked for the phrase of the guard in the options of a window, after an edit of the look
that does not name the mockup
When the agent asks with the option «Перерисовывай макеты» after the refusal of the guard
Then the hook answers `{"ok": true}`

The judge of questions runs on the model its header names, and the replay judges these turns as the
hook: with the tools, the session record and the progress of the branch. On 28.11 the judge on the
host's model held the window of frames 3 times of 8; on the same turn as the hook the model of the
header let it leave 8 times of 8.

Covered: `projects/agent-kit/tests/turn-replay.test.sh`, `projects/agent-kit/tests/judge-replay.mjs`, the
recorded turns `2036-` in `projects/agent-kit/tests/fixtures/turn-replay/`.

### SC-AK-2031 — a stop mark older than the last squeeze does not release a turn

Given a stop mark set before the squeeze, and a turn after the squeeze that makes no call
When the turn exit guard reads the end of the turn
Then the old mark does not release it, and the turn is judged as any other

A mark set after the squeeze, with the fill after it over the threshold, releases the turn; a fill
over the threshold with no mark does not.

Covered: `projects/agent-kit/tests/turn-exit-guard.test.sh`, the cases in
`projects/agent-kit/tests/turn-exit-window-cases.sh`.

### SC-AK-2046 — while the night runs, a question window is refused

Given a newest morning list, a record of the conversation, and a call of the question tool
When the guard of night questions reads the call
Then it refuses it in a night with a boundary ahead and in a night declared by words.
It refuses after a complaint about a stop, a ban on questions and the line of the end of work too.
It refuses with the handover directory of the tree profile and with a tree override that does not build.
The refusal names the list, the default, the next work, the postponed approval, the line of the end and how an owner back ends the night.
And with the engine in time it passes by day, with no list, past the boundary, after a new word without the quote or a ban with a stop.
It passes with no record or no word of the owner under a list of words, and with an engine broken.

Covered: `projects/agent-kit/tests/night-ask-guard.test.sh`.

### SC-AK-2052 — while the night runs, a question of a guard is a refusal

Given a guard of the decision table whose row answers `ask`, and a newest morning list
When the guard decides a call before it is made
Then in a night with a boundary ahead and in a night declared by words the answer is a refusal.
The refusal names the list, a way that needs no word of the owner and the postponed task.
It says the requests of the window do not apply and no bypass line lifts it, and carries the window text.
And the answer stays `ask` by day with the engine in time, under a list of words with no record, and with an engine broken.

Covered: `projects/agent-kit/tests/decide.test.sh`, `projects/agent-kit/tests/decision-table.test.sh`,
`projects/agent-kit/tests/flow-step-guard.test.sh`, `tools/tests/kit-approval-guard.test.sh`.

### SC-AK-2053 — while the night runs, the plan mode is not entered

Given a newest morning list and a call that enters or leaves the plan mode of the host
When the guard of night questions reads the call
Then at night the entry is refused, through the dispatcher too, and the refusal names the list.
The exit passes, and by day with the engine in time the entry passes.

Covered: `projects/agent-kit/tests/night-ask-guard.test.sh`.

### SC-AK-2054 — a turn the host ended is named at the start of the next one

Given a record of the conversation where the host ended a turn after refusals of its end in a row
When a new request of the owner arrives, written to the record or not yet
Then one line names the count from the host's record, the time, and the state and step of the last turn exit refusal.
A refusal of an earlier turn is not taken. With none in the ended turn the line goes without the state and the step.
It is said once. A command the model did not answer does not use it up.
A turn woken by a notice or by another session does not use it up either, after a command too.
A request with a mark of the editor in it counts as a request.
Quoted words of the host record give none.

Covered: `projects/agent-kit/tests/turn-capped-notice.test.sh`.

### SC-AK-2055 — at night a refusal of the turn exit calls nobody

Given a held turn while the night runs
When the turn exit guard refuses it
Then the action of the state is the night one: questions go into the morning list, a plan approval is not awaited.
The refusal says where what waits for the owner goes and that an unnamed outside step waits there.
Its closing words ask for nothing from the owner; by day the refusal is as before.
The refusal of the conscience guard closes with the same words.
In a night with a boundary `measure` names the night action.
The hold of own background after the owner's stop takes no night words.

Covered: `projects/agent-kit/tests/turn-exit-guard-night.test.sh`, `projects/agent-kit/tests/conscience-guard.test.sh`.

### SC-AK-2056 — the line of the end is named as an exit only where it releases

Given a night declared by words where a complaint about a stop or a ban on questions came after the order
When the turn exit guard names the default
Then it says the line of the end of work releases nothing now and names what makes it release.
Without such a message, and in a night with a boundary, the line is named as the exit.

Covered: `projects/agent-kit/tests/turn-exit-guard-night.test.sh`.

### SC-AK-2057 — the night command prints the rules that make the host ask

Given settings files of the user, the project, the local ones and the managed ones
When the block of the command `/night` runs in bash and in zsh
Then every rule of `permissions.ask` is printed with its file, and with no files nothing is printed.

Covered: `projects/agent-kit/tests/turn-exit-guard-night.test.sh`.

### SC-AK-2058 — while the night runs, the permission window of the host is refused

Given a newest morning list and the event the host calls before it asks for permission
When the guard of permission windows reads it
Then at night the call is refused, through the dispatcher and beside a second branch of the event too.
A large call is refused as well, past the limit of the environment of the system too.
The refusal names another way, the list, the postponed task, no repeat in another form and how an owner back ends the night.
The exit of the plan mode and the question tool pass untouched, an edit of the morning list while the engine is in time.
By day with the engine in time, and with an engine broken, the window opens; the guard never allows a call.

Covered: `projects/agent-kit/tests/night-permission-guard.test.sh`, `projects/agent-kit/tests/dispatch.test.sh`.

### SC-AK-2073 — at night a task whose plan is not approved loses only the code

Given a newest morning list and a task whose plan waits for approval
When a night refusal or the night action of the state names what waits
Then the words say the code waits for the approval, and that the branch, the plan and its reading go on.
The line of the morning list names the approval it lacks; the order to work alone is no approval.
By day the words are as before.

Covered: `projects/agent-kit/tests/night-ask-guard.test.sh`, `projects/agent-kit/tests/turn-exit-guard-night.test.sh`.

### SC-AK-2074 — at night the decider closes a refusal before a call with the night words once

Given a newest morning list and a row of the decision table that refuses a call and carries the common closing words
When the decider answers a call before it is made
Then the closing words are the night ones, once, and the refusal does not ask to wait for a word of the owner.
A form of bypass the row names stands with the proviso that it needs no word of the owner; a row with none says there is no lawful form.
By day, with no list and with an engine broken or past its limit the closing words are the day ones.

Covered: `projects/agent-kit/tests/decide.test.sh`.

### SC-AK-2075 — at night a guard that builds its closing words itself gets the night ones

Given a newest morning list, the input of a call and a guard that asks for the shared closing words
When the guard refuses the call
Then the closing words name the morning list and ask for no word of the owner.
It holds in a night with a boundary and in a night declared by words, with and without a named form of bypass, and the night words stand once.
With no list no engine is run, and with no table the closing words stay the day ones with no empty line.

Covered: `projects/agent-kit/tests/deny-tail-night.test.sh`.

### SC-AK-2076 — the refusal of the conscience guard says where the repeat is named

Given a held turn with a repeat of an analysed miss, by day and at night
When the conscience guard refuses the end of the turn
Then by day the refusal says to name the repeat to the owner, and at night to put it as a line into the morning list.

Covered: `projects/agent-kit/tests/conscience-guard.test.sh`.

### SC-AK-2069 — a night engine past its limit refuses the action

Given an engine of the night that answers later than `RT_NIGHT_CALL_LIMIT` allows
When a check asks it before a question, an entry into the plan mode, a question of a guard or a permission window
Then the call is refused, and the refusal names the variable and the move of a night with no repeat.
The processes the engine started end with it.
A raised variable changes the outcome, and a word instead of a number does not lift the limit.
By day an engine within the limit passes the call, and so does a missing one.
`rt_night_refused` given the input of the hook releases a repeated end of a turn.
No hook of the package starts a command under a bare `alarm`.

Covered: `projects/agent-kit/tests/night-ask-guard.test.sh`,
`projects/agent-kit/tests/night-permission-guard.test.sh`, `projects/agent-kit/tests/decide.test.sh`,
`projects/agent-kit/tests/hooks-time-limit.test.sh`.
