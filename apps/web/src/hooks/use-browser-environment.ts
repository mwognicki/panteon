import type { IBrowserEnvironment } from "@panteon/web/types/browser-environment.types";
import { useEffect, useState } from "react";

export function useBrowserEnvironment(): IBrowserEnvironment {
  const [language, setLanguage] = useState<string>();
  const [timezone, setTimezone] = useState<string>();

  useEffect(() => {
    function updateEnvironment(): void {
      setLanguage(getBrowserLanguage());
      setTimezone(getBrowserTimezone());
    }

    updateEnvironment();
    window.addEventListener("languagechange", updateEnvironment);
    window.addEventListener("focus", updateEnvironment);
    return () => {
      window.removeEventListener("languagechange", updateEnvironment);
      window.removeEventListener("focus", updateEnvironment);
    };
  }, []);

  return { language, timezone };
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
