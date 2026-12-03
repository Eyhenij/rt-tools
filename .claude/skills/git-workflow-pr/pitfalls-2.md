<!-- rt-kit v0.43.0 · pitfalls/git-workflow-pr.2.github.md · 2869f545cb9e · правится надстройкой, не здесь -->
# The PR — cold part, continued

The second half of the pattern `git-workflow-pr`; the first is `pitfalls.md`.

## The PR state is read, not guessed

The calls that set the reviewer, labels and assignee answer with a zero code even when they did
nothing: GitHub silently drops a review request on the PR author. So after them the PR is reread:

```bash
# Keys in Latin letters: `jq` cannot parse an unquoted Cyrillic key and fails on it
$GH api "repos/$REPO/pulls/321" \
    --jq '{author: .user.login, reviewers: [.requested_reviewers[].login], labels: [.labels[].name]}'
```

The author here is `<бот>`. If it turned out to be the owner, the PR will have no reviewer at
all: the author cannot be made the reviewer, and no refusal comes for such a request. The owner
is told what was read, not what was ordered.

A discrepancy read has an assigned action: a PR's author cannot be changed, so it is closed and
opened anew with the machine account's token — carrying over the body, labels, reviewer and
assignee. The number changes, and links to the old one are rewritten in the same turn. A fork
brought to the owner here means the delivery order was read and not carried out.

The account one had to push from does not carry into this call: push and PR authorship are
chosen separately, and `GH_TOKEN` for publishing is always the bot's token.

It is reread by time too, not only after calls that silently did nothing: the PR state is read
before anything is said about it. Between "the run is green" and the next phrase the owner has
time to merge the PR, and everything said about it after that is about yesterday. That is how
the owner was offered to merge what they had merged an hour earlier.

The state is read before a push into a branch that has a PR too. A merged PR means the branch is
no longer on the server: the push will not update it but create it anew, and the contribution
stays outside the main branch. The push answer says this with a new-branch mark instead of a list
of commits — otherwise it looks exactly like a successful push.

**After a push that carries a merge of the base, the PR's count is matched against the comparison
of the branches.** The host counts the commits and files of a PR from the base commit it stored
when the PR opened or was last retargeted, and a push does not always move it. The base merged into
the branch then shows inside the PR as its own work: a PR with 30 commits of its own read as 153
with 371 files, while the comparison of the same branches answered 30 at the same minute. The count
is asked from both sides:

```bash
$GH api "repos/$REPO/pulls/321" --jq '{base: .base.sha[0:9], commits: .commits, files: .changed_files}'
$GH api "repos/$REPO/compare/<база>...<ветка>" --jq '{ahead: .ahead_by, behind: .behind_by}'
```

`commits` other than `ahead` is cured by setting the same base again — the host recounts the PR in
the same answer:

```bash
$GH api -X PATCH "repos/$REPO/pulls/321" -f base=<база> --jq '{base: .base.sha[0:9], commits: .commits}'
```

**The run's outcome is read by a separate call, not by the wait's return code.** The client
command that waits for the run's end returns zero on red too: it waited for the end, not for
success. Read as an outcome, this zero makes green what fell, and what was said to the owner
about a green run turns out to be about a red one. The run's state and conclusion are asked by
their own call — the same one that reads the PR state.

An open PR means the task awaits review — the column is moved in the same motion:

```bash
npm run task:move -- 86 in-review
```

This is not written as bare GraphQL by project, item and field option ids: the command knows
them itself, and a query assembled from memory silently sets the wrong column — the board has no
refusal for that.

## Answering under remarks

Remarks arrive on a PR in three places: a comment on a line, the text of a review and a comment in
the conversation. All three are read at once, before the first edit:

```bash
gh api repos/<владелец>/<репозиторий>/pulls/<номер>/comments --paginate \
    --jq '.[] | {id, user: .user.login, path, body}'
gh api repos/<владелец>/<репозиторий>/pulls/<номер>/reviews --paginate \
    --jq '.[] | select(.body != "") | {id, user: .user.login, body}'
gh api repos/<владелец>/<репозиторий>/issues/<номер>/comments --paginate \
    --jq '.[] | {id, user: .user.login, body}'
```

The person is asked by the asking tool whether to answer under them, in the turn the remarks were
read. The answer holds for this PR. Silence is not a yes: a message on the host stays there, and
it goes out under an account the person answers for.

After a yes every remark gets its own answer, once the edit has reached the host: a commit named
before the push does not exist for the reader yet.

```bash
gh api -X POST repos/<владелец>/<репозиторий>/pulls/<номер>/comments/<id>/replies \
    -F body=@ответ.md
```

The text of a review has no thread of its own, so the answer to it goes into the PR conversation:

```bash
gh api -X POST repos/<владелец>/<репозиторий>/issues/<номер>/comments -F body=@ответ.md
```

An answer is written in the owner's language and names one of two things: the commit that closes
the remark, or why the remark is declined. The count of answers is compared with the count of
remarks read at the start: a remark left without one is a remark the person checks again by hand.

## What is checked before the PR is published

Where the pipeline wakes for the base, it checks the PR before the merge; where it does not, the
push gate is the only check. Linters, unit tests, the build and hook scenarios are taken by the
push gate either way — below is what it does not know.

1. **The base is merged into this branch before the PR opens** — for a task branch that is the epic branch, for an epic branch the main one: `git fetch origin && git merge origin/<база>`, by the block of `git-workflow-merge`.
   Base freshness is not inherited between branches of one session: the second and the third
   are taken after their own `fetch`, not from the ref under the first. While work goes on, main
   moves ahead — most often by the same executor's own PR. Everything checked below is checked
   from this base: a PR from a diverged branch shows the reviewer the edit mixed with someone
   else's. Order and conflict resolution — pattern `git-workflow-merge`.
2. **The branch holds only the edit it was created for** — `git diff origin/<база>...HEAD --stat`. A
   foreign domain in the file list means the edit has spread, and it must be brought back within
   its bounds.
3. **No mock, no substituted response, no debug line** — `git diff origin/<база>...HEAD` is read whole,
   not by file names. They go to production silently and corrupt real data.
4. **The document goes in the same commit.** `docs-guard` names the pair, but it does not know
   the domain spec and an edit of its behaviour — that stays with the author.
5. **Text and layout checks are green** — those the tree created in `tools/`: scenarios against
   tests, paths in documents, lib layout, duplicates and classes without a rule. Which ones
   exist here — the rule's `implementation.md`.
6. **All applications of the tree build** — `nx build` for each; the push gate runs the build of
   what the branch touched, and an application nothing touched is built here.
7. **Visible text is entered in all translation locales** — by the dictionary completeness test,
   if the tree is translated.
8. **A layout edit is confirmed by a measurement**, not by a look, and captured on a narrow
   screen — pattern `browser-verification-measure`.
9. **A markup edit of the public site is checked on the production build in all translation
   locales** — the search visibility rule of the tree that has one.
10. **The PR body is assembled by the sample** — starts with the line `Closes #<номер>`, carries
    the six sections of pattern `git-workflow-pr-body` — the points and the goal tables among them — and labels, reviewer
    and assignee are set. The remaining step section names only what the work leaves to a person's
    hand, otherwise «Ничего»; the folder is taken apart before the PR opens.
11. **The PR title carries the task number and names it done:** `[<КЛЮЧ>-<номер>] <Что сделано>`,
    with the same number as the task and the branch name. The infinitive of the task does not
    carry into it, nor do the commit type and scope.
12. **The work queue matches** — `npm run check:board`. The task is on the board, with an
    assignee and the number in the title; one PR per task, and it closes the task whole.
13. **The PR state is read, not derived from return codes** — author `<бот>`, reviewer — the
    owner, labels the same as on the task, the commit count equal to `ahead_by` of the branch
    comparison. The owner is told what was read.
14. **The set is taken from the pipeline file, not assembled from memory.** The push gate is
    never narrower than the pipeline, and a check judges that. The declared exclusions of
    the set are read in its settings and run by hand.
15. **The set is revised after merging the base in.** It is chosen by what the branch now
    carries, not by what the author edited. A branch that touched no line of the showcase runs
    the showcase snapshots: since the merge the pipeline runs them on its code, and the red
    comes to its PR.

Where the pipeline wakes for this base, the list is about lifting the draft: the PR opens as a
draft after the task folder is taken apart and waits for the run. Items 1–15 are then passed before `gh pr ready`, and an unmet item means the draft
is not lifted — not that the PR does not open.

Where it does not wake, the same list is about opening: there is no second state to hold the work
in, so an unmet item means the PR does not open yet. No item asks for a run there: its place is
taken by the push gate, green before the sending.

Right after publishing the task is moved to review — `npm run task:move -- <номер>
in-review` — and `npm run check:board` is run once more: before the PR opens it does not judge
the column, after the opening it sees the discrepancy.

What was done by reasoning and what was done by measurement are told apart plainly in the PR
body: the unchecked named as checked, the reviewer takes as checked.

**The "What confirms it" section names what was not run too.** A list of one run cannot be told from
the full set, and by it the reviewer decides what need not be rechecked. The price of a mistake here
is trust in the section: once read as complete, from then on it is rechecked whole.

## Common misses

Misses about creating the task, the branch and the commit — pattern
`git-workflow-commit`; about the link line, the labels and the body — `git-workflow-pr-body`.

- A PR opened without a reviewer: it never reaches the owner's inbox at all, and the queue stands
  while looking as if it works. That is how sixteen PRs waited for a review nobody had requested.
