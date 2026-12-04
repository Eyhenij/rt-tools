## The run in this tree

A section of this tree: there are two end-to-end suites — the intake admin panel, the runner
target `message-bus-admin-e2e`, and the entry example, `auth-example-e2e`, on the auth stand. The
commands below are the first one's.

```bash
pnpm exec nx run message-bus-admin-e2e:e2e # raises its own stand and takes it down
pnpm run serve:stand                       # the same stand for looking by eye: 3310 and 4310, its own seeded database
```

The stand raises the receiver, the admin panel and the database for itself, and the run does not touch
the data of the working database. Its database lies in the container of the working one, on the port 55432.
`E2E_DB_PORT` moves the port only where another copy holds it: with the database of this copy up, it would
take the port from the working receiver. The suite takes the admin
panel address from `E2E_ADMIN_PORT` and the receiver one from `E2E_API_PORT`; the defaults stand
in `apps/message-bus-admin-e2e/stand/stand.mjs`.

There is no site and no rendering server in this tree, so the lines of the pattern about them are
not carried out here.

The receiver counts a client that has no visitor sign yet by its address, read from
`x-forwarded-for`, and takes no more than `CHAT_RATE_LIMIT` requests per minute from it. Each widget test in
`apps/message-bus-admin-e2e/src/chat-widget.spec.ts` sets its own address through
`page.setExtraHTTPHeaders`, and a new widget test does the same.
