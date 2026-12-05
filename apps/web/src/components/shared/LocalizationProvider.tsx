import { LocaleProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { createCountryFormatting } from "@panteon/web/lib/country-formatting";
import { CountryFormattingContext } from "@panteon/web/lib/country-formatting-context";
import { messages as en } from "@panteon/web/locales/en/messages.po";
import { messages as pl } from "@panteon/web/locales/pl/messages.po";
import type { ReactNode } from "react";
import { useMemo } from "react";

interface ILocalizationProviderProps {
  language: string;
  country: string;
  children: ReactNode;
}

export function LocalizationProvider({
  language,
  country,
  children,
}: Readonly<ILocalizationProviderProps>) {
  const activeLanguage = language === "pl" ? "pl" : "en";
  const i18n = useMemo(
    () => setupI18n({ locale: activeLanguage, messages: { en, pl } }),
    [activeLanguage],
  );
  const formatting = useMemo(() => createCountryFormatting(country), [country]);
  return (
    <I18nProvider i18n={i18n}>
      <LocaleProvider locale={activeLanguage}>
        <CountryFormattingContext value={formatting}>{children}</CountryFormattingContext>
      </LocaleProvider>
    </I18nProvider>
  );
}
