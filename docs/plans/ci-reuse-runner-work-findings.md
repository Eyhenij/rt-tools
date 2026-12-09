# Находки эпика «CI не делает работу, которую машина раннера уже сделала»

Находки ревью правил по задачам эпика RT-4074. Раздел на задачу, строка на находку; владелец читает их
по концу эпика.

## RT-4075 — CI ставит зависимости из постоянного хранилища pnpm раннера

- **Измеритель `measure.progress.mirrors` читает коммиты, а не рабочую копию, и правило об этом молчит.**
  Progress закоммичен сразу со всеми `[x]`, измеритель не нашёл версии с одним `[>]`, пришлось разбивать
  неотправленный коммит (`tools/task-flow/measure/progress.mjs:14-29`). Предложение: после фразы «Exactly
  one step carries the mark of going on right now, while any step is not done.» дописать «The measure reads
  commits, not the working copy: the progress is committed once with the first step at `[>]` before any step
  is marked done.» **Address:** rules layer — `rules/task-flow-plan.md`.
- **Проверка набора сверяет шаги конвейера по имени, а холодная часть статьи «never narrower» этого не
  говорит.** План переименовывал шаг «Cache node_modules» и не трогал `.claude/rt-kit/checks.json:95`;
  `check-push-gate` стал бы красным (`tools/check-push-gate.mjs:59`). Предложение: в холодную часть
  `git-workflow` после «a warning reads as permission.» дописать «The step is matched by its name, so
  renaming a pipeline step renames its declaration in the same commit.» (github, gitlab, azure).
  **Address:** rules layer — `pitfalls/git-workflow.2.*.md`.
- **Паттерн входа по передаче не велит убрать раздел передачи из progress.** Блок «задача-взята» прошлой
  сессии ушёл в diff первого круга, его нашли две роли, понадобился лишний коммит. Предложение: в раздел
  «Entry from a session handover» добавить «The handover section leaves the progress by the first commit of
  the session — once the work moved on, its state is past, and a review reads it in the diff as a second
  truth.» **Address:** rules layer — `patterns/task-flow-resume.md`.
- **Отказы проверок называют недочёт, но не место текста, которое его даёт.** Строка причины плана была
  отказана, пока источник стоял до первого тире; роль прочла план через `2>&1 | head`, и чтение не
  засчиталось. Каждое стоило повтора. Предложение: в отказ `causeProblem` дописать «the source stands after
  the first « — » of the line, the cause before it»; в подсказку `promptFor` — «`plan-read <file> --part N` as
  a call of its own per part, with no pipe or redirection». **Address:** rules layer —
  `checks/flow-decision.mjs`, `checks/plan-proof.mjs`.

## Left unresolved

- **Все четыре находки RT-4075** — правки пакета правил ждут решения владельца по концу эпика.
