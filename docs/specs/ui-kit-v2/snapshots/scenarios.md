# Scenarios — the snapshots of the showcase

The prefix `SC-UKV` is shared across the domain together with the subdomains. The numbers were not
changed at the move into the subdomain: the titles of the tests refer to them.

What a scenario is covered by is said under it. Where the run does not cover a scenario, that is said
openly.

### SC-UKV-01 — an edit of the design that changed a matrix fells the run

Given a reference is shot at a matrix of the states of a component
When a common token of the design changes the look of at least one cell of that matrix
Then the run of the snapshots names that story as diverged and gives out the share of the divergence

Not covered: it cannot be closed by a test with an identifier — it is checked by the run of the snapshots, and its tests are created by the stories of the showcase and carry no identifier. Checked on the spot: the padding of a label was increased by a pixel — the run named 14 diverged stories in four components and gave out the share of the divergence at each.

### SC-UKV-02 — a story marked by an exception gives no frame, and an unmarked one gives it

Given the showcase holds a matrix of a component and a story with the values by default marked by an
exception with a reason
When the run of the snapshots goes
Then the matrix is shot, and the marked story gets no frame and is not created in the catalogue of the
references; a matrix at which there is no sign at all is shot on a par with the rest

Coverage: partial — the spec checks the form of the mark, not that a marked story gives no frame. The second is checked by the run of the snapshots: 62 stories out of 288 are lifted from the shooting by a reason, the rest gave 255 frames together with the frames of the thresholds.

### SC-UKV-03 — a frame of a threshold is taken at every threshold the component names

Given three thresholds of the width are declared in the styles of one component, and none at another
When the run of the snapshots goes
Then four frames are checked at the first — the base one and one at every threshold — and one at the
second

Coverage: partial — the spec checks the side of a threshold and the list, not the shooting of a frame in a window of that width. The second is checked by the run of the snapshots: 29 frames of the thresholds at five folders.

### SC-UKV-04 — an overlay that did not open by the minute of the shooting fells the run

Given a story opens an overlay itself, and by the minute of the shooting it did not open
When the story is shot
Then the run refuses and names the reason, and a frame with a closed overlay does not become a reference

Not covered: it cannot be closed by a test with an identifier — it is checked by the run of the snapshots. Checked on the spot — the story of the hints `Hosts` refused by exactly this while the harness was moving the focus and putting out the neighbouring panels.

### SC-UKV-05 — there is no reference, and the run refuses instead of shooting after the fact

Given a story has no reference in the catalogue
When an ordinary run of the snapshots goes
Then the run names the story without a reference and refuses, and the file of the reference does not
appear silently

Not covered: it cannot be closed by a test with an identifier — it is checked by the run of the snapshots. Checked on the spot — the first pass over the marked-up showcase gave 230 such refusals, and not a single file of a reference appeared at that.

### SC-UKV-06 — two shootings in a row without edits agree

Given the kit and the showcase did not change between the shootings
When the run of the snapshots goes twice in a row
Then both runs are green, and not a single story is named as diverged

Coverage: partial — the test checks one source of a blinking frame: a story opens its overlay only
after the page fonts arrived, since CDK places a panel once and does not follow a trigger that grew
with the font. The determinacy itself is checked by two passes of the run in a row — 86.1 s and
91.0 s, both green, 255 frames agreed.

### SC-UKV-08 — a frame that diverged gives out a picture of the differences and leaves no files for a commit

Given at least one frame diverged
When the run ended with a refusal
Then the pictures of the differences are laid out as an attachment of the run, by them it is visible what
exactly went wrong, and not a single untracked file is left in the tree

Not covered: it cannot be closed by a test with an identifier — it is checked by the run of the snapshots together with the mask of the catalogue of the differences. Checked on the spot — a divergence made on purpose laid out 14 pictures of the differences, and `git status` after it showed not a single file for a commit.

### SC-UKV-09 — the theme of a frame is appointed by the harness, and the second theme is checked by a frame of its own

Given a story of the comparison of the themes is created at a component, and the dark theme is chosen in
the settings of the machine
When the run of the snapshots goes
Then the matrices are shot in the theme the harness appointed and agree with the reference, and the light
and the dark halves are checked by the frame of the story of the comparison of the themes

Not covered: it cannot be closed by a test with an identifier — the theme is appointed by the setting of the showcase, the second theme is checked by the frames of the stories of the comparison of the themes — there are 34 of them in the catalogue.

### SC-UKV-10 — a new component brings the reference itself, and a red frame is not merged

Given a new matrix of the states is added into the showcase
When the change with it comes for the checking
Then the run of the snapshots is green only provided that the reference of that matrix came by the same
change, while a red run holds the merge instead of staying a record in the output

Not covered: it cannot be closed by a test with an identifier — it is held by the step of the run in CI: it is blocking from the first day, and a missing reference of a new matrix fells it by a refusal.

### SC-UKV-11 — an exception without a reason fells the run

Given a story is marked by an exception, but the reason is not named at the mark
When the run of the snapshots goes
Then the run refuses and names that story, and a frame is not shot from it and it is not skipped silently

Coverage: partial — the spec checks that an empty reason reaches the harness empty, not that the run refuses at it. The second is checked by the run itself.

### SC-UKV-12 — a reference that has no story fells the run

Given a story is renamed, and its former reference stayed in the catalogue
When the run of the snapshots goes
Then the run refuses and names the orphaned reference, it does not pass it green

Not covered: it cannot be closed by a test with an identifier — it is checked by the checking of the catalogue against the registry of what was shot. Checked on the spot — four frames of the thresholds were orphaned when their stories fell before the shooting, and the run named each.

### SC-UKV-13 — the frame is taken by the root of the show, not by the whole page

Given a story draws a grid by the helpers of the showcase, and the page around the grid is noticeably
higher than it
When the story is shot
Then the frame holds the grid and does not hold the empty field of the page around it

Coverage: partial — the spec checks only that the sign of the root at the helpers and at the harness is one and the same. The area of the frame is checked by the run: a story without a root refuses with the demand to declare the frame a whole page, and three such shows were found that way.

### SC-UKV-14 — a reference is shot from what is fixed

Given a shooting opened up a divergence showing a defect of the kit
When the reference of that story is put into the catalogue
Then it is shot after the fixing of the defect, not over it

Not covered: it is not covered by the run at all — a frame of a defect cannot be told from a frame of the norm, and in that the danger of the rule consists. It is checked by the taking apart of the change. In this work it is carried out: 22 frames shot over an empty show and a page of a refusal were deleted, and a reference was shot only after a fixing or was not shot at all.

### SC-UKV-15 — the threshold of the divergence catches an edit of one token

Given the threshold is appointed by a measurement on a matrix
When one token of the design changes, touching one cell of the grid
Then the run names that story as diverged, it does not pass green

Not covered: it cannot be closed by a test with an identifier — it is checked by a measurement: an edit of one value of a padding felled 14 frames at the threshold 0.0002 of the area of the frame.

### SC-UKV-16 — the reshooting and the checking go by one harness in one environment

Given the references are reshot by the command of the reshooting
When an ordinary run of the checking goes right after that
Then it is green without a single edit of the kit

Not covered: it cannot be closed by a test with an identifier — the reshooting and the checking go by one harness, and the pass of the checking right after the reshooting is green.

### SC-UKV-17 — the language of a frame is appointed by the harness, not by the settings of the machine

Given a language different from the language of the frame is chosen in the environment of the run
When the run of the snapshots goes
Then the labels in the frames are the same as in the references, and not a single story is named as
diverged

Not covered: it cannot be closed by a test with an identifier — the language of the labels is nailed in the setting of the showcase and is not taken from the environment.

### SC-UKV-18 — the run refuses when the wrong showcase is at the address

Given another showcase answers at the named address
When the run of the snapshots of the second goes
Then the run refuses and names the address and the sign the showcase was recognised as a foreign one by,
and the frames are not checked against a single reference

Not covered: it cannot be closed by a test with an identifier — it is checked by the recognising of the showcase by the index of the stories: the run refuses before the first shooting, naming the address and the path the stories came from.

### SC-UKV-19 — a story that fell is named once and is not shot anew

Given a story did not reach the needed state
When the run reached it
Then it is named as fallen and is not shot a second time, and the run stays red

Not covered: it cannot be closed by a test with an identifier — no repeats are set at the run at all. A blinking story is visible as blinking — that is how an unhandled refusal of the loading of the icons was found that felled one or two stories per pass.

### SC-UKV-20 — a pinpoint reshooting does not touch the neighbouring references

Given the references of many stories lie in the catalogue
When the reshooting of one named story goes
Then only its reference is rewritten, and the rest of the files of the catalogue are not changed

Not covered: it cannot be closed by a test with an identifier — checked on the spot: the reshooting of one table rewrote its two frames and did not touch the other 253.

### SC-UKV-53 — an unfinished component does not get into a frame

Given a story shows a component whose filling arrives by a dynamic import
When the run of the snapshots reaches that story
Then the frame is shot after the component took the sign of the unfinishedness off itself, not by a
counting of the time

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/rich-editor/rt-rich-editor.component.spec.ts`.

### SC-UKV-54 — an opened panel lives until the frame

Given a story opens a panel of the kit itself and names its node by a parameter of the shooting
When the run of the snapshots reaches that story
Then the panel in the frame is open, and a story that has no named node by the minute of the shooting
fells the run

Not covered: it cannot be closed by a test with an identifier — checked on the spot: two frames of a whole
screen came out with a closed panel and a green run until the refusal was created.

### SC-UKV-57 — a frame of a whole page is shot by a widened window, not by a shooting past its bounds

Given a story declared a frame of a whole page, and the page does not fit into the base window
When the run of the snapshots reaches that story
Then the window is widened to the sizes of the page, the show is waited for as having stood, and only
after that an ordinary frame is shot; the scroll of the inner ribbons and the height of the page do not
change at that

Not covered: it cannot be closed by a test with an identifier — it is checked by the run of the snapshots. Checked by a measurement: at a shooting past the bounds of the window the ribbon of the viewer of the photos lost its scroll — 2624 to 2 — and the first snapshot of the set instead of the last got into the frame, while the height of the page went away by two pixels; after the widened window three frames in a row coincided pixel for pixel, and the ribbon stayed at the last snapshot.

### SC-UKV-131 — a frame by the root of the show is shot by a window widened to that root

Given a story whose root of the show is higher than the base window
When the run of the snapshots reaches that story
Then the window is widened to the sizes of the root, the show is waited for as having stood, and only
after that an ordinary frame is shot; the height of the root does not change between the measurement
before the frame and the one after it, and the scroll of the page does not go away

Not covered: it cannot be closed by a test with an identifier — it is checked by the run of the
snapshots. Checked by a measurement: at a shooting past the bounds of the window the root lost two
pixels of height between the measurement before the frame and the one after it — 812 to 810, 1072 to
1070 — and the page went away by sixteen pixels of scroll; the neighbouring story was then shot by an
already shifted page, so a rearrangement of the stories in the file moved seven frames nobody had
touched. With the widened window the height holds — 890 became 892, 710 became 712 — and coincides
with a measurement of the same story opened on a page of its own, where nothing had been shot before
it.

### SC-UKV-132 — a probe pointed at a showcase without stories names the showcase, not the harness

Given a probe of the snapshot harness and a showcase at the named address that shows no story
When the probe opens a story on that showcase and waits for the root of the show
Then the probe leaves with a refusal that names the address, how many roots the page holds, whether the
story is still at preparing and which requests the showcase refused; a failure that is not a running-out
of the wait is not turned into such a refusal and goes on untouched

Covered by `tools/tests/showcase-probe.test.sh` — ten outcomes over a substituted page, without a browser;
the set is not seen by the gatherer of the coverage. Checked on the spot: a page holding the sign of
preparing and one refused request got out of both probes of the second showcase the same named refusal and
the code one, in place of the former bare failure of the wait.

### SC-UKV-142 — a consumer brings back a story index the showcase lost

Given a raised showcase whose indexer kept a failed parse of a story file, so that `/index.json` answers
with a refusal naming that file, while the file itself lies in the tree whole
When the sweep over the stories or the snapshot run reads the index of that showcase
Then every file the refusal names is poked so that the showcase's watcher fires over it. The index is
waited for up to half a minute, and the run goes on over the one that came back, saying aloud that it did.
An index that did not come back leaves the run with a refusal naming those files. A refusal naming no file
at all refuses at once rather than waiting

Covered by `tools/tests/showcase-probe.test.sh` — eleven outcomes over a substituted index, without a
showcase; the set is not seen by the gatherer of the coverage. Checked on the spot: a story file spoilt
under a raised showcase dropped `/index.json` to a refusal, and the return of the file brought the index
back to 200 — that is the very event the poke stands in place of.

### SC-UKV-143 — the showcase starts over a cache without hot update leftovers

Given a showcase build cache holding files of past hot updates next to the compiled bundles
When the showcase is raised by the tree's command
Then the leftovers are removed before the start and the bundles stay, and how many were removed is
said aloud. A cache that is not there at all is not a refusal: the call goes before every raising

Covered by `tools/tests/showcase-cache-clean.test.sh` — four outcomes over a substituted cache,
without a showcase. Checked on the spot: over a cache with 5860 leftovers every story hung at
preparing with a 404 on `runtime_main.<hash>.hot-update.json`, and neither a page reload nor a
restart of the showcase cured it; after the removal the same story drew three showing roots with
no refused requests.

### SC-UKV-144 — the sweep over the stories survives a showing that did not open

Given a raised showcase and a showing that does not open — its page hangs, or the root of the showing
never appears
When the sweep over all the stories reaches that showing
Then the sweep records it as a finding naming how many showing roots the page held, whether the story
is at preparing and which requests the showcase refused, and goes on to the rest. The wait for the
showing is the load event and the appearance of the root rather than silence of the network: the
showcase in development mode holds the hot reload stream open. The drawing is waited for by the
measurement itself, so a story whose content arrives a moment later is not called empty

Covered by `tools/tests/showcase-probe.test.sh` — four outcomes of the shared wait with the exit
switched off, over a substituted page. Checked on the spot: the sweep over the raised showcase walked
546 stories and 79 overview pages whole, with no empty showings.

### SC-UKV-856 — the snapshot run refuses a story index that lost a story its references belong to

Given a raised showcase whose index lacks stories that reference files in the directory belong to
When the snapshot run of the second kit starts a full session
Then the index is read again a few times, because a lost entry came back on a repeat. An index that
stays incomplete ends the run before any frame is taken, with a refusal naming the missing story ids.
A reference belongs to the story whose id is its name without `.png` and without a `--w<width>` tail.
A pointed run — a match or a re-take of the named files — does not match the directory, since it opens
part of it

Covered by `tools/tests/showcase-probe.test.sh` — the pure matching of references against story ids,
without a showcase. The wait and the refusal of the run itself need a raised showcase that loses its
index, which happened twice on 12 October 2026 and cannot be raised on demand.

### SC-UKV-180 — the frame does not depend on a size the kit did not declare

Given the message field inside a showing whose cell has a width
When the field is measured
Then its width equals the cell's, and the browser's default size by the number of columns does not
reach it

Not covered: a style that applied is told from one that was only written by the drawn frame, and the
spec environment applies no styles at all. Closed by the seven reference frames of the family, taken
at the width of the showing's cell.

### SC-UKV-490 — a frame of a grid wider than the window holds every column

Given a grid of the showcase with ten columns of 160px, wider than the base window
When its frame is taken
Then the frame shows all ten columns: the grid does not scroll its matrix inside itself, and the
window grows to the right edge of the grid

Covered by `projects/ui-kit-v2/src/showcase/story-grid.component.spec.ts` — the styles of the grid
declare no scroll or clipping, so no ancestor inside the grid cuts the span. That the window then grows
is closed by the two frames of the radius grid: the controls and the surfaces, ten columns each.

### SC-UKV-1228 — a gesture of a story does not scroll the page

Given a story opens its panel by pressing a button near the bottom edge
When the gesture puts focus on the button
Then the page does not scroll, and no item slides under the resting pointer with its hint

### SC-UKV-1911 — a branch shoots the stories its edit reaches

Given a branch whose edit lies in a template, a style, a source behind a barrel or a story file
When the push set calls the snapshot step with the base of the push
Then the step shoots the story files the edit reaches by imports and ends with how many of how many
it shot. A branch that reaches no story ends with code 0 and builds no showcase

Covered by `tools/tests/affected-stories.test.sh` — the reach over a one-off kit. The step called whole with
a stand-in build and shooting — `tools/tests/visual-gate.test.sh`. The line of the set with a base and
without one — `tools/tests/push-heavy-subjects.test.sh`.

### SC-UKV-1912 — an edit whose reach is not recognised shoots everything

Given an edit of a setting of the showcase, a common style, an icon, the root or the scripts of the run, an
import that does not resolve, or a base that does not read
When the snapshot step asks for the touched stories
Then the answer is everything with its reasons, and the whole set is shot

Covered by `tools/tests/affected-stories.test.sh` and `tools/tests/visual-gate.test.sh`.

### SC-UKV-1913 — a run of the touched stories answers for every file it was given

Given the run of the touched stories ended, and a named file has no story or a story the run did not reach,
or a frame of a width its reference names is absent, or a reference without a story lies in the catalogue
When the step matches the registry of the taken frames and the exceptions
Then the step ends with a refusal naming the file, the story or the reference, whatever the shooting answered.
A red run does not call a frame it did not reach an orphan

Covered by `tools/tests/visual-gate.test.sh`.

### SC-UKV-2240 — an edit of comments in a step script shoots nothing

Given a branch edits a script of the snapshot step under `tools/visual/` or `tools/shot/`, and every changed
line is a comment or blank
When the snapshot step asks for the touched stories
Then the edit reaches no story. A line with code after the end of a comment, one code line among comments, a
piece of the edit that opens or closes a comment it does not close or open itself, a new or a deleted script
is everything, as before

Covered by `tools/tests/affected-stories.test.sh`.

### SC-UKV-2241 — a scenario does not see the base the runner gives its commands

Given the runner of the touched sets passes `RT_AFFECTED_BASE`, `RT_AFFECTED_HEAD` and `RT_SUITES_BASE` to
the commands it starts
When a set of `tools/tests/` runs under it
Then the harness takes the three names away, and a scenario of the touched command judges its one-off tree,
not the live branch; every name the runner gives stands in the harness, and every set of the directory reads it

Covered by `tools/tests/suite-env.test.sh`.
