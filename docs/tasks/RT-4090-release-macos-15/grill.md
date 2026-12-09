# Grill

## The owner request

> Ебаное чмо, сука, блядь, доведи работу до прода, мразь тупая.

> Влил #4082

## What the tree already has

- Эпик RT-3988 влит в главную ветку 09.12 (`a3f4f3e29`, PR #4082). Пакет правил в npm — 0.48.0, в нём нет бинарника эпика.
- Выпуск 0.49.0 (запуск 48275347145) отменён: обе сборки бинарника под macOS кончились через секунду с аннотацией GitHub «The configuration 'macos-14-arm64-us-default' is not supported». Сборки под Linux прошли, шаг публикации пропущен.
- `macos-14` стоит только в двух строках матрицы `.github/workflows/publish-agent-kit.yml`; других мест в дереве нет.

## What the rules already say

- `package-release`: выпуск — ручной запуск файла публикации пакета; пакет правил не судится проверкой загрузки.
- `deploy-flow`: правка сборки проверяется с нуля, её PR ждёт своего прогона.

**Cause:** GitHub снял образ раннера `macos-14`, а матрица сборки бинарника называет его — запуск 48275347145, аннотация «The configuration 'macos-14-arm64-us-default' is not supported»

**Tasks of the grill:** 1

## Questions and answers

**Влили PR эпика #4082?**
Влил #4082

## Decisions

- **Образ `macos-15` для обеих сборок под macOS** — тот же процессор arm64, сборка `x86_64-apple-darwin` и раньше шла на arm-машине кросс-целью. Rejected: `macos-latest` — метка переезжает сама, и выпуск опять упадёт без правки.

## What is left unclear

- Ничего: остальное решается по коду.
