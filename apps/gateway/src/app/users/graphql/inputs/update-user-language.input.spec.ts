import { UpdateUserLanguageInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-language.input";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { describe, expect, it } from "vitest";

describe("UpdateUserLanguageInput", () => {
  it("normalizes language codes without restricting stored preferences to translated languages", async () => {
    const input = plainToInstance(UpdateUserLanguageInput, { browser: "PL", preferred: "FR" });
    expect(await validate(input)).toHaveLength(0);
    expect(input).toMatchObject({ browser: "pl", preferred: "fr" });
  });

  it.each(["en-US", "pl_PL", "eng", "zz", " pl", "pl ", "", 123])(
    "rejects %j outside the language-only contract",
    async (value) => {
      const input = plainToInstance(UpdateUserLanguageInput, { preferred: value });
      expect(await validate(input)).not.toHaveLength(0);
    },
  );
});
