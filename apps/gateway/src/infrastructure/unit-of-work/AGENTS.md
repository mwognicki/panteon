# Unit of work

Non-domain machinery: wraps each request in a single database transaction and publishes post-commit events.

## Contract

- One request, one transaction. The unit-of-work interceptor wraps the whole handler unless it or its controller explicitly uses `@SkipUnitOfWork(true)`. REST health endpoints and the GraphQL health query opt out to report database outages and keep liveness independent of the database.
- Publish events with `AppRequestContext.addPostTransactionAction`, not by emitting inside the handler. They run only after a successful commit, and are discarded on rollback.
- Write helpers and services that need their own transaction (outside the request path) must manage their own fork; do not reach for the interceptor there.

## Contents

| Path | Role |
|---|---|
| `unit-of-work.module.ts` | Registers the interceptor globally |
| `interceptors/unit-of-work.interceptor.ts` | Opens the transaction for each request |
| `decorators/skip-unit-of-work.decorator.ts` | Explicit opt-out for handlers or controllers that must run without a transaction |
| `services/unit-of-work.service.ts` | Runs the handler in a transaction; drains and publishes post-transaction actions |
