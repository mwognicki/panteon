#!/bin/bash
set -eu
scripts=$(cd "$(dirname "$0")" && pwd)
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
export SIGNAL_DATA_DIR="$fixture/account"
export SIGNAL_CLI_PATH="$fixture/client"
cat >"$SIGNAL_CLI_PATH" <<'EOF'
#!/bin/bash
set -eu
if flock --nonblock "$SIGNAL_DATA_DIR/.panteon/client.lock" true; then exit 99; fi
printf '%s\n' "$@" >"$SIGNAL_DATA_DIR/arguments"
if [[ "$5" == register ]]; then
  mkdir -p "$SIGNAL_DATA_DIR/data"
  jq -n --arg number "$4" '{version:2,accounts:[{number:$number,path:"account",environment:"LIVE"}]}' >"$SIGNAL_DATA_DIR/data/accounts.json"
fi
if [[ "$5" == send ]]; then cat >"$SIGNAL_DATA_DIR/message"; fi
exit "${TEST_CLI_EXIT:-0}"
EOF
chmod +x "$SIGNAL_CLI_PATH"
run="$scripts/signal-run.sh"
index="$SIGNAL_DATA_DIR/data/accounts.json"

expect_code() {
  local expected=$1
  shift
  local code=0
  "$run" "$@" || code=$?
  test "$code" = "$expected"
}

expect_code 77 verify-sender 123456
expect_code 77 send-sender --message-from-stdin -- +12025550124
expect_code 64 register-sender recipient.123

# Local installations missing a required helper report unavailable, not conflict.
mkdir "$fixture/minimal-bin"
for tool in mkdir flock; do ln -s "$(command -v "$tool")" "$fixture/minimal-bin/$tool"; done
PATH="$fixture/minimal-bin" expect_code 127 register-sender +12025550123

expect_code 0 register-sender +12025550123
grep -Fx -- +12025550123 "$SIGNAL_DATA_DIR/arguments" >/dev/null
cp "$index" "$fixture/original"
printf '%s' 'private message --not-a-cli-option' | expect_code 0 send-sender --message-from-stdin -- +12025550124
test "$(cat "$SIGNAL_DATA_DIR/message")" = 'private message --not-a-cli-option'
test "$(sed -n '4p' "$SIGNAL_DATA_DIR/arguments")" = +12025550123
grep -Fx -- +12025550124 "$SIGNAL_DATA_DIR/arguments" >/dev/null
! grep -F -- 'private message' "$SIGNAL_DATA_DIR/arguments"
cmp "$index" "$fixture/original"
expect_code 76 register-sender +12025550124
cmp "$index" "$fixture/original"
expect_code 0 verify-sender 123456 '--pin=value with spaces'
grep -Fx -- +12025550123 "$SIGNAL_DATA_DIR/arguments" >/dev/null
grep -Fx -- '--pin=value with spaces' "$SIGNAL_DATA_DIR/arguments" >/dev/null

# A rejected/partial registration still binds the local account for retries.
export TEST_CLI_EXIT=1
expect_code 1 register-sender +12025550123
expect_code 76 register-sender +12025550124
cmp "$index" "$fixture/original"
unset TEST_CLI_EXIT

for contents in \
  'not json' \
  '{"version":3,"accounts":[]}' \
  '{"version":2,"accounts":[{"number":"+12025550123","path":"a","environment":"STAGING"}]}' \
  '{"version":2,"accounts":[{"number":"+12025550123"},{"number":"+12025550124"}]}'; do
  printf '%s' "$contents" >"$index"
  cp "$index" "$fixture/before"
  expect_code 76 register-sender +12025550123
  expect_code 76 verify-sender 123456
  cmp "$index" "$fixture/before"
done

# Never initialize a fresh index over unindexed account data.
rm "$index"
touch "$SIGNAL_DATA_DIR/data/+12025550123"
expect_code 76 register-sender +12025550123
test ! -e "$index"
echo 'Signal sender isolation tests passed'
