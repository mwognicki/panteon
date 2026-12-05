import { UpdateUserCountryInput } from "@panteon/gateway/app/users/graphql/inputs/update-user-country.input";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { describe, expect, it } from "vitest";

describe("UpdateUserCountryInput", () => {
  it("accepts and normalizes countries independently of translated languages", async () => {
    const input = plainToInstance(UpdateUserCountryInput, { browser: "pl", preferred: "gq" });
    expect(await validate(input)).toHaveLength(0);
    expect(input).toMatchObject({ browser: "PL", preferred: "GQ" });
  });

  it.each(["en-GQ", "GNQ", "226", 226, "ZZ", " GQ", "GQ ", ""])(
    "rejects %j outside the alpha-2 country contract",
    async (value) => {
      const input = plainToInstance(UpdateUserCountryInput, { preferred: value });
      expect(await validate(input)).not.toHaveLength(0);
    },
  );
});
