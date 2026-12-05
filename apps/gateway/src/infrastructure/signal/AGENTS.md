# Signal infrastructure

`SignalModule` owns gateway-wide Signal settings and local client availability.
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
- Account sustain and randomized scheduling belong to image-runtime shell scripts
  and cron. Do not introduce a NestJS maintenance scheduler.
- Actual CLI operations must coordinate across Gateway and cron processes; see
  [concurrency and account locking](../../../../docs/content/internals/gateway/signal.mdx#concurrency-and-account-locking).
