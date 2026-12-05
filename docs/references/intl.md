# Native Intl

## Inferred scripts can lose a requested region

On Node.js 26.13.1 with ICU 78.3, `Intl.Locale("und-GB").maximize()` produces
`en-Latn-GB`, but `Intl.DateTimeFormat` and `Intl.NumberFormat` with lookup
matching resolve that identifier to `en`. The resulting date format follows
the default English region rather than Great Britain. `en-GB` retains the
requested region. The same issue affects `de-Latn-CH` versus `de-CH` and Swiss
numeric grouping.

Do not automatically add the likely default script when constructing a country
formatting profile. `supportedLocalesOf` alone is insufficient: it permits
language fallback that can lose the region. Inspect each formatter's
`resolvedOptions().locale` and maximize that resolved locale to verify its
effective region. Native locale coverage depends on the runtime's ICU data.

Sources: [ECMA-402 lookup matching](https://tc39.es/ecma402/#sec-lookupmatchinglocalebyprefix),
[Node.js Intl data options](https://nodejs.org/api/intl.html).

## Accepted time zones can be absent from the enumeration

On Node.js 26.13.1 with ICU 78.3, `Intl.supportedValuesOf("timeZone")` lists
`Asia/Katmandu`, while `Intl.DateTimeFormat` also accepts `Asia/Kathmandu`.
Keep saved and browser-reported identifiers alongside enumerated suggestions;
absence from that list alone does not establish that an identifier is invalid.
