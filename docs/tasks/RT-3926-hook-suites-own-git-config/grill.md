# Grill

## The owner request

> что с ci?

> делай разбор сейчас

На вопрос «CI эпика RT-3886 (PR #3922) красный из-за теста, который зависит от настройки git машины. Исправление — имя ветки в тесте и отключение системного конфига git в запуске наборов, задачей эпика. Делать сейчас?» владелец ответил 04.12.2026: «Исправляй сейчас (Recommended)».

## What the tree already has

- Красный случай — SC-AK-2170 в `projects/agent-kit/tests/plan-proof.test.sh:216`, прогон CI 47312278195 PR #3922: «гейт плана: 67 ok, 1 провалов».
- Тестовое дерево набора создаёт `tree()` командой `git init -q` без имени ветки; строка 215 переходит на `main`.
- На машине системный конфиг git (`/Applications/Xcode.app/Contents/Developer/usr/share/git-core/gitconfig`) задаёт `init.defaultBranch=main`; в CI его нет, ветка зовётся `master`.
- Воспроизведение: `GIT_CONFIG_NOSYSTEM=1 bash projects/agent-kit/tests/plan-proof.test.sh` → 67 ok, 1 провал.
- Наборы запускает `projects/agent-kit/tests/run.sh` (цель `test-hooks`); системный конфиг git он не отключает.

## What the rules already say

`git-workflow-push`: «Guard scenarios set the git settings and the locale themselves, not take them from the machine.» Привязка — флаги `-c` в `git-guards.test.sh` и `LC_ALL=C.UTF-8` в запуске наборов; системный конфиг git ничем не отключён.

**Tasks of the grill:** 1

**Behaviour:** unchanged — правятся набор сценариев и запуск наборов, а не хуки и проверки, которые получает дерево с пакетом; владелец: «Исправляй сейчас».

## Questions and answers

**Делать исправление сейчас, задачей эпика?**
«Исправляй сейчас (Recommended)».

## Decisions

- **Причина — запуск наборов, не один тест** — правило держится вручную в каждом наборе, и пропуск одного набора не виден на машине. Запуск наборов отключает системный конфиг git, как сервер. Rejected: только `-b main` в тесте — лечит один набор, следующий пропуск снова дойдёт до CI.
- **Тест тоже правится** — набор сам задаёт ветку `main`, по правилу.

## What is left unclear

- Глобальный конфиг git (`~/.gitconfig`) запуск не отключает: наборы и так передают автора флагами, а отключение глобального может сломать то, что машине нужно. Отдельный вопрос, если найдётся случай.
