# Grill

## The owner request

> тот факт, что ты запускаешь каждый раз свежие роли со свежим контекстом, это слишком дорого
> обходится мне. И на других проектах, в других сессиях ты работаешь точно так же. Нужно это
> исправить срочно.

> Дай ей эту задачу как отдельный эпик и отдельную задачу. Пусть она это срочно делает и мержит,
> и выкатывает новый агент Кит.

> должен вызывать роли 1 раз, и предоставлять им контекст 1 раз. И дальше эти же экземпляры ролей
> с этим же контекстом должны судить

> Я запрещаю тебе вызывать каждый раз свежие роли и пихать в них новый контекст.

Слова владельца от 03.12.2026, переданные основной сессией вместе с заданием. Задача заведена
карточкой RT-3897 в эпике RT-3886 и по тому же слову вынесена в отдельный эпик RT-3899.

## What the tree already has

- `projects/agent-kit/assets/hooks/role-calls.sh` — PostToolUse on `Agent|Task`: counts role
  calls for the metrics and refuses nothing. It already tells a package role from a built-in one by
  the file `.claude/agents/<role>.md`.
- The host writes the launch of a role into the session record: the call `Agent` with
  `subagent_type`, and its result with `toolUseResult.agentId` and `canContinueAgent`. A message to
  the instance is the call `SendMessage` with `to: <agentId>`; its result carries `success`.
  Checked on the record of the main session of RT-3887: 169 launches, ids and `canContinueAgent: true`.
- `projects/agent-kit/assets/hooks/monitor-stream-guard.sh` — a PreToolUse guard that reads the
  session record and refuses through `decide.sh` and a row of `checks/decision-table.json`: the
  sample for the new guard.
- `.claude/skills/task-delivery-loop/SKILL.md` and its pattern `task-delivery-loop-run` (this
  tree's own) say «Fresh readers get the whole branch diff»: the text that makes every round a new
  launch.

## What the rules already say

- `task-delivery-loop`: one review round on the light path, a second by risk on the full one.
  Nothing says by which instance the second round is read.
- `code-design`: modules, bounds and the budget go into the plan before the code.

**Tasks of the grill:** 1

## Questions and answers

No questions: the owner named the goal, the hook and its refusal; the edge cases are decided below
by the executor, as the brief asked.

## Decisions

- **The guard holds every role with a file in `.claude/agents/`.** — the owner named «any other
  role» too; a built-in type (`Explore`, `general-purpose`, `Plan`, `claude`, `fork`) has no file
  and passes. Rejected: a list of review roles in the hook — it goes stale with the next role.
- **An instance the host can no longer continue does not hold the role.** — its launch result says
  `canContinueAgent: false`, or a `SendMessage` to it came back as an error. Rejected: a refusal
  regardless — it would leave the executor with no lawful move.
- **A new task in the same session gets a new instance.** — the task of a launch is the branch the
  host wrote into its line of the record (`gitBranch`), cut to the task key; the task of the call is
  the branch of its working directory. Rejected: the task key in the description — the executor's
  word is no boundary, a new key in it would bypass the guard; and one instance for the whole
  session — the old context of another task is paid for on every message.
- **A finished instance holds the role too.** — the host writes `canContinueAgent: true` into every
  launch result, of finished roles as well: in the record of the RT-3887 plan session all 176 results
  say so, and the rule refuses all 168 repeated launches on the same branch.
- **A call made inside a subagent is not judged.** — the hook input carries `agent_id` there, and
  the record is not the session's own.

## What is left unclear

- Nothing blocks the work.
