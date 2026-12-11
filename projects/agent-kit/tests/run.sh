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

# A suite that names its elder by `# rt-suite-part-of: <suite>` runs inside the elder, and its lines
# stand in the elder's output. On 11.12.2026 fifteen parts ran twice in a full run. A part whose elder
# is not in the list runs by itself.
for part in $(grep -l '^# rt-suite-part-of: ' $suites 2>/dev/null); do
    elder="$(sed -n 's/^# rt-suite-part-of: //p' "$part")"
    case " $(printf '%s ' $suites) " in
        *" $elder "*) suites="$(printf '%s\n' $suites | grep -vxF "$part")" ;;
    esac
done

# The native binary is built once here and handed to every suite. The harness is sourced in a
# subshell: it drops every RT_ variable, and the inputs of the run are among them.
KIT_SUITES_BIN="$(unset KIT_SUITES_BIN; . ./lib.sh >/dev/null && printf '%s' "$RT_KIT_BIN")"
# What one run leaves for the next: the answers of the probes and the seconds of every suite.
kept="${TMPDIR:-/tmp}/rt-kit-suites"
mkdir -p "$kept"
export KIT_SUITES_BIN KIT_PROBES_DIR="$kept/probes"

# The suites are independent and run side by side: one after another they took 1018 seconds on
# 13.11.2026, the longest step of the push set. Each writes into a file of its own, and the verdict
# is read in the former order.
jobs="${RT_SUITES_JOBS:-8}"
outdir="$(mktemp -d)"
trap 'rm -rf "$outdir"' EXIT
# Each suite gets a temporary directory of its own inside the run's. The scenarios share the session
# id `tests`, and a state file one of them leaves in the shared directory — the window guard's stop
# mark, `claude-window-stop/tests` — failed twenty scenarios of the turn-exit guard in the next run.
# Each is taken away as its suite ends, the run's directory at the end. The `mktemp` of macOS without a template does not
# read `TMPDIR`: the suites left their directories in the system one, more than thirty thousand of them.
# A suite finds one that reads it first.
mkdir -p "$outdir/bin"
cat > "$outdir/bin/mktemp" <<SH
#!$BASH
case "\$*" in
    '' | -d) exec $(command -v mktemp) "\$@" "\${TMPDIR%/}/tmp.XXXXXXXXXX" ;;
esac
exec $(command -v mktemp) "\$@"
SH
chmod +x "$outdir/bin/mktemp"
# A repository of a suite is made thousands of times, and each copies the fourteen sample hooks of git:
# the template here holds the same directories and no samples.
mkdir -p "$outdir/template/hooks" "$outdir/template/info"
export GIT_TEMPLATE_DIR="$outdir/template"
# The git of macOS is a wrapper that looks the real one up on every call: 5.7 ms against 3.0, and a
# full run calls it tens of thousands of times. The suites get the program it would have started. The
# directory of the link is not `bin`: git called from one looks for its templates next to it.
mkdir -p "$outdir/real"
if [ "$(command -v git)" = "${KIT_GIT_WRAPPER:-/usr/bin/git}" ]; then
    real_git="$(xcrun -f git 2>/dev/null)"
    [ -x "$real_git" ] && ln -s "$real_git" "$outdir/real/git"
fi
# The suite that went longest last time starts first, or it ends alone behind the rest. One with no
# seconds kept counts as the longest.
touch "$kept/seconds"
ordered="$(printf '%s\n' $suites | awk -v f="$kept/seconds" '
    BEGIN { while ((getline line < f) > 0) { split(line, p, " "); took[p[2]] = p[1] } }
    { print ($1 in took ? took[$1] : 99999), $1 }' | sort -k1,1nr -s | cut -d' ' -f2)"
suites_in() {
    PATH="$outdir/bin:$outdir/real:$PATH" xargs -P "$1" -I{} bash -c 'b=$SECONDS; d="$(mktemp -d "$2/tmp.XXXXXX")"; TMPDIR="$d" bash "$1" > "$2/$1.out" 2>&1; echo $? > "$2/$1.code"; echo "$((SECONDS - b)) $1" > "$2/$1.seconds"; chmod -R u+w "$d" 2>/dev/null; rm -rf "${d:?}"' _ {} "$outdir"
}
# A suite marked `# rt-suite-waits: <reason>` mostly sleeps through the time limits it checks: on
# 11.12.2026 three such held 290 seconds of the places and took 30 of the processor. They run beside
# the places, all at once.
waits="$(grep -l '^# rt-suite-waits: ' $ordered 2>/dev/null)"
[ -n "$waits" ] && { printf '%s\n' $waits | suites_in 64 & }
printf '%s\n' $ordered | grep -vxF "$(printf '%s\n' $waits)" | suites_in "$jobs"
wait
cat "$outdir"/*.seconds > "$outdir/took" 2>/dev/null
awk '!seen[$2]++' "$outdir/took" "$kept/seconds" > "$kept/seconds.$$" && mv -f "$kept/seconds.$$" "$kept/seconds"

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
