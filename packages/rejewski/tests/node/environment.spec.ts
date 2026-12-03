import process from "node:process";

import { describe, expect, it } from "vitest";

describe("Node.js test environment", () => {
  it("runs in Node.js without a browser window", () => {
    expect(process.release.name).toBe("node");
    expect(typeof globalThis.window).toBe("undefined");
  });
});
