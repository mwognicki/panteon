# libsodium-wrappers-sumo

## Authentication failure in 0.8.4

The combined XChaCha20-Poly1305 decryption wrapper throws a plain `Error` with
the exact message `ciphertext cannot be decrypted using that key` when the
native authentication check fails. It provides no dedicated error class or
error code. After validating inputs, translate only this specific failure to
the package authentication error; propagate other operational failures.

Source: [0.8.4 wrapper implementation](https://github.com/jedisct1/libsodium.js/blob/0.8.4/dist/modules-sumo/libsodium-wrappers.js).
