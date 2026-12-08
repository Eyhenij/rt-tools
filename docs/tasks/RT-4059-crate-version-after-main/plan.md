# План

**Task:** RT-4059 · **Branch:** RT-4059-crate-version-after-main
**Behaviour:** unchanged — ремонт слияния главной ветки, слово владельца «Задача-ремонт»: правятся только номер версии крейта и разложенные копии
**Причина:** выпуск 0.47.0 из главной ветки поднял версию пакета без крейта, которого там не было, и после слияния версия крейта отстала от пакета — `bd2d0d8ef`, слово владельца «Задача-ремонт»

## Точки

- **A:** после слияния `4d218db94` пакет — 0.47.0, крейт и lock-файл — 0.46.0;
  `node tools/agent-kit-platforms.mjs --check-versions` отказывает, `pnpm run agent-kit:check` пишет
  «бинарник отвечает «rt-kit 0.46.0», а пакет — v0.47.0».
- **Эта задача доводит до:** версии пакета, крейта и lock-файла равны, бинарник и хуки разложены из
  пакета 0.47.0, ветку эпика можно нести в главную ветку.
- **Признак:** `node tools/agent-kit-platforms.mjs --check-versions` — «versions: package 0.47.0, crate
  0.47.0»; `pnpm run -s agent-kit:check` — «разложенное сходится с пакетом v0.47.0».
- **Веха G эпика:** RT-3988 закрывается точками B1, B2 и B3; веха G ушла в RT-4054.
- **Мера:** нет: версия крейта отстала от пакета после слияния.

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `projects/agent-kit/rust/Cargo.toml`, `projects/agent-kit/rust/Cargo.lock`, `.claude/hooks/binary.sh`, `.claude/hooks/conscience-guard.sh`, `.claude/hooks/decide.sh`, `.claude/hooks/dispatch.sh`, `.claude/hooks/facts.sh`, `.claude/hooks/flow-step-guard.sh`, `.claude/hooks/time-limit.sh`, `tools/decision-table.json` |

## Решение

Решения нет: задача не добавляет ни файла, ни символа — меняется номер версии крейта, а разложенные
копии кладёт `agent-kit:sync`.

## Этапы

### 1. Версия крейта и раскладка

- **Steps:**
    1. Версия крейта и lock-файла равна версии пакета
       Check: `bash -c 'node tools/agent-kit-platforms.mjs --check-versions 2>&1 | grep -c "versions: package 0.47.0, crate 0.47.0"'` → = 1
    2. Бинарник и хуки разложены из пакета 0.47.0
       Check: `bash -c 'pnpm run -s agent-kit:check 2>&1 | grep -c "разложенное сходится с пакетом v0.47.0"'` → = 1
- **Readiness sign:** обе проверки отвечают, как названо.
- **Verified by:** `pnpm run -s agent-kit:check` — код 0.
