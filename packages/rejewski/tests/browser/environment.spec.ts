import { describe, expect, it } from "vitest";

describe("Browser test environment", () => {
  it("runs in a real browser window", () => {
    expect(globalThis.window).toBe(globalThis);
    expect(document.defaultView).toBe(window);
  });
});
