# Scenarios — the entry module

The identifier goes at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason.

### SC-AUTH-1 — the stand is ready when the raising command returns

Given the stand is not raised
When the raising command is run
Then it returns only when Keycloak, its database and the mail catcher are healthy, and the realm loader exited with code 0

Not covered: the command `check:auth-stand` asks a raised stand. It runs in the gate before sending and in the pipeline, and the audit of specs reads only `.spec.ts` files

### SC-AUTH-140 — the stand is not raised while another working copy uses it

Given a step of the stand runs from another working copy
When the busy question of the stand is asked from this copy
Then it ends with code 1 and names the process and the directory of that copy

### SC-AUTH-2 — the discovery document names the realm issuer on the stand port

Given the stand is raised
When the discovery document of the realm is read
Then it names the issuer of the realm on the stand port and the S256 challenge method

Not covered: the command `check:auth-stand` asks a raised stand. It runs in the gate before sending and in the pipeline, and the audit of specs reads only `.spec.ts` files

### SC-AUTH-3 — the example client takes only the code flow with PKCE

Given the stand is raised
When the example client is read and asked for a password grant
Then it is public, requires PKCE S256, and the password grant is refused as a road the client does not have

Not covered: the command `check:auth-stand` asks a raised stand. It runs in the gate before sending and in the pipeline, and the audit of specs reads only `.spec.ts` files

### SC-AUTH-4 — a letter of the realm lands in the mail catcher

Given the stand is raised and a user has an address
When the realm sends that user a letter
Then the mail catcher holds the letter, and nothing leaves the machine

Not covered: the command `check:auth-stand` asks a raised stand. It runs in the gate before sending and in the pipeline, and the audit of specs reads only `.spec.ts` files

### SC-AUTH-5 — a second raising returns the realm to the file

Given the realm was edited in the console of a running stand
When the realm loader runs again
Then the realm matches the file again

Not covered: the command `check:auth-stand` asks a raised stand. It runs in the gate before sending and in the pipeline, and the audit of specs reads only `.spec.ts` files

### SC-AUTH-53 — the entry page offers Google exactly when the stand holds the keys of the owner

Given the stand raised with or without the keys of Google
When the entry page of the realm is opened
Then the Google provider is switched on and offered only when the keys are given

Not covered: the command `check:auth-stand` asks a raised stand. It runs in the gate before sending and in the pipeline, and the audit of specs reads only `.spec.ts` files

### SC-AUTH-129 — a service client reaches the admin API only with the scope of that API

Given the stand is raised, one service client holds a role of the admin API and the scope
`kc-admin-api`, and another holds neither
When each asks the admin API for the users of the realm by its own token
Then the first is answered 200 and the second 401

### SC-AUTH-130 — the database of the node is returned from a copy that was read first

Given a copy file on the node of Keycloak and the version the copy belongs to
When the way back is run
Then a composition of another version, a silent database or a copy that does not read to its end
changes nothing, and a sound copy stops Keycloak, makes the database anew, loads the copy and raises
Keycloak

### SC-AUTH-131 — every caller of the admin API gets its scope and is asked by its own token

Given service clients with and without a role of the admin API
When the scope command of the node is run
Then the list and the asking change nothing, the apply gives the scope to each caller, a scope held
as optional included, prints no secret, and ends red when the API answers one by anything but 200 or
403

### SC-AUTH-132 — the rollout is green only when every realm answers

Given the realm files of the node
When the realm check is run
Then it is green only when `master` and each realm of a file answer 200 on the discovery document
and the entry page, and its answer carries no realm name and no file name

### SC-AUTH-133 — a former Keycloak gets a realm file without the scope of the admin API

Given a production composition of a Keycloak older than the scope
When the production realm file is built
Then it names neither the scope nor a list of client scopes

### SC-AUTH-135 — the production realm gives a person time for the letter and the page

Given the stand realm file
When the production realm file is built
Then the link of a letter lives 86400 seconds, a step of the sign-in 1800 and the link of an address
check 15552000. The address of the bus admin is the production origin. Neither the whole sign-in nor
the letter of an administrator is named

### SC-AUTH-137 — a person sets a new password by the letter of a reset

Given a person of the stand who asks for a reset letter on the entry screen
When the person follows its link and sets a new password
Then the link lives 86400 seconds, and the admin opens to the person

### SC-AUTH-136 — the lifetimes of the file return to a running realm

Given the stand is raised, and the three lifetimes and the address of the bus admin are changed by
hand
When the realm loader runs again
Then the realm and the client hold the values of the file

Not covered: the command `check:auth-stand` asks a raised stand. It runs in the gate before sending and in the pipeline, and the audit of specs reads only `.spec.ts` files

### SC-AUTH-141 — the rollout is red when a realm has fewer people after the restart

Given the count of people per realm taken before the restart of Keycloak
When the count is checked after the realms are applied
Then the same or more people in every realm is green; fewer people in a realm, a realm gone, no
people before the restart, a database silent for the wait and a client that looks elsewhere than
Keycloak are red, and the output names numbers, not realms

### SC-AUTH-142 — the copy and the way back reach the database through one client

Given a composition of the node with a database service or with the Cloud SQL proxy
When the copy, its check or the way back calls the database
Then the call goes into the database service where it stands, otherwise into the network of the
running proxy with the password in no argument, and a proxy that is not running is named and nothing
is called; the probe loads a copy of Cloud SQL without its column parameters `pg_attver`, any other
load error is red, and a copy of a database service loads into the probe as `load` loads it

### SC-AUTH-143 — the rollout keeps the foreign files of providers and is red when one is gone

Given the jar files of the node's `providers`, a link to one included, listed before the sync of the
rollout
When the sync puts the theme and the files are checked after the restart
Then a foreign file stays and the theme is put; every listed file in place is green, a new one too;
a listed file gone or the folder gone is red and named by a number, and a check without the list is
refused

### SC-AUTH-144 — the people of a realm stay when the realms are applied again

Given the stand is raised with its people
When the realm loader runs again, as the rollout runs it after the restart of Keycloak
Then the realm holds the same people

### SC-AUTH-164 — the rollout writes the secrets of the node into its environment file

Given secrets of Secret Manager named `auth-node-<VARIABLE>`, over several pages of the list, and an
environment file of the node with other lines
When the rollout takes the values before the composition is raised
Then each value stands in single quotes on the line of its variable, a new variable is added, the
other lines and a secret without the prefix stay as they were, the file is readable by its owner
only, the log names the variables and no value, and a second call leaves the file untouched

### SC-AUTH-165 — a closed Secret Manager leaves the environment file and the rollout goes on

Given the list of secrets answers 401 or 403
When the rollout takes the values
Then the file stays as it was, the call ends with code 0, and the log carries a warning that Secret
Manager is closed

### SC-AUTH-166 — a value the environment file cannot hold stops the rollout and names the secret

Given a secret whose value holds a line break, a single quote or a double quote at its edge, a name
that is no variable, or no readable version
When the rollout takes the values
Then the call ends with code 1 before Keycloak is restarted, names the secret and the reason and not
the value, and writes nothing, the good values neither; a value with spaces, `$`, `&`, `#` and a
backslash, written in single quotes, is read the same by `bash .` and by the admin scope command,
and compose takes single quotes literally too

### SC-AUTH-167 — the cloud part of the node is set up by one command from Cloud Shell

Given the environment file of the node and a project without the setup
When the owner runs the setup command with an address for the letters
Then the values both readers agree on become secrets with the prefix without their quotes, the last
of a repeated variable wins, any other line is named by its variable and not moved, no value is
printed; the machine gets an own account of the node, given again a role the fresh account is not
yet seen for; that account may reach Cloud SQL, write logs and metrics, list secrets without a
condition and read only those of the prefix by the number of the project, and the former account
gets nothing; an ephemeral address is kept before the
machine is stopped for the scope `cloud-platform`; the snapshot schedule, the check of the login and
an alert to the letter channel on that check are made, and the command ends with the line
`узел входа настроен`; without the address it changes nothing

### SC-AUTH-168 — the setup command repeated creates nothing and keeps the machine running

Given a project the setup command has already set up
When the command runs again, after a variable was added to the file, after a run broken between the
stop and the start, or with the answer «нет» to the change of the scope
Then only the secret of the added variable is created, a stopped machine is started before anything
reaches it, a failed change of the scope still starts the machine; a login silent after the start, a
check that was not made and the answer «нет» end with code 1 and name what is not done, and with
«нет» the machine is not stopped and the command says what the rollout will print
