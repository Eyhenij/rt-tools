# Binding — the release journal of a package

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **The release section holds one line per task of the release.** — `tools/changelog-release.mjs:sectionOf` — the merges of the range, one line per key. Scenario SC-AK-2282.
- **The title of a line is the title of the PR.** — `tools/changelog-release.mjs:titleOf` — the subject, the first line of the body, the host. Scenario SC-AK-2282.
- **An epic, a task that changed no shipped file and a commit outside a task PR give no line.** — `tools/changelog-release.mjs:sectionOf`; `tools/changelog-release.mjs:epicKeys` — the own commits by the key, the shipped files, the «Эпик:» lines. Scenario SC-AK-2283.
- **A breaking task carries ⚠.** — `tools/changelog-release.mjs:sectionOf` — `!` in the type, `BREAKING CHANGE` in the body. Scenario SC-AK-2284.
- **A host that does not answer stops the release, and the journal stays as it was.** — `tools/changelog-release.mjs:hostTitle` — a refusal throws before the write. Scenario SC-AK-2284.
- **The heading keeps the form the release metric and the split read.** — `tools/changelog-release.mjs:main` — the level by the version, the compare link and the date. Scenario SC-AK-2284.
- **The journal is split by the move that grows it.** — `tools/changelog-split.mjs:split` — called by the same step of the publication workflow. Scenario SC-AK-680.
