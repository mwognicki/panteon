import { ChakraProvider } from "@chakra-ui/react";
import { useLingui } from "@lingui/react";
import { LocalizationProvider } from "@panteon/web/components/shared/LocalizationProvider";
import { ToastProvider } from "@panteon/web/components/shared/ToastProvider";
import { useUserLocalization } from "@panteon/web/hooks/localization/use-user-localization";
import { system } from "@panteon/web/theme";
import { HeadContent, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function AppDocument({ children }: Readonly<{ children: ReactNode }>) {
  const { language, country } = useUserLocalization();
  return (
    <LocalizationProvider language={language} country={country}>
      <Document>{children}</Document>
    </LocalizationProvider>
  );
}

function Document({ children }: Readonly<{ children: ReactNode }>) {
  const { i18n } = useLingui();
  return (
    <html lang={i18n.locale} dir="ltr">
      <head>
        <HeadContent />
      </head>
      <body>
        <ChakraProvider value={system}>
          <ToastProvider>{children}</ToastProvider>
        </ChakraProvider>
        <Scripts />
      </body>
    </html>
  );
}
