#!/bin/bash
set -eu
umask 077

data=${SIGNAL_DATA_DIR:-/var/lib/signal-cli}
state="$data/.panteon"
mkdir -p "$state"
# Do not let overlapping ticks race the schedule or its atomic replacement.
exec 8>"$state/maintenance.lock"
flock --exclusive --nonblock 8 || exit 0
snapshot="$state/maintenance.json"
temporary=$(mktemp "$state/maintenance.XXXXXX")
trap 'rm -f "$temporary"' EXIT
trap 'exit 143' TERM INT

now=$(date +%s)
next=$(jq -er '.nextAttemptAt | select(type == "number" and . >= 0 and floor == .)' "$snapshot" 2>/dev/null) || next=0
if (( next == 0 )); then
  # First contact is randomized too; a restart preserves an existing schedule.
  next=$((now + $(shuf -i 1-300 -n 1)))
  jq -n --argjson next "$next" \
    '{version:1,lastAttemptAt:null,lastSuccessAt:null,outcome:null,exitCode:null,nextAttemptAt:$next}' >"$temporary"
  mv -f "$temporary" "$snapshot"
fi
if (( next >= now + 60 )); then exit 0; fi
if (( next > now )); then sleep "$((next - now))"; fi

attempt=$(date +%s)
code=0
# stdout may contain incoming messages; neither it nor raw stderr may be logged
# or stored. Receiving is protocol maintenance, never an inbound application API.
"$(dirname "$0")/signal-run.sh" receive --timeout 10 --max-messages 100 \
  --ignore-attachments --ignore-stories --ignore-avatars --ignore-stickers \
  >/dev/null 2>/dev/null || code=$?
case "$code" in
  0) outcome=success; delay=$(shuf -i 14400-28800 -n 1) ;;
  1) outcome=account_not_ready; delay=$(shuf -i 300-900 -n 1) ;;
  75) outcome=busy; delay=$(shuf -i 300-900 -n 1) ;;
  124|137) outcome=timeout; delay=$(shuf -i 300-900 -n 1) ;;
  126|127) outcome=unavailable; delay=$(shuf -i 300-900 -n 1) ;;
  *) outcome=failed; delay=$(shuf -i 300-900 -n 1) ;;
esac
next=$(($(date +%s) + delay))
last_success=$(jq -er '.lastSuccessAt | select(type == "number" and . >= 0 and floor == .)' "$snapshot" 2>/dev/null) || last_success=null
if (( code == 0 )); then last_success=$attempt; fi
jq -n --arg outcome "$outcome" --argjson code "$code" \
  --argjson attempt "$attempt" --argjson success "$last_success" --argjson next "$next" \
  '{version:1,lastAttemptAt:$attempt,lastSuccessAt:$success,outcome:$outcome,exitCode:$code,nextAttemptAt:$next}' >"$temporary"
mv -f "$temporary" "$snapshot"
