---
created: 2026-12-03
status: active
tags:
  - cryptography
  - security
supersedes: []
related: []
---

# Rejewski cryptography foundations

Approval: the task-covered foundations and subsequent detailed contracts were
approved by the maintainer on 2026-12-03. Approval covers the public API and
minimal cryptographic serialization, the Ed25519 seed representation, the fixed
Argon2id profile, and the application-protocol integration boundary below.

## Decisions

- Use the byte-based public operations and typed keys specified below, with
  opaque payloads and optional caller-supplied additional authenticated data.
- Use three Argon2id passes and 64 MiB, accepting only that explicit profile in
  envelope version 1.
- Keep key exchange, request-proof selection, mobile JWT binding, and gateway
  signing-key lifecycle in installation/session integration.

## Context

The gateway and client applications need reusable cryptography with compatible
formats. A mobile platform must not determine the algorithms or protocol.
Installation private material belongs to the installation; gateway verification
uses public material. Loss of private credentials requires fresh authorization.

A local vault and an encrypted connection solve different problems. A vault
protects stored private material with a caller-supplied secret; an encrypted
connection involves an authenticated exchange between participants. Neither a
signature nor encrypted storage supplies request freshness or replay rejection.

## Confirmed boundary

The library is named `@panteon/rejewski`. Agent guidance and this record own the cryptographic boundary.

Use libsodium.js and XChaCha20-Poly1305 with cryptographically random 24-byte
nonces. Nonce generation is stateless. Do not introduce a counter, nonce
database, or coordination service.

Vault secrets are supplied by callers. The foundation does not choose a
password, PIN, combination of secrets, user prompt, or unlock lifetime. It
does not transmit an unlocking secret to the gateway. Applications own secret
collection, strength requirements, unlocked-state lifetime, and persistence.

## Package and implementation conventions

Place the implementation in `packages/rejewski`, with public imports through
`@panteon/rejewski`. Keep the library independent of NestJS, React, Capacitor,
application persistence, and transport. Structural contracts live separately
from executable modules. Expose focused operations rather than the underlying
sodium object or a general-purpose application identity wrapper. Signing,
encryption, key-serialization, and vault services implement shared production
interfaces. The public entry point exports the service classes, errors, and
shared types, without singleton instances or standalone bound methods.

The public entry point must be usable from Node, including the gateway's
CommonJS consumer, and browser bundles. Module loading, asynchronous sodium
readiness, and browser bundling are part of this portability contract; sharing
TypeScript source alone does not establish compatibility.

Pin `libsodium-wrappers-sumo` to `0.8.4`. Argon2id requires the sumo
distribution's `crypto_pwhash` API. Use its bundled TypeScript declarations.
Once implemented, all cryptographic operations await one internal initialization promise;
initialization failure propagates to the caller. Use `Uint8Array` for binary
inputs and outputs, with explicit serialization at storage boundaries.

Operations cover signing-key generation, detached signing and
verification, encryption-key generation, authenticated sealing and opening,
and vault sealing and opening from caller-supplied secret bytes. Do not expose
nonce selection on production sealing APIs.

Verification accepts the message, detached signature, and public key only.
The following exact result and error semantics define the public contracts.
A well-formed signature that does not verify returns `false`; malformed
inputs raise an input error. Opening with a wrong key, wrong secret, altered
ciphertext, or mismatched authenticated context fails without returning
plaintext. Errors never contain secret material or plaintext.

The production API skeletons precede behavioral tests and reject with
`NotImplementedError` until their operations are implemented. The stable
interfaces are reused by the services and their tests. Library builds emit ESM
and CommonJS JavaScript with matching ESM/CommonJS declaration files; package
exports select the corresponding pair.

### Public surface

Shared production contracts live under `src/types/` and are reused by tests
and implementation. Algorithm identifiers are members of the closed
`Algorithm` enum, restricted by key role and construction. Runtime key
objects share the `IKey` interface with `algorithm`, `role`, and
`bytes: Uint8Array`; constrained aliases specify valid role/algorithm pairs.
`TSigningPublicKey` uses `ed25519` / `public`, `TSigningPrivateKey` uses
`ed25519` / `seed`, and `TEncryptionKey` uses `xchacha20-poly1305-ietf` /
`symmetric`. `TKey` is their discriminated union. `ISigningKeyPair` contains
`publicKey` and `privateKey` with those signing-key types.

Payloads, vault secrets, and optional additional authenticated data are
`Uint8Array`. Additional data defaults to empty bytes and is supplied again
when opening; it is not stored in the envelope or interpreted by the library.
Each operation below returns a promise; callers do not initialize sodium
separately.

Consumers instantiate the service classes. Their instance methods form the
stable API below.

| Service                 | Method                                           | Result                                   |
| ----------------------- | ------------------------------------------------ | ---------------------------------------- |
| SigningService          | `generateSigningKeyPair()`                       | `ISigningKeyPair`                        |
| SigningService          | `sign(message, privateKey)`                      | Detached signature bytes                 |
| SigningService          | `verify(message, signature, publicKey)`          | Boolean verification result              |
| EncryptionService       | `generateEncryptionKey()`                        | Fresh `TEncryptionKey`                   |
| EncryptionService       | `seal(payload, key, additionalData?)`            | Serialized supplied-key envelope         |
| EncryptionService       | `open(serialized, key, additionalData?)`         | Authenticated payload bytes              |
| KeySerializationService | `serializeKey(key)`                              | Versioned key JSON string                |
| KeySerializationService | `parseKey(serialized)`                           | Validated `TKey`                         |
| VaultService            | `sealVault(payload, secret, additionalData?)`    | Serialized secret-derived vault envelope |
| VaultService            | `openVault(serialized, secret, additionalData?)` | Authenticated payload bytes              |

Every operation validates key roles and exact byte lengths at runtime, even
when a caller bypasses TypeScript. `InvalidInputError` covers malformed
descriptors, encodings, versions, algorithms, lengths, and parameter shapes.
`AuthenticationError` covers failed opening, including mismatched additional
data. A well-formed invalid detached signature returns `false` rather than
throwing either error. Initialization and resource failures propagate as
operational errors rather than being reported as incorrect credentials.

Operations do not mutate caller-owned buffers. Returned key, signature, and
plaintext buffers are caller-owned; the library does not retain them as an
unlocked session. Clearing temporary internal buffers does not clear a
caller's original secret or private-key buffer.

## Signing and key representation

Use Ed25519 for signing. Generate signing keys independently of encryption
keys. Represent a persisted signing private key as a 32-byte Ed25519 seed,
distinguished from libsodium's expanded secret-key representation. Derive the
expanded key internally when needed. Public keys are 32 bytes and detached
signatures are 64 bytes.

A serialized key contains `format: "rejewski.key"`, `version: 1`, the algorithm,
the role, and canonical unpadded base64url material. Ed25519 roles distinguish
`public` from `seed`; an XChaCha20-Poly1305 key uses a distinct symmetric-key
algorithm and role. Validate the descriptor and exact decoded length before
using it. Persist private descriptors only inside encrypted local storage.

Signing arbitrary bytes is a primitive, not a request-proof protocol. The
application must specify the signed transcript, purpose, participating keys,
freshness, and replay handling before using signatures for authorization.

## Envelope representation

Use a JSON object with exactly three fields: `secured`, `nonce`, and
`ciphertext`. Each value is canonical unpadded base64url. `ciphertext` contains
the encrypted payload followed by the authentication tag. `nonce` decodes to
24 bytes. Encryption keys are 32 bytes; ciphertext is at least 16 bytes.

`IEnvelopeHeader` is the named, decoded metadata model, with `format`,
`version`, `algorithm`, and `derivation` fields. `IVaultDerivation` names the
derivation algorithm, opslimit, memory limit in bytes, and salt. Version and
cost fields are ordinary numbers; the codec and derivation operations enforce
supported values at runtime.

The codec serializes these models into the compact wire representation below.
`secured` encodes its UTF-8 bytes; the arrays are a serialization layout, not
the public in-memory type:

```text
["rejewski.envelope", 1, "xchacha20-poly1305-ietf", derivation]
```

`derivation` is `null` for a caller-supplied encryption key and the derivation
tuple below for a secret-derived vault key. The opening operation rejects the
other derivation mode. No separate mode flag is stored.

AEAD additional data is a four-byte unsigned big-endian length of the decoded
protected header, followed by those exact header bytes, followed by the
caller-supplied additional data. Reject a header too large for that length
field. This framing is unambiguous and authenticates both inputs without
storing application context in the envelope. The fixed header tuple avoids
depending on object-property ordering or an arbitrary JSON canonicalization
scheme.

The envelope contains only cryptographic metadata. The encrypted payload is
opaque bytes; credential schemas, business fields, and payload format/version
identifiers belong inside the application-owned payload or in caller-owned
additional data. Rejewski does not define or inspect them.

Reject unsupported versions and algorithms, unexpected fields or tuple
elements, malformed base64url, wrong lengths, invalid UTF-8, and invalid
header types. Do not silently downgrade, reinterpret a format, or return
partially authenticated plaintext. Envelope authenticity does not prevent
replacement with an older valid envelope; applications own rollback policy.

## Vault derivation profile

Use Argon2id version 1.3 to derive a 32-byte encryption key directly from
caller-supplied secret bytes and a random 16-byte salt. Preserve the bytes
exactly: no trimming, Unicode normalization, secret concatenation, or
application password policy inside the library.

Use one initial profile: `opslimit = 3`, `memlimit = 67108864` bytes
(64 MiB). Store the explicit algorithm, costs, and salt in the protected
header rather than persisting a reference to mutable library defaults:

```text
["argon2id13", 3, 67108864, salt]
```

Version 1 accepts only this exact profile, preventing an untrusted envelope
from choosing arbitrary memory or CPU costs before authentication. Allocation
or derivation failure propagates; there is no weaker fallback. New sealing
uses fresh salt and nonce. A future profile requires an explicit compatible
format policy rather than changing the meaning of this stored tuple.

The library does not retain an unlocked vault session. Temporary derived keys
and expanded private-key buffers are cleared where practical. JavaScript and
garbage collection do not provide a guarantee that every secret copy is erased.

## Protocol boundary

Do not introduce application-level transport encryption without an explicit
requirement for it. Consequently, defer X25519, HKDF, authenticated
key exchange, and forward-secrecy machinery until that requirement and its
transcript are approved. Shared-secret encryption would be readable by both
participants and would not replace the local vault.

Likewise, defer selection of DPoP or another request-proof protocol, mobile
JWT binding, gateway token-signing provisioning and rotation, and replay-store
ownership to the installation/session integration decision. Do not replace
the existing browser-account authentication flow as part of this foundation.
The foundation does not select those application protocols; their requirements
and integration contracts remain with installation/session integration.

Pairing tickets, QR payloads, approval, polling, installation/session records,
revocation, expiry, and cleanup remain application responsibilities. Gateway
enrollment records must never acquire installation private keys or vault
unlocking secrets. Failed, expired, or lost handshakes restart from scratch;
lost vault/key material requires fresh authorization. No recovery or escrow
mechanism is introduced.

## Alternatives and consequences

- The standard libsodium wrapper is smaller, but lacks the required password
  derivation API. Sumo supplies it behind the same package boundary.
- Noble would require a different primitive integration and is not the selected
  library.
- Storing an Ed25519 seed avoids confusing a stable private-key format with
  expanded library-specific key buffers.
- Opaque payloads and caller-supplied additional data keep credential schemas and
  application policies outside the cryptography package.
- One explicit derivation profile simplifies resource validation and portable
  decoding, at the cost of requiring an explicit format policy for changes.
- The 64 MiB profile needs Node and browser validation. It is not a measured
  performance promise for every iPhone or Android device.
- The byte-level envelope and key-format versions are separate from application
  artifact versions. Artifact versioning continues to follow ADR 0005.

## Sources

- [libsodium.js](https://github.com/jedisct1/libsodium.js), including standard
  versus sumo and asynchronous initialization.
- [libsodium-wrappers-sumo registry metadata](https://registry.npmjs.org/libsodium-wrappers-sumo/latest)
  and [the 0.8.4 API](https://github.com/jedisct1/libsodium.js/blob/0.8.4/API_sumo.md).
- [XChaCha20-Poly1305](https://libsodium.gitbook.io/doc/secret-key_cryptography/aead/chacha20-poly1305/xchacha20-poly1305_construction).
- [Password derivation and parameter guidance](https://libsodium.gitbook.io/doc/password_hashing/default_phf).
- [Ed25519 signatures and seed handling](https://libsodium.gitbook.io/doc/public-key_cryptography/public-key_signatures).
