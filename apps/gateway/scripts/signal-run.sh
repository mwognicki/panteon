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

# Provisioning must not create another account in a multi-account CLI store.
# Read only the pinned CLI's identity index, never account key files.
if [[ ${1:-} == register-sender || ${1:-} == verify-sender || ${1:-} == send-sender ]]; then
  command -v jq >/dev/null || exit 127
  operation=$1
  shift
  account=
  index="$data/data/accounts.json"
  if [[ -e "$index" ]]; then
    if [[ ! -f "$index" ]]; then exit 76; fi
    size=$(stat -c %s "$index") || exit 76
    if (( size > 65536 )); then exit 76; fi
    account=$(jq -er '
      if .version != 2 or (.accounts | type) != "array" then error("invalid index")
      elif (.accounts | length) == 0 then ""
      elif (.accounts | length) == 1 and (.accounts[0].number | type) == "string"
        and .accounts[0].environment == "LIVE"
        and (.accounts[0].path | type) == "string" and .accounts[0].path != ""
        then .accounts[0].number
      else error("ambiguous account") end' "$index" 2>/dev/null) || exit 76
    if [[ -n "$account" && ! "$account" =~ ^\+[1-9][0-9]{1,14}$ ]]; then exit 76; fi
  fi
  if [[ -z "$account" ]]; then
    # Refuse orphaned/legacy files rather than silently creating a new identity.
    if [[ -d "$data/data" ]]; then
      entries=$(find "$data/data" -mindepth 1 -maxdepth 1 ! -name accounts.json -print -quit) || exit 76
      if [[ -n "$entries" ]]; then exit 76; fi
    fi
  fi
  if [[ "$operation" == register-sender ]]; then
    requested=${1:-}
    shift || exit 64
    if [[ ! "$requested" =~ ^\+[1-9][0-9]{1,14}$ ]]; then exit 64; fi
    if [[ -n "$account" && "$account" != "$requested" ]]; then exit 76; fi
    set -- --account "$requested" register "$@"
  else
    if [[ -z "$account" ]]; then exit 77; fi
    if [[ "$operation" == verify-sender ]]; then
      set -- --account "$account" verify "$@"
    else
      set -- --account "$account" send "$@"
    fi
  fi
fi

# --foreground keeps the client in the caller's process group for cancellation.
# GNU timeout also bounds startup and signal-cli's own internal account lock.
exec timeout --foreground --signal=TERM --kill-after=5s 60s \
  "$cli" --config "$data" "$@"
