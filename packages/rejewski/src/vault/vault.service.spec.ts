import { Algorithm, InvalidInputError, VaultService } from "@panteon/rejewski";
import { describe, expect, it } from "vitest";

import encryption from "../../tests/fixtures/encryption.json";
import data from "../../tests/fixtures/payload.json";
import vector from "../../tests/fixtures/vault.json";
import { expectAuthenticationFailure } from "../../tests/support/authentication";
import { base64url, unbase64url, UTF8_ENCODER } from "../../tests/support/encoding";
import {
  readEnvelope,
  readHeader,
  reencodeHeader,
  replaceHeader,
  tamperEnvelope,
} from "../../tests/support/envelope";
import { describeEnvelopeValidation } from "../../tests/support/envelope-validation";

describe("Protecting a local vault with caller-supplied secret bytes", () => {
  const service = new VaultService();
  const payload = () => Uint8Array.from(data.payload);
  const context = () => Uint8Array.from(data.aad);
  const secret = () => Uint8Array.from(vector.secret);

  it("opens the reference Argon2id13 vault using the exact secret bytes", async () => {
    await expect(service.openVault(vector.vault, secret(), context())).resolves.toEqual(payload());
  });

  it("opens a vault with omitted and explicitly empty context identically", async () => {
    await expect(service.openVault(vector.vaultNoAad, secret())).resolves.toEqual(payload());
    await expect(service.openVault(vector.vaultNoAad, secret(), new Uint8Array())).resolves.toEqual(
      payload(),
    );
  });

  it("opens a reference vault containing an empty payload", async () => {
    await expect(service.openVault(vector.vaultEmpty, secret())).resolves.toEqual(new Uint8Array());
  });

  it("stores only authenticated cryptographic metadata beside the encrypted payload", async () => {
    const serialized = await service.sealVault(payload(), secret(), context());
    const envelope = readEnvelope(serialized);
    expect(envelope).toEqual({
      secured: expect.any(String),
      nonce: expect.any(String),
      ciphertext: expect.any(String),
    });
    const header = readHeader(serialized);
    expect(header).toEqual([
      "rejewski.envelope",
      1,
      Algorithm.XChaCha20Poly1305Ietf,
      [Algorithm.Argon2id13, 3, 67108864, expect.any(String)],
    ]);
    const derivation = header[3] as unknown[];
    expect(unbase64url(derivation[3] as string)).toHaveLength(16);
    expect(unbase64url(envelope.nonce)).toHaveLength(24);
    expect(unbase64url(envelope.ciphertext)).toHaveLength(data.payload.length + 16);
    for (const field of [envelope.secured, envelope.nonce, envelope.ciphertext])
      expect(base64url(unbase64url(field))).toBe(field);
    await expect(service.openVault(serialized, secret(), context())).resolves.toEqual(payload());
  });

  it("uses fresh independent salts and nonces for repeated sealing", async () => {
    const first = await service.sealVault(payload(), secret(), context());
    const second = await new VaultService().sealVault(payload(), secret(), context());
    expect(readEnvelope(first).nonce).not.toBe(readEnvelope(second).nonce);
    expect((readHeader(first)[3] as unknown[])[3]).not.toBe(
      (readHeader(second)[3] as unknown[])[3],
    );
    await expect(service.openVault(first, secret(), context())).resolves.toEqual(payload());
    await expect(service.openVault(second, secret(), context())).resolves.toEqual(payload());
  });

  it("seals empty payloads and treats omitted context as empty bytes", async () => {
    const serialized = await service.sealVault(new Uint8Array(), secret());
    await expect(service.openVault(serialized, secret(), new Uint8Array())).resolves.toEqual(
      new Uint8Array(),
    );
    const explicit = await service.sealVault(payload(), secret(), new Uint8Array());
    await expect(service.openVault(explicit, secret())).resolves.toEqual(payload());
  });

  it("accepts caller-supplied secret bytes without imposing a strength policy", async () => {
    const emptySecret = new Uint8Array();
    const serialized = await service.sealVault(payload(), emptySecret);
    await expect(service.openVault(serialized, emptySecret)).resolves.toEqual(payload());
  });

  it("preserves spaces and distinguishes canonically equivalent Unicode secrets", async () => {
    const decomposed = UTF8_ENCODER.encode(" e\u0301 ");
    const serialized = await service.sealVault(payload(), decomposed);
    await expect(service.openVault(serialized, decomposed)).resolves.toEqual(payload());
    for (const altered of [UTF8_ENCODER.encode("e\u0301"), UTF8_ENCODER.encode(" \u00e9 ")]) {
      await expectAuthenticationFailure(
        service.openVault(serialized, altered),
        payload(),
        decomposed,
        altered,
      );
    }
  });

  it("fails authentication for an incorrect secret without exposing secret or plaintext bytes", async () => {
    const wrong = secret();
    wrong[0] = (wrong[0] ?? 0) ^ 1;
    await expectAuthenticationFailure(
      service.openVault(vector.vault, wrong, context()),
      payload(),
      secret(),
      wrong,
    );
  });

  it.each(["changed", "missing"])(
    "fails authentication when caller context is %s",
    async (kind) => {
      const aad = kind === "changed" ? Uint8Array.from([...data.aad, 1]) : undefined;
      await expectAuthenticationFailure(
        service.openVault(vector.vault, secret(), aad),
        payload(),
        secret(),
      );
    },
  );

  it.each(["nonce", "ciphertext"] as const)(
    "fails authentication when the vault %s changes",
    async (field) => {
      await expectAuthenticationFailure(
        service.openVault(tamperEnvelope(vector.vault, field), secret(), context()),
        payload(),
        secret(),
      );
    },
  );

  it("authenticates the salt together with the ciphertext", async () => {
    const salt = unbase64url(vector.salt);
    salt[0] = (salt[0] ?? 0) ^ 1;
    const altered = replaceHeader(vector.vault, [
      "rejewski.envelope",
      1,
      Algorithm.XChaCha20Poly1305Ietf,
      [Algorithm.Argon2id13, 3, 67108864, base64url(salt)],
    ]);
    await expectAuthenticationFailure(
      service.openVault(altered, secret(), context()),
      payload(),
      secret(),
    );
  });

  it("authenticates the exact encoded metadata rather than a reconstructed header", async () => {
    await expectAuthenticationFailure(
      service.openVault(reencodeHeader(vector.vault), secret(), context()),
      payload(),
      secret(),
    );
  });

  it("rejects supplied-key envelopes rather than inferring a vault derivation", async () => {
    await expect(service.openVault(encryption.sealed, secret(), context())).rejects.toBeInstanceOf(
      InvalidInputError,
    );
  });

  it.each([
    ["unsupported algorithm", ["argon2i13", 3, 67108864, vector.salt]],
    ["fewer passes", [Algorithm.Argon2id13, 2, 67108864, vector.salt]],
    ["more passes", [Algorithm.Argon2id13, 4, 67108864, vector.salt]],
    ["fractional passes", [Algorithm.Argon2id13, 3.5, 67108864, vector.salt]],
    ["string passes", [Algorithm.Argon2id13, "3", 67108864, vector.salt]],
    ["less memory", [Algorithm.Argon2id13, 3, 33554432, vector.salt]],
    ["more memory", [Algorithm.Argon2id13, 3, 134217728, vector.salt]],
    ["negative memory", [Algorithm.Argon2id13, 3, -1, vector.salt]],
    ["string memory", [Algorithm.Argon2id13, 3, "67108864", vector.salt]],
    ["a short salt", [Algorithm.Argon2id13, 3, 67108864, base64url(new Uint8Array(15))]],
    ["a long salt", [Algorithm.Argon2id13, 3, 67108864, base64url(new Uint8Array(17))]],
    ["a padded salt", [Algorithm.Argon2id13, 3, 67108864, vector.salt + "=="]],
    ["a missing parameter", [Algorithm.Argon2id13, 3, 67108864]],
    ["an extra parameter", [Algorithm.Argon2id13, 3, 67108864, vector.salt, 1]],
    [
      "a non-tuple derivation",
      { algorithm: Algorithm.Argon2id13, opslimit: 3, memlimit: 67108864, salt: vector.salt },
    ],
  ])(
    "rejects derivation metadata with %s instead of accepting a different cost profile",
    async (_name, derivation) => {
      const altered = replaceHeader(vector.vault, [
        "rejewski.envelope",
        1,
        Algorithm.XChaCha20Poly1305Ietf,
        derivation,
      ]);
      await expect(service.openVault(altered, secret(), context())).rejects.toBeInstanceOf(
        InvalidInputError,
      );
    },
  );

  it("requires payload, secret and context to be byte arrays at runtime", async () => {
    const text = "not bytes" as unknown as Uint8Array;
    await expect(service.sealVault(text, secret())).rejects.toBeInstanceOf(InvalidInputError);
    await expect(service.sealVault(payload(), text)).rejects.toBeInstanceOf(InvalidInputError);
    await expect(service.openVault(vector.vault, text, context())).rejects.toBeInstanceOf(
      InvalidInputError,
    );
    await expect(service.sealVault(payload(), secret(), text)).rejects.toBeInstanceOf(
      InvalidInputError,
    );
    await expect(service.openVault(vector.vault, secret(), text)).rejects.toBeInstanceOf(
      InvalidInputError,
    );
  });

  it("preserves caller buffers across successful and failed opening", async () => {
    const message = payload();
    const password = secret();
    const aad = context();
    const serialized = await service.sealVault(message, password, aad);
    const opened = await service.openVault(serialized, password, aad);
    opened.fill(0);
    await expect(service.openVault(serialized, password, aad)).resolves.toEqual(payload());
    await expectAuthenticationFailure(
      service.openVault(tamperEnvelope(serialized, "ciphertext"), password, aad),
      message,
      password,
    );
    expect(message).toEqual(payload());
    expect(password).toEqual(secret());
    expect(aad).toEqual(context());
  });

  describeEnvelopeValidation(vector.vault, async (serialized) =>
    service.openVault(serialized, secret(), context()),
  );
});
