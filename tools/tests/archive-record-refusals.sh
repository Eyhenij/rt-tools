#!/usr/bin/env bash
# The refusals of the record command: the second half of `archive-record.test.sh`, which sources it with
# its fixtures — one file does not fit the length limit.

# --- refusals -------------------------------------------------------------------------------
without() { printf '%s\n' "$1" | awk -v n="$2" '$0 == n {off = 1; next} /^## / {off = 0} !off'; }
price() { printf '%s\n' "$PROGRESS" | sed "s/^- \*\*Цена:\*\* .*/$1/"; }
FULL="$BODY"
BODY="$(printf '%s\n' "$FULL" | sed '/^## Чем подтверждено/,/^Closes #7$/d')"
repo
refused "no section in the body: what confirms it" '«Чем подтверждено»'
BODY="$(without "$FULL" '## Оставшийся шаг')"
repo
refused "no section in the body: the step left" '«Оставшийся шаг»'
BODY="$(printf '%s\n' "$FULL" | grep -v '^Секрет завести')"
repo
refused "no section in the body: only the footer in it" '«Оставшийся шаг»'
BODY="$(printf '%s\n' "$FULL" | sed 's/^Closes #7/Closes #99/')"
repo
refused "the body of another task" 'the body closes RT-99, RT-99, the branch is of RT-7'
BODY="$(printf '%s\n' "$FULL" | sed 's/^Closes #7/- fixes #99/')"
repo
refused "the body of another task by another word of the hosting" 'the body closes RT-99, RT-99, the branch is of RT-7'
BODY="$(printf '%s\n' "$FULL" | sed 's/^Closes #7/Часть #7/')"
repo
report "the body of a part of the task closes none" "$(code_of)" 0
BODY="$FULL"
repo
refused "no section in the body: no body on disk" 'the body of the PR is not on disk' "$WORK/none.md"
refused "no section in the body: a directory for the body" 'the body of the PR is not on disk' "$WORK"
TITLE='[RT-7] ' refused "the title is empty" 'the title of the PR is empty'
TITLE='--dry' refused "the title is empty: a flag in its place" 'the title of the PR is empty'
TITLE='[RT-99] Чужая' refused "the title of another task" 'the title names RT-99, the branch is of RT-7'
TITLE='rt-7: своя' code_of >/dev/null
report "the title names the task in small letters" "$(head -1 "$R/$REC")" '# RT-7 — своя'
repo
TITLE='rt-99: Чужая' refused "the title of another task with no brackets" 'the title names rt-99, the branch is of RT-7'
repo '' "$(without "$GRILL" '## Просьба владельца')"
refused "no request in the grill" 'no request of the owner'
repo '' "$(printf '%s\n' "$GRILL" | grep -v '^>' | sed 's/^## Что уже/<!-- слова владельца -->\n\n> <verbatim>\n\n&/')"
refused "no request in the grill: a comment and the hint of the sample alone" 'no request of the owner'
repo '' "$(printf '%s\n' "$GRILL" | sed 's/^> но не теряй слов/&\n\n```\n/')"
refused "a code block of the grill does not end" 'the grill holds a code block that does not end'
repo '' "$(printf '%s\n' "$GRILL" | sed 's/^> но не теряй слов/&\n\n```git status``` одной строкой/')"
report "a code span of three backticks opens no block" "$(code_of) $(has 'одной строкой')" '0 1'
repo '' "$(printf '%s\n' "$GRILL" | sed "s/^Запись груза: .*/<https:\/\/x.y\/$KEY>/")"
report "the head of the grill keeps an address in angle brackets" "$(code_of) $(has "<https://x.y/$KEY>")" '0 1'
repo
TITLE="[RT-7] Записей
меньше"
report "a title of two lines is one" "$(code_of) $(head -1 "$R/$REC")" '0 # RT-7 — Записей меньше'
unset TITLE
repo "$(printf '%s\n' "$PROGRESS" | sed 's/^## Handover/```\n&/')"
refused "a code block of the progress does not end" 'the progress holds a code block that does not end'
repo "$(without "$(without "$PROGRESS" '## Decisions along the way')" '## Решения по ходу')"
refused "no decisions in the progress" 'no decisions along the way'
repo "$(printf '%s\n' "$PROGRESS" | grep -v 'Цена:')"
refused "no price among the decisions" 'do not say «Цена»'
repo "$(price '- **Цена:**')"
refused "no price among the decisions: the item is empty" 'do not say «Цена»'
repo "$(price '- **Цена:**\n- Другое решение.')"
refused "no price among the decisions: an empty item before another" 'do not say «Цена»'
repo "$(price '- **Цена:** —')"
refused "a price given by a dash names what to write" 'work that cost nothing beyond its plan writes «по плану»'
repo "$(price '- **Цена:** по плану')"
report "a price written as the refusal names it is taken" "$(code_of)" 0
repo "$(price '- **Цена:** 15 %')"
report "a price given by a number is taken" "$(code_of)" 0
repo "$(price '- **Цена:** <сколько>\n- **Цена:** сутки')"
report "a price beside the hint of the sample is taken" "$(code_of)" 0
repo "$(price '- **Цена:**\n    - **Отменено:** нет')"
refused "no price among the decisions: another item under it" 'do not say «Цена»'
repo "$(price '- **Цена:** …')"
refused "no price among the decisions: an ellipsis" 'do not say «Цена»'
repo "$(price '- **Цена:** TODO')"
refused "no price among the decisions: a stub" 'do not say «Цена»'
repo "$(price '- **Цена:** <сколько>')"
refused "no price among the decisions: the hint of the sample" 'do not say «Цена»'
repo "$(price '<!--\n- **Цена:** в комментарии\n-->')"
refused "no price among the decisions: in a comment" 'do not say «Цена»'
repo "$(price '```\n- **Цена:** в коде\n```')"
refused "no price among the decisions: in a code block" 'do not say «Цена»'
repo "$(printf '%s\n- **Цена:** не там.\n' "$(printf '%s\n' "$PROGRESS" | grep -v 'Цена:')")"
refused "no price among the decisions: it stands in another section" 'do not say «Цена»'
repo "$(printf '%s\n' "$PROGRESS" | grep -v 'Отменено')"
refused "the decisions of the grill that were cancelled are not named" 'do not say «Отменено»'
repo "$(printf '%s\n' "$PROGRESS" | sed 's/^- \*\*Отменено:\*\* нет\.$/- **Отменено:** —/')"
refused "nothing cancelled given by a dash names what to write" 'work that cancelled nothing writes «нет»'
repo
printf 'ещё\n' >> "$R/$F/progress.md"
refused "an edit in the folder" "edits past the commit: $F/progress.md"
repo
printf 'ещё\n' >> "$R/$F/progress.md"
git -C "$R" add -A
refused "an edit in the folder: staged" "edits past the commit: $F/progress.md"
repo
printf 'черновик\n' > "$R/$F/draft.md"
refused "an untracked file in the folder" "untracked files: $F/draft.md"
repo
printf '*.log\n' > "$R/.gitignore" && commit ignore && green
printf 'лог\n' > "$R/$F/run.log"
refused "an untracked file in the folder: an ignored one" "untracked files: $F/run.log"
repo
printf 'заметки\n' > "$R/$F/notes.md" && commit notes
refused "a foreign file in the folder" "the record does not take: $F/notes.md"
repo
printf 'echo 1\n' > "$R/$F/probe.sh" && commit probe
refused "a foreign file in the folder: a script the commit of the plan lacks" "the record does not take: $F/probe.sh"
for name in grill plan progress; do
    repo
    git -C "$R" rm -q "$F/$name.md" && commit apart
    refused "the folder is not in the commit: $name" "the commit holds no $F/$name.md"
done
repo
git -C "$R" checkout -q --detach
refused "no branch is checked out" 'the branch carries no task number'
repo
mkdir -p "$R/docs/archive" && printf 'есть\n' > "$R/$REC"
refused "the record already stands: on disk" 'the record already stands'
# A record removed from the disk and standing in the commit is not written over either.
repo
mkdir -p "$R/docs/archive" && printf 'есть\n' > "$R/$REC" && commit record && rm "$R/$REC"
refused "the record already stands: in the commit" 'the record already stands'
# A folder git cannot remove and a record git does not take leave the copy as it was.
repo
mkdir -p "$R/docs/archive" && printf 'a\n' > "$R/docs/archive/a.md" && commit archive && green && chmod 555 "$R/$F"
refused "the folder cannot be removed" 'the folder could not be taken out, everything is put back'
chmod 755 "$R/$F"
# git removes what it can and answers with success: the script in a closed directory stays.
repo
(cd "$R" && git reset -q --soft HEAD~1 && mkdir "$F/roles" && printf 'echo 1\n' > "$F/roles/probe.sh" && git add -A && "${G[@]}" commit -q -m plan)
chmod 555 "$R/$F/roles"
refused "a script of the folder cannot be removed" 'the folder could not be taken out, everything is put back'
chmod 755 "$R/$F/roles"
repo
mkdir -p "$R/docs/archive" && printf 'a\n' > "$R/docs/archive/a.md" && commit archive && printf 'docs/archive/\n' > "$R/.gitignore" && commit ignore && green
refused "the record is ignored by the tree" 'the folder could not be taken out, everything is put back'

# A text the plan came with is not frozen: it is carried over or removed first.
repo
(cd "$R" && git reset -q --soft HEAD~1 && printf 'заметки\n' > "$F/notes.md" && git add -A && "${G[@]}" commit -q -m plan)
refused "a foreign file in the folder: a text of the commit of the plan" "the record does not take: $F/notes.md"

# A script the plan came with is frozen by the engine: it leaves with the folder and is named. An empty
# directory leaves too: the rerun of the steps would take it for a file left behind.
repo
(cd "$R" && git reset -q --soft HEAD~1 && printf 'echo 1\n' > "$F/probe.sh" && git add -A && "${G[@]}" commit -q -m plan)
mkdir "$R/$F/roles"
report "a foreign file in the folder: a script of the commit of the plan leaves with it" "$(code_of) $(said | grep -c "the commit of the plan holds it: $F/probe.sh") $(test -e "$R/$F" && echo stands)" '0 1 '

# A later version of the plan brings its script: the commit that changed the plan holds it, and it leaves too.
repo
(cd "$R" && printf 'v2\n' >> "$F/plan.md" && printf 'echo 1\n' > "$F/probe.sh" && git add -A && "${G[@]}" commit -q -m 'plan v2')
report "a foreign file in the folder: a script of a later commit of the plan leaves with it" "$(code_of) $(said | grep -c "the commit of the plan holds it: $F/probe.sh") $(test -e "$R/$F" && echo stands)" '0 1 '
# A script committed by itself stays refused after a later version of the plan: that commit did not bring it.
repo
printf 'echo 1\n' > "$R/$F/probe.sh" && commit probe
(cd "$R" && printf 'v2\n' >> "$F/plan.md" && git add -A && "${G[@]}" commit -q -m 'plan v2')
refused "a foreign file in the folder: a script of its own commit before a later plan" "the record does not take: $F/probe.sh"

# --- the verdict of the push set ----------------------------------------------------------------
# The folder leaves only on «the set is green» of a run without --no-pr, on the base as it stands, for
# the head and the copy that differ from the run only inside the task folder. A later line is the verdict.
ran() { green "$2"; printf '%s\n' "$1" >> "$RT_PUSH_AHEAD_LOG"; }
repo && rm "$RT_PUSH_AHEAD_LOG"
refused "push set: no log" 'no log of the push set'
repo && ran 'push ahead: not ready for a PR — no step started; fix the lines above and run the set again'
refused "push set: code 3 is no verdict" 'code 3 is no verdict'
repo && ran 'push ahead: red —'
refused "push set: red" 'the push set gave no green verdict: «push ahead: red —»'
repo && ran 'push ahead: not judged — the copy changed under it; run the set again'
refused "push set: not judged" 'gave no green verdict: «push ahead: not judged'
repo && ran 'push ahead: stopped by SIGTERM — the steps before it keep their marks'
refused "push set: stopped" 'gave no green verdict: «push ahead: stopped by'
repo && head -1 "$RT_PUSH_AHEAD_LOG" > "$WORK/run.log" && mv "$WORK/run.log" "$RT_PUSH_AHEAD_LOG"
refused "push set: the run goes on" 'no verdict line, the set still runs'
repo && green "push ahead: the PR is not asked about — a draft"
refused "push set: a run with --no-pr" 'the push set ran with --no-pr'
repo && green 'push ahead: the question about the PR ended with the code 1 — judged at the opening'; refused "push set: the PR question unanswered" 'whether the PR opens got no answer'
repo && git -C "$R" mv docs/plans/epic.md "$F/epic.md" && commit mv; refused "push set: a move into the folder" 'outside the task folder: docs/plans/epic.md'
repo && sed -i.bak 's/ pinned at [0-9a-f]*//' "$RT_PUSH_AHEAD_LOG" && rm "$RT_PUSH_AHEAD_LOG.bak"
refused "push set: a base with no commit" 'the log names no pinned base and tree of the run'
repo && sed -i.bak '1d' "$RT_PUSH_AHEAD_LOG" && rm "$RT_PUSH_AHEAD_LOG.bak"
refused "push set: a log with no tree line" 'the log names no pinned base and tree of the run'
repo && git -C "$R" update-ref refs/remotes/origin/main HEAD
refused "push set: the base moved since the green run" 'the base origin/main moved since the green run'
repo && printf 'x\n' > "$R/other.txt" && commit other
refused "push set: the head differs outside the folder" 'the head differs from the green run outside the task folder: other.txt'
repo && sed -i.bak 's/, tree [0-9a-f]*,/, tree 0000000,/' "$RT_PUSH_AHEAD_LOG" && rm "$RT_PUSH_AHEAD_LOG.bak"
refused "push set: the tree of the run is not in the copy" 'is not in this copy'
repo && printf 'x\n' > "$R/other.txt"
refused "push set: an untracked file outside the folder" 'edits outside the task folder are not committed and the set did not judge them: other.txt'
repo && printf 'y\n' >> "$R/docs/plans/epic.md"
refused "push set: an edit outside the folder" 'edits outside the task folder are not committed and the set did not judge them: docs/plans/epic.md'
repo && printf '%s\n' "${PROGRESS}" '- **Записано после зелёного:** итог круга.' > "$R/$F/progress.md" && commit round
report "push set: a commit inside the folder after the green run passes" "$(code_of)" 0
# Every missing item in one refusal: one at a time costs a commit and a call per item.
BODY="$(without "$(printf '%s\n' "$FULL" | sed '/^## Чем подтверждено/,/^Closes #7$/d')" '## Оставшийся шаг')"
repo "$(printf '%s\n' "$PROGRESS" | grep -v 'Цена:' | grep -v 'Отменено:')"
refused "all the missing items in one refusal" '«Цена»'
report "all the missing items in one refusal, a numbered line each" "$(said | grep -cE '(^|: )[1-4]\. .*«(Цена|Отменено|Чем подтверждено|Оставшийся шаг)»')" 4
BODY="$FULL"
