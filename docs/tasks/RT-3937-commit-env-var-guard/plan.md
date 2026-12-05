# План

**Задача:** RT-3937 · **Ветка:** RT-3937-commit-env-var-guard
**Spec:** `docs/specs/agent-kit/delivery-signature/`
**Behaviour:** changes
**Причина:** признак вызова гардов пакета не считает слово `$<ПЕРЕМЕННАЯ>` после `env` частью вызова, и `env $C git commit` для гардов доставки — не вызов git: ни отказ подписи, ни суд вклада ветки такую команду не видят, а форму запрещает только текст правил — карточка #3937

## Точки

- **A:** `env $C git commit …` проходит гард доставки: признак вызова `RT_CMD_BOUND` после `env` пропускает
  только ключи и `ИМЯ=значение`, и команда для гардов — не вызов git. В zsh `$C` не делится на слова,
  переменные подписи не доходят до git, и коммит уходит с подписью владельца; отправку `env $T git push`
  гарды доставки не судят тоже. На RT-3915 это стоило переписи истории ветки, смены коммита плана и повторной
  метки одобрения.
- **Эта задача доводит до:** гарды узнают `env $<ПЕРЕМЕННАЯ> git …` как вызов git; гард коммита отказывает
  форму со сложенной подписью до запуска и называет готовую форму с четырьмя переменными подписи в строке, с
  почтой и логином, которые объявило дерево.
- **Признак:** `bash projects/agent-kit/tests/git-guards-signature.test.sh` и
  `bash projects/agent-kit/tests/cmd-bound.test.sh` — новые случаи SC-AK-2277…SC-AK-2279, 0 провалов.
- **Веха G эпика:** выпуск пакета с законом и механизмами эпика RT-3913; эта задача — точка B4 плана эпика,
  хук пакета, входит в выпуск.
- **Мера:** переписи истории ветки ради подписи коммита на задачу — вниз, цель ноль; база 1 (RT-3915, 04.12).
  Считается после выпуска по журналам сессий за 7 дней: `grep -l 'reset-author' <журналы копии>/*.jsonl | wc -l`
  против числа отказов `commit_packed_identity` в наблюдениях пакета.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/hook-input.sh:RT_CMD_RUNNER` — признак запускателя принимает после `env` слово `$ИМЯ`, `${ИМЯ}` и то же в двойных кавычках: вызов за ним — тот же вызов; `$=C`, `$(…)` и `${A[@]}` признак не берёт. `projects/agent-kit/assets/hooks/git-guard-delivery-signature.sh:rt_delivery_signature` — в точке коммита, до суда вклада ветки и вне условия о вершине главной ветки: команда коммита, где в вызове git за `env` стоит такое слово, или где `export`, `typeset`, `declare` получают такое слово в той же команде, отказывается действием `commit_packed_identity`; тела heredoc отрезаются до суда. `projects/agent-kit/assets/checks/decision-table.json` — действие `commit_packed_identity` в `areas.delivery.actions` и строка отказа с ходом `run_command` и пробой |
| Dependencies | все гарды берут признак из `hook-input.sh`, как прежде; хук подписи зовёт `refuse` гарда доставки `git-guard-delivery.sh`; новых импортов нет |
| Coupling | `projects/agent-kit/assets/hooks/hook-input.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/git-guard-delivery-signature.sh` исходящие 2 → 2; `projects/agent-kit/tests/git-guards-signature.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/cmd-bound.test.sh` исходящие 2 → 2; `projects/agent-kit/assets/checks/decision-table.json` no code: данные таблицы, проверка связей их не читает |
| Patterns | Protected Variations — `projects/agent-kit/assets/hooks/hook-input.sh:RT_CMD_RUNNER`: признак вызова объявлен в одном месте, и правка одной строки открывает форму всем гардам; отброшено: свой распознаватель в хуке подписи — вторая копия признака, которую `hook-input.sh` запрещает. Table-driven — `projects/agent-kit/assets/checks/decision-table.json:rows`: решение и слова отказа — строка таблицы; отброшено: текст отказа в хуке мимо таблицы и её проб |
| Terms | сложенная подпись — переменные подписи, переданные одним словом `$ИМЯ` после `env` или через `export`, `typeset`, `declare`; слово в сценариях спеки `delivery-signature` |
| Input | признак вызова: `env $C git push`, `env "$C" git push`, `env -i $C git push`, `cd x && env $C git commit` — вызов git; `env $=C git push`, `env $(cat f) git push`, `echo env $C git push` — нет (SC-AK-2277, `projects/agent-kit/tests/cmd-bound.test.sh`). Отказ подписи на ветке с чистым вкладом: `env $C git commit`, `env "$C" git commit`, `env -i $C git commit`, `cd x && env $C git commit`, `export $C; git commit` — отказ со словами готовой формы `GIT_AUTHOR_NAME=` (SC-AK-2278, `projects/agent-kit/tests/git-guards-signature.test.sh`). Проход (SC-AK-2279, тот же набор): `env GIT_AUTHOR_NAME=… GIT_AUTHOR_EMAIL=… GIT_COMMITTER_NAME=… GIT_COMMITTER_EMAIL=… git commit`, четыре переменные перед `git commit`, текст сообщения `-m 'fix: env $C git commit'` и тело heredoc с этой строкой, `env $C git log`; дерево без объявленной почты — молчит. SC-AK-934 как образец |
| Bounds | прежние отказы подписи, ремонт SC-AK-934 и суд вклада ветки не меняются; признак по-прежнему не считает вызовом печать строки и чужую команду; дерево без объявленной почты требования не получает; наборы всех гардов, читающих признак, остаются зелёными |
| Priority | надёжность над простотой: форма уже обошла текст двух правил, поэтому её держат признак вызова и гард до запуска |
| Budget | `projects/agent-kit/assets/hooks/hook-input.sh` до 110; `projects/agent-kit/assets/hooks/git-guard-delivery-signature.sh` до 240; `projects/agent-kit/tests/git-guards-signature.test.sh` до 195; `projects/agent-kit/tests/cmd-bound.test.sh` до 75; `docs/specs/agent-kit/delivery-signature/scenarios.md` до 140; `docs/specs/agent-kit/delivery-identity/scenarios.md` до 150; `projects/agent-kit/CHANGELOG.md` плюс 8; `projects/agent-kit/assets/checks/decision-table.json` плюс 40; new code files: 0; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Specs (правится)  | `docs/specs/agent-kit/delivery-signature/scenarios.md`, `docs/specs/agent-kit/delivery-identity/scenarios.md` |
| Code (правится)   | `projects/agent-kit/assets/hooks/hook-input.sh`, `projects/agent-kit/assets/hooks/git-guard-delivery-signature.sh`, `projects/agent-kit/assets/checks/decision-table.json`, `projects/agent-kit/tests/git-guards-signature.test.sh`, `projects/agent-kit/tests/cmd-bound.test.sh`, `projects/agent-kit/CHANGELOG.md`, `.claude/hooks/hook-input.sh`, `.claude/hooks/git-guard-delivery-signature.sh`, `tools/decision-table.json` |
| Code              | `projects/agent-kit/assets/hooks/git-guard-delivery.sh`, `projects/agent-kit/tests/decision-table.test.sh`, `projects/agent-kit/tests/run.sh` |
| Rules             | `.claude/skills/task-delivery-loop/pitfalls.md`, `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Plans             | `docs/plans/cause-not-symptom.md` |

## What counts as done

- Гарды узнают `env $<ПЕРЕМЕННАЯ> git …` как вызов git; печать строки и чужая команда вызовом не считаются.
- Гард коммита отказывает сложенную подпись (`env $C`, `export $C`) до запуска и называет готовую форму с
  четырьмя переменными подписи, почтой и логином, которые объявило дерево.
- Четыре переменные словами, текст сообщения коммита и дерево без объявленной почты проходят.
- Спеки признака и подписи несут сценарии; журнал пакета называет изменение.

## Stages

### 1. Признак и отказ

- **Steps:**
    1. Признак вызова видит env с переменной
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/cmd-bound.test.sh 2>&1 | grep -c 'ok .*SC-AK-2277'` → >= 6
    2. Строка таблицы решений
       Check: `jq -r '[.rows[] | select(.action == "commit_packed_identity" and .move == "run_command")] | length' projects/agent-kit/assets/checks/decision-table.json` → >= 1
    3. Отказ сложенной подписи
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/git-guards-signature.test.sh 2>&1 | grep -c 'ok .*SC-AK-2278'` → >= 6
    4. Проход готовой формы
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/git-guards-signature.test.sh 2>&1 | grep -c 'ok .*SC-AK-2279'` → >= 5
- **Readiness sign:** `env $C git commit` и `export $C; git commit` отказаны с готовой формой, четыре
  переменные словами и текст сообщения проходят, `env $T git push` судится как отправка.
- **Verified by:** `bash projects/agent-kit/tests/run.sh` — 0 провалов во всех наборах пакета.

### 2. Тексты и раскладка

- **Steps:**
    1. Сценарии спек
       Check: `set -o pipefail; cat docs/specs/agent-kit/delivery-signature/scenarios.md docs/specs/agent-kit/delivery-identity/scenarios.md | grep -c '^### SC-AK-22\(77\|78\|79\)'` → = 3
    2. Журнал пакета
       Check: `set -o pipefail; sed -n '/## \[Unreleased\]/,/^## \[/p' projects/agent-kit/CHANGELOG.md | grep -c 'commit_packed_identity'` → >= 1
    3. Раскладка в дерево
       Check: `grep -c 'commit_packed_identity' .claude/hooks/git-guard-delivery-signature.sh` → >= 1
- **Readiness sign:** спеки и журнал говорят о признаке и отказе, разложенные хуки дерева их несут.
- **Verified by:** `pnpm run agent-kit:check`, `node tools/check-specs.mjs`, `node tools/check-file-size.mjs` — без отказов.

## What this work does not do

- Тексты правил о форме (`task-delivery-loop/pitfalls.md`, `task-delivery-loop-run`) не правятся: места правил
  из разборов — задача RT-3938.
- `env $(cat f) git commit`, `env $=C git commit` и `eval "env $C git commit"` признак вызовом не считает: первые
  две формы в zsh делят слова и подпись передают верно, `eval` — строка, которую гарды не разбирают.
