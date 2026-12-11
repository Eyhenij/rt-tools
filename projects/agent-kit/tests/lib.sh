#!/usr/bin/env bash
# Общая обвязка наборов по исполняемым ресурсам пакета. Подключается через
# `. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"`.
#
# Зачем наборы существуют: механизм раскладки покрыт спеками на TypeScript, а гарды, проверки и
# умолчания — исполняемые файлы, которые пакет только перекладывает. Сломанная строка в любом из
# них уезжала в чужое дерево зелёным прогоном: линтер их не читает, спеки не исполняют, а
# потребитель узнаёт о поломке, когда что-нибудь проходит мимо гарда.
#
# Сценарии проверяют МЕХАНИКУ ресурса, а не карту конкретного дерева: разбор командной строки,
# вложенные вызовы, границы команд, отказ в пользу работы. Всё, что зависит от имён и путей
# дерева-потребителя, задаётся фикстурой здесь же — иначе набор проверял бы дерево, в котором
# его запустили.

ASSETS="$(cd "$(dirname "${BASH_SOURCE[0]}")/../assets" && pwd)"

# Поля дерева снимаются с окружения набора все разом, а не по именам. Набор бывает запущен изнутри
# живого захода — гейт пуша идёт из-под самого диспетчера, — и тогда его гарды унаследовали бы и
# разобранный ввод той сессии, и профиль дерева: почту подписи, метку эпика, адреса стендов. Гард
# судил бы живой вызов вместо фикстуры. Снимается всё с приставкой профиля: набор ставит своё сам,
# и список по именам отставал бы от профиля на каждое новое поле.
for rt_name in $(env | sed -n 's/^\(RT_[A-Za-z0-9_]*\)=.*/\1/p'); do
    unset "$rt_name"
done
unset rt_name

# Снятие выше забирает и эту пометку, поэтому она ставится после него: фикстура с адресом приёма не
# должна дойти до сети.
export RT_KIT_TEST=1

# Бинарник диспетчера — настоящий, собранный из исходников пакета: вход передаёт ему событие, и
# заглушка не провела бы ни одной ветки. `cargo` собирает его раз на прогон, повторная сборка без
# правок занимает доли секунды. Набор, судящий отказ без бинарника или заглушку, ставит свою сам.
# cargo ищется в том же порядке, что у сборки выпуска: `$CARGO`, затем `rustup which` из папки крейта
# (ответ зависит от папки и её `rust-toolchain.toml`), затем `~/.cargo/bin`, затем PATH. rustup вне
# `~/.cargo` туда ничего не кладёт. Ответ rustup берётся только при коде 0. rustc от rustup идёт только
# вместе с его cargo и только в саму сборку: cargo, названный вызывающим, остаётся со своим rustc.
# Прогон собирает бинарник заранее и отдаёт его путь в `KIT_SUITES_BIN`: каждая сборка — запуск cargo,
# а одна таблица решений подключает обвязку больше тысячи раз. Путь берётся только свой: копия пакета
# в другой папке собирает бинарник сама.
rt_kit_built="$ASSETS/../rust/target/debug/rt-kit"
RT_KIT_BIN="$rt_kit_built-suites"
if [ "${KIT_SUITES_BIN:-}" != "$RT_KIT_BIN" ] || [ ! -x "$RT_KIT_BIN" ]; then
    rt_kit_from_rustup=""
    rt_kit_rustc=""
    if [ -z "${CARGO:-}" ]; then
        rt_kit_from_rustup="$(cd "$ASSETS/../rust" && rustup which cargo 2>/dev/null)" || rt_kit_from_rustup=""
        if [ -n "$rt_kit_from_rustup" ] && [ -z "${RUSTC:-}" ]; then
            rt_kit_rustc="$(cd "$ASSETS/../rust" && rustup which rustc 2>/dev/null)" || rt_kit_rustc=""
        fi
    fi
    rt_kit_cargo="${CARGO:-$rt_kit_from_rustup}"
    [ -x "$rt_kit_cargo" ] || [ -n "${CARGO:-}" ] || rt_kit_cargo="$HOME/.cargo/bin/cargo"
    [ -x "$rt_kit_cargo" ] || rt_kit_cargo="$(command -v cargo 2>/dev/null)"
    [ "$rt_kit_cargo" = "$rt_kit_from_rustup" ] || rt_kit_rustc=""
    if [ -z "$rt_kit_cargo" ] \
        || ! ( [ -z "$rt_kit_rustc" ] || export RUSTC="$rt_kit_rustc"
               exec "$rt_kit_cargo" build -q --manifest-path "$ASSETS/../rust/Cargo.toml" >&2 ); then
        echo "бинарник кита не собран: нужен cargo (rustup), версия — rust-toolchain.toml" >&2
    fi
    # `cargo build` кладёт `target/debug/rt-kit` новым файлом на каждой сборке, и без правок тоже: набор,
    # что идёт рядом и зовёт бинарник в этот миг, получал код 127. Наборы зовут копию, которую сменяет
    # только переименование и только при новых байтах: вызов видит прежний файл или новый, а не пустоту.
    if [ -f "$rt_kit_built" ] && ! cmp -s "$rt_kit_built" "$RT_KIT_BIN"; then
        cp "$rt_kit_built" "$RT_KIT_BIN.$$" && mv -f "$RT_KIT_BIN.$$" "$RT_KIT_BIN"
    fi
fi
export RT_KIT_BIN KIT_SUITES_BIN="$RT_KIT_BIN"
unset rt_kit_cargo rt_kit_built rt_kit_from_rustup rt_kit_rustc

# Адрес хранилища снимается с окружения по той же причине, и цена промаха здесь выше. Набор
# бывает запущен из-под крючка отправки, а тот выставляет `GIT_DIR` на настоящее дерево: вызовы
# фикстуры уходят в него мимо своего репозитория — заводят там ветки, двигают ссылки на удалённые
# и переставляют ветку, на которой идёт работа. Гард судит фикстуру, а не дерево, где его запустили.
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES
unset GIT_COMMON_DIR GIT_NAMESPACE GIT_CEILING_DIRECTORIES GIT_PREFIX

# Корень дерева снимается по той же причине, и промах здесь тише всех. Гарды берут корень из
# `CLAUDE_PROJECT_DIR`, а не из положения вызова, и под живым заходом она указывает на настоящий
# репозиторий: гард читает его профиль вместо профиля фикстуры и судит настоящую очередь работ.
# Набор тогда краснеет по причине, которой в фикстуре нет вовсе, — и только изнутри захода: при
# прямом запуске переменной нет, и всё сходится.
unset CLAUDE_PROJECT_DIR

# Локаль исполнения набора. Сценарии ищут в выводе те же слова, какими написаны образцы гардов,
# и `grep -i` складывает их регистр только под UTF-8: под локалью C набор краснеет на верном
# гарде. Помощник тот же, что подключают сами гарды, а локаль набор берёт не у машины: защита
# отправки гоняет шаги под C.UTF-8, и под локалью терминала набор зелен там, где у неё красен.
if [ "${LC_ALL:-}" != C.UTF-8 ] && locale -a 2>/dev/null | grep -qx 'C.UTF-8'; then export LC_ALL=C.UTF-8; fi
# shellcheck disable=SC1091
. "$ASSETS/hooks/utf8.sh" 2>/dev/null || true
# HOOKS_OVERRIDE — для проверки самого набора: гарды копируются, в копии ломается одна строка,
# и набор обязан покраснеть. Набор, который не краснеет на сломанном гарде, проверяет
# собственное послушание, а не гарды.
HOOKS="${HOOKS_OVERRIDE:-$ASSETS/hooks}"
CHECKS="$ASSETS/checks"
DEFAULTS="$ASSETS/defaults"

PASSED=0
FAILED=0

# Набор, чьи гарды спрашивают владельца, не должен видеть живой список ночи копии, где его запустили: под
# ним вопрос уходит отказом. Каталог не создаётся — списка в нём нет.
no_night() { export RT_HANDOFF_DIR="${TMPDIR:-/tmp}/rt-kit-no-night-$$"; }

# --- фикстура дерева ------------------------------------------------------------------
#
# Гарды ищут карту, законы и правила от корня дерева. Своего дерева у пакета нет, поэтому
# каждый набор поднимает одноразовое: пакет кладёт в него ровно то, что кладёт `sync`, а
# сценарии — только то, что сами же и проверяют.

# Дерево с умолчанием карты гейта и пустой конституцией. Печатает путь.
fixture_tree() {
    local dir
    dir="$(mktemp -d)"
    mkdir -p "$dir/.claude/rt-kit/defaults" "$dir/docs/constitution" "$dir/.claude/skills"
    cp "$DEFAULTS/gate-map.sh" "$dir/.claude/rt-kit/defaults/gate-map.sh"
    printf '%s' "$dir"
}

# Одноразовый репозиторий на названной ветке: гарды поставки смотрят ветку в каталоге, откуда
# пойдёт команда, и без своего репозитория ожидания зависели бы от ветки рабочего дерева.
fixture_repo() {
    local dir
    dir="$(mktemp -d)"
    git init -q -b "$1" "$dir" 2>/dev/null
    git -C "$dir" config commit.gpgsign false 2>/dev/null
    printf '{"name":"probe"}\n' > "$dir/package.json"
    printf '%s' "$dir"
}

# Копия набора: свой репозиторий на главной ветке. Вход вызова несёт её `cwd`, а не рабочую копию,
# поэтому гард, который судит ветку, судит одинаково на главной и на ветке задачи.
# Проба таблицы решений подключает обвязку ради одного вызова и почти всегда называет свою копию:
# репозиторий заводится, только когда вход её не назвал.
RT_TEST_CWD="$([ -n "${KIT_PROBE:-}" ] || fixture_repo main)"

# Репозиторий с историей: главная ветка с коммитом и рабочая ветка от неё. Нужен там, где гард
# судит содержимое ветки, а не рабочее дерево: `git ls-tree HEAD` и точка ветвления без
# единого коммита не отвечают вовсе. Доводы: имя главной ветки, имя рабочей.
#
# Подпись и общий конфиг машины сюда не пускаются намеренно: включённая подпись уводит git в
# агент ключей, а заблокированный агент роняет весь набор — со стороны это выглядит сломанным
# гардом.
fixture_repo_branched() {
    local dir main work
    main="${1:-main}"
    work="$2"
    dir="$(mktemp -d)"
    git init -q -b "$main" "$dir" 2>/dev/null
    printf '{"name":"probe"}\n' > "$dir/package.json"
    git -C "$dir" add package.json 2>/dev/null
    git -C "$dir" -c user.name=probe -c user.email=probe@example.com -c commit.gpgsign=false \
        commit -q -m 'chore: старт' 2>/dev/null
    git -C "$dir" checkout -q -b "$work" 2>/dev/null
    printf '%s' "$dir"
}

# Файл в репозитории фикстуры и коммит с ним одной командой: путь, содержимое, заголовок.
fixture_commit() {
    local dir="$1" path="$2" body="$3" subject="$4"
    mkdir -p "$dir/$(dirname "$path")"
    printf '%s\n' "$body" > "$dir/$path"
    git -C "$dir" add "$path" 2>/dev/null
    git -C "$dir" -c user.name=probe -c user.email=probe@example.com -c commit.gpgsign=false \
        commit -q -m "$subject" 2>/dev/null
}

# То же, но с названной подписью: имя автора и почта. Нужен там, где гард судит саму подпись,
# а не содержимое коммита. Имя и почта ставятся конфигом вызова, а не окружением: конфиг задаёт
# разом автора и того, кто коммит записал, — гарду видны оба.
fixture_commit_as() {
    local dir="$1" name="$2" email="$3" path="$4" body="$5" subject="$6"
    mkdir -p "$dir/$(dirname "$path")"
    printf '%s\n' "$body" > "$dir/$path"
    git -C "$dir" add "$path" 2>/dev/null
    git -C "$dir" -c user.name="$name" -c user.email="$email" -c commit.gpgsign=false \
        commit -q -m "$subject" 2>/dev/null
}

# Снятие пути в репозитории фикстуры с коммитом: так папку задачи и разбирают.
fixture_remove() {
    local dir="$1" path="$2" subject="$3"
    git -C "$dir" rm -r -q "$path" 2>/dev/null
    git -C "$dir" -c user.name=probe -c user.email=probe@example.com -c commit.gpgsign=false \
        commit -q -m "$subject" 2>/dev/null
}

# --- сборка входов --------------------------------------------------------------------

# Вход PreToolUse для команды. Второй довод — имя инструмента, третий — рабочий каталог.
input_cmd() {
    jq -n --arg c "$1" --arg t "${2:-Bash}" --arg d "${3:-${RT_TEST_CWD:-$(fixture_repo main)}}" \
        '{session_id:"tests",tool_name:$t,tool_input:{command:$c},cwd:$d}'
}

# Вход правки файла: путь и текст, который в него пишут.
input_edit() {
    jq -n --arg f "$1" --arg b "${2:-}" \
        '{session_id:"tests",tool_name:"Edit",tool_input:{file_path:$f,new_string:$b}}'
}

# --- проверки -------------------------------------------------------------------------

report() {
    if [ "$2" = "$3" ]; then
        PASSED=$((PASSED + 1))
        [ -n "$VERBOSE" ] && printf '  ok   %-58s %s\n' "$1" "$2"
    else
        FAILED=$((FAILED + 1))
        printf '  FAIL %-58s получили %s, ждали %s\n' "$1" "$2" "$3"
    fi
    return 0
}

# Гард с решением в JSON: PASS | ask | deny.
expect_decision() {
    local label="$1" hook="$2" json="$3" want="$4" out got
    out="$(printf '%s' "$json" | "$HOOKS/$hook" 2>/dev/null)"
    if [ -z "$out" ]; then
        got="PASS"
    else
        got="$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "deny"' 2>/dev/null)"
    fi
    report "$label" "$got" "$want"
}

# Чем именно гард отбил: в тексте отказа ищется образец. Два отказа подряд бывают на одну
# правку по разным причинам, и «отбито» о них не различает — набор, сверяющий только решение,
# зеленеет, когда причина подменилась соседней.
expect_reason() {
    local label="$1" hook="$2" json="$3" pattern="$4" got
    if printf '%s' "$json" | "$HOOKS/$hook" 2>/dev/null \
        | jq -r '.hookSpecificOutput.permissionDecisionReason // ""' 2>/dev/null \
        | grep -qE "$pattern"; then got="есть"; else got="нет"; fi
    report "$label" "$got" "есть"
}

# Чего в отказе быть не должно. Отказ, пересказывающий правило, читается как полный и полезный —
# промах в нём виден только тем, что текст пришёл дважды: в отказе и вместе с правилом.
expect_no_reason() {
    local label="$1" hook="$2" json="$3" pattern="$4" got
    if printf '%s' "$json" | "$HOOKS/$hook" 2>/dev/null \
        | jq -r '.hookSpecificOutput.permissionDecisionReason // ""' 2>/dev/null \
        | grep -qE "$pattern"; then got="есть"; else got="нет"; fi
    report "$label" "$got" "нет"
}

# Сказанное вслух там, где решения нет. Подсказка идёт тем же полем вывода, что и отказ,
# поэтому `expect_decision` приняла бы её за отказ: у неё нет `permissionDecision`, а умолчание
# там — «deny». Проверяется отдельно: решения нет, а образец в сказанном есть.
expect_hint() {
    local label="$1" hook="$2" json="$3" pattern="$4" out got
    out="$(printf '%s' "$json" | "$HOOKS/$hook" 2>/dev/null)"
    if printf '%s' "$out" | jq -e '.hookSpecificOutput | has("permissionDecision") | not' >/dev/null 2>&1 \
        && printf '%s' "$out" | jq -r '.hookSpecificOutput.additionalContext // ""' 2>/dev/null | grep -qE "$pattern"; then
        got="есть"
    else
        got="нет"
    fi
    report "$label" "$got" "есть"
}

# Гард, отвечающий кодом возврата: PASS | DENY.
expect_exit() {
    local label="$1" hook="$2" json="$3" want="$4" got
    if printf '%s' "$json" | "$HOOKS/$hook" >/dev/null 2>&1; then got="PASS"; else got="DENY"; fi
    report "$label" "$got" "$want"
}

# Какое правило гейт требует для цели. Ожидание — имя правила или PASS.
expect_skill() {
    local label="$1" json="$2" want="$3" out got rec keep="" had=""
    # A delivery records its rule as loaded. The choice checks below each ask about one call, so
    # the record is put back after it: otherwise the answer of a check depends on the checks above.
    rec="${TMPDIR:-/tmp}/claude-skill-gate/tests.loaded"
    [ -f "$rec" ] && { had=1; keep="$(cat "$rec"; printf x)"; }
    out="$(printf '%s' "$json" | "$HOOKS/skill-gate.sh" 2>/dev/null)"
    if [ -n "$had" ]; then printf '%s' "${keep%x}" > "$rec"; else rm -f "$rec"; fi
    if [ -z "$out" ]; then
        got="PASS"
    else
        # A refusal names the rule in its reason, a delivery in the first line of its text.
        got="$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecisionReason // (.hookSpecificOutput.additionalContext | split("\n")[0])' 2>/dev/null \
            | grep -oE '«[a-z-]+»' | head -1 | tr -d '«»')"
    fi
    report "$label" "$got" "$want"
}

# --- память сессии гейта --------------------------------------------------------------
#
# Гейт помнит загруженные правила в файле сессии. Наборам нужна то чистая, то заряженная
# сессия, поэтому свой временный корень заводится явно.

gate_session_reset() {
    export TMPDIR="${TMPDIR_BASE:-/tmp}/rt-kit-asset-tests-$$/"
    mkdir -p "${TMPDIR}claude-skill-gate"
    : > "${TMPDIR}claude-skill-gate/tests.loaded"
}

gate_session_load() {
    printf '%s\n' "$@" >> "${TMPDIR}claude-skill-gate/tests.loaded"
}

gate_session_cleanup() {
    [ -n "$TMPDIR" ] && rm -rf "$TMPDIR"
}

# Порт, который набор берёт у системы, а не назначает числом.
#
# Раннер у дерева свой и стоит на одной машине: рядом идёт второй прогон, и назначенный числом
# порт у него занят. Сервер падает с `EADDRINUSE`, а вместе с ним восемь проверок — по причине,
# которой в правке нет вовсе. Отчёт при этом называет провалившиеся проверки, а настоящая
# причина лежит строкой ниже, в чужом наборе, и ветка ждёт, пока кто-нибудь позовёт перезапуск
# руками.
#
# Приём один на оба набора груза: сервер слушает нулевой порт, система выдаёт свободный, и
# выбранный номер уезжает в файл. Оболочка ждёт этого файла и читает номер из него — угадать его
# нечем, а разойдясь, обе стороны молчат: сервер поднят, а стучатся не туда.
#
# Ждём до пяти секунд: дольше означает, что сервер не поднялся вовсе, и ждать его нечего. Второй
# аргумент — предел в десятых секунды: проба таблицы решений идёт в пуле по числу ядер, и под
# нагрузкой соседей сервер стартует дольше пяти секунд.
wait_for_port() {
    _file="$1"
    _left="${2:-50}"
    while [ "$_left" -gt 0 ]; do
        if [ -s "$_file" ]; then
            cat "$_file"

            return 0
        fi
        sleep 0.1
        _left=$((_left - 1))
    done

    return 1
}

suite_result() {
    printf '%s: %d ok, %d провалов\n' "$1" "$PASSED" "$FAILED"
    [ "$FAILED" -eq 0 ]
}
