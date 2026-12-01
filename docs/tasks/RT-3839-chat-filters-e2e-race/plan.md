# План

**Task:** RT-3839 · **Branch:** RT-3839-chat-filters-e2e-race
**Путь:** лёгкий · 30 строк · API и вид не меняются
**Behaviour:** unchanged — владелец: «Задачей в эпик (Рекомендую)» — чинится тест и номера сценариев, поведение админки и темы входа верное

## Точки

- **A:** проверки PR эпика #3809 красные: сквозной тест SC-UKV-2071 считает строки списка до нового чтения; после слияния главной ветки в эпик номера SC-AUTH-135 и 136 заняты дважды.
- **Эта задача доводит до:** тест считает строки после ответа на чтение с отбором, у сценариев темы входа свои номера; проверки PR эпика могут стать зелёными.
- **Признак:** `node tools/check-specs.mjs` без расхождений; шаг «E2E admin» набора перед отправкой зелёный.
- **Milestone G of the epic:** PR эпика влит в главную ветку (план эпика).

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `apps/message-bus-admin-e2e/src/chat-filters-sheet.narrow.spec.ts` |
| Code (правится) | `apps/auth-example-e2e/src/entry.spec.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.spec.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.spec.ts` |
| Specs (правится) | `docs/specs/auth/theme/scenarios.md` |

## Решение

Решения нет: правятся только тесты и номера сценариев, новых файлов, символов и наборов нет.

## Этапы

### 1. Номера сценариев темы входа

- **Steps:**
    1. Сценарии темы входа SC-AUTH-135 и SC-AUTH-136 получают SC-AUTH-138 и SC-AUTH-139 в спеке и в названиях их тестов
       Check: `node tools/check-specs.mjs` → exit 0

### 2. Тест отборов чата ждёт чтения списка

- **Steps:**
    1. SC-UKV-2071 ждёт ответа на чтение списка с отбором перед подсчётом строк
       Check: `grep -c "waitForResponse" apps/message-bus-admin-e2e/src/chat-filters-sheet.narrow.spec.ts` → >= 1
