#!/bin/bash
# Run on Linux with jq, flock, and GNU coreutils; no Signal account/network used.
set -eu
scripts=$(cd "$(dirname "$0")" && pwd)
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
mkdir "$fixture/bin"
export SIGNAL_DATA_DIR="$fixture/account"
export SIGNAL_CLI_PATH="$fixture/bin/client"

cat >"$fixture/bin/date" <<'EOF'
#!/bin/bash
echo 100000
EOF
cat >"$fixture/bin/shuf" <<'EOF'
#!/bin/bash
case "$2" in
  1-300) echo 23 ;;
  14400-28800) echo 20001 ;;
  300-900) echo 601 ;;
  *) exit 99 ;;
esac
EOF
cat >"$fixture/bin/sleep" <<'EOF'
#!/bin/bash
echo "$1" >"$SIGNAL_DATA_DIR/slept"
EOF
cat >"$fixture/bin/client" <<'EOF'
#!/bin/bash
set -eu
# A CLI child must inherit the lock, not merely rely on its parent's mutex.
if flock --nonblock "$SIGNAL_DATA_DIR/.panteon/client.lock" true; then exit 99; fi
printf '%s\n' "$@" >"$SIGNAL_DATA_DIR/arguments"
if [[ -f "$SIGNAL_DATA_DIR/fail" ]]; then exit 3; fi
echo 'PRIVATE INCOMING CONTENT'
echo 'PRIVATE CLIENT STDERR' >&2
EOF
chmod +x "$fixture/bin/"*
export PATH="$fixture/bin:$PATH"
snapshot="$SIGNAL_DATA_DIR/.panteon/maintenance.json"

"$scripts/signal-maintain.sh" >"$fixture/output" 2>&1
jq -e '.outcome == "success" and .nextAttemptAt == 120001 and .lastSuccessAt == 100000' "$snapshot" >/dev/null
test "$(cat "$SIGNAL_DATA_DIR/slept")" = 23
for option in receive --ignore-attachments --ignore-stories --ignore-avatars --ignore-stickers; do
  grep -Fx -- "$option" "$SIGNAL_DATA_DIR/arguments" >/dev/null
done

# A tick/restart before the persisted due time must not invoke the client.
cp "$snapshot" "$fixture/before"
rm "$SIGNAL_DATA_DIR/arguments"
"$scripts/signal-maintain.sh" >>"$fixture/output" 2>&1
cmp "$snapshot" "$fixture/before"
test ! -e "$SIGNAL_DATA_DIR/arguments"

# A failed contact retains success history and gets a shorter randomized retry.
touch "$SIGNAL_DATA_DIR/fail"
jq '.nextAttemptAt = 99999' "$snapshot" >"$fixture/next"
mv "$fixture/next" "$snapshot"
"$scripts/signal-maintain.sh" >>"$fixture/output" 2>&1
jq -e '.outcome == "failed" and .exitCode == 3 and .lastSuccessAt == 100000 and .nextAttemptAt == 100601' "$snapshot" >/dev/null

export SIGNAL_CLI_PATH="$fixture/missing"
jq '.nextAttemptAt = 99999' "$snapshot" >"$fixture/next"
mv "$fixture/next" "$snapshot"
"$scripts/signal-maintain.sh" >>"$fixture/output" 2>&1
jq -e '.outcome == "unavailable" and .lastSuccessAt == 100000' "$snapshot" >/dev/null
test "$(stat -c %a "$snapshot")" = 600
! grep -R 'PRIVATE' "$SIGNAL_DATA_DIR/.panteon" "$fixture/output"
echo 'Signal maintenance tests passed'
