import { CountryFormattingContext } from "@panteon/web/lib/country-formatting-context";
import { useContext } from "react";

export function useCountryFormatting() {
  return useContext(CountryFormattingContext);
}
