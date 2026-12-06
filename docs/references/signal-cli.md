# signal-cli

Integration findings for [signal-cli 0.14.10](https://github.com/AsamK/signal-cli/releases/tag/v0.14.10).

## Native Linux OCI image

The upstream `ghcr.io/asamk/signal-cli:0.14.10-native` image supplies the AMD64
native executable at `/usr/bin/signal-cli`. The Gateway copies it into its Node
runtime.

The native build does not require the Java 25 runtime used by the JVM
distribution. The Gateway's Debian Bookworm runtime supplies glibc and installs
`zlib1g` and CA certificates. Upstream describes native compilation as
experimental, so validate native-library loading as well as `--version` when
upgrading the source image.

Sources: [upstream OCI package](https://github.com/AsamK/signal-cli/pkgs/container/signal-cli),
[upstream container definition](https://github.com/AsamK/signal-cli/blob/v0.14.10/native.Containerfile),
and [installation guidance](https://github.com/AsamK/signal-cli/blob/v0.14.10/README.md#installation).

## Temporary native libraries

The native executable extracts bundled shared libraries into its temporary
directory. That directory must be writable and permit executable mappings.
A `noexec` temporary mount can make account initialization fail with
`Missing required native library dependency: libsignal-client`, even though
`signal-cli --version` succeeds. For isolated container checks using a tmpfs,
mount `/tmp` with `exec` explicitly.

## Receive timeout

The 0.14.10 man page documents a five-second default for `receive --timeout`,
but its implementation defaults to three seconds for both CLI and JSON-RPC
receiving. Supply an explicit timeout instead of depending on either default.
The receive timeout is not a wall-clock deadline for the entire subprocess.

Sources: [receive documentation](https://github.com/AsamK/signal-cli/blob/v0.14.10/man/signal-cli.1.adoc#receive)
and [ReceiveCommand](https://github.com/AsamK/signal-cli/blob/v0.14.10/src/main/java/org/asamk/signal/commands/ReceiveCommand.java).

## Account locks

In 0.14.10, `SignalAccount.openFileChannel` tries to lock the account file.
When `waitForLock` is true and another process owns it, it falls back to
`FileChannel.lock()`, which can block until that owner releases it. The lock
is retained with the account object and released by `close()`.

The bounded receive timeout does not cover this account-opening phase.
Cross-process coordination requirements for Gateway and cron are documented
in the [Signal internals](../../apps/docs/content/internals/gateway/signal.mdx#concurrency-and-account-locking).

Source: [SignalAccount](https://github.com/AsamK/signal-cli/blob/v0.14.10/lib/src/main/java/org/asamk/signal/manager/storage/SignalAccount.java).

## Receiving and diagnostics

`receive` sends protocol delivery receipts by default. `--send-read-receipts`
additionally enables read receipts. Ignoring incoming application messages does
not remove the protocol's regular-receiving requirement.

`listAccounts` returns account numbers and ACIs from local state. A successful
result does not establish current server connectivity.

Sources: [receive flags](https://github.com/AsamK/signal-cli/blob/v0.14.10/man/signal-cli.1.adoc#receive),
[regular receiving requirement](https://github.com/AsamK/signal-cli/blob/v0.14.10/README.md#usage),
and [ListAccountsCommand](https://github.com/AsamK/signal-cli/blob/v0.14.10/src/main/java/org/asamk/signal/commands/ListAccountsCommand.java).

## Local account identity index

The pinned CLI stores its account identity index at `data/accounts.json`
under the configured directory. The current schema version is 2, with an
`accounts` array containing `path`, `environment`, `number`, and `uuid` metadata.
`SignalAccountFiles.initRegistrationManager` adds the account identity to this
index before creating its local account and executing the registration command.
Failed or interrupted registration can therefore leave a persisted identity
that must be reused by subsequent attempts.

Gateway's provisioning preflight checks this index under its shared wrapper
lock instead of using `listAccounts` as an empty-store check. The latter builds
account managers and can omit unregistered or unloadable accounts; it is not an
authoritative test for absence of local account state. The wrapper reads identity
metadata only and leaves index creation, upgrades, and key storage to the CLI.

Sources: [AccountsStore](https://github.com/AsamK/signal-cli/blob/v0.14.10/lib/src/main/java/org/asamk/signal/manager/storage/accounts/AccountsStore.java),
[AccountsStorage](https://github.com/AsamK/signal-cli/blob/v0.14.10/lib/src/main/java/org/asamk/signal/manager/storage/accounts/AccountsStorage.java),
and [SignalAccountFiles](https://github.com/AsamK/signal-cli/blob/v0.14.10/lib/src/main/java/org/asamk/signal/manager/SignalAccountFiles.java).

## Send inputs

`send --message-from-stdin` reads the message body from standard input. Direct
recipient arguments accept phone numbers and bare ACI UUIDs; bare usernames
need `u:` when used as positional recipients. The separate `--username` option
accepts usernames and username links. Gateway uses that option for its stored
bare usernames and `#eu/` contact links, and extracts phone numbers from `#p/`
links before invoking the CLI. This avoids treating an arbitrary stored URL as
a phone-number recipient or an HTTP resource.

Sources: [recipient and send documentation](https://github.com/AsamK/signal-cli/blob/v0.14.10/man/signal-cli.1.adoc#send)
and [SendCommand](https://github.com/AsamK/signal-cli/blob/v0.14.10/src/main/java/org/asamk/signal/commands/SendCommand.java).
