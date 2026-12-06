#!/bin/bash
set -eu

# Migrations, password recovery, and operator commands must never start cron.
if [[ "$#" != 2 || "$1" != node || "$2" != dist/main.js ]]; then
  exec /usr/local/bin/docker-entrypoint.sh "$@"
fi

# Each child has its own session. Supercronic creates separate job process
# groups, so terminate the whole session; tini reaps orphaned descendants.
setsid supercronic -no-reap -quiet /usr/local/lib/panteon/signal.crontab &
cron_pid=$!
setsid /usr/local/bin/docker-entrypoint.sh "$@" &
gateway_pid=$!
stop() {
  trap '' TERM INT
  pkill -TERM --session "$cron_pid,$gateway_pid" 2>/dev/null || true
  # A cron job's shell may exit before its native child. Wait for all session
  # members, not just the two direct children, before letting PID 1 exit.
  for ((attempt=0; attempt<80; attempt++)); do
    if ! pgrep --session "$cron_pid,$gateway_pid" >/dev/null; then break; fi
    sleep 0.1
  done
  pkill -KILL --session "$cron_pid,$gateway_pid" 2>/dev/null || true
  wait "$cron_pid" 2>/dev/null || true
  wait "$gateway_pid" 2>/dev/null || true
}
trap 'stop; exit 143' TERM INT
code=0
wait -n "$cron_pid" "$gateway_pid" || code=$?
stop
exit "$code"
