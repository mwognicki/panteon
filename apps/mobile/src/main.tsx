import { ChakraProvider } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { messages } from "@panteon/mobile/locales/en/messages.po";
import { getRouter } from "@panteon/mobile/router";
import { system } from "@panteon/mobile/theme";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";

function Root() {
  const [i18n] = useState(() => setupI18n({ locale: "en", messages: { en: messages } }));
  const [router] = useState(() => getRouter());

  return (
    <I18nProvider i18n={i18n}>
      <ChakraProvider value={system}>
        <RouterProvider router={router} />
      </ChakraProvider>
    </I18nProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
