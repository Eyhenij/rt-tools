# Scenarios — the rules gate

The identifier goes at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason. The prefix is shared across the domain,
and the numbers were not recounted at the move into the subdomain: the number ties the scenario to
the test title.

### SC-AK-45 — the config of the linter demands a rule under it

Given the config of the code linter or of the style linter is edited
When the gate judges the edit
Then it demands the rule about types or about styling

### SC-AK-46 — the check of repeats demands one rule

Given the check of repeats or its list of exceptions is edited
When the gate judges the edit
Then it demands one rule, not two in a row

### SC-AK-92 — the sign of application code does not judge a path outside the root of the tree

Given a file outside the root of the working tree is edited, and its path matches the sample
When the sign of application code is asked about this path
Then it gets no sign, and the edit demands no plan of the branch

Covered: `projects/agent-kit/tests/defaults.test.sh`.

### SC-AK-93 — creating a working tree loads the rule of delivery

Given a command of creating or removing a working tree goes
When the gate map is asked which rule is under it
Then it names the rule of delivery

Covered: `projects/agent-kit/tests/defaults.test.sh`.

### SC-AK-99 — a layer demands a rule on top of the domain one

Given the edit goes into a file that has a domain rule, and a sign of a layer stands in its text
When the gate decides what to demand
Then it names both rules — the domain one and the rule of the layer — not one instead of the other

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-100 — a sign invisible in the path is judged by the text

Given the path of the file says nothing about the sign, and in the content of the edit there is a
call to the runtime environment
When the gate decides what to demand
Then the rule of the layer is demanded, although the path did not name it

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-101 — a place where the sign is allowed gets no layer

Given the edit goes into a file to which direct access to the runtime environment is allowed by a
rule
When the gate decides what to demand
Then the rule of the layer is not demanded, and the domain one stays

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-102 — a layer without a parser of the input lets the edit go

Given there is nothing to parse the input with, and the gate is called past the dispatcher
When the gate calls the layers
Then the edit passes, and the gate ends with a zero code

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-109 — a mention of a command does not count as a call

Given the name of the command stands inside the text of another command, not at the start of a call
When the gate decides what to demand
Then no rule is demanded: what counts as a command is a call, not a mention

Covered: `projects/agent-kit/tests/defaults.test.sh`, `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-110 — merging a PR demands two rules

Given a command of merging a PR goes
When the gate decides what to demand
Then it names the rule of delivery and the part of the work-conduct rule about closing a task, and
demands the first unloaded one

Covered: `projects/agent-kit/tests/defaults.test.sh`, `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-111 — a check through the browser demands the rule under the tool

Given a tool of the browser is called, and no file is edited
When the gate decides what to demand
Then it demands the rule of checking through the browser

Covered: `projects/agent-kit/tests/defaults.test.sh`, `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-1230 — a call of the mockups tool demands the rule of mockups where the tree has it

Given a call of the design tool is made, and no file is edited
When the rules check decides what to demand
Then it demands the rule of mockups, and a tree that carries no such rule is not refused

Covered: `projects/agent-kit/tests/defaults.test.sh`, `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-249 — the same edit put by a shell command is refused

Given a guard refuses an edit of a file by a tool, and the same edit goes by a redirection, an
appending, `sed -i` or an interpreter with a heredoc
When the command comes to the guard
Then it refuses it on a par with an edit by a tool: the way of writing lifts no requirement

Covered: `projects/agent-kit/tests/task-flow-guard.test.sh`,
`projects/agent-kit/tests/reuse-guard.test.sh`.

### SC-AK-250 — reading and searching by the same path the guard does not touch

Given the command reads a file or searches over a directory, naming that very path
When the command comes to the guard
Then it stays silent: what is judged is a write, not every mention of a path

Covered: `projects/agent-kit/tests/task-flow-guard.test.sh`,
`projects/agent-kit/tests/reuse-guard.test.sh`, `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-251 — the same command from the terminal of the environment is judged on a par with the shell

Given a command of a write comes not by the shell but by the terminal of the development environment
When it comes to the guard
Then it refuses it the same way: a declared event whose body it does not parse is worse than an
undeclared one — from outside it looks closed

Covered: `projects/agent-kit/tests/task-flow-guard.test.sh`,
`projects/agent-kit/tests/reuse-guard.test.sh`, `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-252 — a nested command of a universal executor is parsed down to the real one

Given the real command of a write stands as a nested line at `--command`
When the call comes to the guard
Then the nested line is parsed, not the wrapper: otherwise the path stands behind a quotation mark
and not a single sample reaches it

Covered: `projects/agent-kit/tests/task-flow-guard.test.sh`,
`projects/agent-kit/tests/reuse-guard.test.sh`, `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-253 — for a write by a command the gate demands the same rule as for an edit of the file

Given a file that has a rule of its own by the map is written by a shell command
When the command comes to the rules gate
Then it demands the same rule it would demand for an edit of this file by a tool

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-254 — the marker of a departure in the command itself lifts the sign

Given the command puts into a file a line with the marker of a departure and the reason
When it comes to the guard of uniformity
Then it lets it through: a deliberate departure works the same by both doors

Covered: `projects/agent-kit/tests/reuse-guard.test.sh`.

### SC-AK-255 — a command writing outside the tree demands no rule

Given the command writes a file of a neighbouring repository on the same machine
When it comes to the rules gate
Then it stays silent: the rules of this tree act on the files of this tree

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-260 — a guard subscribed to something other than it declares is found by the check

Given the sample in the setting of the agent diverged from the declaration of the guard
When the check of the layout goes
Then it turns red and names both sides: a guard with a foreign sample looks working, while the
branch of its body everything was written for is never carried out

Covered: `projects/agent-kit/src/lib/hooks-map.spec.ts`.

### SC-AK-261 — a sample that came out even does not count as a divergence

Given the sample in the setting of the agent coincides with the declaration of the guard
When the check of the layout goes
Then it stays silent

Covered: `projects/agent-kit/src/lib/hooks-map.spec.ts`.

### SC-AK-533 — the paths are taken at the writing piece of the command, not at the whole line

Given a command in which a write of one file stands next to a read of another
When the rules gate picks the rule under it
Then the rule is demanded only for the written path: the read one brings no rule of its own, and a
mention of a path in the body of a document does not count as a target of a write

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-800 — one's own edition does not count as a dependency

Given an edit of the manifest changes the line `"version"` of this same package When the rules gate
picks the rule under it Then it demands no rule about dependencies: the line speaks of the release of
the package itself, not of a foreign version it pulls. A foreign version edited by the same commit
brings the rule as before

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-850 — a command publishing the body of a task or a request demands the rule of the wording

Given a call of the hosting client opens a request or creates a task and carries a body — by an
argument or by a file
When the rules gate checks the command
Then it demands the rule of the wording and its pattern about texts for a person. A call without a
body and a mention of such a command in a search demand no rule: both signs are checked at once

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-1049 — the record of loaded rules is removed on compaction

Given the gate holds a record of the rules loaded in this session When the session reports a
compaction or a clearing Then the record is removed and every area asks for its rule anew: the sign
of the session stayed as it was, while the text of the rules left the context

### SC-AK-1050 — the re-arming is told to the session in words

Given the record is removed When the answer of the hook is read Then it carries a line about the
re-arming: a silent one reads as breakage — the summary says the rules are loaded, and the gate
answers that they are not

Given the input carries no sign of the session, or there is no input at all When the hook judges the
call Then it removes nothing and leaves with zero: it is a removal of a temporary file, and it
refuses nothing

Covered: `projects/agent-kit/tests/skill-gate-rearm.test.sh`.

### SC-AK-1224 — the line of the re-arming names the rules the session had loaded

Given the record holds the names of the rules loaded in this session, some of them twice
When the hook removes the record and tells the session about it
Then the line names each rule once and asks to load in one turn those the stage touches; a line in a
tree that lays out start rules opens with them

Given the record is empty or missing
When the hook tells the session about the re-arming
Then the line is as it was, without a list

Covered: `projects/agent-kit/tests/skill-gate-rearm.test.sh`.

### SC-AK-1088 — the subject of the rollout rule is demanded by the rollout rule

Given an edit of the image description, of the compose file, of the proxy config or of the sample of
the production environment When the gate picks the rule Then it demands the rule of the rollout: the
rule about tasks and branches says nothing about the server, the ports or the variables the image is
raised with

Given an edit of the pipeline When the gate picks the rule Then it demands the rule of the rollout
first and the rule about tasks and branches after it: the pipeline says both what runs before the
merge and what reaches production after it

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-1192 — the in-place flag of a stream editor is matched as a flag word

Given a command reads a file whose path carries `-i` inside a word, or edits a file by `sed -i`,
`sed -Ei.bak`, `sed --in-place` or `perl -pi`
When the guard takes the command apart
Then the read is not declared a writing one, and every shape of the in-place flag is

Covered: `projects/agent-kit/tests/defaults.test.sh`.

### SC-AK-1193 — a module of the queue audit demands the rule of the audit

Given an edit of the queue audit or of a module split out of it
When the gate picks the rule
Then it demands the rule of the queue audit

Given an edit of the module of task folders, laid out on every host
When the gate picks the rule
Then it demands the rule about tasks and branches

Covered: `projects/agent-kit/tests/defaults.test.sh`.

### SC-AK-1225 — code handed to an interpreter as an argument is a write only when it writes

Given a command gives an interpreter code as an argument, and the code only reads a file or prints
a value
When the gate decides whether it writes
Then it does not count as a write, and the paths the code names are not judged as targets

Given the code holds a call that writes, such as `writeFile`, `appendFile`, an opening for `w` or
`a`, `write_text`, a rename, a copy or a removal, or a redirect stands after it
When the gate decides whether it writes
Then it counts as a write, as before; a document at the input stays a write in any case

Covered: `projects/agent-kit/tests/defaults.test.sh`.

### SC-AK-1333 — a working copy gets the same rule as the main copy

Given the edited file lies in a working copy, and the working copy lies inside the agent directory of
the tree
When the rules gate picks a rule, by an edit or by a command that writes the file
Then it reads the path as it stands in the main copy: a map branch that lets the agent directory
through does not let through every file of the copy

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-1335 — declaring an epic demands the rule of the epic

Given a command creates a task with the epic sign, or a task of a named epic
When the rules gate picks a rule
Then it demands the rule of the epic on top of the delivery rule; a task created outside an epic
does not demand it

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-1695 — opening and readying a PR demand the part about closing a task

Given a command opens a PR or lifts its draft
When the gate decides what to demand
Then it names the rule of delivery and the part of the work-conduct rule about closing a task

Covered: `projects/agent-kit/tests/defaults.test.sh`.

### SC-AK-1696 — a task folder demands the states part and the part of its file

Given a file of a task folder is edited
When the gate decides what to demand
Then it names the states part of the work-conduct rule, and with it the part about the owner's
word for the grill and a draft folder, and the part about the plan for any other file

Covered: `projects/agent-kit/tests/defaults.test.sh`.

### SC-AK-1697 — a delivery command demands the part of the delivery rule of its subject

Given a command of delivery goes
When the gate decides what to demand
Then a request to the host names the part about requests with the branch part, a commit and a push
name the branch part with the part about the push set, the creation of a task names the branch part
with the part about the queue, and an edit of a PR body by an address call names the part about
requests alone

Covered: `projects/agent-kit/tests/defaults.test.sh`.

### SC-AK-1915 — the rule of code design and its table come where the design is chosen

Given the grill or the plan of a task, a draft of the grill or the plan of an epic is written
When the gate decides what to demand
Then it names the rule of code design and then its table, the domain rule of the file stays first, and
a name of the folder that looks like a test changes nothing

Covered: `projects/agent-kit/tests/skill-gate-design.test.sh`.

### SC-AK-1916 — a module, a script and the entry file get the rule alone

Given a module, a shell script or an entry file is written, the words of a test or a setting standing
inside its name included
When the gate decides what to demand
Then it names the rule of code design after the domain rule and does not name the table

Covered: `projects/agent-kit/tests/skill-gate-design.test.sh`.

### SC-AK-1917 — the layer of code design is silent where there are no modules

Given a spec, a story, a setting, a type declaration, a built or generated file, a test harness, an
end-to-end test, a template, a sheet, the progress of a task, the findings of an epic or the agent's own
file is written
When the gate decides what to demand
Then it does not name the rule of code design

Covered: `projects/agent-kit/tests/skill-gate-design.test.sh`.

### SC-AK-1918 — the tree lifts the layer of code design by the same function

Given the gate map of the tree lifts the layer from a path
When a file by that path and a file next to it are written
Then the first gets neither the rule nor the table, and the second gets the rule

Covered: `projects/agent-kit/tests/skill-gate-design.test.sh`.

### SC-AK-1919 — the target of a write by a command gets the layers by path

Given a command writes a module or a script by a redirection, `>|`, `tee`, an edit in place, a copy
into a file or a folder, a move, `install`, the code of a shell or the body of an interpreter
When the gate decides what to demand
Then every target gets its layers by path on top of the domain rule; a script that is run with its
output sent to a file, a removed file, a file copied outside, a file read by code and a path through
an unknown variable get none

Covered: `projects/agent-kit/tests/skill-gate-design.test.sh`.

### SC-AK-1920 — a document of design is refused until its rules are loaded

Given the grill, the plan of a task or the plan of an epic is written by the edit tool or by a command,
the path typed with or without a leading `./`
When the rule of code design or its table is not loaded
Then the call is refused with the reason «before» and the observation names the rule; after both are
loaded it passes in silence

Covered: `projects/agent-kit/tests/skill-gate-design.test.sh`.

### SC-AK-1921 — the path is read from the root of the tree

Given the tree lies under a folder named like a test, a setting or a build, or is a working copy inside
another
When a module or a plan of that tree is written
Then the layer of code design answers as in any other tree

Covered: `projects/agent-kit/tests/skill-gate-design.test.sh`.

### SC-AK-2545 — a hosting client named another way demands the hosting rule

Given a command that calls the client by a variable with GH in its name, plain, quoted or with a default,
after `command`, or after a prefix assigned by `$(…)`, quoted or not, with the full path of the client
When the gate maps the command to its rules
Then a request about a PR demands the hosting rule, as the bare call does, also inside `$(…)` or backticks
And a mention of the variable, an assignment without a call and a name that only holds the letters GH,
like `$LIGHT` or `$GH_TOKEN`, demand nothing, while `command` and the
prefix before git, az and prisma are judged as the call itself

Covered: `projects/agent-kit/tests/skill-gate-gh.test.sh`.
