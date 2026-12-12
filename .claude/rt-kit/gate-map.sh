#!/usr/bin/env bash
# The gate map override: what the other trees of the workshop do not have.
#
# The default is brought by the package — `.claude/rt-kit/defaults/gate-map.sh`: the tests, the
# components, the styles, the barrels, the manifests, the documents and the delivery commands are
# sorted out there. What stays here is this tree's own: the showcase, which has a rule of this
# tree; the barrels with the ng-packagr manifests; the receiver with its admin panel — and what a
# consumer tree does not have at all. The rules package is written here rather than only
# installed, so its source and the laid-out copies are sorted out by branches of their own: the
# source texts lead to the layers' structure, the executable to editing the source, the laid-out
# and the overrides to the layout.
#
# Two more branches mend the default where its sign is wider than its subject: a spec of code
# without a showing does not go to the component check rule, and the key of one's own edition in
# the manifest is not read as a dependency.
#
# The function prints the RULE NAME or stays silent. Silence means "there is no rule for this",
# and the gate lets the edit through.
#
# The order of the branches decides: the first match wins, so the specific goes before the
# general. A showcase file and a test file are not component files, and both branches must stand
# before the general extension branch, and one's own specific before the call of the default.

# Where a layer over the domain rule has nothing to say: a demonstration component of the showcase and
# a linter setting have no modules to divide. The rest of the showcase — its helpers and stores — is
# code like any other.
skill_layer_skip() {
    [ "$1" = "code-design" ] || return 1
    case "$2" in
        */stories/component/*.component.ts | */src/showcase/*.component.ts | */eslint/*.mjs) return 0 ;;
    esac
    return 1
}

skill_for() {
    kind="$1"
    target="$2"
    written="$3"

    case "$kind" in
        edit)
            case "$target" in
                # The table of assignments and the name of the copy hold the data of a copy, not a
                # text of the layer: no layer rule says anything about them.
                */.claude/rt-kit/assignments.md | */.claude/rt-kit/tree-name)
                    return 0
                    ;;

                # The roles, the commands, the settings and the session handover: the rule for
                # them is the thing itself.
                */.claude/agents/* | */.claude/commands/* | */.claude/workflows/* | */.claude/settings*.json | */.claude/handoff/* | */.claude/rt-kit/proposals/*)
                    return 0
                    ;;

                # A laid-out copy of a rule: it is edited not here but in the package source, and
                # the layout rule says so. Before, the whole helper directory was covered by one
                # silent branch, and the copies with their overrides were edited under no rule.
                */.claude/skills/*)
                    printf '%s\n' 'agent-kit'
                    return 0
                    ;;

                # The hooks, the overrides and the tree's traits: what the layout here differs
                # from the package one by. The layout rule names both the place of an edit and
                # the order of the build.
                */.claude/hooks/* | */.claude/rt-kit/*)
                    printf '%s\n' 'agent-kit-extend'
                    return 0
                    ;;

                */.claude/*) return 0 ;;

                # The task folder and the epic plan: the first edits of any task and of any epic.
                # The loop of a task is printed first and the default adds its own rule after it —
                # the course of a task for the folder, the wording rule for the plan.
                */docs/tasks/* | */docs/plans/*)
                    printf '%s\n' 'task-delivery-loop'
                    command -v skill_for_default >/dev/null 2>&1 && skill_for_default "$kind" "$target" "$written"
                    # A task plan naming a kit source brings the order of approvals before the code:
                    # the mockup question comes first, and the push check is too late for it. The
                    # text written or the plan on disk counts — an edit may not carry the path.
                    case "$target" in
                        */docs/tasks/*/plan.md)
                            case "$written" in *ui-kit-v2/src/*) printf '%s\n' 'kit-approval' ;; *)
                                grep -qF 'ui-kit-v2/src/' "$target" 2>/dev/null && printf '%s\n' 'kit-approval' ;; esac
                            # A plan naming a story file brings the showcase rule before the plan is
                            # approved: its steps check references, not a count of stories.
                            case "$written" in *.stories.ts*) printf '%s\n' 'rt-tools-storybook' ;; *)
                                grep -qF '.stories.ts' "$target" 2>/dev/null && printf '%s\n' 'rt-tools-storybook' ;; esac ;;
                    esac
                    return 0
                    ;;

                # The release of a package without a framework: the check of the built package, the
                # check of its wiring and the publication workflows. The branch stands before the
                # tree's checks below: `check-package-release.mjs` is one of them and would fall to
                # the verifiability rule, which knows nothing about a registry.
                */tools/verify-package.cjs | */tools/check-package-release.mjs | */.github/workflows/publish-*.yml)
                    printf '%s\n' 'package-release'
                    return 0
                    ;;

                # A spec of code without a showing. The branch stands before the general
                # `*.spec.ts`, which gives a spec to the component check rule: the node's code has
                # no showcases, no snapshots and no layout measurements, and out of forty-odd
                # kilobytes of that rule it needs one line.

                # A check of the tree and the cases next to it fall here too: the verifiability
                # rule holds everything such a check is written by — its place in the gate and in
                # the pipeline, the shape of its accepted list, the fail-open of a guard — while
                # the default leads neither the check nor a shell case file to any rule at all.
                # The generator of the kit's styling values: the scales, the islands of the theme
                # and the order of the sublayers are emitted here, so editing it is editing the
                # styling. The branch below covers the tree's checks alone, and this file fell
                # into no branch at all — while the styling articles themselves mark `*.mjs`.
                */tools/build-tokens-v2.mjs)
                    printf '%s\n' 'styling-bem'
                    printf '%s\n' 'rt-tools-styling'
                    return 0
                    ;;

                */projects/agent-kit/*.spec.ts | */tools/*.spec.ts | */tools/*.test.ts | */tools/*.test.sh | */tools/tests/* | */tools/check-*.mjs)
                    printf '%s\n' 'testing'
                    return 0
                    ;;

                # A skill of the rules package: the same two rules as the layers below, and the
                # shape of a skill on top. Without it a skill is written, split and carried over
                # from an owner's text with no rule about any of that loaded.
                */projects/agent-kit/assets/skills/*)
                    printf '%s\n' 'spec-driven'
                    printf '%s\n' 'agent-kit-source'
                    printf '%s\n' 'write-a-skill'
                    return 0
                    ;;

                # The source texts of the rules package. The default sorts them out by the file
                # name and takes an edit of a check to that check's rule, and a law and a rule to
                # the wording rule: the layers' structure is not loaded at all then.
                */projects/agent-kit/assets/laws/* | */projects/agent-kit/assets/rules/* | */projects/agent-kit/assets/patterns/*)
                    printf '%s\n' 'spec-driven'
                    printf '%s\n' 'agent-kit-source'
                    return 0
                    ;;

                # The suites of the package: the rule of the package source, and the testing rule —
                # a scenario number in their data is read by the spec check, and their output by nx.
                */projects/agent-kit/tests/*)
                    printf '%s\n' 'agent-kit-source'
                    printf '%s\n' 'testing'
                    return 0
                    ;;

                # The executable part of the package source: the hooks, the checks, the defaults,
                # the roles, the samples. It is edited here, and it reaches a tree only by a build
                # and a layout.
                */projects/agent-kit/assets/*)
                    printf '%s\n' 'agent-kit-source'
                    return 0
                    ;;

                # The manifest. The default judges it by one pattern over the pair "name — version
                # number", and it catches the key of one's own edition on a par with a dependency:
                # a version raise loaded the rule about foreign versions. One's own edition is
                # delivery.
                */package.json)
                    if printf '%s' "$written" | grep -qE '"(dependencies|devDependencies|peerDependencies|optionalDependencies|overrides|resolutions|packageManager)"'; then
                        printf '%s\n' 'dependencies'
                    elif printf '%s' "$written" | grep -oE '"[^"]+"[[:space:]]*:[[:space:]]*"[~^]?[0-9]+\.[0-9]+' | grep -qvE '^"version"'; then
                        printf '%s\n' 'dependencies'
                    elif printf '%s' "$written" | grep -qE '"version"[[:space:]]*:'; then
                        printf '%s\n' 'git-workflow'
                    fi
                    return 0
                    ;;

                # The generated storage client: the generator rewrites it whole, and there is
                # nobody to argue with it about techniques.
                */persistence/util/src/generated/*) return 0 ;;

                # The admin panel's end-to-end suite. Its specs go the user's path and live on the
                # stand: they are edited by the shared verifiability rule together with the stand
                # rule, not by the rule of a kit component's spec. The branch stands before the
                # general `*.spec.ts` and before the server one: their file names are the same.
                # The references of the suite lie inside its directory, and the branch above them
                # used to answer for them too: the frame rule was never reached on a reference at
                # all. A frame is judged by the component check rule — the same one that judges a
                # story frame — so it stands before the branch of the suite, not after it.
                */apps/message-bus-admin-e2e/__snapshots__/* | */apps/message-bus-admin-e2e/*/__snapshots__/*)
                    printf '%s\n' 'ui-component-tests-screens'
                    return 0
                    ;;

                # The two end-to-end suites and the question put to the entry stand: they are judged by
                # the verifiability rules, not by the rule of the showcase frames. The texts of the
                # entry suite stay with the wording rule, so its code and settings are named one by one.
                */apps/message-bus-admin-e2e/* | */apps/auth-example-e2e/src/* | */apps/auth-example-e2e/stand/* | */apps/auth-example-e2e/playwright.config.ts | */apps/auth-example-e2e/project.json)
                    printf '%s\n' 'testing'
                    printf '%s\n' 'browser-verification'
                    return 0
                    ;;

                # The server side. The front-end rules do not act on it — they say so themselves —
                # and the receiver's spec is run by the shared verifiability rule rather than by
                # the kit's rule. The branches stand before the general ones: the receiver's files
                # carry the same name suffixes.
                */apps/message-bus/*.spec.ts | */libs/message-bus*/*.spec.ts)
                    printf '%s\n' 'testing'
                    return 0
                    ;;
                # The closed set of rights and the realm description: a new right starts here.
                */libs/message-bus-common/src/lib/rights.ts | */deploy/auth/realm/*)
                    printf '%s\n' 'permissions'
                    return 0
                    ;;
                # The receiver's access guard: the refusal without a sign-in and without a right is
                # held by it, and the access rule is bound here. The branch stands before the
                # general server one.
                */libs/message-bus-api/access/*)
                    printf '%s\n' 'permissions'
                    return 0
                    ;;

                # The admin panel. Its libs lie in the family `libs/message-bus-admin`, and the
                # general server branch below would take them for itself: the names begin the same
                # way. The specific goes first.

                # The admin panel's route guard: it is the refusal without a sign-in here.
                */libs/message-bus-admin/*.guard.ts)
                    printf '%s\n' 'permissions'
                    printf '%s\n' 'angular-patterns'
                    return 0
                    ;;

                # The sign-in state of the shell keeps no records: it has neither an edit panel nor
                # an entity model, and there is nothing to demand the entity rules on it for. The
                # branch takes it to the default before the branches of the stores and the models
                # reach it.
                */libs/message-bus-admin/common/container/data-access/*|*/libs/message-bus-admin/common/container/util/src/lib/session.model.ts)
                    command -v skill_for_default >/dev/null 2>&1 && skill_for_default "$kind" "$target" "$written"
                    return 0
                    ;;

                # The section's list screen.
                */libs/message-bus-admin/*/feature/list/*)
                    printf '%s\n' 'lists'
                    return 0
                    ;;

                # The menu, the shell and the section addresses: a menu item and a route are
                # created by one declaration, and one rule edits them both.
                */libs/message-bus-admin/common/container/* | */libs/message-bus-admin/*.routes.ts | */apps/message-bus-admin/src/app/app.routes.ts)
                    printf '%s\n' 'navigation'
                    return 0
                    ;;

                # An entity's store and its edit panel.
                */libs/message-bus-admin/*.store.ts | */libs/message-bus-admin/*/feature/*-aside/*)
                    printf '%s\n' 'entity-conventions'
                    printf '%s\n' 'angular-patterns'
                    return 0
                    ;;

                # A record's model and its mapper — what is queried on the screen and what it is
                # translated by.
                */libs/message-bus-admin/*.model.ts | */libs/message-bus-admin/*.mapper.ts | */libs/message-bus-common/*.model.ts | */libs/message-bus-common/*.mapper.ts)
                    printf '%s\n' 'entity-models'
                    return 0
                    ;;

                # A file that is neither a component nor a store and still builds a derived
                # value. The signal rules are about exactly that, and by path alone such a file
                # reads as ordinary code: the derived text of a refusal was first put into a kit
                # signal from an `effect`, and the rule forbidding that was loaded only on the fix.
                # Judged by what is written into the file, not by its name.
                */apps/message-bus/*.ts | */libs/message-bus*/*.ts)
                    if printf '%s' "$written" | grep -qE '(^|[^[:alnum:]_])(effect|computed|toSignal)\('; then
                        printf '%s\n' 'angular-patterns'
                    else
                        printf '%s\n' 'typescript-conventions'
                    fi
                    return 0
                    ;;

                */apps/message-bus/* | */libs/message-bus*/*)
                    printf '%s\n' 'typescript-conventions'
                    return 0
                    ;;

                # The showcase page head and its own stylesheets: the icon fonts and their class
                # rules live here. A font declared in the stylesheet broke the paint probe, and a
                # class without a size shifted the menu icons; no rule was asked for either edit.
                # The branch stands before the general styles one: a showcase stylesheet is still
                # styles, so the styling pair follows the showcase rule.
                */.storybook/preview-head.html)
                    printf '%s\n' 'rt-tools-storybook'
                    return 0
                    ;;
                */.storybook/*.scss | */.storybook/*.css)
                    printf '%s\n' 'rt-tools-storybook'
                    printf '%s\n' 'styling-bem'
                    printf '%s\n' 'rt-tools-styling'
                    return 0
                    ;;

                # The kits' styling: the package rule speaks by the law's technique, one's own by
                # the tokens, the theme handles, the narrow-screen threshold and the cascade layers
                # of this tree. A pair, not a choice: the technique cannot be applied without the
                # names, and the names cannot be explained without the technique.
                *.scss | *.css)
                    printf '%s\n' 'styling-bem'
                    printf '%s\n' 'rt-tools-styling'
                    return 0
                    ;;

                # The cargo mark command: it is edited by whoever sorts the cargo out, and the
                # order of the sorting out must be known before the edit. The rule is the tree's
                # own: a consumer tree has no intake at all, and the package does not carry it.
                # The boundary debt list stood here too while it was alive; created anew, it comes
                # back to this branch.
                */tools/cargo-mark.mjs)
                    printf '%s\n' 'cargo-triage'
                    return 0
                    ;;

                # The snapshot harness, the reference images, the runner and the story sweep: the
                # showcase rule is about the shape of a story, not about checking a frame — here
                # the component check rule leads.
                # The harness carries the showcase waits and the probes of the references: both parts.
                */.storybook/test-runner.ts | */__snapshots__/* | */tools/visual/* | */tools/shot/* | */tools/story-sweep-v2.mjs)
                    printf '%s\n' 'ui-component-tests'
                    printf '%s\n' 'ui-component-tests-screens'
                    return 0
                    ;;

                # The rest of the showcase settings: the providers, the order of the sidebar, the
                # set of stories. Neither the linter nor the typecheck looks here at all — the only
                # check here is reading.
                */.storybook/*.ts)
                    printf '%s\n' 'rt-tools-storybook'
                    return 0
                    ;;

                # A wrapper of a story is a component: it is declared in three files like any
                # other, and the showcase rule says nothing about that. The branch below swallowed
                # the default whole, so a wrapper asked neither the uniformity rule nor the
                # component file rule — and two wrappers with the template and the styles inside
                # the class reached the push gate, after the frames had been taken and committed.
                # The default is called after the showcase rule rather than instead of it.
                */src/showcase/*.component.ts | */stories/component/*.component.ts)
                    printf '%s\n' 'rt-tools-storybook'
                    command -v skill_for_default >/dev/null 2>&1 && skill_for_default "$kind" "$target" "$written"
                    return 0
                    ;;

                # The harness of the showing: the grids, the rows, the themes, the snapshot
                # parameters. This is the showcase's demonstration code rather than the
                # application's components — the same rule leads it as the stories.
                */src/showcase/*)
                    printf '%s\n' 'rt-tools-storybook'
                    return 0
                    ;;

                # The showcase: it has a rule of this tree, and the package carries none. The
                # branch stands after the snapshot harness and before the general one: a story
                # file is not a component file.
                *.stories.ts | */stories/*.ts | */strories/*.ts | *.mdx)
                    printf '%s\n' 'rt-tools-storybook'
                    return 0
                    ;;

                # A component's spec: the default has the shared verifiability rule for it, while
                # the ready-made spec code and the order of checking lie in this tree's rule.
                *.spec.ts)
                    printf '%s\n' 'ui-component-tests'
                    return 0
                    ;;

                # The package's published surface: the default has none — the barrels are called
                # differently there, and there is no ng-packagr manifest at all.
                */public-api.ts | */ng-package.json)
                    printf '%s\n' 'lib-layers'
                    return 0
                    ;;
            esac
            ;;
        bash)
            # The commands that take a task, a branch and a delivery: the loop of a task is loaded
            # before the first of them. Printed on top of the default, which adds the delivery rule.
            #
            # Read by a plain match over the command text, not by the call check of the default:
            # that one misses the forms this tree types every day — a token prefix with `$(…)`,
            # `command gh`, `git -C <dir>`, `git checkout -q -b`, `npm run -s task:new`. The opening
            # of a PR is read where a command stands: a line start, `;`, `&`, `|`, `(`, `{`, a backtick, a
            # `!`, `then`, `do`, `else`, `if`, `eval` standing there, `-c "`, `-lc "`, past assignments,
            # `command`, `env`, `time`, `nohup`, `exec`, `sudo`, `xargs`; and so
            # a message that names it demands nothing.
            #
            # The options git takes before its verb (`-C <dir>`, `-c <key=value>`, `--no-pager`) are
            # skipped; a branch is taken by `-b`, `-B`, `-c`, `-C` or `--create` anywhere in the
            # segment, glued to its name or not, and by `git branch <name>`; the hosting client is
            # read by its name, by a quoted name and by a variable that holds `GH` in its name.
            gitv='(^|[[:space:];&|(/"])git([[:space:]]+(-[Cc][[:space:]]+[^[:space:]]+|--[a-z-]+(=[^[:space:]]+)?))*[[:space:]]+'
            prhead='(^|[;&|(`{]|(^|[;&|({])[[:space:]]*(!|then|do|else|if|while|until|eval)[[:space:]]+["'"'"']?|-[a-z]*c[[:space:]]+["'"'"'])[[:space:]]*'
            prhead="$prhead"'(([A-Za-z_][A-Za-z0-9_]*=("[^"]*"|'"'"'[^'"'"']*'"'"'|\$\([^)]*\)|[^[:space:];&|]*)|(command|env|time|nohup|exec|sudo|xargs)([[:space:]]+-[^[:space:]]*)*)[[:space:]]+)*'
            prcreate="$prhead"'("?([^[:space:];&|"]*/)?gh"?|"?\$\{?[A-Za-z_]*GH[A-Za-z_]*(:-[^}]*)?\}?"?)[[:space:]]+pr[[:space:]]+(create|new)([[:space:]);&|}`"'"'"']|$)'
            if printf '%s' "$target" | grep -qE \
                -e '(^|[[:space:];&|(/"'"'"'])task:new(["'"'"']|[[:space:]]|$)' \
                -e 'tools/task-new\.mjs' \
                -e "${gitv}"'(checkout|switch|worktree[[:space:]]+add)[^;&|]*[[:space:]](-[bBcC]|--create)' \
                -e "${gitv}"'branch[[:space:]]+[^-[:space:]]' \
                -e "${gitv}"'push([[:space:]]|$)' \
                -e "$prcreate"; then
                printf '%s\n' 'task-delivery-loop'
            fi
            # Opening a PR brings the closing pattern of the loop too: it holds the sample of the
            # body and the opening call, and an opening without them was refused twice on one task.
            # The form of the call is the one `prcreate` above names, for both blocks.
            if printf '%s' "$target" | grep -qE -e "$prcreate"; then
                printf '%s\n' 'task-delivery-loop-ship'
            fi
            # The read and the mark of the cargo: a record is validated before it is taken into
            # work, so the rule and its validation pattern are loaded before the first of them.
            if printf '%s' "$target" | grep -qE \
                -e '(^|[[:space:];&|(/"'"'"'])cargo:(pull|mark|close|fixed)(["'"'"';&|<>)`]|[[:space:]]|$)' \
                -e 'tools/cargo-(pull|mark|close|fixed)\.mjs'; then
                printf '%s\n' 'cargo-triage'
                printf '%s\n' 'cargo-triage-validate'
            fi
            # Taking the task folder apart waits for the green verdict of the push set: its rule is read first.
            printf '%s' "$target" | grep -qE -e '(^|[[:space:];&|(/"'"'"'])task:archive(["'"'"';&|<>)`]|[[:space:]]|$)' \
                -e 'tools/archive-record\.mjs' && printf '%s\n' 'archive-record'
            # The entry stand is one for every working copy and the pipeline runner, and a call that
            # changes it recreates the server under a neighbour's run: the stand pattern is demanded
            # before such a call. A command is read where it stands: at the start of the text, after a
            # separator or an opening bracket. The text is not parsed as a shell would parse it, so a
            # mention behind a separator inside a message or a here-document demands the pattern too:
            # that costs one read, a call passed by costs a neighbour's run. A continued line is
            # joined, the others are joined by «;».
            called="$(printf '%s' "${target//\\$'\n'/ }" | tr '\n' ';')"
            e2es='(auth-example|message-bus-admin)-e2e'
            # What may stand before the command in its place: wrappers and variables, in any order.
            before='((timeout[[:space:]]+(-[a-z][[:space:]]+[0-9]+[[:space:]]+)?[0-9]+[smh]?|gtimeout[[:space:]]+[0-9]+|caffeinate([[:space:]]+-[a-z]+)*|command|nohup|time|env|then|do|if|else|while|until|!|node[[:space:]]+[^[:space:]]*shot-browser\.mjs|[A-Za-z_][A-Za-z0-9_]*=("[^"]*"|'"'[^']*'"'|[^[:space:]]*))[[:space:]]+)*'
            head='(^|[;&|({])[[:space:]]*'"$before"
            pm='(pnpm|npm|yarn|npx)([[:space:]]+(-s|--silent|-w|run|exec|(-C|--dir|--prefix|--filter)([[:space:]]+|=)[^[:space:]]+))*[[:space:]]+'
            bin='([^[:space:];&|]*/)?'
            flags='([[:space:]]+-[^[:space:];&|]+)*[[:space:]]+'
            quote="[\"']?"
            end='([[:space:];&|)<>]|$)'
            verbs='[[:space:]](up|run|create|start|restart|pause|down|stop|kill|rm)'"$end"
            composed='docker([[:space:]]+|-)compose[^;&|]*'
            # A command named by itself, wherever it stands in the call.
            if printf '%s' "$called" | grep -qE \
                -e "$head$pm"'(serve:auth|serve:stand|check:auth-stand|test:affected)'"$end" \
                -e "$head($pm)?$bin"'nx[[:space:]]+run'"$flags$quote$e2es"':e2e' \
                -e "$head($pm)?$bin"'nx[[:space:]]+e2e'"$flags$e2es" \
                -e "$head($pm)?$bin"'nx[[:space:]]+(affected|run-many)[^;&|]*[[:space:]](-t|--targets?)([[:space:]]+|=)'"$quote"'([a-z0-9:-]+(,|[[:space:]]+))*e2e([[:space:],;&|)<>"'"'"']|$)' \
                -e "$head"'node[[:space:]]+((--[a-z-]+=[^[:space:]]+|--(enable|inspect|require|env|no|max|stack|trace)[a-z-]*)[[:space:]]+)*[^-[:space:];&|]*[^[:space:];&|]*-e2e/stand/(up|drop-stale|auth-stand-check)\.mjs' \
                -e "$head"'node[[:space:]]+apps/auth-example-e2e/stand/auth-stand-check\.mjs' \
                -e "$head($pm)?$bin"'playwright[[:space:]]+test[^;&|]*'"$e2es" \
                -e "$head$composed"'(deploy/auth/compose\.yml|(-p|--project-name)([[:space:]]+|=)rt-auth)[^;&|]*'"$verbs" \
                -e "$head"'docker[[:space:]]+(container[[:space:]]+)?(rm|restart|stop|kill|start)[^;&|]*[[:space:]]rt-auth-' ||
                # A command that is of the stand only from its directory: the change of directory and
                # the command are looked for apart, so other commands may stand between them.
                { printf '%s' "$called" | grep -qE "$head"'(cd|pushd)[[:space:]]+[^;&|]*'"$e2es" &&
                    printf '%s' "$called" | grep -qE -e "$head($pm)?$bin"'playwright[[:space:]]+test' \
                        -e "$head"'node[[:space:]]+stand/(up|drop-stale|auth-stand-check)\.mjs'; } ||
                { printf '%s' "$called" | grep -qE "$head"'(cd|pushd)[[:space:]]+([^;&|]*[/"'"'"'])?deploy/auth/?(["'"'"'[:space:];&|]|$)' &&
                    printf '%s' "$called" | grep -qE "$head$composed$verbs"; }; then
                printf '%s\n' 'browser-verification-stand'
            fi
            ;;
    esac

    # Everything else is sorted out by the package default: the tests, the components, the styles,
    # the barrels, the documents. The check for the declaration is needed in exactly one gap: the
    # package is updated while `sync` has not been run in this tree yet, and the default is not on
    # the disk. Without it the gate would stay silent on everything at once.
    command -v skill_for_default >/dev/null 2>&1 && skill_for_default "$kind" "$target" "$written"

    return 0
}
