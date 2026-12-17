#!/usr/bin/env bash
# Safe render-process guard for the daily Short agent.
# IMPORTANT: never use `pkill -f` / `pgrep -af` with patterns from the prompt - the
# opencode process (and its `timeout` parent) carry the whole prompt in argv, so
# `pkill -f 'capture.mjs video'` kills the agent itself (twice -> SIGTERM again).
# Instead this script inspects /proc and only targets node/ffmpeg/chrome processes.
set -u
MODE="${1:-check}"
SELF=$$
PARENT=$PPID

list_pids() {
  local d pid cmd exe
  for d in /proc/[0-9]*; do
    pid="${d#/proc/}"
    [ "$pid" = "$SELF" ] && continue
    [ "$pid" = "$PARENT" ] && continue
    cmd=$(tr '\0' ' ' < "$d/cmdline" 2>/dev/null) || continue
    exe=$(basename "$(readlink "$d/exe" 2>/dev/null || echo '')" 2>/dev/null)
    case "$exe" in
      node|nodejs|ffmpeg|ffprobe|chrome|chromium|google-chrome|google-chrome-stable) ;;
      *) continue ;;
    esac
    case "$cmd" in
      *capture.mjs*|*renders/*|*ffmpeg*|*chrome*) ;;
      *) continue ;;
    esac
    echo "$pid|$exe|$cmd"
  done
}

found=0
while IFS='|' read -r pid exe cmd; do
  [ -z "${pid:-}" ] && continue
  found=1
  if [ "$MODE" = "reset" ]; then
    echo "stopping stale render process: $pid ($exe)"
    kill -TERM "$pid" 2>/dev/null || true
  else
    echo "RENDER_PROCESS $pid $exe ${cmd:0:160}"
  fi
done < <(list_pids)

if [ "$MODE" = "reset" ]; then
  sleep 2
  while IFS='|' read -r pid exe cmd; do
    [ -z "${pid:-}" ] && continue
    echo "force stopping: $pid ($exe)"
    kill -9 "$pid" 2>/dev/null || true
  done < <(list_pids)
  # Only remove the render lock/temp files in the current project directory
  rm -f renders/*.lock renders/*.tmp-*.mp4 2>/dev/null || true
  echo "RENDER_RESET_DONE"
else
  if [ "$found" = "1" ]; then echo "RENDER_BUSY"; else echo "RENDER_CLEAN"; fi
fi
