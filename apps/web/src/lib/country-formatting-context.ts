import { createCountryFormatting } from "@panteon/web/lib/country-formatting";
import { createContext } from "react";

export const CountryFormattingContext = createContext(createCountryFormatting("US"));
