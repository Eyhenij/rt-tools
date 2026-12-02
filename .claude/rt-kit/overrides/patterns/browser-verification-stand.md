## The ports and stands of this tree

A section of this tree: there is no site and no rendering server here. There are three kinds of
stands: the kit's showcase, the stand of the admin panel's end-to-end suite with its own
seeded database, and the stand of the entry example. Both end-to-end stands sign in through one
identity server.

| Role                  | Port  | Raised by                              |
| --------------------- | ----- | -------------------------------------- |
| the kit's showcase    | 6007  | `pnpm run storybook:ui-kit-v2`         |
| the stand receiver    | 3310  | `pnpm run serve:stand`                 |
| the stand admin panel | 4310  | by the same call                       |
| the dev receiver      | 3000  | `pnpm run serve:api`                   |
| the dev admin panel   | 4200  | `pnpm run serve:admin`                 |
| the dev database      | 55432 | `pnpm run serve:db`                    |
| the entry example's receiver    | 3410  | the entry suite's stand, `apps/auth-example-e2e/stand/up.mjs` |
| the entry example's admin panel | 4410  | by the same call                   |
| the identity server, shared by both stands and the dev receiver | 58080 | `pnpm run serve:auth`; both stand scripts call it |

`pnpm run serve:auth` removes the container of the identity server that started before the theme
archive was written and raises a new one: the server reads its theme only at start, and the
composition alone leaves the former container in place.

**The identity server has no second port, so a busy one is waited for.** The compose project
`rt-auth` and port 58080 are one for every working copy and for the pipeline runner, and each copy
raises the server with its own theme archive: a call from this copy recreates the container under a
neighbour's run, and its end-to-end suite falls at sign-in. Touching it are `serve:auth`,
`serve:stand`, `check:auth-stand` (it runs the realm loader, so it is no read), both end-to-end
suites, the push set, and a plan step whose check calls one of these — `step <N.M>` and
`step --done` included. The gate sees a direct command only, and once a session, so before each such
call it is asked who runs:

```bash
pgrep -f 'pre-push[.]sh|git-guard-push-ahead[.]sh|Runner[.]Worker|[-]e2e:e2e|[-]e2e/stand/(up|drop-stale)[.]mjs|auth-stand[-]check|deploy/auth/compose[.]yml' |
    while read -r p; do ps -o command= -p "$p" | grep -q 'shell-snapshots/' ||
        echo "$p $(lsof -a -p "$p" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')"; done
```

A line naming another copy or the runner means the call waits in the background on this same query.
An empty list of pipeline runs says nothing about the other copies. The shell of an agent's call is
left out: its text holds the whole call, a wait with the command after it included, and the command
that really runs has a line of its own.

The ports of the end-to-end stand are overridden by the variables `E2E_API_PORT` and
`E2E_ADMIN_PORT` — they are declared in `apps/message-bus-admin-e2e/stand/stand.mjs`. The stand
takes no working ports: on it one looks at what the working database does not have.

Sorting out an occupied port, telling a built artefact from a dev server and the rule that a
second instance is not raised hold here in full — and they are what one uses when the showcase
answers with the wrong thing.

## Why there is no nginx stand here

A section of this tree: the production proxy is Caddy (`deploy/Caddyfile`), and no stand runs it.
On a stand the admin panel goes to the receiver directly, forwarding `/api` to its port, and the
showcases are served by their own dev server and have no proxy. No conclusions about caching, redirects and headers are drawn
on these stands: there is nothing to draw them from.
