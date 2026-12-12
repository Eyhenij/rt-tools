## Every task goes through the delivery loop

Whole in `pitfalls-2.md`.

- **The rule `task-delivery-loop` comes by itself with the first call on a task branch.** On the main
  branch it is loaded before `task:new`; the gate demands it on delivery commands.
- **Every change passes a live check and the review its path asks for before the push.** One round on
  the light path, a second by risk on the full one; confirmed findings are fixed in the same branch.
- **Every task goes through it.** Texts, configs, tools and an epic's first task too.
