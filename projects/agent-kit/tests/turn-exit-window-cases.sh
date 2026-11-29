#!/usr/bin/env bash
# Сценарии метки окна на выходе из хода: метка до сжатия ход не отпускает, метка после сжатия при замере
# выше порога отпускает. Файл подключается из `turn-exit-guard.test.sh` сразу после основания дерева
# фикстуры и берёт его обвязку: `transcript`, `say`, `edited`, `input_stop`, `expect_stop`.

# SC-AK-2031 — метка остановки окна до сжатия ход не отпускает
WINDOW_MARK="${TMPDIR%/}/claude-window-stop/tests"
SQUEEZE='{"type":"system","subtype":"compact_boundary"}'
mkdir -p "$(dirname "$WINDOW_MARK")" && : > "$WINDOW_MARK"
expect_stop "end: SC-AK-2031 — метка окна без сжатия отпускает ход" \
    "$(input_stop "$(transcript "$(say 'делай')" "$(edited)")")" PASS
: > "$WINDOW_MARK"
expect_stop "end: SC-AK-2031 — метка окна до сжатия ход не отпускает" \
    "$(input_stop "$(transcript "$(say 'делай')" "$(edited)" "$SQUEEZE")")" BLOCK
: > "$WINDOW_MARK"
USAGE_OVER='{"type":"assistant","message":{"usage":{"input_tokens":120000,"cache_creation_input_tokens":0,"cache_read_input_tokens":0,"output_tokens":0}}}'
RT_WINDOW_TOKENS=200000 RT_WINDOW_STOP_PCT=50 expect_stop "end: SC-AK-2031 — метка после сжатия при замере выше порога отпускает ход" \
    "$(input_stop "$(transcript "$(say 'делай')" "$SQUEEZE" "$(edited)" "$USAGE_OVER")")" PASS
rm -f "$WINDOW_MARK"
RT_WINDOW_TOKENS=200000 RT_WINDOW_STOP_PCT=50 expect_stop "end: SC-AK-2031 — замер выше порога без метки ход не отпускает" \
    "$(input_stop "$(transcript "$(say 'делай')" "$SQUEEZE" "$(edited)" "$USAGE_OVER")")" BLOCK
