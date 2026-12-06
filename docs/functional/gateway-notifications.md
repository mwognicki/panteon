# Gateway notifications

## Outbound Signal foundation

The Gateway can send text through Signal using a dedicated sender account.
That account is separate from the Signal recipient identifier stored for each
Panteon user. Configuring a recipient does not create, register, or enable the
Gateway sender.

Signal sending has one gateway-wide opt-in preference, initially disabled.
The primary user can opt in or out independently of recipient configuration
and sender readiness. An unavailable Signal client leaves the Gateway usable
and preserves the preference, while Signal sending remains unavailable.

The sender's identity and credentials persist across Gateway restarts, opt-in
and opt-out, and changes in client availability. Opt-out blocks new send
admissions; already admitted work may finish. It does not delete or replace the
sender account or stop the connectivity activity needed to sustain that account.

Signal is outbound-only in this foundation. Required protocol receiving does
not create application actions from incoming messages. Message triggers,
reminder delivery, and other producer integrations are outside this foundation.

## Management and observations

The primary user can register and verify the dedicated sender, change the
gateway-wide sending preference, and inspect its status and persisted client
diagnostics through the Gateway API. Provisioning does not enable sending.
Registration retries preserve existing local account state and cannot silently
switch to another sender.

Status distinguishes the persisted preference from local client availability.
Diagnostics describe historical maintenance attempts and successes rather than
guaranteeing current connectivity or recipient delivery. Neither operation
needs to contact Signal to return its observations.

Sending is available to internal Gateway callers. It does not expose a general
send operation to application clients, queue messages, or retry uncertain sends
automatically. Producers must select their recipients and invoke sending only
after their own committed work.

See the [Signal operator guide](../../apps/docs/content/gateway/signal.mdx) for
account setup and API use, and [Signal internals](../../apps/docs/content/internals/gateway/signal.mdx)
for runtime ownership and concurrency.
