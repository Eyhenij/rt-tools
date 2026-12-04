# Binding — the PR call on Azure DevOps

The agreement is written before the code: no rule is bound yet. The list names the place each rule is
foreseen to be carried out, so the plan can check that none is left without one. The reader is a new
module next to `projects/agent-kit/assets/checks/action-of.mjs`; its name is given by the plan. The
binding replaces this list at the merge.

- **One reader takes a PR call apart for `gh`, `glab`, `az` and the MCP tool.** — the reader, called by `projects/agent-kit/assets/hooks/git-guard-delivery.sh`, `git-guard-delivery-merge.sh`, `git-guard-delivery-draft.sh`, `git-guard-delivery-conflict.sh`, `git-guard-delivery-folder.sh`, `git-guard-delivery-body.sh`, `git-guard-delivery-task.sh`, `git-guard-delivery-pipeline.sh`, `git-guard-delivery-identity.sh`, `git-guard-delivery-epic.sh`, `git-guard-delivery-merged.sh`, `git-guard-push-ready.sh`, `exam-guard.sh`, and by `projects/agent-kit/assets/task-flow/measure/ci.mjs`; scenarios `SC-AK-2151`, `SC-AK-2199`
- **On `az` the reader takes `--target-branch` or `-t` as the base, `--source-branch` or `-s` as the head, `--description` or `-d` as the body, `--draft` as the draft, `--reviewers`, `--work-items`, and `--id` as the PR number.** — the reader; scenarios `SC-AK-2151`, `SC-AK-2152`
- **On GitHub the reader keeps every form the guards read today.** — the reader, the suites of the delivery guards under `projects/agent-kit/tests`; scenarios `SC-AK-2153`, `SC-AK-2217`
- **The reader maps the argument names of the MCP tool in one table.** — the reader; scenarios `SC-AK-2177` … `SC-AK-2183`, `SC-AK-2187` … `SC-AK-2190`, `SC-AK-2214`
- **The MCP tool is recognised by `mcp__<any server key>__repo_pull_request_write`, and the delivery guards are registered for that pattern.** — the `rt-hook:` lines of the delivery guards and `projects/agent-kit/assets/hooks/hook-input.sh`; scenarios `SC-AK-2154`, `SC-AK-2209`
- **A merge on Azure is `--status completed`, `--auto-complete` true, or the MCP update with `autoComplete: true`.** — the reader, `projects/agent-kit/assets/hooks/git-guard-delivery-merge.sh`; scenarios `SC-AK-2155`, `SC-AK-2175`, `SC-AK-2195`
- **The leave of draft is `--draft false` or the MCP update with `isDraft: false`; the MCP update with `isDraft: true` is back to draft and is judged by no condition.** — the reader, `projects/agent-kit/assets/hooks/git-guard-delivery-draft.sh`; scenarios `SC-AK-2156`, `SC-AK-2198`
- **A call that both merges and leaves draft is judged by both sets of conditions.** — `projects/agent-kit/assets/hooks/git-guard-delivery.sh`; scenario `SC-AK-2197`
- **Any other update is no merge and no leave of draft.** — the reader; scenarios `SC-AK-2156`, `SC-AK-2177`, `SC-AK-2187`
- **A bypass of the merge conditions is refused.** — `projects/agent-kit/assets/hooks/git-guard-delivery-merge.sh`; scenarios `SC-AK-2189`, `SC-AK-2196`
- **The merge author condition is silent on Azure.** — `projects/agent-kit/assets/hooks/git-guard-delivery-merge.sh`; scenario `SC-AK-2174`
- **`update_reviewers` with `reviewerAction: add` and `az repos pr reviewer add` set a reviewer.** — the reader, `projects/agent-kit/assets/checks/action-of.mjs`; scenario `SC-AK-2188`
- **On Azure no PR call is refused for a missing reviewer.** — `projects/agent-kit/assets/hooks/git-guard-delivery.sh`, `projects/agent-kit/assets/hooks/git-guard-delivery-draft.sh`; scenario `SC-AK-2191`
- **On Azure the work is handed when the branch has an active PR that is not a draft and the branch is on the server; no reviewer is asked.** — `projects/agent-kit/assets/task-flow/measure/pr.mjs:handed`; scenario `SC-AK-2225`
- **The title of a PR on Azure is `[<Category>] <text>` and carries no task number.** — the default of the title check in `projects/agent-kit/assets/defaults/project.sh`; scenarios `SC-AK-2157`, `SC-AK-2221`
- **A PR on Azure carries exactly one linked work item, and it is the number of the branch of the call.** — `projects/agent-kit/assets/hooks/git-guard-delivery-task.sh` and a row of `projects/agent-kit/assets/checks/decision-table.json`; scenarios `SC-AK-2157`, `SC-AK-2158`, `SC-AK-2159`, `SC-AK-2215`, `SC-AK-2216`
- **`az repos pr work-item add` is judged as a link.** — `projects/agent-kit/assets/hooks/git-guard-delivery-task.sh`; scenario `SC-AK-2211`
- **A `gh` or `glab` PR call in an Azure tree is refused.** — `projects/agent-kit/assets/hooks/git-guard-delivery.sh`; scenario `SC-AK-2201`
- **The check of readiness before a push asks the guards with the `az` form on Azure.** — `projects/agent-kit/assets/hooks/git-guard-push-ready.sh:rt_push_ready_unmet`; scenario `SC-AK-2200`
- **The exam guard counts a recorded MCP opening as the opening of a PR.** — `projects/agent-kit/assets/hooks/exam-guard.sh`; scenario `SC-AK-2210`
- **Every refusal of a PR about the task folder fires on `az` and on the MCP tool.** — `projects/agent-kit/assets/hooks/git-guard-delivery-folder.sh:rt_delivery_open_workcopy`, `rt_delivery_ready_folder`, `rt_delivery_merge_folder`, `rt_folder_added_unmet`; scenarios `SC-AK-2168`, `SC-AK-2202`
- **A PR opened and handed through the MCP tool alone passes delivery.** — `projects/agent-kit/tests/tree-profile.test.sh`; scenario `SC-AK-2212`
