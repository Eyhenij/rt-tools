# План

**Task:** RT-4084 · **Branch:** RT-4084-probe-under-panic
**Behaviour:** unchanged — ремонт сценария набора: переключатель паники живёт только под `RT_KIT_TEST=1`, работа хуков вне наборов не меняется; слово владельца «доведи поскорее, блядь, эпик до прода»
**Причина:** переключатель паники решателя срабатывает и на пробе бинарника, поэтому SC-AK-2479 судит node вместо паники бинарника всякий раз, когда пометки пробы нет — прогон 48246511832 PR #4082, `projects/agent-kit/rust/src/main.rs`

## Точки

- **A:** CI PR эпика #4082 красный: `decide-binary.test.sh` — 35 ok, 1 провал, SC-AK-2479;
  `RT_KIT_TEST=1 RT_KIT_PANIC=1 rt-kit decide --probe` — код 101.
- **Эта задача доводит до:** проба отвечает «rt-kit decide» и под переключателем, сценарий SC-AK-2479
  идёт на холодной пометке и зелёный; PR задачи слит в ветку эпика, CI PR #4082 зелёный.
- **Признак:** `bash projects/agent-kit/tests/decide-binary.test.sh` — «, 0 провалов»; прогон CI
  PR #4082 — `gh pr checks 4082` без красных.
- **Веха G эпика:** RT-3988 закрывается точками B1, B2 и B3; веха G ушла в RT-4054. Эта задача
  снимает последний красный шаг PR эпика в главную ветку.
- **Мера:** нет: сценарий зависел от тёплой пометки пробы.

## Решение

Решения нет: символов не добавляется — в `projects/agent-kit/rust/src/main.rs:run` условие паники в
ветке `decide` получает «не проба», в `projects/agent-kit/tests/decide-binary.test.sh` вызов
SC-AK-2479 получает свой пустой `TMPDIR`, чтобы проба шла всегда.

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `projects/agent-kit/rust/src/main.rs` |
| Tests (правится) | `projects/agent-kit/tests/decide-binary.test.sh` |

## Что считается сделанным

- Проба бинарника под переключателем паники отвечает «rt-kit decide».
- Набор `decide-binary` зелёный, и SC-AK-2479 в нём идёт через пробу.

## Этапы

### 1. Проба под паникой

- **Steps:**
    1. Проба бинарника отвечает и под переключателем паники
       Check: `bash -c 'cargo build -q --manifest-path projects/agent-kit/rust/Cargo.toml && RT_KIT_TEST=1 RT_KIT_PANIC=1 projects/agent-kit/rust/target/debug/rt-kit decide --probe </dev/null'` → `rt-kit decide`
    2. Сценарий SC-AK-2479 идёт на холодной пометке и набор зелёный
       Check: `bash -c 'set -o pipefail; cat projects/agent-kit/tests/decide-binary.test.sh | grep -q "TMPDIR=\"\$TMP/panic/\" RT_KIT_PANIC=1 dec" && bash projects/agent-kit/tests/decide-binary.test.sh 2>&1 | tail -1'` → /^decide-binary: \d+ ok, 0 провалов$/
- **Readiness sign:** обе проверки отвечают, как названо.
- **Verified by:** `bash projects/agent-kit/tests/decide-binary.test.sh` — «, 0 провалов».

## Чего эта работа не делает

- Не трогает ветку `dispatch` в `main.rs`: её проба — отдельная ветка `dispatch --probe`, переключатель
  её не задевает.
