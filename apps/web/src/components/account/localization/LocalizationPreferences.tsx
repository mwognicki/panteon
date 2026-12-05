import { Button, Stack } from "@chakra-ui/react";
import { Trans, useLingui } from "@lingui/react/macro";
import { CountryFlag } from "@panteon/web/components/account/localization/CountryFlag";
import { LocalizationSavingDialog } from "@panteon/web/components/account/localization/LocalizationSavingDialog";
import { PreferenceSelect } from "@panteon/web/components/account/localization/PreferenceSelect";
import { FormAlert } from "@panteon/web/components/shared/FormAlert";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { useTimezoneOptions } from "@panteon/web/hooks/localization/use-timezone-options";
import { getCountryOptions, getLanguageOptions } from "@panteon/web/lib/localization-options";
import { useMemo } from "react";

export interface ILocalizationPreferencesProps {
  language: TMeQuery["me"]["language"];
  country: string;
  timezone: string | null;
  browserTimezone?: string;
  browserCountry?: string;
  isSaving: boolean;
  availableLanguages: readonly string[];
  isLoadingLanguages: boolean;
  hasLanguagesError: boolean;
  onRetryLanguages: () => void;
  onSaveLanguage: (language: string) => Promise<void>;
  onSaveCountry: (country: string) => Promise<void>;
  onSaveTimezone: (timezone: string | null) => Promise<void>;
  isSavingLanguage: boolean;
  isSavingCountry: boolean;
  isSavingTimezone: boolean;
  isDisabled: boolean;
  languageError?: string;
  countryError?: string;
  timezoneError?: string;
}

export function LocalizationPreferences({
  language,
  country,
  timezone,
  browserTimezone,
  browserCountry,
  isSaving,
  availableLanguages,
  isLoadingLanguages,
  hasLanguagesError,
  onRetryLanguages,
  onSaveLanguage,
  onSaveCountry,
  onSaveTimezone,
  isSavingLanguage,
  isSavingCountry,
  isSavingTimezone,
  isDisabled,
  languageError,
  countryError,
  timezoneError,
}: Readonly<ILocalizationPreferencesProps>) {
  const { t, i18n } = useLingui();
  const countries = useMemo(() => getCountryOptions(i18n.locale), [i18n.locale]);
  const languages = useMemo(() => getLanguageOptions(availableLanguages), [availableLanguages]);
  const timezones = useTimezoneOptions(timezone, browserTimezone);
  const detectedCountry = countries.some(({ value }) => value === browserCountry)
    ? browserCountry
    : undefined;
  const isBusy = isDisabled || isSaving;
  const selectedLanguage =
    language.preferred && availableLanguages.includes(language.preferred)
      ? language.preferred
      : language.app;

  function selectLanguage(value: string) {
    return value === language.preferred ? Promise.resolve() : onSaveLanguage(value);
  }
  function selectCountry(value: string) {
    return value === country ? Promise.resolve() : onSaveCountry(value);
  }
  function selectTimezone(value: string) {
    return (value || null) === timezone ? Promise.resolve() : onSaveTimezone(value || null);
  }

  return (
    <Stack gap="app.controlGap">
      <LocalizationSavingDialog isOpen={isSaving} />
      {hasLanguagesError && (
        <FormAlert
          actions={
            <Button type="button" variant="outline" size="sm" onClick={onRetryLanguages}>
              <Trans>Retry</Trans>
            </Button>
          }
        >
          <Trans>We couldn’t load the available languages. Please try again.</Trans>
        </FormAlert>
      )}
      <PreferenceSelect
        label={t`Language`}
        description={t`Choose the language used by the application.`}
        emptyLabel={t`No languages found.`}
        value={selectedLanguage}
        options={languages}
        onChange={selectLanguage}
        isPending={isSavingLanguage}
        isDisabled={isBusy || isLoadingLanguages}
        error={languageError}
      />
      <PreferenceSelect
        label={t`Country`}
        description={t`Choose the country used for number and date formatting.`}
        searchLabel={t`Search countries`}
        emptyLabel={t`No countries found.`}
        value={country}
        options={countries}
        renderIcon={(code) => <CountryFlag country={code} />}
        showCodes
        onChange={selectCountry}
        isPending={isSavingCountry}
        isDisabled={isBusy}
        error={countryError}
        detectedValue={detectedCountry}
        detectLabel={t`Detect browser country`}
        unavailableHint={t`Your browser’s country is unavailable.`}
      />
      <PreferenceSelect
        label={t`Time zone`}
        description={t`Choose a time zone or clear the field to remove it.`}
        searchLabel={t`Search time zones`}
        emptyLabel={t`No time zones found.`}
        clearLabel={t`Clear time zone`}
        value={timezone ?? ""}
        options={timezones}
        onChange={selectTimezone}
        isPending={isSavingTimezone}
        isDisabled={isBusy}
        error={timezoneError}
        detectedValue={browserTimezone}
        detectLabel={t`Detect browser time zone`}
        unavailableHint={t`Your browser’s time zone is unavailable.`}
      />
    </Stack>
  );
}
