import type { IBrowserEnvironment } from "@panteon/web/types/browser-environment.types";
import { getAlpha2Codes } from "i18n-iso-countries";
import { useEffect, useState } from "react";

export function useBrowserEnvironment(): IBrowserEnvironment {
  const [language, setLanguage] = useState<string>();
  const [timezone, setTimezone] = useState<string>();
  const [country, setCountry] = useState<string>();

  useEffect(() => {
    function updateEnvironment(): void {
      setLanguage(getBrowserLanguage());
      setTimezone(getBrowserTimezone());
      setCountry(getBrowserCountry());
    }

    updateEnvironment();
    window.addEventListener("languagechange", updateEnvironment);
    window.addEventListener("focus", updateEnvironment);
    return () => {
      window.removeEventListener("languagechange", updateEnvironment);
      window.removeEventListener("focus", updateEnvironment);
    };
  }, []);

  return { language, timezone, country };
}

function getBrowserCountry(): string | undefined {
  const preferences = navigator.languages.length ? navigator.languages : [navigator.language];
  for (const preference of preferences) {
    try {
      const region = new Intl.Locale(preference.replaceAll("_", "-")).region;
      if (region && Object.hasOwn(getAlpha2Codes(), region)) return region;
    } catch (error) {
      if (error instanceof RangeError) continue;
      throw error;
    }
  }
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

    return locale.language;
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
