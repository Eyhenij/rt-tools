# The entry module — where the rules are carried out

The first column is the rule verbatim, as it is written in the "Rules" section of the spec. A rule
without a line and a line without a rule is a divergence.

- **The stand is raised by one command and is ready when the command returns.** — `deploy/auth/compose.yml:healthcheck` — every service declares its health, and the raising script in the root package waits for it and for the realm loader to exit with code 0
- **The realm, its clients and roles are applied from a file in the repository at every start.** — `deploy/auth/compose.yml:IMPORT_CACHE_ENABLED`
- **The stand takes no port another stand on the machine already holds.** — `deploy/auth/compose.yml:ports`
- **The stand is not raised while another working copy uses it.** — `apps/auth-example-e2e/stand/auth-stand-busy.mjs:standUsers` — the first step of `serve:auth`, `check:auth-stand` and the stand script of the example suite
- **The stand sends mail to a local catcher, not out.** — `deploy/auth/realm/rt.json:smtpServer`
- **The example client uses the code flow with PKCE and does not accept a password grant.** — `deploy/auth/realm/rt.json:directAccessGrantsEnabled`
- **The stand is checked by a command that asks it, not by a look at the console.** — `apps/auth-example-e2e/stand/auth-stand-check.mjs:scenario`
- **The stand offers the entry through Google only when the keys of the owner lie in its environment.** — `deploy/auth/compose.yml:RT_GOOGLE_ENABLED`
- **A production rollout puts the released theme named by version and sum, and ends red when the node holds or serves another.** — `.github/workflows/deploy-auth.yml:THEME_SHA256`. One restart at `.github/workflows/deploy-auth.yml:force-recreate`, the sum on the node and the served file at `.github/workflows/deploy-auth.yml:Theme check`
- **A production rollout is green only when every realm of the node answers 200.** — `.github/workflows/deploy-auth.yml:Realm check` calls `deploy/auth/prod/realm-check.py:faults`; the health of the container is judged by the code at `deploy/auth/prod/docker-compose.prod.yml:healthcheck`
- **A service client reaches the admin API only with the scope of that API.** — `deploy/auth/realm/rt.json:defaultClientScopes`, asked by `apps/auth-example-e2e/stand/auth-stand-check.mjs:scenario`
- **On the node the scope is given by one command that asks the API by the token of each caller.** — `deploy/auth/prod/admin-scope.py:serve`
- **The production realm file names the scope only for a Keycloak that has it.** — `tools/auth-realm-prod.mjs:hasAdminScope`
- **The database of the node is returned from a copy by one command that reads the copy first.** — `deploy/auth/prod/restore.sh:compose`
- **A production rollout counts the people of every realm before the restart and is red when a realm has fewer after it.** — `deploy/auth/prod/people.sh:count`, called twice by `.github/workflows/deploy-auth.yml:people.sh check`
- **A production rollout keeps the files other products put in `providers` and is red when one is gone.** — `.github/workflows/deploy-auth.yml:P providers/*`, the list before the sync and the check after the restart by `deploy/auth/prod/providers.sh:check`
- **The copy, its check and the way back reach the database of the node by one client.** — `deploy/dump.sh:db`, called by `deploy/auth/prod/restore.sh:dump.sh client`
- **A production rollout writes the secrets `auth-node-*` of Secret Manager into the environment file of the node before the composition is raised.** — `deploy/auth/prod/env-sync.py:merge`, the secrets read by `deploy/auth/prod/env-sync.py:fetch`, called by `.github/workflows/deploy-auth.yml:python3 env-sync.py .env.prod` before the first `docker compose`
- **The cloud part of the node is set up by one command from Cloud Shell, repeated without harm.** — `deploy/auth/prod/gcloud-setup.sh:secretAccessor`; the machine started again at `deploy/auth/prod/gcloud-setup.sh:trap`
- **A person has a day to follow the letter of a reset and half an hour for a step of the sign-in.** — `deploy/auth/realm/rt.json:actionTokenGeneratedByUserLifespan`. The page limit at `deploy/auth/realm/rt.json:accessCodeLifespanUserAction`, the production address of the admin at `tools/auth-realm-prod.mjs:baseUrl`, asked on a running realm by `apps/auth-example-e2e/stand/auth-stand-check.mjs:scenario`
