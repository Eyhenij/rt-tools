#!/usr/bin/env bash
# Сценарии решателя развилок: выбор по записанным правилам, отложенная развилка без окна, отказ вместо
# догадки. Дерево собирается во временном каталоге: разбор ветки, план эпика, закон, миссии и ход работы.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "решатель развилок"

FORK="$ASSETS/checks/fork.mjs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/docs/tasks/RT-1-x" "$TMP/docs/constitution" "$TMP/docs/product" "$TMP/docs/plans"
printf '# Grill\n\n## The owner request\n\n> Внешний запрос к сервису погоды разрешаю. Не публиковать пакет без моего слова.\n\n### Notes of the executor\n\nПубликацию пакета в npm делаем сразу после ревью.\n\n## Decisions\n\n- Удаление старой ветки стенда решено исполнителем.\n' >"$TMP/docs/tasks/RT-1-x/grill.md"
printf '# Эпик\n\nСлово владельца 02.12: «выпуск пакета после ревью разрешаю».\n\nЧего эпик не делает: публикация вовне без слова.\n\n| # | Задача | Состояние |\n| --- | --- | --- |\n| 1 | RT-1 — x | в работе |\n' >"$TMP/docs/plans/epic.md"
printf '# Law\n\n- An irreversible act waits for the owner.\n' >"$TMP/docs/constitution/work.md"
printf '# Missions\n\nThe owner spends the least attention.\n' >"$TMP/docs/product/missions.md"
fresh() { printf '# Progress\n\n## Decisions along the way\n\n## Sessions\n' >"$TMP/docs/tasks/RT-1-x/progress.md"; }
run() { fresh; RT_KIT_TEST=1 RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-1-x node "$FORK" "$@" 2>/dev/null; }
field() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{let v=JSON.parse(s);if(Array.isArray(v))v=v.map(x=>x[process.argv[1]]).join(",");else v=v[process.argv[1]];process.stdout.write(String(v??""))}catch{process.stdout.write("")}})' "$1"; }
lines() { grep -c '(fork.mjs)' "$TMP/docs/tasks/RT-1-x/progress.md"; }

out="$(run --question 'Звать сервис погоды?' --option 'запрос к сервису' --option нет --kind outward --by owner 'Внешний запрос к сервису погоды разрешаю' --pick 'запрос к сервису')"
report "SC-AK-2110 — слово владельца из разбора выбирает и внешнее" "$(printf '%s' "$out" | field option)" "запрос к сервису"
report "SC-AK-2110 — строка решения с меткой в ходе работы" "$(lines)" "1"
out="$(run --question 'Выпустить пакет?' --option 'выпустить пакет' --option нет --kind outward --by owner 'выпуск пакета после ревью разрешаю' --pick 'выпустить пакет')"
report "SC-AK-2110 — слово владельца из плана эпика" "$(printf '%s' "$out" | field option)" "выпустить пакет"

for kind in irreversible outward payment; do
    out="$(run --question 'Сделать?' --option да --option нет --kind "$kind")"
    report "SC-AK-2111 — $kind без слова владельца откладывается" "$(printf '%s' "$out" | field decision)" "postpone"
done
report "SC-AK-2111 — отложенная развилка пишет строку" "$(lines)" "1"

out="$(run --question 'Какой путь для owner?' --option a --option b --reversible --by law 'An irreversible act waits for the owner.' --pick b --undo b=10)"
report "SC-AK-2112 — закон выбирает свой вариант" "$(printf '%s' "$out" | field option)" "b"
out="$(run --question 'Какой путь меньше attention?' --option a --option b --reversible --by mission 'The owner spends the least attention.' --pick a --undo a=5)"
report "SC-AK-2112 — миссия выбирает свой вариант" "$(printf '%s' "$out" | field option)" "a"

out="$(run --question 'Как сделать?' --option a --option b --reversible --undo a=30 --undo b=5)"
report "SC-AK-2113 — дешевле переделать" "$(printf '%s' "$out" | field option)" "b"
out="$(run --question 'Как сделать?' --option a --option 'b (Recommended)' --reversible --undo a=5 --undo 'b (Recommended)=5')"
report "SC-AK-2113 — равная цена, рекомендуемый" "$(printf '%s' "$out" | field option)" "b (Recommended)"

refused() {
    local label="$1"; shift
    fresh
    RT_KIT_TEST=1 RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-1-x node "$FORK" "$@" >/dev/null 2>&1
    local code=$?
    report "SC-AK-2114 — $label" "$code:$(lines)" "2:0"
}
refused "нет признака развилки" --question 'Как?' --option a --option b
refused "закон не о том, о чём вопрос" --question 'Какой цвет кнопки?' --option a --option b --reversible --by law 'An irreversible act waits for the owner.' --pick a --undo a=0
refused "общее слово владельца на внешнее действие" --question 'Тревожить человека перед публикацией пакета в npm?' --option 'опубликовать без вопроса' --option ждать --kind outward --by owner 'Внешний запрос к сервису погоды разрешаю' --pick 'опубликовать без вопроса'
refused "без цены, одна пометка рекомендуемого" --question 'Как?' --option a --option 'b (Recommended)' --reversible
refused "вариант не из списка" --question 'Как?' --option a --option b --reversible --by law 'An irreversible act waits for the owner.' --pick c --undo c=1
refused "цитата владельца в одну букву" --question 'Удалить чужую ветку?' --option да --option нет --kind irreversible --by owner 'а' --pick да
refused "цитата из решений исполнителя" --question 'Удалить ветку?' --option да --option нет --kind irreversible --by owner 'Удаление старой ветки стенда решено' --pick да
refused "цитата из текста эпика, не из слова владельца" --question 'Опубликовать?' --option да --option нет --kind outward --by owner 'публикация вовне без слова' --pick да
refused "цитаты закона нет в законах" --question 'Как?' --option a --option b --reversible --by law 'нет такого закона вовсе' --pick a --undo a=1
refused "цитата закона короче четырёх слов" --question 'Как?' --option a --option b --reversible --by law 'the owner' --pick a --undo a=1
refused "закон без цены переделки" --question 'Как?' --option a --option b --reversible --by law 'An irreversible act waits for the owner.' --pick a
refused "слово владельца не о том, о чём вопрос" --question 'Оплатить подписку?' --option да --option нет --kind payment --by owner 'Внешний запрос к сервису погоды разрешаю' --pick да
refused "--pick без основания" --question 'Как?' --option a --option b --reversible --undo a=5 --undo b=1 --pick a
refused "два признака сразу" --question 'Как?' --option a --option b --kind outward --reversible --undo a=1 --undo b=2
refused "пустой вопрос" --question '' --option a --option b --reversible --undo a=1 --undo b=2
refused "цена не целым числом" --question 'Как?' --option a --option b --reversible --undo a=1e1 --undo b=2
refused "цитата без отрицания из фразы владельца" --question 'Публиковать пакет сейчас?' --option публиковать --option ждать --kind outward --by owner 'публиковать пакет без моего слова' --pick публиковать
refused "текст исполнителя под подзаголовком запроса" --question 'Публикацию пакета делать?' --option 'публикацию делать' --option ждать --kind outward --by owner 'Публикацию пакета в npm делаем сразу после ревью' --pick 'публикацию делать'
refused "пустая цена переделки" --question 'Как?' --option a --option b --reversible --undo a= --undo b=3
fresh
RT_KIT_TEST=1 RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-2-none node "$FORK" --question 'Как?' --option a --option b --reversible --undo a=1 --undo b=2 >/dev/null 2>&1
report "SC-AK-2114 — нет хода работы ветки" "$?" "2"

for q in 'Какой формат PR-описания?' 'Удалить мёртвый код своей ветки?' 'Закрывать модалку по Esc?'; do
    out="$(run --question "$q" --option a --option b --reversible --undo a=1 --undo b=2)"
    report "SC-AK-2113 — безобидный вопрос «$q» решается" "$(printf '%s' "$out" | field option)" "a"
done
out="$(run --question 'Какой payload у события?' --option a --option b --reversible --undo a=1 --undo b=2)"
report "SC-AK-2113 — безобидное слово не считается внешним" "$(printf '%s' "$out" | field option)" "a"
fresh
env -u RT_KIT_TEST RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-1-x node "$FORK" --question 'Звать сервис?' --option да --option нет --kind outward --by owner 'Внешний запрос к сервису погоды разрешаю' --pick да >/dev/null 2>&1
report "SC-AK-2114 — подставной корень вне набора не читается" "$(lines)" "0"

suite_result fork
