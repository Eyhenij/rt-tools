# Progress

## Где мы

- **State:** `этапы-кончились`
- **Stage:** 1 of 1 — Cargo и rustc от rustup
- **Done:** план одобрен словами «Одобряю план RT-4096»; `build` берёт cargo и rustc у `rustup which`; обе цели macOS собраны под подменённой домашней папкой (Mach-O arm64 и x86_64), без rustup — прежний отказ
- **Next step:** круг ревью, набор перед пушем, PR в главную; после слияния — запуск выпуска `publish-agent-kit.yml` с `minor`, `npm view @rt-tools/agent-kit version` → 0.49.0, RT-3988, RT-4090 и RT-4096 в Deployed
- **PR:** not open yet

## Steps

- [x] 1.1 Без `CARGO` инструмент берёт cargo и rustc у `rustup which`, путь по умолчанию остаётся последним, а машина без rustup получает прежний отказ, а не падение вызова
- [x] 1.2 Кросс-сборка второй цели macOS идёт тем же путём

## Решения по ходу

- **Первый круг ревью: ответ rustup берётся только при коде 0, а rustc — только вместе с cargo** — `qa-engineer` воспроизвёл обёртку rustup, которая пишет отказ в stdout: текст отказа становился путём cargo или rustc. `product-strategist` и `qa-engineer` показали, что rustc от rustup ломал cargo, названный вызывающим. После правки та же обёртка даёт прежний отказ «no cargo at /nonexistent-home/.cargo/bin/cargo», а сборка с явным `CARGO` проходит с кодом 0. Шаги 1.1 и 1.2 перемерены и совпали. Строка назначения и причина разбора называют `rustup which`, а не PATH. Affected stage of the plan: 1.
- **Второй круг ревью: rustc спрашивается у rustup, только если cargo пришёл от него же, а шапка инструмента говорит так же** — `qa-engineer`: шапка обещала rustc от rustup и при явном `CARGO`. `goal-critic`: при отказе rustup на cargo и ответе на rustc путь по умолчанию сочетался с чужим rustc. Это сужение условия «когда он не задан и rustup ответил» из «Решения» плана; файлов и символов вне следа нет. Шаги 1.1 и 1.2 перемерены и совпали, обёртка с отказом в stdout даёт прежний отказ. Affected stage of the plan: 1.
- **Превышение следа: `knip.json` знает исполняемый файл `rustup`** — набор перед пушем покраснел на `check:unused`: knip не знает `rustup`, который инструмент теперь вызывает. Он попал в `ignoreBinaries` рядом с `graphify`, `pnpm run check:unused` — код 0. Affected stage of the plan: 1.
- **Файл добавлен:** `knip.json` — инструмент сборки вызывает `rustup`, и knip без строки в `ignoreBinaries` краснит `check:unused` набора перед пушем.
- **Списано: длина строки шапки инструмента** — `qa-engineer` назвал строку 7 шапки длинной; prettier и eslint её пропускают, на работу не влияет. Affected stage of the plan: 1.
- **Отказ от правки `projects/agent-kit/tests/lib.sh` в этой задаче** — сборка наборов пакета, не выпуска; задача на тот же поиск у rustup заводится после выпуска. Affected stage of the plan: 1.

## Sessions

### 2026-12-09

- Выпуск 0.49.0 (запуск 48280316772) упал на образе `macos-15`: инструмент не нашёл cargo; задача заведена.
- Первая редакция плана правила шаг выпуска; `qa-engineer` показал, что это лечит одного вызывающего, и правка перенесена в инструмент.
