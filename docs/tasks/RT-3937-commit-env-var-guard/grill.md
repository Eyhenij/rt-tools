# Grill

## The owner request

> заведи задачи по разборам

Слово сказано 04.12.2026 после выпуска 0.45.0: разборы правил задач RT-3915 и RT-3926 вошли в эпик RT-3913
задачами RT-3934–RT-3938. Эта задача — из разбора RT-3915, карточка #3937: на RT-3915 переменные подписи
сложили в одну переменную, `env $C git commit …`; zsh не делит `$C` на слова, переменные не дошли до git, и
коммит ушёл с подписью владельца. Гард подписи поймал это только на следующем коммите, и это стоило переписи
истории ветки, смены коммита плана и повторной метки одобрения.

## What the tree already has

- Подпись машинного коммита судит хук пакета `projects/agent-kit/assets/hooks/git-guard-delivery-signature.sh`,
  разложенный в `.claude/hooks/`. Его подключает гард доставки `git-guard-delivery.sh` на событии
  `PreToolUse Bash`. Коммит хук узнаёт по слову `commit` в вызове git, а вызов git — по общему признаку
  `RT_CMD_BOUND` из `projects/agent-kit/assets/hooks/hook-input.sh`. Признак запускателя `RT_CMD_RUNNER` после
  `env` принимает только ключи, длительности и `ИМЯ=значение`: `env $C git commit`, `env "$C" git commit`,
  `env -i $C git commit` для гардов — не вызов git, и их не судит ни хук подписи, ни суд вклада ветки; так же
  не видна отправка `env $T git push`. Проверено прогоном признака по строкам: `env GIT_AUTHOR_NAME=a git
  commit` — вызов, формы с `$C` — нет.
- Хук подписи судит вклад ветки — коммиты, которые уже есть, — а не команду, которая сейчас создаст коммит.
- Признак вызова объявлен в одном месте и читается одиннадцатью гардами; его набор —
  `projects/agent-kit/tests/cmd-bound.test.sh`, сценарий SC-AK-1116 в спеке `delivery-identity`.
- Отказ этого хука уже называет готовую форму: `GIT_AUTHOR_NAME="<login>" GIT_AUTHOR_EMAIL="<mail>"
  GIT_COMMITTER_NAME="<login>" GIT_COMMITTER_EMAIL="<mail>" git commit --amend --no-edit --reset-author`.
- Спека — `docs/specs/agent-kit/delivery-signature/`, сценарии SC-AK-178…SC-AK-2009. Набор сценариев —
  `projects/agent-kit/tests/git-guards-signature.test.sh`.
- Эпик RT-3913 (`docs/plans/cause-not-symptom.md`, точка B4): подпись коммита — хук пакета, и она входит в
  выпуск G.

## What the rules already say

- `.claude/skills/task-delivery-loop/pitfalls.md`: «The four variables are written out in the command, never
  packed into one: zsh does not split `$E` into words, so `env $E git commit` passes one argument».
- `.claude/skills/task-delivery-loop-run/SKILL.md`, раздел «8, 9»: «The four variables are written out in the
  command, never packed into one». Текст есть в двух местах, и на RT-3915 исполнитель его обошёл: запрет
  держит только текст.

**Spec:** `docs/specs/agent-kit/delivery-signature/` — спека пакета, новый сценарий отказа пишется в неё

**Cause:** признак вызова гардов пакета не считает слово `$<ПЕРЕМЕННАЯ>` после `env` частью вызова, и `env $C git commit` для гардов доставки — не вызов git: ни отказ подписи, ни суд вклада ветки такую команду не видят, а форму запрещает только текст правил — карточка #3937

The cause is what the work removes, not its symptom; the plan copies this line into its header.

**Tasks of the grill:** 1

## Questions and answers

Вопросов нет: что должно стать правдой, названо карточкой #3937 — гард коммита отказывает форму
`env $<ПЕРЕМЕННАЯ> … git commit` до запуска и называет готовую форму с четырьмя переменными в строке.

## Decisions

- **Признак вызова `hook-input.sh:RT_CMD_RUNNER` принимает после `env` слово `$ИМЯ`, `${ИМЯ}` и то же в
  двойных кавычках** — тогда `env $C git …` видят все гарды, отправка тоже. Отказано: свой распознаватель в
  хуке подписи — вторая копия признака, которую `hook-input.sh` запрещает; `$=C` и `$(…)` признак не берёт:
  в zsh они делят слова.
- **Отказ стоит в хуке подписи пакета, в точке коммита, до суда вклада ветки** — там объявленная почта и
  логин машинного аккаунта для готовой формы. Отказано: свой гард дерева — эпик ставит подпись в выпуск пакета,
  и деревья, которые ставят пакет, получат отказ вместе с ним.
- **Сложенная подпись — слово `$ИМЯ` после `env` в вызове git или после `export`, `typeset`, `declare` в той
  же команде, что и коммит** — в zsh такое слово не делится, и переменные подписи до git не доходят. Отказано:
  судить по оболочке — хук не знает, какая оболочка выполнит команду.
- **Отказ судит команду, а не вклад ветки, и молчит, где дерево не объявило почту машинного аккаунта** —
  готовая форма требует объявленной почты, а пакет своей почты не имеет. Отказано: отказ без готовой формы —
  он назвал бы промах, но не ход.
- **`env` с переменными, написанными словами (`env GIT_AUTHOR_NAME=… git commit`), проходит** — это та же
  готовая форма, только через `env`.

## What is left unclear

- Ничего, что держит работу.
