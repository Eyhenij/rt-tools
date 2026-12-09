# Scenarios — the cost of context is counted by a command

The identifier stands at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason. The prefix is shared by the domain: the
number ties a scenario to a test title and is never issued twice.

The numbers `SC-AK-617`, `SC-AK-621` and `SC-AK-622` were issued to the edition where the count went
at the model, and after the move to counting characters they were freed. They are not issued again: a
number is given out once.

### SC-AK-613 — the command prints three weights

Given a tree with the rules layer laid out
When the counting command is called without arguments
Then it prints the cost of the entry, the weight of a rule and the weight of the layer

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-614 — what it is counted by stands next to the numbers

Given a tree with the rules layer laid out
When the counting command is called
Then the output holds what these numbers are taken by

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-615 — a rule description is counted as a field, not as a file

Given a rule whose description is far shorter than its file
When the counting command takes the cost of the entry
Then the number includes the weight of the description field, not the weight of the rule file

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-616 — the glossary and the flow map are counted by the output of the hooks

Given the session-start hooks print the glossary and the flow map
When the counting command takes the cost of the entry
Then the number includes what the hooks printed, not what lies in their files

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-618 — the named rule is not in the tree

Given the argument names a name that is not in the tree
When the counting command is called
Then it names that name, counts nothing and gives a non-zero code

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-619 — the machine-readable output gives the same numbers

Given a tree with the rules layer laid out
When the counting command is called with the demand for machine-readable output
Then it prints the same numbers as a structure, not as a table

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-620 — the command writes nothing and goes to no network

Given a tree with the rules layer laid out
When the counting command has done its work
Then not one file of the tree changed and not one call outward was made

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-623 — characters and bytes are both printed

Given a text outside Latin that has more bytes than characters
When the counting command weighs it
Then it prints both numbers, and they are not equal

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-624 — the layer is not laid out in the tree

Given there is no directory of laid-out rules in the tree
When the counting command is called
Then it says the layer is not laid out and gives a non-zero code

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-2535 — `CLAUDE.md` of the root is a part of the entry

Given a tree with or without `CLAUDE.md` at its root
When the counting command takes the cost of the entry
Then the file is counted whole, and its absence costs zero

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-2536 — a rule in the list weighs what its `skillOverrides` value shows

Given rules with no value, `on`, an unknown value, `name-only`, `user-invocable-only` and `off`
When the counting command takes the cost of the entry
Then the first three cost the name and the description, `name-only` the name, the last two nothing

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-2537 — the local setting wins, and a broken setting is refused

Given the shared and the local setting give one rule different values, or a setting is not JSON
When the counting command takes the cost of the entry
Then the local value is counted, and a broken setting gives a refusal with a non-zero code

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-2538 — the start is the answer of the start hooks run as the host runs them

Given start hooks with an empty matcher, a matcher without `startup`, a ceiling of zero, a JSON answer,
a plain one and a plain one that parses as a JSON number, and settings with `env`
When the counting command takes the cost of the entry
Then only the hooks of a new session with a ceiling above zero run, in the order of their places, with
the input of a new session and the `env` of the settings; a JSON object gives its `additionalContext`,
any other answer counts as plain text, as the dispatcher reads it, and the texts are joined by an empty
line; when a declared hook fails, the command refuses and names it, and when none answers, it refuses

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-2539 — the roles with their tools and the commands are parts of the entry

Given a role with a description in a block and a tools list, and a command with a description
When the counting command takes the cost of the entry
Then the role is counted with its name, description and tools, and the command by its list line

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.

### SC-AK-2540 — the parts add up to the entry, and the metrics line names the same entry

Given a tree with every part of the entry
When the counting command prints its machine-readable output
Then the parts add up to the total, and the line «вес входа» of the metrics takes the same total

Covered: `projects/agent-kit/src/lib/cost.spec.ts`.
