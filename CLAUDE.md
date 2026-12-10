# CLAUDE.md

**On a task branch, first action of the session and again after every compaction:
load the rules `task-flow` and `task-delivery-loop` by the Skill tool before any other call.** A
question, a read and a one-line edit wait for them too. On the main branch they are loaded when work starts, before
the first edit. A role the session starts does not load them.

rt-tools: packages under `@rt-tools` (utilities, signal stores, an Angular 21+ component kit, the
rules package) and the receiver applications built on them. Nx and pnpm.

- Commands, the two layers of laws and rules, the layout and the code style: `docs/COMMANDS.md`.
- Laws: `docs/constitution/`, read whole before a decision they touch. Rules and patterns:
  `.claude/skills/`, loaded by the Skill tool.
- Packages: `README.md` and `projects/<package>/README.md`.
- A task: `docs/tasks/<branch>/` with `grill.md`, `plan.md`, `progress.md`.
- Laws, rules and tree documents are written in English; tasks, PRs, commits and replies in the
  owner's language.
