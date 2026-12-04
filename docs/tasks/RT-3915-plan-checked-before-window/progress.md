# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — все этапы сделаны
- **Done:**
  - этапы 1–3, все восемь шагов отмечены движком;
  - наборы: `plan-claims` 27 ok, `plan-proof` 66 ok, `plan-drift` 53 ok;
  - `agent-kit:check` сходится с пакетом.
- **Живая проверка:**
  - **База меры.** `plan-claims` на плане RT-3898 (коммит `46253985c`) называет 5 ошибок, выход 1: шаги 1.2 и 1.3 ждут код
    выхода набора тестов; `plan-text.mjs`, `plan-drift-stop.sh` и `push.sh` в следе кода без числа зацепления.
  - **План RT-3915.** Проходит, выход 0, 3 с.
  - **Ветка эпика.** `plan-drift-call --branch RT-3886-plan-approval-after-review` → `"refuse":false`.
- **Next step:** первый круг ревью тремя ролями, затем разбор папки и PR в ветку эпика.
- **PR:** not open yet

## Steps

- [x] 1.1 Сценарии SC-AK-2174…SC-AK-2181 в описании `plan-read`
- [x] 1.2 `plan-claims.mjs:claimsFault` и `claimsOf`, набор `plan-claims.test.sh` со случаями SC-AK-2174…SC-AK-2178
- [x] 2.1 Отказ записи в `writtenPlanProblem`, отказ окна в `planAsk` и команда `plan-claims`, случай SC-AK-2179
- [x] 2.2 `plan-drift.mjs:epicFault` находит задачу слияния по ключу, случай SC-AK-2180
- [x] 2.3 Случаи перемера получают свой номер SC-AK-2181 вместо SC-AK-2162
- [x] 3.1 Установка файлов из пакета и журнал пакета
- [x] 3.2 План этой ветки проходит `plan-claims`; число ошибок на плане RT-3898 его коммита — в ход работы как база меры
- [x] 3.3 Ветка эпика проходит конец хода: судится локальная вершина `da90812db` — сервер `f4b08fdb6` и невыгруженное слияние главной

## Decisions along the way

- **Круги чтения плана.** Первый круг — по одному блокеру у product-strategist и goal-critic: проверка шага
  сужена до запуска набора тестов; заявления сверяются и при записи плана. Второй — блокер qa-engineer: дерево
  `plan-claims` без `--at`. Ветка задачи перенесена на ветку эпика с сервера: невыгруженное слияние главной
  давало файлы вне плана. Affected stage of the plan: 2.
- **Первый круг ревью кода.** qa-engineer — 6 находок, product-strategist — 1, goal-critic — 1; все исправлены
  коммитом «после первого круга ревью». `review-path.mjs --round-two --serious 2` → второй круг нужен.
- **Второй круг ревью кода.** goal-critic и product-strategist — находок нет; qa-engineer —
  `PLAN-DIFF 7e0fb2d4… 080377e7… match` и три низкие находки, списаны с причиной:
  - **Пропуски распознавания набора** (`timeout …`, `pnpm -s run test`, `--filter`, `sh -c`) открывают проход, ложного
    отказа не дают. Шаг с красным набором всё равно не сойдётся на перемере перед запросом.
  - **Редкие формы отрицания «сокращается»** открывают проход. Бюджет держит `plan-drift.mjs:budgetsOf` при отправке.
  - **`--at -x`** отвечает «no file» с выходом 1, вреда нет.
- **Цена:** план показан владельцу один раз; до окна — три круга чтения ролями (блокеры: проверка шага без
  сужения, сверка только у окна, дерево `plan-claims` без `--at`). Перепись подписи двух коммитов сменила sha
  коммита плана; метка записана заново `plan-red` по тому же ответу окна.
- **Отменено:** первая версия плана — проверка заявлений только у окна и отказ на любой `exit N` проверки шага;
  заменена по блокерам ролей до одобрения.
- **Набор гейта в следе.** Набор перед отправкой назвал `plan-proof.test.sh` нетронутым. Случай окна SC-AK-2179
  (без метки — отказ по заявлению, с меткой — заявления не судятся) лёг туда: 68 ok.

## Sessions

### 04.12.2026

- Разбор и план RT-3915 по слову владельца «Влил #3919, бери RT-3915».

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3915-plan-checked-before-window

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — все этапы сделаны
- **Next step:** первый круг ревью тремя ролями, затем разбор папки и PR в ветку эпика.
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3915-plan-checked-before-window/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
3cecc37af fix(rt:agent-kit): строка зацепления разворачивает хвост пути и не судится без команды зацепления (RT-3915)
ccbe0f8a4 Revert "docs: папка RT-3915 разобрана в запись архива (RT-3915)"
68abe2367 docs: папка RT-3915 разобрана в запись архива (RT-3915)
63dbbbab8 docs: ход RT-3915 — что отменено (RT-3915)
a2f7b3193 docs: ход RT-3915 — цена работы (RT-3915)
45fa02a0b docs: ход RT-3915 — два круга ревью кода (RT-3915)
17ef9c067 test(rt:agent-kit): окно судит заявления плана, пока метка не держится (RT-3915)
2e44c9a63 fix(rt:agent-kit): заявления плана после первого круга ревью (RT-3915)
65116b3a5 docs: ход RT-3915 — этапы сделаны, числа живой проверки (RT-3915)
9aefa3239 chore(rt:agent-kit): установка проверки заявлений плана и журнал пакета (RT-3915)
12187f7e8 feat(rt:agent-kit): заявления плана сверяются при записи, у окна и командой plan-claims; ветка эпика находит задачу слияния кнопкой по ключу (RT-3915)
6ad2e43cd feat(rt:agent-kit): решение о заявлениях плана против дерева (RT-3915)
5389a799a docs(rt:agent-kit): сценарии заявлений плана SC-AK-2174…2181 (RT-3915)
fae334998 docs: ход RT-3915 — план одобрен, этап 1 (RT-3915)
76e930295 docs: ход RT-3915 — шаги плана (RT-3915)
e5f5de21f docs: план RT-3915 — движок сверяет заявления плана с деревом при записи и до окна (RT-3915)
f4b08fdb6 [RT-3898] Файлы ветки, итог и ветка эпика держатся одобренного плана (#3919)
8116ad039 docs(rt:agent-kit): журнал пакета — перемер шагов видит одобренный план (RT-3898)
460717afe docs: папка RT-3898 разобрана в запись архива (RT-3898)
0f5ffc824 fix(rt:agent-kit): перемер шага перед запросом видит решения последней версии хода работы (RT-3898)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
