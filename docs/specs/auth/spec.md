# The entry module

**Status:** in force · **Revision:** 2026-12-12 · **Scenario prefix:** `SC-AUTH`
**Depends on:** none
**Laws:** `verifiability`, `delivery`
**Procedures:** none

One entry for every admin application: one Keycloak, a client per admin, rights as client roles.
So far the domain holds the stand — Keycloak with its own database, raised on a machine by one
command. The packages of the module and the example admin application are checked against it.

## Why

The entry module moves the entry of every admin application into one Keycloak. Without a stand
nothing of the module can be checked: the client has nowhere to send a person, the server has no
keys to check a token by, and the theme has nowhere to be shown.

## Terminology

| Term                  | What it is                                                                        |
| --------------------- | --------------------------------------------------------------------------------- |
| The stand             | Keycloak, its database and a mail catcher, raised together on one machine         |
| The realm             | One Keycloak realm shared by all admin applications; its users are the people     |
| A client              | One admin application in the realm; its client roles are the rights of that admin |
| The file of the realm | The realm, its clients and roles written in the repository and applied at start   |

### What it is called in the interface

Not applicable: the stand has no screens of its own. The entry screens belong to the theme task.

## Rules

- **The stand is raised by one command and is ready when the command returns.** Otherwise the first
  check after the start refuses for a reason that is not about the check.
- **The realm, its clients and roles are applied from a file in the repository at every start.** A
  realm edited by hand in the console lives on one machine and is lost with its volume.
- **The stand takes no port another stand on the machine already holds.** Keycloak, its database and
  the mail catcher listen on ports outside those of the other applications of the tree.
- **The stand is not raised while another working copy uses it.** The stand is one for the machine:
  raised from a second copy, it is recreated under the first one's suite, and that suite falls at
  sign-in. The refusal names the process and the directory of its copy.
- **The stand sends mail to a local catcher, not out.** Otherwise invitations and password recovery
  reach real addresses.
- **The example client uses the code flow with PKCE and does not accept a password grant.** The
  module promises no password grant; a client that accepts one lets a check pass by a road the
  module does not have.
- **The stand is checked by a command that asks it, not by a look at the console.** The command
  reads the discovery document of the realm, the example client and the mail settings, sends a test
  letter and finds it in the catcher.
- **The stand offers the entry through Google only when the keys of the owner lie in its
  environment.** Without them the provider is in the realm and switched off, and the entry screen
  shows no Google button. The keys never get into the history of the tree.
- **A production rollout puts the released theme named by version and sum, and ends red when the
  node holds or serves another.** Keycloak is restarted once: the theme lies in a volume, and a
  Keycloak left running keeps the theme it loaded at start. The rollout of a product compares the
  same sum, and a build from sources does not repeat it.
- **A production rollout is green only when every realm of the node answers 200.** The discovery
  document and the entry page of `master` and of each realm that has a file on the node; Keycloak
  opens its port before the start is over. The names of the realms stay off the log of the rollout,
  which is open.
- **A service client reaches the admin API only with the scope of that API.** Since Keycloak 26.8.2
  a token without `kc-admin-api` is answered 401; the check of the audience stays on.
- **On the node the scope is given by one command that asks the API by the token of each caller.**
  The realms of other products are not written in this tree, so the callers are read from Keycloak.
  Asked before an upgrade and after it, the callers get the same answers.
- **The production realm file names the scope only for a Keycloak that has it.** The way back to a
  former version is then the production composition alone: a former loader refuses the scope.
- **The database of the node is returned from a copy by one command that reads the copy first.** It
  runs on the former composition, reads the copy to its end and raises Keycloak. A load over the
  moved schema leaves a former version that answers a ready check and creates nobody.
- **A production rollout counts the people of every realm before the restart and is red when a realm
  has fewer after it.** Keycloak raised on an empty database answers a ready check and serves the
  entry page, and the realm check does not see it. The count is taken from the database Keycloak
  looks at; no people before the restart is a refusal, and the log names numbers, not realms.
- **A production rollout keeps the files other products put in `providers` and is red when one is
  gone.** The extensions of other products are put there by their own rollouts; a rollout that wiped
  one left their operations answering 404 while its own checks were green.
- **The copy, its check and the way back reach the database of the node by one client.** In a
  composition with a database service the client goes into it, otherwise into the network of the
  Cloud SQL proxy; the password of the database is in no argument.
- **A production rollout writes the secrets `auth-node-*` of Secret Manager into the environment file
  of the node before the composition is raised.** The owner sets a value in the console of Google, and
  a line without a secret stays as it was. A closed Secret Manager leaves the file with a warning; a
  value the file cannot hold stops the rollout before the restart and names the secret, not the value.
- **The cloud part of the node is set up by one command from Cloud Shell, repeated without harm.** It
  moves the values of the file into secrets and lets the machine read only those, under an own
  account of the node: a former one with the scope of the whole cloud could reach the whole
  project. It keeps the address of the machine,
  collects the logs, takes nightly snapshots and checks the login with a letter. The machine is
  stopped for its scope only after the owner's «да», and it is started again whatever fails; a run
  that left something undone ends with code 1 and names it.
- **A person has a day to follow the letter of a reset and half an hour for a step of the sign-in.**
  The link of an address check lives six months. The pages of a message, an error and a logout lead
  back to the admin. The whole sign-in and the letter of an administrator keep their own limits. The
  realm file names the values: where it is silent, Keycloak gives five minutes.

## What is out of scope

- The entry through Apple — postponed by the owner: Keycloak has no built-in Apple provider, and
  the generic OIDC broker refuses the form POST that carries the Apple address.
- The entry screens — the subdomain `theme`; their counters — the subdomain `counters`; the chat with
  the support on them — the subdomain `support-chat`.
- Keycloak in the production environment of the applications.
- The users of the existing applications — the import task of the epic.

## Contract

Not applicable: the stand serves the standard OpenID Connect endpoints of Keycloak.

### Refusal codes

Not applicable.

## Data

The Keycloak database of the stand, in a volume of its own. It holds nothing the file of the realm
cannot recreate except the users made by hand on the stand.

## Screens and states

Not applicable.

## Cross-cutting requirements

### Locales

The realm enables English and Russian. The texts of the screens belong to the subdomain `theme`.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

One realm for all admin applications, a client per application.

## Decisions

- **One realm for all admins, a client per admin.** One person enters every admin by one account;
  the rights of each admin are its own client roles. Rejected: a realm per application — a person
  would have an account per admin, which is what the module removes.
- **The realm is applied by keycloak-config-cli.** It applies a file again over a running realm.
  Rejected: the realm import at Keycloak start — it skips a realm that already exists, so an edit of
  the file does not reach a running stand.

- **The realm loader keeps the client roles the file does not name.** The catalog sync of every
  admin adds its rights as client roles, and the file knows nothing of them. Rejected: the file as
  the full list of roles — the next raising would take the rights away from people.
- **The stand holds a client for the catalog sync with a service account.** It may view and manage
  clients and nothing else. The secret is plain, as the other passwords of the stand.
- **The SCIM API and the rotation of client secrets are switched off.** No realm asks for either,
  and each adds an open interface. Rejected: the defaults of Keycloak 26.8.
- **The version of Keycloak is named with the sum of its image, and the volume of the stand database
  carries the version.** A newer version moves the schema, and a former one on it creates nobody.
- **A secret of the node is named by its variable with the prefix `auth-node-`.** One IAM condition
  on the prefix lets the machine read a secret the owner creates later. Rejected: the secrets of
  GitHub — the console of Google does not see them; a label — an IAM condition does not read it.

## Open questions

- `Q-1` — the names of the packages of the module. The epic plan proposes them; the work goes on
  with those names until the owner names others.

## History of changes

- 2026-10-05 — the stand of Keycloak, task RT-2529.
- 2026-10-05 — the client of the catalog sync and kept roles, task RT-2532.
- 2026-10-06 — the entry through Google by the keys of the owner, task RT-2534.
- 2026-11-30 — Keycloak 26.8.2, the scope of the admin API, the released theme and the way back of
  the node, task RT-3791.
- 2026-12-01 — the lifetimes of the letters and of a step of the sign-in, the address of the bus
  admin, task RT-3825.
- 2026-12-06 — the node in Cloud SQL through the proxy, the count of people in the rollout, task
  RT-3989.
- 2026-12-12 — the values of the node from Secret Manager and its cloud part from Cloud Shell, task
  RT-4197.
