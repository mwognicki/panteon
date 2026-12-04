import type { IBrowserEnvironment } from "@panteon/web/types/browser-environment";
import { useSyncExternalStore } from "react";

const SERVER_SNAPSHOT: IBrowserEnvironment = {};
let browserSnapshot = SERVER_SNAPSHOT;

export function useBrowserEnvironment(): IBrowserEnvironment {
  return useSyncExternalStore(subscribe, getBrowserSnapshot, getServerSnapshot);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("languagechange", onChange);
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener("languagechange", onChange);
    window.removeEventListener("focus", onChange);
  };
}

function getServerSnapshot(): IBrowserEnvironment {
  return SERVER_SNAPSHOT;
}

function getBrowserSnapshot(): IBrowserEnvironment {
  const language = getBrowserLanguage();
  const timezone = getBrowserTimezone();

  if (language !== browserSnapshot.language || timezone !== browserSnapshot.timezone) {
    browserSnapshot = { language, timezone };
  }

  return browserSnapshot;
}

function getBrowserLanguage(): string | undefined {
  const preferences = navigator.languages.length ? navigator.languages : [navigator.language];

  for (const preference of preferences) {
    let locale: Intl.Locale;
    try {
      locale = new Intl.Locale(preference.replaceAll("_", "-"));
    } catch (error) {
      if (error instanceof RangeError) continue;
      throw error;
    }

    if (!/^[a-z]{2}$/.test(locale.language)) continue;

    const region = locale.region;
    return region && /^[A-Z]{2}$/.test(region) ? `${locale.language}-${region}` : locale.language;
  }

  return undefined;
}

function getBrowserTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}
