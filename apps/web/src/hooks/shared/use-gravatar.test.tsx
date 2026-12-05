import { webcrypto } from "node:crypto";
import { useGravatar } from "@panteon/web/hooks/shared/use-gravatar";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("useGravatar", () => {
  it("normalizes the email and constructs a SHA-256 avatar URL with an initials-friendly missing-image response", async () => {
    vi.stubGlobal("crypto", webcrypto);
    const { result } = renderHook(() => useGravatar(" MyEmailAddress@EXAMPLE.com "));
    await waitFor(() =>
      expect(result.current).toBe(
        "https://gravatar.com/avatar/84059b07d4be67b806386c0aad8070a23f18836bbaae342275dc0a83414c32ee?s=128&d=404",
      ),
    );
  });

  it("never shows a stale identity when asynchronous hashes complete out of order or the email is removed", async () => {
    let resolveFirst!: (value: ArrayBuffer) => void;
    let resolveSecond!: (value: ArrayBuffer) => void;
    const first = new Promise<ArrayBuffer>((resolve) => {
      resolveFirst = resolve;
    });
    const second = new Promise<ArrayBuffer>((resolve) => {
      resolveSecond = resolve;
    });
    const digest = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
    vi.stubGlobal("crypto", { subtle: { digest } });
    const { result, rerender } = renderHook(({ email }: { email?: string }) => useGravatar(email), {
      initialProps: { email: "first@example.com" as string | undefined },
    });
    rerender({ email: "second@example.com" });
    expect(result.current).toBeUndefined();
    await act(async () => resolveSecond(new Uint8Array(32).fill(0x12).buffer));
    const current = result.current;
    expect(current).toContain("12".repeat(32));
    await act(async () => resolveFirst(new Uint8Array(32).fill(0xab).buffer));
    expect(result.current).toBe(current);
    rerender({ email: undefined });
    expect(result.current).toBeUndefined();
  });

  it("retains the local fallback if browser hashing fails", async () => {
    vi.stubGlobal("crypto", {
      subtle: { digest: vi.fn().mockRejectedValue(new Error("Unavailable")) },
    });
    const { result } = renderHook(() => useGravatar("person@example.com"));
    await act(async () => {});
    expect(result.current).toBeUndefined();
  });
});
