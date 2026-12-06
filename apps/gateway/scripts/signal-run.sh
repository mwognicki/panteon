#!/bin/bash
# The inherited descriptor stays open in signal-cli, even if its caller dies.
set -eu
umask 077

cli=${SIGNAL_CLI_PATH:-/usr/local/bin/signal-cli}
data=${SIGNAL_DATA_DIR:-/var/lib/signal-cli}
if [[ ! -f "$cli" || ! -x "$cli" ]]; then exit 127; fi
mkdir -p "$data/.panteon" || exit 74
exec 9>"$data/.panteon/client.lock" || exit 74
flock --exclusive --wait 15 --conflict-exit-code 75 9 || exit $?

# --foreground keeps the client in the caller's process group for cancellation.
# GNU timeout also bounds startup and signal-cli's own internal account lock.
exec timeout --foreground --signal=TERM --kill-after=5s 60s \
  "$cli" --config "$data" "$@"
