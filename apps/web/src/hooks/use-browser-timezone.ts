import { useSyncExternalStore } from "react";

export function useBrowserTimezone(): string | undefined {
  return useSyncExternalStore(subscribe, getBrowserTimezone, getServerSnapshot);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("focus", onChange);
  return () => window.removeEventListener("focus", onChange);
}

function getServerSnapshot(): undefined {
  return undefined;
}

function getBrowserTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}
