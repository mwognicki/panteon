import { UpdateUserLocalizationInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-localization.input";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { describe, expect, it } from "vitest";

describe("UpdateUserLocalizationInput", () => {
  it("normalizes country and nested language codes independently", async () => {
    const input = plainToInstance(UpdateUserLocalizationInput, {
      country: "gq",
      language: { browser: "PL", preferred: "FR" },
    });
    expect(await validate(input)).toHaveLength(0);
    expect(input.country).toBe("GQ");
    expect(input.language).toMatchObject({ browser: "pl", preferred: "fr" });
  });

  it.each(["en-GQ", "GNQ", "226", 226, "ZZ", " GQ", "GQ ", ""])(
    "rejects %j outside the alpha-2 country contract",
    async (value) => {
      const input = plainToInstance(UpdateUserLocalizationInput, { country: value });
      expect(await validate(input)).not.toHaveLength(0);
    },
  );

  it("validates language codes inside the optional nested language input", async () => {
    const input = plainToInstance(UpdateUserLocalizationInput, {
      language: { preferred: "pl-PL" },
    });
    expect(await validate(input)).not.toHaveLength(0);
  });
});
