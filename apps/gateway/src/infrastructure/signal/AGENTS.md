# Signal infrastructure

`SignalModule` owns gateway-wide Signal settings, bounded CLI operations, and
read-only access to persisted maintenance diagnostics.
It exports `SignalService` and `SignalOutboundService`; consumers use these
services rather than reading the settings table or invoking the CLI directly.

- The singleton `signal_settings` row is seeded by migration with sending disabled.
  Its database constraint permits only the fixed identity defined by the entity.
- `isEnabled` is a persisted preference. CLI availability is independent and must
  not reset that preference or remove account files.
- Opt-in/out commands change only the preference, without requiring the CLI,
  sender provisioning, or user recipient setup. Status and diagnostics queries
  and all management commands require the primary user.
- `SignalService.getStatus` uses a fresh identity map and reuses an active unit-of-work
  transaction to avoid exhausting the connection pool. Post-commit callers outside
  HTTP read the committed preference. A send's admission read gates that call;
  opt-out blocks later admissions and does not cancel already admitted work.
- Missing or non-executable signal-cli is non-fatal. Signal operations must check
  availability before invoking the client; status reads remain available.
- `config/signal.config.ts` owns executable and account-directory settings.
  Constructors do not create accounts, inspect account secrets, or run the CLI.
- Account files belong to signal-cli on the retained account volume, separately
  from PostgreSQL settings and users' recipient identifiers.
- Provisioning uses the primary user's authenticated identity and the aggregate's
  `assertCanManage` policy. Registration and verification do not enable sending
  and remain usable while sending is disabled.
- `SignalProvisioningService` builds the permitted register/verify arguments;
  `register-sender`, `verify-sender`, and `send-sender` wrapper operations check the CLI-owned
  version-2 `data/accounts.json` identity index under the shared lock. They must
  reject a different sender, multiple accounts, unsupported/corrupt indexes, and
  orphaned files rather than replacing or deleting account data.
- Never expose arbitrary CLI arguments, `--reregister`, account deletion, or raw
  subprocess output through GraphQL. CAPTCHA tokens, codes, and PINs are transient
  inputs; do not log or persist them in application diagnostics.
- `SignalOutboundService.sendMessage` accepts one recipient identifier and text,
  with optional cancellation. It applies the global preference and uses stdin
  for bounded message text. Return safe outcomes only; do not log content,
  return native output, retry automatically, or bypass identity-key trust checks.
- Do not add a GraphQL send mutation or initial message triggers. Producers own
  recipient selection; the transport does not mutate user contact preferences.
- Account sustain and randomized scheduling belong to image-runtime shell scripts
  and cron. Do not introduce a NestJS maintenance scheduler.
- All CLI operations go through `SignalCliService` and `scripts/signal-run.sh`.
  The wrapper holds an inherited `flock` descriptor until the native child exits,
  with bounded lock waiting and execution. Do not invoke signal-cli directly.
- `SignalDiagnosticsService` reads only the versioned shell-owned snapshot under
  `.panteon/maintenance.json`; it does not open signal-cli account files or probe
  the network. Missing or corrupt diagnostics are non-fatal.
- Maintenance ignores the sending preference and discards incoming stdout and
  raw stderr. Never persist message content or raw command errors as diagnostics.
- Actual CLI operations coordinate across Gateway and cron processes; see
  [concurrency and account locking](../../../../docs/content/internals/gateway/signal.mdx#concurrency-and-account-locking).
