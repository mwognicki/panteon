export interface ICountryFormatting {
  number: (value: number | bigint, options?: Intl.NumberFormatOptions) => string;
  date: (
    value: Date | number,
    options: Intl.DateTimeFormatOptions & { timeZone: string },
  ) => string;
}

export interface ICldrTerritory {
  [key: string]: unknown;
  languagePopulation?: Record<string, { _populationPercent: string }>;
}

export interface ILocalizationOption {
  value: string;
  label: string;
  detail?: string;
}
