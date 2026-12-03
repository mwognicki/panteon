# Reference data

These fixed vectors were generated directly with `libsodium-wrappers-sumo`
0.8.4, independently of Rejewski. They cover binary payloads, caller-supplied
authenticated data, and the framing and derivation profile in ADR 0008.

Encryption uses key bytes 0–31 and nonce bytes 32–55. Vaults use salt bytes
64–79, Argon2id13 with three passes and 67108864 bytes, and the same fixed
nonce. Fixed nonces are reference inputs only; production sealing generates
fresh nonces. Each JSON file owns one concern. Encoded envelopes are literal
reference data, so expected plaintext is never produced by the implementation
under test.
