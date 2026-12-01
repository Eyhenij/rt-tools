# Разбор правил по закрытию RT-3811

Ответ роли `skill-curator` после PR #3824 (тексты страниц выхода и нового пароля). Пять предложений
ждут слова владельца; ни одно не внесено.

## 1. Вывод nx и строка замены проверки

- **Файл:** `projects/agent-kit/assets/pitfalls/task-flow-plan.md`, новый пункт перед пунктом о замене проверки.
- **Текст:**

```markdown
- **The expected value is compared with the last non-empty line of the output, not with the whole.**
  A runner that prints a summary after the result — nx prints its timing block last — leaves the
  verdict above that line, and a pattern true for the output stays red. While the plan is written
  the command ends in the line that carries the verdict: `set -o pipefail; FORCE_COLOR=0 <command>
  2>&1 | grep -a "<verdict word>"` — the check runs by `bash -c` without `pipefail`.
```

- **Дописка в пункт о замене:** «The line ends with the expected value or with ` · the owner's word: «…»`; a reason written after it becomes part of the expected value, so the reason goes into a decision line of its own.»
- **Метрика:** строки замены проверки из-за формы вывода в одной задаче (было 2, цель 0); отказы строки замены (было 1, цель 0).

## 2. Перенос починки из соседней ветки задачи

- **Файл:** `projects/agent-kit/assets/pitfalls/git-workflow-merge.md`, конец раздела «A commit is carried over by a cherry-pick».
- **Текст:**

````markdown
A repair a sibling task branch already made — the same merge of the main branch into the epic — is
carried without that branch's task folder. A cherry-pick, `-n` too, brings the sibling's progress
file along and stops on it. The commit is carried as a patch of everything outside the task folders:

```bash
git diff <sha>^ <sha> -- . ':(exclude)docs/tasks' > "${TMPDIR:-/tmp}/carry.patch"
git apply --3way "${TMPDIR:-/tmp}/carry.patch"
```

A stopped cherry-pick is undone by `git reset --merge` first; the repeated repair is named in both
PR bodies, with the recount each needs after the other lands.
````

- **Метрика:** неудачные попытки переноса на задачу (было 1, цель 0).
- **Вопрос владельцу:** одна починка в двух параллельных ветках и пересчёт после влития первой — цена схемы «каждая ветка от ветки эпика»; цепочка веток это снимает, но меняет план эпика.

## 3. Живой замер темы входа без стенда

- **Файл:** `.claude/skills/browser-verification/implementation.md`, новый раздел после «About the narrow screen».
- **Текст:**

```markdown
## The login theme without a stand

The theme's dev server (`@rt-tools/auth-keycloak-theme:serve`, port 4220) draws an empty page:
`projects/auth-keycloak-theme/src/main.ts` starts only when `window.kcContext` is set, and Keycloak
sets it. A layout check that needs no sign-in goes without Docker: the context of the page is built
by `createGetKcContextMock` of `keycloakify/login/KcContext` with the extension the specs pass in
`projects/auth-keycloak-theme/src/testing/kc-page-fixture.ts`, bundled by esbuild into one script,
and the dev bundle is imported again after `window.kcContext` is set. Keycloak's own messages stay
English there — the dev server loads none of its locales — so a title or a button of Keycloak is
not judged on it. The stand `pnpm run serve:auth` stays for sign-in and the end-to-end suite.
```

- **Метрика:** стенды Keycloak, поднятые ради одной вёрстки темы (цель 0).
- **Задача, не правило:** точка входа разработки темы с мок-контекстом по `?page=`.

## 4. Ширина нового текста — до одобрения плана

- **Файл:** `projects/agent-kit/assets/pitfalls/task-flow-plan.md`, после пункта 1.
- **Текст:**

```markdown
- **A plan that changes a visible text measures it before the approval.** The longest locale of
  every new text is set into its node at the narrowest width of the tree, and the width it takes
  against the width it has stands in the plan next to the step. A text the owner chose and the page
  then cut costs a second question after the approval and a key written and dropped.
```

- **Метрика:** вопросы владельцу после одобрения плана из-за текста, который не поместился (было 1, цель 0).

## 5. Правка записи архива требует правила archive-record

- **Файл:** `.claude/rt-kit/gate-map.sh`, `skill_for` → `edit`, перед веткой `*/docs/tasks/* | */docs/plans/*)`.
- **Текст:**

```sh
                # A record of closed work is edited only for its own error, and the rule that says
                # so is this tree's own: the default sends `docs/archive/*.md` to the wording rule
                # alone, and a reviewer's renumbering of another task's record went in unread.
                */docs/archive/*)
                    printf '%s\n' 'archive-record'
                    command -v skill_for_default >/dev/null 2>&1 && skill_for_default "$kind" "$target" "$written"
                    return 0
                    ;;
```

- **Метрика:** правки чужой записи архива, снятые только во втором круге (было 1, цель 0).

## Без предложений

- **Порог Angular Doctor:** отказ проверки сам называет `--write`.
- **Кадр PageHeaderMore, 1 красный из 5:** причина в коде прогона витрины — `requireOpenedOverlay` в `projects/ui-kit-v2/.storybook/test-runner.ts` считает панели один раз, без ожидания. Это задача на прогон витрины, не статья правил.
