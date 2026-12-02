#!/usr/bin/env bash
# Сценарии решателя развилок: выбор по записанным правилам, отложенная развилка без окна, отказ вместо
# догадки. Дерево собирается во временном каталоге: разбор ветки, закон, миссии и ход работы.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "решатель развилок"

FORK="$ASSETS/checks/fork.mjs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/docs/tasks/RT-1-x" "$TMP/docs/constitution" "$TMP/docs/product" "$TMP/docs/plans"
printf '# Grill\n\n- Владелец: внешний запрос к сервису разрешаю.\n' >"$TMP/docs/tasks/RT-1-x/grill.md"
printf '# Law\n\n- An irreversible act waits for the owner.\n' >"$TMP/docs/constitution/work.md"
printf '# Missions\n\nThe owner spends the least attention.\n' >"$TMP/docs/product/missions.md"
fresh() { printf '# Progress\n\n## Decisions along the way\n\n## Sessions\n' >"$TMP/docs/tasks/RT-1-x/progress.md"; }
run() { fresh; RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-1-x node "$FORK" "$@" 2>/dev/null; }
field() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const v=JSON.parse(s)[process.argv[1]];process.stdout.write(String(v??""))}catch{process.stdout.write("")}})' "$1"; }
lines() { grep -c '(fork.mjs)' "$TMP/docs/tasks/RT-1-x/progress.md"; }

out="$(run --question 'Звать сервис?' --option да --option нет --kind outward --by owner 'внешний запрос к сервису разрешаю' --pick да)"
report "SC-AK-2110 — слово владельца выбирает и внешнее" "$(printf '%s' "$out" | field option)" "да"
report "SC-AK-2110 — строка решения с меткой в ходе работы" "$(lines)" "1"

for kind in irreversible outward money; do
    out="$(run --question 'Сделать?' --option да --option нет --kind "$kind")"
    report "SC-AK-2111 — $kind без слова владельца откладывается" "$(printf '%s' "$out" | field decision)" "postpone"
done
report "SC-AK-2111 — отложенная развилка пишет строку" "$(lines)" "1"

out="$(run --question 'Какой путь?' --option a --option b --reversible --by law 'An irreversible act waits for the owner.' --pick b)"
report "SC-AK-2112 — закон выбирает свой вариант" "$(printf '%s' "$out" | field option)" "b"
out="$(run --question 'Какой путь?' --option a --option b --reversible --by mission 'least attention' --pick a)"
report "SC-AK-2112 — миссия выбирает свой вариант" "$(printf '%s' "$out" | field option)" "a"

out="$(run --question 'Как сделать?' --option a --option b --reversible --undo a=30 --undo b=5)"
report "SC-AK-2113 — дешевле переделать" "$(printf '%s' "$out" | field option)" "b"
out="$(run --question 'Как сделать?' --option a --option 'b (Recommended)' --reversible --undo a=5 --undo 'b (Recommended)=5')"
report "SC-AK-2113 — равная цена, рекомендуемый" "$(printf '%s' "$out" | field option)" "b (Recommended)"
out="$(run --question 'Как сделать?' --option a --option 'b (Recommended)' --reversible)"
report "SC-AK-2113 — без цены, рекомендуемый" "$(printf '%s' "$out" | field option)" "b (Recommended)"

refused() {
    local label="$1"; shift
    fresh
    RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-1-x node "$FORK" "$@" >/dev/null 2>&1
    local code=$?
    report "SC-AK-2114 — $label" "$code:$(lines)" "2:0"
}
refused "нет признака развилки" --question 'Как?' --option a --option b
refused "нет основания, цены и пометки" --question 'Как?' --option a --option b --reversible
refused "вариант не из списка" --question 'Как?' --option a --option b --reversible --by law 'An irreversible act waits for the owner.' --pick c
refused "цитаты владельца нет в разборе" --question 'Как?' --option a --option b --kind outward --by owner 'всё разрешаю' --pick a
refused "цитаты закона нет в законах" --question 'Как?' --option a --option b --reversible --by law 'нет такого закона' --pick a
refused "цитаты миссии нет в миссиях" --question 'Как?' --option a --option b --reversible --by mission 'нет такой миссии' --pick a
refused "«обратимо» у внешнего действия" --question 'Сделать push ветки?' --option да --option нет --reversible --undo да=1 --undo нет=2

suite_result fork
