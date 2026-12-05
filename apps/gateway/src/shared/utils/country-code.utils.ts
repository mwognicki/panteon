import { alpha2ToAlpha3 } from "i18n-iso-countries";

export function normalizeCountryCode(value: unknown): string | undefined {
  if (typeof value !== "string" || !/^[a-z]{2}$/i.test(value)) return undefined;
  const code = value.toUpperCase();
  return alpha2ToAlpha3(code) ? code : undefined;
}
