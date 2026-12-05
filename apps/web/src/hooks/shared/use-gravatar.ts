import type { IGravatarImage } from "@panteon/web/types/gravatar";
import { useEffect, useState } from "react";

export function useGravatar(email?: string): string | undefined {
  const normalized = email?.trim().toLowerCase();
  const [image, setImage] = useState<IGravatarImage>();

  useEffect(() => {
    if (!normalized || !globalThis.crypto?.subtle) return;
    const currentEmail = normalized;
    let isCurrent = true;
    async function resolveImage() {
      try {
        const digest = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(currentEmail),
        );
        const hash = Array.from(new Uint8Array(digest), (byte) =>
          byte.toString(16).padStart(2, "0"),
        ).join("");
        if (isCurrent)
          setImage({ email: currentEmail, url: `https://gravatar.com/avatar/${hash}?s=128&d=404` });
      } catch {
        // Keep the initials fallback if hashing is unavailable.
        if (isCurrent) setImage(undefined);
      }
    }
    void resolveImage();
    return () => {
      isCurrent = false;
    };
  }, [normalized]);

  return image?.email === normalized ? image?.url : undefined;
}
