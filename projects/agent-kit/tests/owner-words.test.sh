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
mkdir -p "$T/docs/tasks/RT-1-x" && printf '# Progress\n' >"$T/docs/tasks/RT-1-x/progress.md"
git -C "$T" add -A && git -C "$T" commit -q -m folder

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

typed '<div>Вставка разметки — тоже слово владельца</div>'
case_of 'вставка разметки записана' "$(holds "$T/$B/RT-1-x.md" '> <div>Вставка разметки — тоже слово владельца</div>')" да
typed 'файл fork-decision-knowledge-base-owner-words-direction.mjs и 0123456789abcdef0123456789abcdef01234567'
case_of 'длинное имя и хэш не режутся' "$(holds "$T/$B/RT-1-x.md" '> файл fork-decision-knowledge-base-owner-words-direction.mjs и 0123456789abcdef0123456789abcdef01234567')" да
before="$(wc -l <"$T/$B/RT-1-x.md")"
typed '<task-notification>x</task-notification>'
case_of 'сообщение приложения не ложится' "$(wc -l <"$T/$B/RT-1-x.md")" "$before"
typed "$(printf '<agent-message from="a1">\nОтчёт роли: находок нет\n</agent-message>')"
case_of 'отчёт роли не ложится' "$(holds "$T/$B/RT-1-x.md" 'Отчёт роли'):$(wc -l <"$T/$B/RT-1-x.md")" "нет:$before"
typed '<side-sessions-event>None of the sessions is working now</side-sessions-event>'
case_of 'событие сессий не ложится' "$(holds "$T/$B/RT-1-x.md" 'None of the sessions'):$(wc -l <"$T/$B/RT-1-x.md")" "нет:$before"
typed "$(printf '\n  <side-sessions-event>Notes are above</side-sessions-event>\n<agent-message from="a2">\nЕщё отчёт\n</agent-message>')"
case_of 'отчёт после пустой строки и отступа не ложится' "$(holds "$T/$B/RT-1-x.md" 'Ещё отчёт'):$(holds "$T/$B/RT-1-x.md" 'Notes are above'):$(wc -l <"$T/$B/RT-1-x.md")" "нет:нет:$before"
typed "$(printf 'слово перед блоком роли\n<agent-message from="a3">\nчужой отчёт\n</agent-message>')"
case_of 'слово владельца ложится, блок роли за ним вырезан' "$(holds "$T/$B/RT-1-x.md" '> слово перед блоком роли'):$(holds "$T/$B/RT-1-x.md" 'чужой отчёт')" 'да:нет'
typed 'слово после отчёта роли'
case_of 'слово владельца после отчёта роли ложится' "$(holds "$T/$B/RT-1-x.md" '> слово после отчёта роли')" да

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

G="$T/.git/rt-owner-words"
D="$(date +%Y-%m-%d)-abcdef12"
: >"$T/.git/MERGE_HEAD"
typed 'слово во время слияния'
case_of 'во время слияния слово ждёт вне дерева, копия чистая' "$(holds "$G/RT-1-x.md" '> слово во время слияния'):$(git -C "$T" status --porcelain)" 'да:'
rm -f "$T/.git/MERGE_HEAD"
typed 'слово после слияния'
case_of 'ждавшее слово ушло в коммит ветки' "$(git -C "$T" show HEAD:$B/RT-1-x.md | grep -cE 'во время слияния|после слияния'):$([ -f "$G/RT-1-x.md" ] && echo ждёт)" '2:'

git -C "$T" checkout -q -b RT-2-y
typed 'слово на ветке без папки задачи'
case_of 'папка задачи разобрана — слово ждёт в каталоге git' "$(holds "$G/$D.md" '> слово на ветке без папки задачи')" да
case_of 'без папки задачи коммита нет, копия чистая' "$(git -C "$T" log -1 --format=%s):$(git -C "$T" status --porcelain)" 'docs: слова владельца (RT-1):'
git -C "$T" checkout -q main
case_of 'переход на main проходит' "$(git -C "$T" branch --show-current)" main
typed 'слово на главной ветке'
case_of 'на main слово ждёт, коммита нет, копия чистая' "$(holds "$G/$D.md" '> слово на главной ветке'):$(git -C "$T" log -1 --format=%s):$(git -C "$T" status --porcelain)" 'да:base:'
git -C "$T" checkout -q --detach
typed 'слово на отсоединённой HEAD'
case_of 'отсоединённая HEAD — слово ждёт' "$(holds "$G/$D.md" '> слово на отсоединённой HEAD')" да
git -C "$T" checkout -q RT-1-x
typed 'слово рядом с ждущими'
case_of 'ждущие слова ушли в базу ветки' "$(git -C "$T" show HEAD:$B/RT-1-x.md | grep -cE 'без папки задачи|главной ветке|отсоединённой HEAD|рядом с ждущими'):$(ls "$G" 2>/dev/null | wc -l | tr -d ' ')" '4:0'
case_of 'в коммите только файл ветки' "$(git -C "$T" show --name-only --format= HEAD)" "$B/RT-1-x.md"

typed 'ключи glpat-abcdefghij0123456789 sk_live_51Habcdefghij0123 и postgres://admin:S3cretPass@db.local/x, пароль: hunter2super'
case_of 'ключи, пароль ссылки и пароль вырезаны' "$(holds "$T/$B/RT-1-x.md" '> ключи [ключ вырезан] [ключ вырезан] и postgres://[ключ вырезан]@db.local/x, пароль: [ключ вырезан]')" да
typed 'aws_secret_access_key = wJalrXUtnFEMIK7MDENGbPxRfiCYEXAMPLEKEY12, PASSWORD=Qwerty123'
case_of 'секрет и пароль по имени вырезаны' "$(holds "$T/$B/RT-1-x.md" '> aws_secret_access_key = [ключ вырезан], PASSWORD=[ключ вырезан]')" да
typed 'task-delivery-loop-run, Пароль: обязателен, token: string, https://host.example:8080/path?a=1@b'
case_of 'слова похожие на ключ не режутся' "$(holds "$T/$B/RT-1-x.md" '> task-delivery-loop-run, Пароль: обязателен, token: string, https://host.example:8080/path?a=1@b')" да

: >"$T/.git/index.lock"
typed 'слово при занятом индексе'
case_of 'занятый индекс — слово ждёт, копия чистая' "$(holds "$G/RT-1-x.md" 'при занятом индексе'):$(git -C "$T" status --porcelain)" 'да:'
rm -f "$T/.git/index.lock"
typed 'слово после замка'
case_of 'после замка ждавшее слово в коммите' "$(git -C "$T" show HEAD:$B/RT-1-x.md | grep -cE 'при занятом индексе|после замка')" 2

W="$T.second"
git -C "$T" worktree add -q -b RT-8-mine "$W" && mkdir -p "$W/docs/tasks/RT-8-mine"
in_copy() { jq -cn --arg c "$1" --arg p "$2" '{session_id:"abcdef123456",hook_event_name:"UserPromptSubmit",prompt:$p,cwd:$c}' | (cd "$T" && CLAUDE_PROJECT_DIR="$T" bash "$H"); }
in_copy "$W" 'слово во второй копии'
case_of 'вторая копия коммитит в свою ветку' "$(git -C "$W" log -1 --format=%s):$(git -C "$T" show HEAD:$B/RT-1-x.md | grep -c 'во второй копии')" 'docs: слова владельца (RT-8):0'
git -C "$T" worktree remove --force "$W"
git -C "$T" worktree add -q --detach "$W"
in_copy "$W" 'слово во второй копии без ветки'
case_of 'вторая копия без ветки — слово ждёт' "$(holds "$G/$D.md" 'во второй копии без ветки')" да
git -C "$T" worktree remove --force "$W" && rm -f "$G/$D.md"

printf 'a\n' >"$T/a.txt" && git -C "$T" add a.txt && git -C "$T" commit -q -m a
git -C "$T" checkout -q -b RT-3-z main && mkdir -p "$T/docs/tasks/RT-3-z" && printf 'p\n' >"$T/docs/tasks/RT-3-z/progress.md"
printf 'b\n' >"$T/a.txt" && git -C "$T" add -A && git -C "$T" commit -q -m b
typed 'слово до перебазирования'
git -C "$T" rebase -q RT-1-x >/dev/null 2>&1
typed 'слово на конфликте перебазирования'
case_of 'на перебазировании слово ждёт, копия без новых правок' "$(holds "$G/RT-3-z.md" 'конфликте перебазирования'):$(git -C "$T" status --porcelain | grep -c owner-words)" 'да:0'
printf 'c\n' >"$T/a.txt" && git -C "$T" add a.txt
case_of 'перебазирование продолжается' "$(GIT_EDITOR=true git -C "$T" rebase --continue >/dev/null 2>&1; echo $?)" 0
typed 'слово после перебазирования'
case_of 'ждавшее на перебазировании слово в коммите ветки' "$(git -C "$T" show HEAD:$B/RT-3-z.md | grep -cE 'конфликте перебазирования|после перебазирования')" 2
git -C "$T" checkout -q RT-1-x

typed "$(printf 'план переделай\n<system-reminder>\nсреда сказала своё\n</system-reminder>')"
case_of 'блок среды в сообщении не слово владельца' "$(holds "$T/$B/RT-1-x.md" '> план переделай'):$(holds "$T/$B/RT-1-x.md" 'среда сказала')" 'да:нет'

printf '' >"$T/.claude/rt-kit/project.sh"
typed 'слово без настройки дерева'
case_of 'дерево без настройки не пишет' "$(holds "$T/$B/RT-1-x.md" 'без настройки')" нет

suite_result owner-words
