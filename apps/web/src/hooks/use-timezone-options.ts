import { useHydrated } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

export function useTimezoneOptions(timezone: string | null, browserTimezone?: string) {
  const isHydrated = useHydrated();
  const [instant, setInstant] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setInstant(new Date());
    const interval = setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);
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
      .map((value) => ({
        value,
        label: value.replaceAll("_", " "),
        detail: timezoneOffset(value, instant),
      }));
  }, [isHydrated, timezone, browserTimezone, instant]);
}

function timezoneOffset(zone: string, instant: Date): string | undefined {
  try {
    const offset = new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "longOffset" })
      .formatToParts(instant)
      .find((part) => part.type === "timeZoneName")?.value;
    return offset?.replace("GMT", "") || "+00:00";
  } catch {
    // Preserve a saved identifier if this browser lacks data for that zone.
    return undefined;
  }
}
