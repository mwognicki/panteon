import { useHydrated } from "@tanstack/react-router";
import { useMemo } from "react";

export function useTimezoneOptions(timezone: string | null, browserTimezone?: string) {
  const isHydrated = useHydrated();
  return useMemo(() => {
    if (!isHydrated) return [];
    const zones =
      typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
    return [
      ...new Set([
        "UTC",
        ...zones,
        ...(timezone ? [timezone] : []),
        ...(browserTimezone ? [browserTimezone] : []),
      ]),
    ]
      .sort()
      .map((value) => ({ value, label: value.replaceAll("_", " ") }));
  }, [isHydrated, timezone, browserTimezone]);
}
