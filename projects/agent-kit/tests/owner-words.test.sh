#!/usr/bin/env bash
# Сценарии SC-AK-2117: каждое слово владельца — набранное сообщение и ответ в окне — дословно ложится в базу
# знаний ветки и на ветке задачи сразу коммитится одним своим путём; копия остаётся чистой, метка набора
# перед отправкой не сбрасывается. Вне ветки задачи, во время слияния, без настройки дерева, на отсоединённой
# HEAD и на сообщение приложения — по случаю.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "база знаний решателя"

H="$HOOKS/owner-words.sh"
T="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$T"' EXIT
unset RT_OWNER_WORDS RT_COMMIT_EMAIL
B=docs/product/owner-words
git -C "$T" init -q -b main
git -C "$T" config user.name probe
git -C "$T" config user.email probe@example.invalid
git -C "$T" config commit.gpgsign false
mkdir -p "$T/.claude/rt-kit"
printf 'RT_OWNER_WORDS=1\n' >"$T/.claude/rt-kit/project.sh"
printf '.claude/\n' >"$T/.gitignore"
git -C "$T" add -A && git -C "$T" commit -q -m base
git -C "$T" checkout -q -b RT-1-x

typed() { jq -cn --arg p "$1" '{session_id:"abcdef123456",hook_event_name:"UserPromptSubmit",prompt:$p}' | (cd "$T" && CLAUDE_PROJECT_DIR="$T" bash "$H"); }
answered() { jq -cn --arg q "$1" --arg a "$2" '{session_id:"abcdef123456",hook_event_name:"PostToolUse",tool_name:"AskUserQuestion",tool_response:{answers:{($q):$a}}}' | (cd "$T" && CLAUDE_PROJECT_DIR="$T" bash "$H"); }
holds() { grep -qF -- "$2" "$1" 2>/dev/null && echo да || echo нет; }
case_of() { report "SC-AK-2117 — $1" "$2" "$3"; }

typed 'Пушь без вопросов, всё решаем на планировании'
case_of 'набранное слово дословно в базе ветки' "$(holds "$T/$B/RT-1-x.md" '> Пушь без вопросов, всё решаем на планировании')" да
case_of 'слово закоммичено, копия чистая' "$(git -C "$T" show HEAD:$B/RT-1-x.md >/dev/null 2>&1 && echo да):$(git -C "$T" status --porcelain)" 'да:'
case_of 'сообщение коммита с ключом задачи' "$(git -C "$T" log -1 --format=%s)" 'docs: слова владельца (RT-1)'

answered 'Где хранить базу?' 'В репозитории'
case_of 'вопрос окна стоит отдельной строкой' "$(holds "$T/$B/RT-1-x.md" 'Вопрос окна: Где хранить базу?')" да
case_of 'ответ окна цитатой' "$(holds "$T/$B/RT-1-x.md" '> В репозитории')" да

typed "$(printf 'смотри лог:\nERROR at line 3\n  stack frame')"
case_of 'вставка записана дословно' "$(holds "$T/$B/RT-1-x.md" '>   stack frame')" да
typed 'токен ghp_abcdefghijklmnopqrstuvwxyz0123456789 не публикуй'
case_of 'ключ вырезан' "$(holds "$T/$B/RT-1-x.md" '> токен [ключ вырезан] не публикуй')" да

before="$(wc -l <"$T/$B/RT-1-x.md")"
typed '<task-notification>x</task-notification>'
case_of 'сообщение приложения не ложится' "$(wc -l <"$T/$B/RT-1-x.md")" "$before"

key_of() { (cd "$T" && . "$HOOKS/git-guard-push-marks.sh" && rt_push_mark_key builder ''); }
k1="$(key_of)"
typed 'ещё одно слово после набора'
case_of 'коммит слова не сбрасывает метку набора' "$([ -n "$k1" ] && [ "$k1" = "$(key_of)" ] && echo same || echo differs)" same

F="$T/.claude/fail"
mkdir -p "$F" && printf '#!/bin/sh\nexit 1\n' >"$F/commit-msg" && chmod +x "$F/commit-msg"
git -C "$T" config core.hooksPath "$F"
typed 'слово при отказывающем git-хуке'
case_of 'git-хуки дерева коммиту базы не мешают' "$(git -C "$T" show HEAD:$B/RT-1-x.md | grep -c 'отказывающем')" 1
git -C "$T" config --unset core.hooksPath

: >"$T/.git/MERGE_HEAD"
typed 'слово во время слияния'
case_of 'во время слияния записано, не закоммичено' "$(holds "$T/$B/RT-1-x.md" 'во время слияния'):$(git -C "$T" status --porcelain | tr -d '\n')" "да: M $B/RT-1-x.md"
rm -f "$T/.git/MERGE_HEAD"
git -C "$T" add -A && git -C "$T" commit -q -m merge

git -C "$T" checkout -q main
case_of 'переход на main проходит' "$(git -C "$T" branch --show-current)" main
typed 'слово на главной ветке'
case_of 'вне ветки задачи — файл даты и сессии' "$(holds "$T/$B/$(date +%Y-%m-%d)-abcdef12.md" '> слово на главной ветке')" да
case_of 'на main не коммитится' "$(git -C "$T" log -1 --format=%s)" base
rm -rf "$T/$B"

git -C "$T" checkout -q --detach
typed 'слово на отсоединённой HEAD'
case_of 'отсоединённая HEAD не пишет' "$([ -d "$T/$B" ] && echo есть || echo нет)" нет
git -C "$T" checkout -q RT-1-x

printf '' >"$T/.claude/rt-kit/project.sh"
typed 'слово без настройки дерева'
case_of 'дерево без настройки не пишет' "$(holds "$T/$B/RT-1-x.md" 'без настройки')" нет

suite_result owner-words
