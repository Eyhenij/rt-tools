# The binding — the rules gate

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **The config of the linter demands a rule under it.** — `projects/agent-kit/assets/defaults/gate-map.sh:skill_for_default`
- **The check of repeats demands the rule whose signs it carries out, and only it.** — `projects/agent-kit/assets/defaults/gate-map.sh:skill_for_default`
- **The image, the proxy config and the sample of the production environment demand the rule of the rollout.** — `projects/agent-kit/assets/defaults/gate-map.sh:deploy-flow` — the branches of the image, of the compose file, of the proxy config and of the environment sample; scenario SC-AK-1088
- **The pipeline demands two rules, and the rollout one goes first.** — `projects/agent-kit/assets/defaults/gate-map.sh:deploy-flow` — the branch of the pipeline prints two names, and the gate demands the first unloaded one; scenario SC-AK-1088
- **Creating a working tree loads the rule of delivery.** — `projects/agent-kit/assets/defaults/gate-map.sh:skill_for_default`
- **The layers on top of the domain rule are declared by a file of their own, not by lines in the gate.** — `projects/agent-kit/assets/hooks/skill-gate-layers.sh:rt_layer_add`
- **A layer demands a rule in addition, not instead of the domain one.** — `projects/agent-kit/assets/hooks/skill-gate.sh:want`
- **A sign invisible in the path is judged by the text of the edit.** — `projects/agent-kit/assets/hooks/skill-gate-layers.sh:rt_layer_payload`
- **A layer that has nothing to read the text of the edit with lets the action go.** — `projects/agent-kit/assets/hooks/skill-gate-layers.sh:rt_layer_is_spec`
- **The gate calls the file of the layers in its own shell, not as a separate process.** — `projects/agent-kit/assets/hooks/skill-gate.sh:rt_hooks_dir`
- **The rule of code design and its table come where the design is chosen.** — `projects/agent-kit/assets/hooks/skill-gate-layers.sh:code-design-choose` — scenario `SC-AK-1915`
- **A module, a script and the entry file get the rule of code design alone.** — `projects/agent-kit/assets/hooks/skill-gate-layers.sh:code-design` — scenario `SC-AK-1916`
- **The layer of code design is silent where there are no modules.** — `projects/agent-kit/assets/hooks/skill-gate-layers.sh:rt_layer_allowed` — the first branch of the layer; scenarios `SC-AK-1917`, `SC-AK-1918`
- **A document of design is refused until the rule and the table are loaded.** — `projects/agent-kit/assets/hooks/skill-gate.sh:gate_before` — `projects/agent-kit/assets/hooks/skill-gate-layers.sh:rt_layer_before`; scenario `SC-AK-1920`
- **The path of the layer of code design is read from the root of the tree.** — `projects/agent-kit/assets/hooks/skill-gate-layers.sh:rt_layer_root` — scenario `SC-AK-1921`
- **The target of a write by a command gets the layers by path.** — `projects/agent-kit/assets/hooks/skill-gate.sh:rt_write_targets` — the parse itself is `projects/agent-kit/assets/hooks/write-targets.sh:rt_write_targets`; scenario `SC-AK-1919`
- **The gate map counts as a command a call, not a mention.** — `projects/agent-kit/assets/defaults/gate-map.sh:rt_gate_invokes`
- **A redirection into the empty device and into the error stream does not count as a write.** — `projects/agent-kit/assets/defaults/project.sh:rt_shell_writes_default`
- **An arrow in the text of a command does not count as a redirection.** — `projects/agent-kit/assets/defaults/project.sh:rt_shell_writes_default` — scenario `SC-AK-675`
- **The target of a redirection looks like a path, not like a word in words.** — `projects/agent-kit/assets/defaults/project.sh:rt_shell_writes_default` — scenarios `SC-AK-676`, `SC-AK-677`
- **The paths are taken from the heading of the command, not from the body of a document in place.** — `projects/agent-kit/assets/defaults/project.sh:rt_shell_paths_default`
- **The paths are taken at the writing piece of the command, not at the whole line.** — `projects/agent-kit/assets/defaults/project.sh:rt_shell_paths_default`
- **A command publishing the body of a task or a request demands the rule of the wording.** — `projects/agent-kit/assets/defaults/gate-map.sh:doc-style-human` — scenario SC-AK-850
- **Two signs are judged at once: the call of the client and the body in the arguments.** — `projects/agent-kit/assets/defaults/gate-map.sh:rt_gate_invokes` — scenario SC-AK-850
- **An interpreter is checked by its body, not by its name.** — `projects/agent-kit/assets/defaults/shell.sh:interp` — a document at the input and code as an argument; scenario `SC-AK-857`
- **Code handed to an interpreter as an argument is a write only when it holds a call that writes.** — `projects/agent-kit/assets/defaults/shell.sh:rt_shell_writes_default` — the code-argument branch is joined with the list of write calls; scenario `SC-AK-1225`
- **The gate forgets the loaded rules when the text of the rules leaves the session.** — `projects/agent-kit/assets/hooks/skill-gate-rearm.sh:sid` — scenario `SC-AK-1049`
- **The forgetting is told to the session in words.** — `projects/agent-kit/assets/hooks/skill-gate-rearm.sh:additionalContext` — scenario `SC-AK-1050`
- **The line of the re-arming names the rules the session had loaded.** — `projects/agent-kit/assets/hooks/skill-gate-rearm.sh:loaded` — the unique names are read from the record before it is removed; the start rules first — `projects/agent-kit/assets/hooks/skill-gate-rearm.sh:start`; scenarios `SC-AK-1224`, `SC-AK-2367`
- **On a task branch the gate judges an edit for the start rules before it picks a rule of an area, and any other call of an area after it.** — `projects/agent-kit/assets/hooks/skill-gate.sh:rt_gate_start` — sourced from `projects/agent-kit/assets/hooks/skill-gate-start.sh`; scenarios `SC-AK-2358`, `SC-AK-2361`
