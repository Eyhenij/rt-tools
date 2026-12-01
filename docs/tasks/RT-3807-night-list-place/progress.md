# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — Тексты и раскладка
- **Done:** все 16 шагов плана, у каждого проверка совпала
- **Next step:** живая проверка, потом первый круг ревью
- **PR:** not opened yet

## Steps

- [x] 1.1 Записать правила о каталоге передач
- [x] 1.2 Записать сценарии
- [x] 2.1 Писать записку в новый каталог с файлом исключения
- [x] 2.2 Класть файл исключения командой закрытия и считать запись передачей
- [x] 2.3 Читать старую записку, пока новой нет
- [x] 2.4 Заводить скрытую папку при запуске захода
- [x] 2.5 Пустить запись в обе папки у стражей окна и экзамена
- [x] 2.6 Не требовать правило текстов на записи в новую папку
- [x] 3.1 Читать список из нового каталога, а старый — пока в новом нет списка
- [x] 3.2 Вести список командой ночи в новом каталоге
- [x] 3.3 Перевести проверку одобрения кита этого дерева на тот же порядок
- [x] 4.1 Назвать новый каталог в текстах и картах правил
- [x] 4.2 Написать заметку в журнале пакета
- [x] 4.3 Убрать старое значение по умолчанию у читателей
- [x] 4.4 Привязать правила к коду
- [x] 4.5 Сверить разложенные копии и адреса в текстах

## Decisions along the way

- **Чтение плана ролями изменило план до одобрения** — файл исключения кладут все писатели, старое место читается
  по каждому файлу, команда ночи переводит живой старый список в новую папку, в след вошли свои файлы дерева.
  Отклонено предложение читать и копировать старые файлы хуком входа: хватает чтения старого и команды ночи.
- **Второе чтение добавило два шага** — хук входа заводит скрытую папку при запуске, чтобы запись рукой не
  попала в историю; слой правила текстов пропускает новую папку. Отклонена проба окна отдельным запуском среды:
  окно проверяет владелец после выпуска.
- **Отход от следа: журнал пакета разделён** — с новой заметкой в нём 509 строк при пределе 500. Команда
  `tools/changelog-split.mjs` вынесла четыре старых выпуска в `projects/agent-kit/CHANGELOG-0.38.0-0.40.0.md`.

## Sessions

### 2026-12-01

- Разбор: два вопроса окном. План: 4 этапа, 16 шагов. Две роли читали план дважды, находки учтены.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3807-night-list-place

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 4 — Описание
- **Next step:** этапы по порядку, начиная с описания
- **PR:** not opened yet

The progress in full — `docs/tasks/RT-3807-night-list-place/progress.md`; the plan lies next to it.

### Uncommitted

```
 M .claude/rt-kit/gate-map.sh
 M docs/specs/agent-kit/turn-entry/scenarios.md
 M docs/specs/agent-kit/turn-entry/spec.md
 M docs/tasks/RT-3807-night-list-place/progress.md
 M projects/agent-kit/assets/checks/action-of.mjs
 M projects/agent-kit/assets/commands/next-session.md
 M projects/agent-kit/assets/defaults/gate-map.sh
 M projects/agent-kit/assets/defaults/project.sh
 M projects/agent-kit/assets/hooks/exam-guard.sh
 M projects/agent-kit/assets/hooks/facts.sh
 M projects/agent-kit/assets/hooks/handoff-write.sh
 M projects/agent-kit/assets/hooks/skill-gate-layers.sh
 M projects/agent-kit/assets/hooks/turn-entry-load.sh
 M projects/agent-kit/assets/hooks/window-fill-guard.sh
 M projects/agent-kit/assets/task-flow/source/night.mjs
 M projects/agent-kit/tests/exam-guard.test.sh
 M projects/agent-kit/tests/handoff-write.test.sh
 M projects/agent-kit/tests/night-ask-guard.test.sh
 M projects/agent-kit/tests/skill-gate.test.sh
 M projects/agent-kit/tests/turn-entry-load.test.sh
```

### Commits over the main branch

```
241025bbe docs: разбор, план и ход задачи о месте ночного списка (RT-3807)
71d062104 docs: план эпика жалоб приёмника 4/9 и назначение копии (RT-3756)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
