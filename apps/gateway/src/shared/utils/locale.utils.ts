export function splitLocale(locale?: string) {
  const [lang, region] = (locale ?? "").split(/[-_]/);
  return { lang: lang || undefined, region: region || undefined };
}

export function joinLocale(lang: string, region: string): string {
  return [lang.toLowerCase(), region.toUpperCase()].join("-");
}
