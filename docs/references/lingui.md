# Lingui

## Formatting locale overrides affect plural grammar

In `@lingui/core` 6.12.0, `getDefaultFormats` uses `passedLocales || locale`
for number/date formatting **and** cardinal/ordinal plural selection.
`setupI18n({ locale, locales })` therefore changes plural grammar when `locales`
differs from the translated language. Keep `locales` unset when country-based
formatting must remain independent of translation grammar, and preformat data
outside Lingui before interpolating it into messages.

Sources: [published 6.12.0 implementation](https://unpkg.com/@lingui/core@6.12.0/dist/index.mjs),
[core API](https://lingui.dev/ref/core).
