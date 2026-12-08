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
`step --done` included. `serve:auth`, `check:auth-stand` and the stand script of the entry suite
first ask who runs, and while another copy or a pipeline step uses the server they end with code 1
before the build, the seeding and Docker, naming each process and the directory of its copy. The same
question is asked without touching anything, and before a hand call of `docker compose` over the
stand or of a seeding script, which do not ask it themselves:

```bash
node apps/auth-example-e2e/stand/auth-stand-busy.mjs
```

A refusal means the call waits in the background and is repeated after code 0. The wait is a call
of its own, with a pause of random length, and the command goes in the next call: a loop that holds
the command in its own text holds the stand, and two such loops in two copies wait for each other.

```bash
until node apps/auth-example-e2e/stand/auth-stand-busy.mjs; do sleep $((RANDOM % 30 + 30)); done
```

A push set holds the server only while its step of the stand runs, and a pipeline run the same way.
Another product's suite on the machine holds nothing: a copy of this tree holds the composition of
the stand. Without `ps` or `lsof` the question is not answered, and the command refuses.
An empty list of pipeline runs says nothing about the other copies. Use by hand — the dev receiver
or a sign-in in the browser against the server — is not seen, and a raising breaks it: a copy that
signs in by hand says so to its neighbours itself. A copy is the nearest directory
with `.git`, so a working copy nested in the main one is another copy. This copy's processes, the
ancestors of the call and the shell of an agent's call hold nothing; neither does a stand script
whose suite died — it is named an orphan with its `kill` and is taken down by whoever reads it.

The ports of the end-to-end stand are overridden by the variables `E2E_API_PORT` and
`E2E_ADMIN_PORT` — they are declared in `apps/message-bus-admin-e2e/stand/stand.mjs`. On it
one looks at what the working database does not have. The database of the stand lies in the container of
the working one, port 55432; `E2E_DB_PORT` moves the port only where another copy holds it.

Sorting out an occupied port, telling a built artefact from a dev server and the rule that a
second instance is not raised hold here in full — and they are what one uses when the showcase
answers with the wrong thing.

## Why there is no nginx stand here

A section of this tree: the production proxy is Caddy (`deploy/Caddyfile`), and no stand runs it.
On a stand the admin panel goes to the receiver directly, forwarding `/api` to its port, and the
showcases are served by their own dev server and have no proxy. No conclusions about caching, redirects and headers are drawn
on these stands: there is nothing to draw them from.
