#!/usr/bin/env bash
# Прогон всех наборов по исполняемым ресурсам пакета:
# `bash projects/agent-kit/tests/run.sh` (с VERBOSE=1 — с каждым сценарием).
#
# Гонять ЦЕЛИКОМ после правки любого ресурса из `assets/`: гарды угадывают намерение по тексту
# команды, и уточнение шаблона смещает границу, а не сужает её — проверка одного затронутого
# края пропускает соседний, который эта же правка и открыла.
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 1

command -v jq >/dev/null 2>&1 || {
    echo "нужен jq"
    exit 1
}

# Та же причина, что и в обвязке: прогон бывает запущен изнутри живого захода, и набор обязан
# судить фикстуру, а не ввод той сессии.
unset RT_HOOK_INPUT RT_HOOK_TOOL RT_HOOK_CMD RT_HOOK_FILE RT_HOOK_CWD RT_HOOK_PARSED

# The system git config is not read: it belongs to the git binary, and the terminal and the pipeline
# run different ones. On 04.12.2026 Apple git of the terminal read the Xcode file naming the first
# branch `main`, Homebrew git of the pipeline runner named none and made `master`, and a suite red
# only in the pipeline passed here.
export GIT_CONFIG_NOSYSTEM=1

# nx forces colours, and node paints a number and a stack: every suite compares plain output. A suite run alone under nx gets them back.
unset FORCE_COLOR
export NO_COLOR=1

# Where the push names its base, only the scenario files the package change reaches run: the
# selection and its reasons are in `select-suites.sh`. An empty answer runs every file.
suites="$(ls *.test.sh)"
if [ -n "${RT_SUITES_BASE:-}" ]; then
    picked="$(git diff --name-only --no-renames "$RT_SUITES_BASE...${RT_AFFECTED_HEAD:-HEAD}" -- .. 2>/dev/null | bash ./select-suites.sh)"
    # `none`: the change reaches no scenario, as a file of the assets nobody names.
    if [ "$picked" = none ]; then
        echo "no scenario file reaches the change against $RT_SUITES_BASE"
        exit 0
    elif [ -n "$picked" ]; then
        suites="$picked"
        echo "only the scenario files that reach the change against $RT_SUITES_BASE: $(printf '%s\n' $suites | grep -c .) of $(ls *.test.sh | grep -c .)"
    fi
fi

# The suites are independent and run side by side: one after another they took 1018 seconds on
# 13.11.2026, the longest step of the push set. Each writes into a file of its own, and the verdict
# is read in the former order.
jobs="${RT_SUITES_JOBS:-8}"
outdir="$(mktemp -d)"
trap 'rm -rf "$outdir"' EXIT
# Each suite gets a temporary directory of its own inside the run's. The scenarios share the session
# id `tests`, and a state file one of them leaves in the shared directory — the window guard's stop
# mark, `claude-window-stop/tests` — failed twenty scenarios of the turn-exit guard in the next run.
# The run's directory takes them all away at the end. The `mktemp` of macOS without a template does not
# read `TMPDIR`: the suites left their directories in the system one, more than thirty thousand of them.
# A suite finds one that reads it first.
mkdir -p "$outdir/bin"
cat > "$outdir/bin/mktemp" <<SH
#!/usr/bin/env bash
case "\$*" in
    '' | -d) exec $(command -v mktemp) "\$@" "\${TMPDIR%/}/tmp.XXXXXXXXXX" ;;
esac
exec $(command -v mktemp) "\$@"
SH
chmod +x "$outdir/bin/mktemp"
printf '%s\n' $suites | PATH="$outdir/bin:$PATH" xargs -P "$jobs" -I{} bash -c 'TMPDIR="$(mktemp -d "$2/tmp.XXXXXX")" bash "$1" > "$2/$1.out" 2>&1; echo $? > "$2/$1.code"' _ {} "$outdir"

failed=0
red=""
lines=""
for suite in $suites; do
    # Вывод набора идёт и на экран, и в память: строки провалов печатаются ещё раз в конце.
    out="$(cat "$outdir/$suite.out" 2>/dev/null)"
    [ "$(cat "$outdir/$suite.code" 2>/dev/null)" = 0 ] || {
        failed=$((failed + 1))
        red="$red $suite"
        lines="$lines
  $suite
$(printf '%s\n' "$out" | grep -E '^\s+FAIL ')"
    }
    printf '%s\n\n' "$out"
done

if [ "$failed" -eq 0 ]; then
    echo "ВСЕ НАБОРЫ ЗЕЛЁНЫЕ"
    exit 0
fi

# Имена красных печатаются последней строкой. Гейт пуша показывает хвост вывода, и без этой
# строки отказ называл число наборов, но не их: искать красный приходилось прогоном заново.
echo "НАБОРОВ С ПРОВАЛАМИ: $failed —$red"

# Сами провалы печатаются следом. Гейт пуша показывает только хвост вывода, а строки провала
# стоят в середине, за сотнями зелёных: без повтора отказ называл набор, но не сценарий, и
# разбор начинался с прогона заново — в окружении, где красного и нет.
echo "ПРОВАЛЫ ПО СЦЕНАРИЯМ:$lines"
exit 1
