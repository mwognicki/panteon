import { Box } from "@chakra-ui/react";
import * as FLAGS from "country-flag-icons/react/3x2";

export function CountryFlag({ country }: Readonly<{ country: string }>) {
  const Flag = FLAGS[country as keyof typeof FLAGS];
  return (
    <Box asChild w="6" h="4" flexShrink="0" boxShadow="flag">
      <Flag aria-hidden="true" focusable="false" />
    </Box>
  );
}
