import { useSyncExternalStore } from "react";

export function useBrowserLanguage(): string | undefined {
  return useSyncExternalStore(subscribe, getBrowserLanguage, getServerSnapshot);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("languagechange", onChange);
  return () => window.removeEventListener("languagechange", onChange);
}

function getServerSnapshot(): undefined {
  return undefined;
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
    return region && /^[A-Z]{2}$/.test(region)
      ? `${locale.language}-${region}`
      : locale.language;
  }

  return undefined;
}
