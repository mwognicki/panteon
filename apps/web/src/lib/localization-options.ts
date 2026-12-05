import type { ILocalizationOption } from "@panteon/web/types/localization.types";
import { getAlpha2Codes } from "i18n-iso-countries";
import type { LocaleData } from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json" with { type: "json" };
import pl from "i18n-iso-countries/langs/pl.json" with { type: "json" };

const COUNTRY_CODES = Object.keys(getAlpha2Codes()).filter(
  (code) => code !== "AQ" && code !== "SJ",
);
const COUNTRY_NAMES: Record<string, LocaleData> = { en, pl };
const COUNTRY_NAME_OVERRIDES: Record<string, Record<string, string>> = {
  pl: { ZA: "Republika Południowej Afryki" },
};

export function getCountryOptions(language: string): ILocalizationOption[] {
  const names = new Intl.DisplayNames(language, { type: "region" });
  const order = new Intl.Collator(language);
  return COUNTRY_CODES.map((value) => ({
    value,
    label: countryName(value, language, names),
  })).sort((a, b) => order.compare(a.label, b.label));
}

function countryName(code: string, language: string, fallback: Intl.DisplayNames): string {
  const name = COUNTRY_NAME_OVERRIDES[language]?.[code] ?? COUNTRY_NAMES[language]?.countries[code];
  return (Array.isArray(name) ? name[0] : name) ?? fallback.of(code) ?? code;
}

export function getLanguageOptions(codes: readonly string[]): ILocalizationOption[] {
  return codes.map((value) => ({
    value,
    label: new Intl.DisplayNames(value, { type: "language" }).of(value) ?? value,
  }));
}
