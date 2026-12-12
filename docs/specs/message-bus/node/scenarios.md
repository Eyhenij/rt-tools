# Scenarios — the node and the delivery

The identifier goes at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason, and one closed from the side of the intake
but not from the side of the screen carries the mark "Coverage: partial".

Scenarios whose "Then" names a person and what they get on the screen are closed by an end-to-end
spec. Next to them go measurements in the browser and a live pass on the node; they do not count as a
replacement of the end-to-end spec.

### SC-MB-86 — the cargo arrives at the intake by the name

Given the tree is set to the address of the intake by the name
When the run of the sending sends a digest
Then the intake answers with a taken-in, and the record of the month is visible in the admin
application

Not covered: it is checked by a run of the sending from a live tree to a live node.

### SC-MB-87 — a request over the open protocol is led away to the protected one

Given the intake is raised on the node
When a request comes over the open protocol
Then it is led away to the protected connection, not refused

Not covered: it is checked by a request to the live node.

### SC-MB-88 — the browser accepts the certificate of the intake

Given the admin application opens by the name
When a person goes to it by a browser
Then the connection is protected, and there is no warning about the certificate

Not covered: it is checked by a browser on the live node.

### SC-MB-89 — the intake comes up by itself after a restart of the node

Given the node is rebooted
When it has come up
Then the database, the intake and the proxy work without a single command of a person

Not covered: it is checked by a reboot of the live node.

### SC-MB-90 — the cargo outlives the recreating of the containers

Given taken-in cargo lies in the intake
When a rollout recreates the containers
Then the cargo, the trees and the tokens stay in place

Not covered: it is checked by a rollout onto the live node.

### SC-MB-91 — the node raises the image of the commit that was rolled out

Given the rollout built the image of the commit
When the node raised the composition of production
Then the working container is marked by the sha of that commit, not by a moving tag

Not covered: it is checked by the output of the node after a rollout.

### SC-MB-92 — the migrations are rolled before the intake started answering

Given the rollout carries a migration of the storage
When the composition of production comes up
Then the intake starts answering only after the rolling ended in success

Not covered: it is checked by the order of the containers in the composition of production.

### SC-MB-93 — the rollout declares itself successful only after the answer of the probe

Given the composition of production is raised
When the rollout asks the probe of liveness
Then it ends in success only at an answer of the probe, and counts silence a refusal

Not covered: it is checked by a run of the rollout.

### SC-MB-94 — the cleaning keeps the three last sha and does not touch what is foreign

Given the images of the intake of several rollouts, the database and the proxy lie on the node
When the cleaning has worked
Then the three last sha of the intake stay, and the database and the proxy are not touched

Not covered: it is checked by a run of the cleaning on the node idle.

### SC-MB-461 — the dump of the intake goes into its database service

Given the production composition of the intake, and the composition of the entry node beside it
When the dump command asks which service holds the database
Then the intake answers its database service and the entry node the Cloud SQL proxy; a composition
that does not read for a missing variable stops the command with code 1 and its name, and no service
is answered

### SC-MB-95 — a loaded dump brings back the digest and the validity of the tokens

Given a dump of the storage was taken, and after it the storage was lost
When the dump is loaded back
Then the admin application shows the former cargo, and a tree with its token sends without a
repeated issuing

Not covered: it is checked by the probe on the node — `dump.sh probe` loads the dump into a one-off
database next to it and checks against the live one the count of the rows and the fingerprint of every
table; a divergence names the table.

### SC-MB-286 — the dump is taken by the schedule, and the seven last ones live on the node

Given the rollout reached the node
When the schedule of the user of the node is read
Then there is one line of the unloading of the dump in it, and the foreign lines are in place; after
the eighth unloading there are seven files in the directory of the dumps, and the rollout does not
touch the directory

Not covered: the schedule is read on the node by the command `crontab -l`; the limit of the kept dumps
and the merging of the line of the schedule were run on a copy of the composition of production and on
a substituted schedule.

### SC-MB-107 — a build without the client of the storage refuses and names the command

Given there is no directory of the client of the storage in the tree
When the build of the intake is called
Then the build stops and prints a line with the directory and the command it is created by

### SC-MB-108 — a client generated by half counts as a loss

Given the directory of the client exists, but there is no entry file in it
When the build of the intake is called
Then the build refuses the same way as at an absent directory

### SC-MB-109 — at a live client the check stays silent

Given the client of the storage is in place
When the build of the intake is called
Then the check prints nothing and the build goes its own way
