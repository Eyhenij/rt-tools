## Task footprint

<What the work touches. Filled in by exploration before the grill and confirmed by the owner. By
this same table, at closing, one sees what of the specs, rules and patterns has gone stale: what
is named here is read twice — before the work and after it.>

| What              | Where                         |
| ----------------- | ----------------------------- |
| Specs (правится)  | `docs/specs/<domain>/spec.md` |
| Laws              | `docs/constitution/<name>.md` |
| Rules             | `.claude/skills/<name>/`      |
| Code (правится)   | `projects/<package>/<file>`   |

An edited row names files, each by its path: a directory or a mask names none of them.

A row the work edits carries the mark «(правится)» after its name; a row read only for context
carries none. The engine measures the end of the stages by the marked rows, and a path the code
turned out not to need is lifted by a line of the decisions that names it, says «отказ от» or
«превышение» and gives the reason; the file is never edited only to pass. The step guard refuses
an edit of the description of the task flow or of its engine outside a path in backticks of a
marked row. The plan is approved with its marks: a mark added later is a new approval.
