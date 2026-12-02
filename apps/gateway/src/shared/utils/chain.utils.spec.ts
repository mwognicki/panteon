import { firstDefined, itemOr } from "@panteon/gateway/shared/utils/chain.utils";
import { describe, expect, it } from "vitest";

describe("firstDefined", () => {
  it("returns the first non-nullish value in order", () => {
    expect(firstDefined([null, undefined, "preferred", "browser"])).toBe("preferred");
  });

  it.each([0, false, ""])("keeps the defined falsy value %j", (value) => {
    expect(firstDefined([null, undefined, value, "fallback"])).toBe(value);
  });

  it("throws for an empty array", () => {
    expect(() => firstDefined([])).toThrow("firstDefined requires at least one defined value");
  });

  it("throws when every value is nullish", () => {
    expect(() => firstDefined([null, undefined])).toThrow(
      "firstDefined requires at least one defined value",
    );
  });
});

describe("itemOr", () => {
  it("returns an included item without invoking the fallback resolver", () => {
    const result = itemOr(20, [10, 20], () => {
      throw new Error("Fallback should not run for an included item");
    });

    expect(result).toBe(20);
  });

  it("defaults to the first item when the requested item is absent", () => {
    expect(itemOr("missing", ["first", "second"])).toBe("first");
  });

  it("selects the fallback by index", () => {
    expect(itemOr(99, [10, 20, 30], 2)).toBe(30);
  });

  it.each([-1, 3, 0.5, Number.NaN])("rejects invalid fallback index %s", (index) => {
    expect(() => itemOr(99, [10, 20, 30], index)).toThrow(
      "itemOr requires a valid fallback index",
    );
  });

  it("selects the first fallback matching the predicate", () => {
    expect(itemOr(99, [5, 10, 20], (value) => value >= 10)).toBe(10);
  });

  it("returns undefined when the fallback predicate has no match", () => {
    expect(itemOr(99, [5, 10, 20], (value) => value > 20)).toBeUndefined();
  });

  it("throws for an empty array", () => {
    expect(() => itemOr("missing", [])).toThrow("itemOr requires a non-empty array");
  });
});
