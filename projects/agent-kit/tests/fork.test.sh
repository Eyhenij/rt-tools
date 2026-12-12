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

# База знаний: слова владельца по веткам; вопрос окна пишет исполнитель.
mkdir -p "$TMP/docs/product/owner-words"
printf '### 2026-12-02 10:00\n\n> Отчёт о выпуске отправляй заказчику сразу.\n\n### 2026-12-02 10:05\n\nВопрос окна: Удалять старые стенды без вопроса владельцу?\n\n> Да\n' >"$TMP/docs/product/owner-words/RT-1-x.md"
printf '### 2026-12-01 09:00\n\n> Старые ветки стенда удаляй без вопроса.\n\n> Короткие описания задач лучше длинных.\n' >"$TMP/docs/product/owner-words/RT-9-y.md"
code() { fresh; RT_KIT_TEST=1 RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-1-x node "$FORK" "$@" >/dev/null 2>&1; echo $?; }
out="$(run --question 'Отправить отчёт о выпуске заказчику?' --option 'отправить отчёт' --option ждать --kind outward --by owner 'Отчёт о выпуске отправляй заказчику сразу' --pick 'отправить отчёт')"
report "SC-AK-2118 — слово базы своей ветки закрывает внешнее" "$(printf '%s' "$out" | field option)" "отправить отчёт"
report "SC-AK-2118 — слово базы чужой ветки у необратимого отказано" "$(code --question 'Удалить старые ветки стенда?' --option 'старые ветки удалить' --option оставить --kind irreversible --by owner 'Старые ветки стенда удаляй без вопроса' --pick 'старые ветки удалить')" "2"
cat "$TMP/docs/product/owner-words/RT-9-y.md" >>"$TMP/docs/product/owner-words/RT-1-x.md"
report "SC-AK-2118 — то же слово в базе своей ветки закрывает необратимое" "$(code --question 'Удалить старые ветки стенда?' --option 'старые ветки удалить' --option оставить --kind irreversible --by owner 'Старые ветки стенда удаляй без вопроса' --pick 'старые ветки удалить')" "0"
out="$(run --question 'Описания задач писать короткие?' --option короткие --option длинные --reversible --by owner 'Короткие описания задач лучше длинных' --pick короткие --undo короткие=5)"
report "SC-AK-2118 — слово базы чужой ветки у обратимого выбирает" "$(printf '%s' "$out" | field option)" "короткие"
report "SC-AK-2118 — слово, не называющее вариант, у обратимого отказано" "$(code --question 'Описания задач писать короткие?' --option короткие --option подробные --reversible --by owner 'Короткие описания задач лучше длинных' --pick подробные --undo подробные=600 --undo короткие=1)" "2"
report "SC-AK-2118 — фраза вопроса окна не слово владельца" "$(code --question 'Удалять старые стенды?' --option да --option нет --reversible --by owner 'Удалять старые стенды без вопроса владельцу' --pick да --undo да=5)" "2"
printf '\n## Questions and answers\n\n**Снести базу стенда перед выпуском?**\n\nБазу стенда сноси перед каждым выпуском\n' >>"$TMP/docs/tasks/RT-1-x/grill.md"
report "SC-AK-2118 — ответ окна разбора закрывает необратимое" "$(code --question 'Снести базу стенда?' --option 'базу стенда снести' --option оставить --kind irreversible --by owner 'Базу стенда сноси перед каждым выпуском' --pick 'базу стенда снести')" "0"
report "SC-AK-2118 — вопрос разбора не слово владельца" "$(code --question 'Снести базу стенда?' --option 'базу стенда снести' --option оставить --kind irreversible --by owner 'Снести базу стенда перед выпуском' --pick 'базу стенда снести')" "2"
printf '\n### 2026-12-02 11:00\n\nВопрос окна: Направление решатель берёт сразу или после одобрения?\n\n> Сразу\n\n### 2026-12-02 11:05\n\n> Никогда не удаляй ветки на origin без моего слова.\n\n### 2026-12-02 11:10\n\n> Кеш сборки храним\n> в локальной папке дерева.\n' >>"$TMP/docs/product/owner-words/RT-1-x.md"
out="$(run --question 'Направление брать сразу?' --option сразу --option 'после одобрения' --reversible --by owner 'Сразу' --pick сразу --undo сразу=10)"
report "SC-AK-2118 — короткий ответ окна в счёт вместе с вопросом" "$(printf '%s' "$out" | field option)" "сразу"
report "SC-AK-2118 — ответ окна на другой вопрос отказан" "$(code --question 'Пакет выпускать сейчас?' --option сразу --option позже --reversible --by owner 'Сразу' --pick сразу --undo сразу=10)" "2"
out="$(run --question 'Удалить ветки на origin?' --option 'удаляй ветки' --option оставить --kind irreversible --by owner 'Никогда не удаляй ветки на origin без моего слова' --pick 'удаляй ветки')"
report "SC-AK-2118 — запрет владельца откладывает необратимое" "$(printf '%s' "$out" | field decision)" "postpone"
out="$(run --question 'Где хранить кеш сборки?' --option 'в локальной папке' --option 'на сервере' --reversible --by owner 'Кеш сборки храним в локальной папке дерева' --pick 'в локальной папке' --undo 'в локальной папке=5')"
report "SC-AK-2118 — слово в две строки цитируется целиком" "$(printf '%s' "$out" | field option)" "в локальной папке"

# Направление продукта: строка в счёт, когда её цитата — слово владельца.
mkdir -p "$TMP/docs/plans"
printf '# Другой эпик\n\nСлово владельца 01.12: «Тесты пишем до кода всегда».\n' >"$TMP/docs/plans/other.md"
printf '# Направление продукта\n\n- Выпуск пакета идёт сразу после ревью. Цитата: «выпуск пакета после ревью разрешаю».\n- Тесты пишем раньше кода всегда, в любой задаче. Цитата: «Тесты пишем до кода всегда».\n- Отчёты заказчику идут каждый день без пропусков. Цитата: «отчёты шлём каждый день».\n' >"$TMP/docs/product/direction.md"
out="$(run --question 'Когда делать выпуск пакета?' --option 'после ревью' --option позже --reversible --by direction 'Выпуск пакета идёт сразу после ревью' --pick 'после ревью' --undo 'после ревью=10')"
report "SC-AK-2119 — строка с цитатой владельца выбирает" "$(printf '%s' "$out" | field option)" "после ревью"
out="$(run --question 'Тесты писать раньше кода?' --option раньше --option позже --reversible --by direction 'Тесты пишем раньше кода всегда, в любой задаче' --pick раньше --undo раньше=10)"
report "SC-AK-2119 — цитата из плана другого эпика" "$(printf '%s' "$out" | field option)" "раньше"
printf -- '- Ветки после слияния удаляются агентом без проверки. Цитата: «выпуск пакета после ревью разрешаю».\n' >>"$TMP/docs/product/direction.md"
report "SC-AK-2119 — строка с чужой цитатой отказана" "$(code --question 'Удалять ветки после слияния?' --option удалить --option оставить --reversible --by direction 'Ветки после слияния удаляются агентом без проверки' --pick удалить --undo удалить=5)" "2"
printf -- '- Старые стенды удаляем без проверки владельцем. Цитата: «Да».\n' >>"$TMP/docs/product/direction.md"
report "SC-AK-2119 — цитата «Да» строку не подпирает" "$(code --question 'Удалять старые стенды?' --option удалить --option оставить --reversible --by direction 'Старые стенды удаляем без проверки владельцем' --pick удалить --undo удалить=5)" "2"
printf -- '- Агент удаляет чужие ветки без проверки. Цитата: «Нужно предусмотреть базу знаний для агента принимающего решения».\n' >>"$TMP/docs/product/direction.md"
printf '\n> Нужно предусмотреть базу знаний для агента принимающего решения.\n' >>"$TMP/docs/product/owner-words/RT-1-x.md"
report "SC-AK-2119 — строка с одной общей основой отказана" "$(code --question 'Агент удаляет чужие ветки?' --option удалить --option оставить --reversible --by direction 'Агент удаляет чужие ветки без проверки' --pick удалить --undo удалить=5)" "2"
report "SC-AK-2119 — строка без цитаты владельца отказана" "$(code --question 'Слать отчёты заказчику каждый день?' --option каждый --option реже --reversible --by direction 'Отчёты заказчику идут каждый день без пропусков' --pick каждый --undo каждый=5)" "2"
out="$(run --question 'Делать выпуск пакета после ревью?' --option выпустить --option ждать --kind irreversible --by direction 'Выпуск пакета идёт сразу после ревью' --pick выпустить --undo выпустить=10)"
report "SC-AK-2119 — необратимое направлением не закрывается" "$(printf '%s' "$out" | field decision)" "postpone"

# SC-AK-2747 — отсрочка шага: запись рядом с отметками движка только за меткой одобрения и двумя красными
# коммитами одного плана. Решатель идёт во временном репозитории: метки ложатся в его каталог git.
git -C "$TMP" init -q
MK="$TMP/.git/rt-kit"
defer() {
    fresh
    (cd "$TMP" && RT_KIT_TEST=1 RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-1-x node "$FORK" --question 'Как закончить шаг 2.1?' --option 'починить проверку' --option "отложить шаг 2.1$1" --reversible --undo "починить проверку=${2:-30}" --undo "отложить шаг 2.1$1=5" >/dev/null 2>&1)
    printf '%s' "$?"
}
DEFERRED="$MK/steps/RT-1-x/deferred"
record() { if [ -f "$DEFERRED/2.1.json" ]; then node -p 'require(process.argv[1]).plan' "$DEFERRED/2.1.json"; else echo нет; fi; }
report "SC-AK-2747 — без метки одобрения отсрочки нет" "$(defer ''):$(record):$(lines)" "2:нет:0"
mkdir -p "$MK/approval" "$MK/steps/RT-1-x/red"
printf '{"answer":"Одобряю план RT-1","fingerprint":"p1"}\n' >"$MK/approval/RT-1-x.json"
printf '{"plan":"p1","heads":["a"]}\n' >"$MK/steps/RT-1-x/red/2.1.json"
report "SC-AK-2747 — один красный коммит — отсрочки нет" "$(defer ''):$(record):$(lines)" "2:нет:0"
printf '{"plan":"p0","heads":["a","b"]}\n' >"$MK/steps/RT-1-x/red/2.1.json"
report "SC-AK-2747 — два красных коммита прежнего плана — отсрочки нет" "$(defer ''):$(record):$(lines)" "2:нет:0"
printf '{"plan":"p1","heads":["a","b"]}\n' >"$MK/steps/RT-1-x/red/2.1.json"
report "SC-AK-2747 — два красных коммита — запись с отпечатком плана и строка" "$(defer ''):$(record):$(lines)" "0:p1:1"
rm -rf "$DEFERRED"
report "SC-AK-2747 — пометка рекомендуемого не мешает" "$(defer ' (Recommended)'):$(record)" "0:p1"
rm -rf "$DEFERRED"
report "SC-AK-2747 — выбран путь — записи нет" "$(defer '' 1):$(record)" "0:нет"
fresh
(cd "$TMP" && RT_KIT_TEST=1 RT_FORK_ROOT="$TMP" RT_FORK_BRANCH=RT-1-x node "$FORK" --question 'Как закончить шаг 2.1?' --option 'отложить шаг 2.1' --option ждать --kind irreversible >/dev/null 2>&1)
report "SC-AK-2747 — отсрочка развилки (postpone) записи не пишет" "$(record):$(lines)" "нет:1"

suite_result fork
