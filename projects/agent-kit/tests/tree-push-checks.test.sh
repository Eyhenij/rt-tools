#!/usr/bin/env bash
# Какой набор гейта поднимает тот или иной состав правки.
#
# Тяжёлые шаги идут одной командой затронутых проверок: ветка, не задевшая проекта шага, за него
# не платит. Состав правки у живой ветки один, а случаев много. Поэтому пробник заводит
# одноразовый репозиторий на каждый случай, кладёт в него названные файлы одним коммитом и
# спрашивает у профиля дерева готовый набор.
#
# Печатает строку на случай: ожидание против полученного. Ненулевой код — хоть один разошёлся.
set -u

# Адрес хранилища снимается с окружения: набор бывает запущен из-под крючка отправки, а тот
# выставляет `GIT_DIR` на настоящее дерево. Одноразовый репозиторий тогда не заводится вовсе —
# вызовы уходят в дерево, где идёт работа, и правят его ветки.
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES

root="$(cd "$(dirname "$0")/../../.." && pwd)"
ok=0
bad=0

# Одноразовый репозиторий с главной веткой и одним коммитом поверх неё.
probe_repo() {
    dir="$(mktemp -d)"
    git -C "$dir" init -q -b main
    git -C "$dir" config user.email probe@example.invalid
    git -C "$dir" config user.name probe
    git -C "$dir" config commit.gpgsign false
    mkdir -p "$dir/seed" "$dir/tools"
    printf 'x\n' > "$dir/seed/base.txt"
    # Профиль спрашивает этот скрипт, нужен ли образ админки: без него ответа нет вовсе.
    cp "$root/tools/web-image-needed.sh" "$dir/tools/"
    git -C "$dir" add -A >/dev/null 2>&1
    git -C "$dir" commit -qm 'основание' >/dev/null 2>&1
    git -C "$dir" checkout -qb probe

    for path in $1; do
        mkdir -p "$dir/$(dirname "$path")"
        printf 'правка\n' > "$dir/$path"
    done
    git -C "$dir" add -A >/dev/null 2>&1
    git -C "$dir" commit -qm 'правка' >/dev/null 2>&1

    printf '%s' "$dir"
}

echo "набор гейта по предмету правки (SC-AK-569)"

# SC-AK-673 — проверки слоя оформления зовутся набором гейта при любом составе правки.
#
# Пять проверок слоя оформления второго кита не звал никто: ни гейт пуша, ни конвейер. Видно это
# было по тому, как они себя ведут — сверка графа токенов стояла красной несколько дней подряд, и
# ни один пуш об этом не сказал. Тяжёлыми они не считаются: вместе идут три секунды, поэтому
# зовутся при любом составе правки, а не по предмету.
checks_for() {
    dir="$1"
    (
        cd "$dir" || exit 1
        . "$root/.claude/rt-kit/defaults/project.sh" 2>/dev/null || true
        . "$root/.claude/rt-kit/project.sh" 2>/dev/null || true
        rt_push_checks main 2>/dev/null
    )
}

style_probe() {
    dir="$(probe_repo "$2")"
    got="$(checks_for "$dir")"
    rm -rf "$dir"
    missing=''
    for cmd in 'build-tokens-v2.mjs --check' 'check-tokens-graph.mjs' 'check-tokens-theme.mjs' \
        'check-tokens-styles.mjs' 'check-cascade-layer.mjs'; do
        case "$got" in *"$cmd"*) ;; *) missing="$missing $cmd" ;; esac
    done
    if [ -z "$missing" ]; then
        ok=$((ok + 1))
    else
        bad=$((bad + 1))
        printf '  РАЗОШЛОСЬ %s\n    не зовутся:%s\n' "$1" "$missing"
    fi
}

style_probe 'SC-AK-673 — только тексты: проверки оформления всё равно зовутся' 'docs/x.md'
style_probe 'SC-AK-673 — снимок зависимостей поднимает их наравне с остальным' 'pnpm-lock.yaml'

# SC-AK-569 — при любом составе правки набор называет одну команду затронутых проверок с базой
# отправки и ни одного своего тяжёлого шага, шага сборщика или линтера стилей. Какие цели она
# гонит, решает граф сборщика по проектам правки: это судят сценарии самой команды
# (`tools/tests/test-affected.test.sh`), пробник без графа его не спросит.
command_probe() {
    dir="$(probe_repo "$2")"
    got="$(checks_for "$dir" | awk '$0 == "pnpm run test:affected -- --base=main" {a++} /visual-gate|nx (run|affected)|docker build|lint:styles|tools\/tests\/run\.sh/ {b++} END {print a+0, b+0}')"
    rm -rf "$dir"
    if [ "$got" = '1 0' ]; then
        ok=$((ok + 1))
    else
        bad=$((bad + 1))
        printf '  РАЗОШЛОСЬ %s\n    ждали: «1 0» (строк команды, своих тяжёлых)\n    вышло: «%s»\n' "$1" "$got"
    fi
}

command_probe 'SC-AK-569 — только тексты' 'docs/x.md README.md'
command_probe 'SC-AK-569 — обвязка агента' '.claude/hooks/probe.sh projects/agent-kit/assets/hooks/probe.sh'
command_probe 'SC-AK-569 — правило внутри пакета' 'projects/agent-kit/assets/rules/x.md'
command_probe 'SC-AK-569 — второй кит' 'projects/ui-kit-v2/src/lib/probe.ts'
command_probe 'SC-AK-569 — приёмник' 'apps/message-bus/src/probe.ts'
command_probe 'SC-AK-569 — схема базы' 'prisma/schema.prisma'
command_probe 'SC-AK-569 — снимок зависимостей' 'pnpm-lock.yaml'
command_probe 'SC-AK-569 — путь, которого граф не знает' 'внезапно/новое.ts'

printf 'набор гейта по предмету правки: %s ok, %s расхождений\n' "$ok" "$bad"
[ "$bad" -eq 0 ]
