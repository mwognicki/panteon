import { useTimezoneOptions } from "@panteon/web/hooks/localization/use-timezone-options";
import { cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ useHydrated: () => true }));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useTimezoneOptions", () => {
  it("includes the current UTC offset and refreshes it after a daylight-saving change without altering zone identifiers", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));
    const { result } = renderHook(() => useTimezoneOptions("Europe/London", "Asia/Kathmandu"));
    expect(result.current.find(({ value }) => value === "Europe/London")?.detail).toBe("+00:00");
    expect(result.current.find(({ value }) => value === "Asia/Kathmandu")?.detail).toBe("+05:45");
    vi.setSystemTime(new Date("2026-07-15T12:00:00Z"));
    fireEvent.focus(window);
    expect(result.current.find(({ value }) => value === "Europe/London")?.detail).toBe("+01:00");
  });
});
