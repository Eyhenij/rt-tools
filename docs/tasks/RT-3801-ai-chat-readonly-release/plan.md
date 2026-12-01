# План

**Task:** RT-3801 · **Branch:** RT-3801-ai-chat-readonly-release
**Путь:** лёгкий · 3 строк · API и вид не меняются
**Spec:** `docs/specs/ui-kit-v2/ai-chat-readonly/spec.md`
**Behaviour:** unchanged — выпуск готовой работы, владелец: «пуш, PR и выпуск `minor`»

## Точки

- **A:** в ветке эпика с влитой главной проверка описаний красная: два номера сценариев заняты
  дважды; режима чтения в реестре пакетов нет.
- **Эта задача доводит до:** ветка эпика готова в главную, а после слияния владельцем приложение
  берёт режим чтения из реестра.
- **Признак:** `node tools/check-specs.mjs` выходит с кодом 0;
  `npm view @rt-tools/ui-kit-v2 versions --json` показывает 0.56.0.
- **Milestone G of the epic:** минорная версия выше 0.55.1 в реестре с входом `readonly` в типах.
- **Metric:** нет: выпуск и перенос номеров, не правка правила или проверки.

## След задачи

| Что              | Где                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------- |
| Specs (правится) | `docs/specs/ui-kit-v2/ai-chat-readonly/scenarios.md`                                                       |
| Specs (правится) | `docs/specs/ui-kit-v2/ai-chat-readonly/implementation.md`                                                  |
| Specs (правится) | `docs/specs/ui-kit-v2/scenarios.md`                                                                        |
| Plans (правится) | `docs/plans/ai-chat-readonly.md`                                                                           |
| Code (правится)  | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/rt-ai-chat.readonly.spec.ts`                    |
| Code (правится)  | `projects/ui-kit-v2/src/rich-editor/lib/components/ai-chat/stories/ai-chat-readonly-matrix.stories.ts`     |
| Code (правится)  | `projects/ui-kit-v2/CHANGELOG.md`                                                                          |

## Решение

Решения нет: меняются номера сценариев в названии теста и двух комментариях историй, описания,
журнал и план эпика; новых файлов кода, наборов тестов и символов нет.

## Этапы

### 1. Номера сценариев

- **Steps:**
    1. Сценарии режима чтения 2050 и 2051 получают номера 2060 и 2061 в описании, указателе, тесте и комментариях историй
       Check: `node tools/check-specs.mjs > /dev/null` → exit 0
- **Readiness sign:** проверка описаний зелёная.
- **Verified by:** `node tools/check-specs.mjs` — код 0.

### 2. Журнал и план эпика

- **Steps:**
    1. Раздел «Unreleased» журнала кита называет режим чтения, две новые подписи и изменение разметки
       Check: `grep -c 'RT-3800' projects/ui-kit-v2/CHANGELOG.md` → >= 1
    2. План эпика называет RT-3800 влитой, а RT-3801 идущей
       Check: `grep -cE 'RT-3800.*\| влито|RT-3801.*\| идёт' docs/plans/ai-chat-readonly.md` → = 2
- **Readiness sign:** журнал и план эпика говорят о нынешнем состоянии.
- **Verified by:** `node tools/check-doc-paths.mjs` — расхождений нет.

## Чего эта работа не делает

- Не чинит контраст сообщения info в тёмной теме: это отдельная работа.
- Слияние PR эпика в главную — за владельцем; выпуск запускается после него.
