# The PR body and the link to the work item — cold part

The pattern `git-workflow-pr-body` whole: every section with its code and its reasons. Its hot part names the sections and the opening of each.

## Pitfalls

The misses of this pattern stand where they happen: in its sections below and in its list of
common misses.

Pattern of the rule `git-workflow`. What must be true — the law
`docs/constitution/delivery.md`. Opening the PR, the draft and its state — pattern
`git-workflow-pr`.

## When to use

- The body of a PR is written or rewritten — at the opening, after a merge into the branch, in
  the turn that lifts the draft.
- The reviewer or the work item is set on an already open PR.

## The PR is attached to the work item

The work item is linked by the opening call itself, and the reviewer is named by the same call:

```bash
az repos pr create --source-branch fix/<КЛЮЧ>-86 --target-branch <база> \
    --title '[Fix] Письмо владельцу с незаполненным адресом попадает в логи' \
    --description @<файл тела> --work-items 86 --reviewers <владелец>
```

`--work-items` names exactly the number of the branch: the delivery guard refuses another number, a
second item and an opening without it. A tree on Azure DevOps has no labels on a PR: the area of the
work stands on the work item.

On an already open PR the link and the reviewer are added by their own calls:

```bash
az repos pr work-item add --id 205 --work-items 86
az repos pr reviewer add --id 205 --reviewers <владелец>
```

The body starts with the line `Closes AB#86`. `AB#` is the mention prefix of Azure Boards, whatever
the task key of the tree; the number is the branch's, copied rather than recalled. A tree that named
the sample of the line in its profile, `RT_PULL_CLOSES_LINE`, gets the opening refused by the
delivery guard without it.

## PR body sample

Six sections, and one order between them: the link line, what was done, the points, the goal, what
confirms it, the remaining step. A section with nothing to say says so in words — an empty heading
and a removed heading read alike and mean different things.

The table of points comes from the reply of the role `product-strategist`: a sign not run is
written as not run, and its point as not reached. The table of the goal comes from the reply of the
role `goal-critic`. Both go in word for word, and the critic reads the finished body against the
replies.

```markdown
Closes AB#86

## Что сделано

- <правка, названная тем, что она меняет для читателя, а не тем, какие файлы задела>

## Точки

| Точка | Признак | Результат |
| --- | --- | --- |
| <изменение, которое увидит человек> | <команда, страница или число> | <вывод признака: достигнута или промах> |

## Цель

| Слова владельца | Что показывает результат | Итог |
| --- | --- | --- |
| <дословная цитата> | <что видно в результате> | <выполнено или нет> |

## Чем подтверждено

- <проверка>: <её вывод одной строкой>
- Не гонялось: <что в набор не вошло и почему>

## Оставшийся шаг

Ничего.
```

The "Remaining step" section stands last and names only what the work leaves outside the tree — a
step a person takes by hand after the merge; with no such step it says «Ничего». The run, the draft
and the merge are not its matter: the host shows them by the button.

There is nothing to check the body by machine besides the closing line: no audit reads it. The
sample is held by whoever writes the body.

## Common misses

- A second work item on one PR no longer closes a task: two tasks in one branch roll back only
  together. Either it is one task — and the second is absorbed — or two branches.
- Half a task that left by its own PR: the body starts with `Часть AB#<номер>` instead of `Closes`,
  and the item stays open.
- The task key of the tree in the mention, `Closes RT#86`: Azure Boards links only by `AB#`.
