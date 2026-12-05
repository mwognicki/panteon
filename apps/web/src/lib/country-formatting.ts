import type { ICountryFormatting, ICldrTerritory } from "@panteon/web/types/localization.types";
import likelySubtags from "cldr-core/supplemental/likelySubtags.json" with { type: "json" };
import territoryInfo from "cldr-core/supplemental/territoryInfo.json" with { type: "json" };

const LIKELY_SUBTAGS: Record<string, string> = likelySubtags.supplemental.likelySubtags;
const TERRITORIES: Record<string, ICldrTerritory> = territoryInfo.supplemental.territoryInfo;
const INTERNATIONAL_PROFILE = "en-001";

function matchesCountry(locale: string, country: string): boolean {
  if (
    !Intl.NumberFormat.supportedLocalesOf(locale, { localeMatcher: "lookup" }).length ||
    !Intl.DateTimeFormat.supportedLocalesOf(locale, { localeMatcher: "lookup" }).length
  )
    return false;
  const numberLocale = new Intl.NumberFormat(locale, { localeMatcher: "lookup" }).resolvedOptions()
    .locale;
  const dateLocale = new Intl.DateTimeFormat(locale, { localeMatcher: "lookup" }).resolvedOptions()
    .locale;
  return [numberLocale, dateLocale].every(
    (resolved) => new Intl.Locale(resolved).maximize().region === country,
  );
}

function countryProfile(country: string): string {
  const primary = LIKELY_SUBTAGS[`und-${country}`]?.split("-")[0];
  const alternatives = Object.entries(TERRITORIES[country]?.languagePopulation ?? {})
    .sort(([, a], [, b]) => Number(b._populationPercent) - Number(a._populationPercent))
    .map(([language]) => language);

  for (const language of new Set([primary, ...alternatives])) {
    if (!language) continue;
    // Omit an inferred default script: en-Latn-GB can fall back to en and lose GB.
    const locale = new Intl.Locale(language.replaceAll("_", "-"), { region: country }).toString();
    if (matchesCountry(locale, country)) return locale;
  }
  return INTERNATIONAL_PROFILE;
}

export function createCountryFormatting(country: string): ICountryFormatting {
  const profile = countryProfile(country.toUpperCase());
  return {
    number: (value, options) =>
      new Intl.NumberFormat(profile, { ...options, localeMatcher: "lookup" }).format(value),
    date: (value, options) =>
      new Intl.DateTimeFormat(profile, { ...options, localeMatcher: "lookup" }).format(value),
  };
}
