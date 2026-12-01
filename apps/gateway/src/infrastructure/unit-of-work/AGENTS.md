# Unit of work

Non-domain machinery: wraps each request in a single database transaction and publishes post-commit events.

## Contract

- One request, one transaction. The unit-of-work interceptor wraps the whole handler.
- Publish events with `AppRequestContext.addPostTransactionAction`, not by emitting inside the handler. They run only after a successful commit, and are discarded on rollback.
- Write helpers and services that need their own transaction (outside the request path) must manage their own fork; do not reach for the interceptor there.

## Contents

| Path | Role |
|---|---|
| `unit-of-work.module.ts` | Registers the interceptor globally |
| `interceptors/unit-of-work.interceptor.ts` | Opens the transaction for each request |
| `services/unit-of-work.service.ts` | Runs the handler in a transaction; drains and publishes post-transaction actions |
