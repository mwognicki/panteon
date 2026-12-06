# Signal infrastructure

`SignalModule` owns gateway-wide Signal settings, bounded CLI operations, and
read-only access to persisted maintenance diagnostics.
It exports `SignalService`; consumers use that service rather than reading the
settings table directly.

- The singleton `signal_settings` row is seeded by migration with sending disabled.
  Its database constraint permits only the fixed identity defined by the entity.
- `isEnabled` is a persisted preference. CLI availability is independent and must
  not reset that preference or remove account files.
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
  `register-sender` and `verify-sender` wrapper operations check the CLI-owned
  version-2 `data/accounts.json` identity index under the shared lock. They must
  reject a different sender, multiple accounts, unsupported/corrupt indexes, and
  orphaned files rather than replacing or deleting account data.
- Never expose arbitrary CLI arguments, `--reregister`, account deletion, or raw
  subprocess output through GraphQL. CAPTCHA tokens, codes, and PINs are transient
  inputs; do not log or persist them in application diagnostics.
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
